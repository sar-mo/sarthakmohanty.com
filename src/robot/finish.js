import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'
import { drench, waded } from './wet.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { either, made } from '../nodes/trial.js'

/*
 * Surface finish, worked out from each part's own box: brighter bevels, worn
 * edges, thin panel lines, a few recessed bolts, and dust climbing the feet.
 * One pixel is about three centimeters here, so nothing is finer than that.
 */
const shader = `
  varying vec3 vSpot;
  varying vec3 vHalf;
  varying vec4 vMarks;
  float hash3(vec3 p) { p = fract(p*vec3(.1031,.103,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float blotch(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1)),f.x),f.y),f.z);
  }
  vec3 finished(vec3 paint) {
    vec3 slope = fwidth(vSpot);
    float px = clamp(max(slope.x,max(slope.y,slope.z)),.004,.06);
    vec3 n = abs(normalize(cross(dFdx(vSpot),dFdy(vSpot))));
    float most = max(n.x,max(n.y,n.z));
    vec2 f, e;
    if (most == n.x) { f = vSpot.zy; e = vHalf.zy; }
    else if (most == n.y) { f = vSpot.xz; e = vHalf.xz; }
    else { f = vSpot.xy; e = vHalf.xy; }
    vec2 room = e-abs(f);
    float rim = min(room.x,room.y);
    float small = min(e.x,e.y);
    float grain = blotch(vSpot*7.+vHalf*19.);

    // The bevel catches light as one clean line.
    float bevel = 1.-smoothstep(.9,.97,most);
    paint *= 1.+.2*bevel;
    // Rubbed through to bare metal here and there, mostly at the edges.
    float worn = smoothstep(.56,.74,grain+.16*blotch(vSpot*23.))*(1.-smoothstep(.012,.045,rim));
    paint = mix(paint,vec3(.62,.62,.68),worn*.5*vMarks.w);

    // A line set in from the edge, on faces big enough to carry one.
    float line = (1.-smoothstep(.4*px+.006,1.15*px+.008,abs(rim-vMarks.x)))*step(.001,vMarks.x)*step(vMarks.x*2.1,small);
    // And one straight across the long way, where two plates meet.
    float seam = e.x > e.y ? f.x : f.y;
    line = max(line,(1.-smoothstep(.4*px+.006,1.15*px+.008,abs(seam-vMarks.y)))*step(.001,abs(vMarks.y))*step(.1,small));
    paint *= 1.-.34*line*(1.-bevel);

    // Bolts sit in the corners: a dark ring with a lit lower lip.
    if (vMarks.z > 0. && small > vMarks.z*1.3) {
      vec2 at = room-vMarks.z;
      float d = length(at);
      float hole = 1.-smoothstep(.03,.03+px,d);
      paint *= 1.-.5*hole;
      paint += .12*(1.-smoothstep(.012,.012+px,length(at-vec2(-.012,.02))))*hole;
    }
    return paint;
  }
`

// inset line, seam across, bolt inset, wear
const plain = [0,0,0,1]
const marks = {
  'Crown':[0,.26,.075,1], 'Outrigger':[0,.16,.075,1], 'Slide':[.07,0,0,1], 'Rear casing':[0,0,.07,1],
  'Cooling grille':[0,0,.06,1], 'Deck':[.08,0,0,1], 'Camera casting':[0,-.1,0,1], 'Cheek':[0,-.12,0,1]
}
const smooth = ['Carbon','Emitter','Lens bezel']

/* Give one part its measurements. It ends up `tall` times as long as it is now. */
function measure(mesh, values, tall = 1, dirt = () => 0) {
  const shape = mesh.geometry
  shape.computeBoundingBox()
  const size = shape.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(.5)
  const middle = shape.boundingBox.getCenter(new THREE.Vector3())
  const {position} = shape.attributes
  const spot = new Float32Array(position.count*3), half = new Float32Array(position.count*3), mark = new Float32Array(position.count*4), dust = new Float32Array(position.count)
  for (let i = 0; i < position.count; i++) {
    spot.set([position.getX(i)-middle.x,(position.getY(i)-middle.y)*tall,position.getZ(i)-middle.z],i*3)
    half.set([size.x,size.y*tall,size.z],i*3)
    mark.set(values,i*4)
    dust[i] = dirt(position.getY(i))
  }
  shape.setAttribute('spot',new THREE.BufferAttribute(spot,3))
  shape.setAttribute('halfSize',new THREE.BufferAttribute(half,3))
  shape.setAttribute('marks',new THREE.BufferAttribute(mark,4))
  shape.setAttribute('dust',new THREE.BufferAttribute(dust,1))
}

const treated = new WeakMap(), done = new Map()
function treat(material) {
  if (treated.has(material)) return treated.get(material)
  const before = material.onBeforeCompile
  material.onBeforeCompile = (program, renderer) => {
    before?.call(material,program,renderer)
    program.uniforms.drench = drench
    program.uniforms.waded = waded
    program.vertexShader = program.vertexShader
      .replace('#include <common>',`#include <common>
        attribute vec3 spot; attribute vec3 halfSize; attribute vec4 marks; attribute float dust;
        varying vec3 vSpot; varying vec3 vHalf; varying vec4 vMarks; varying float vDown;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vSpot = spot; vHalf = halfSize; vMarks = marks; vDown = dust;`)
    program.fragmentShader = program.fragmentShader
      .replace('#include <common>',`#include <common>
        varying float vDown;
        uniform float drench, waded;
        ${shader}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        // Lenses and rubber are left plain.
        if (vDown > -1.) diffuseColor.rgb = finished(diffuseColor.rgb);
        // Dust and dried mud, thickest at the sole and patchy above it.
        float dirt = smoothstep(.1,.95,vDown+.55*(blotch(vSpot*9.+vHalf*7.)-.5));
        // Rain washes most of it off, and the enamel under it goes deep and glossy,
        // in runs from the top down.
        float run = drench > .001 ? smoothstep(0.,.3,drench*1.35-.75*blotch(vec3(vSpot.x*9.,vSpot.y*1.7,vSpot.z*9.)+vHalf*5.)-.12) : 0.;
        run = max(run,smoothstep(0.,.09,vDown-1.02+waded+.1*(blotch(vSpot*11.)-.5))*step(.01,waded));
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.47,.27,.1),dirt*.72*(1.-.45*run));
        diffuseColor.rgb *= mix(vec3(1.),vec3(.7,.7,.78),run);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor,.24,run);')
  }
  material.customProgramCacheKey = () => 'finish'
  // Made of nodes, those that say the same of themselves are one.
  const worn = either('enamel '+material.uuid,material,old => {
    const key = [old.vertexColors,old.flatShading,old.side,old.roughness,old.metalness,old.color.getHex(),old.emissive.getHex()].join()
    if (!done.has(key)) done.set(key,made.enamelNodes(old,{drench,waded}))
    return done.get(key)
  })
  for (const one of [material,worn]) treated.set(one,worn)
  return worn
}

/* The body and head, straight from the model file. */
export function finishBody(robot) {
  robot.traverse(part => {
    if (!part.isMesh || smooth.includes(part.material.name)) return
    const name = part.name.replace(/[._]?\d+$/,'').replaceAll('_',' ')
    measure(part,marks[name] ?? plain)
    part.material = treat(part.material)
  })
}

/* One plate of a leg, whose length is only known once it is placed. */
export function finishPlate(mesh, tall, dirt) {
  measure(mesh,plain,tall,dirt)
  mesh.material = treat(mesh.material)
}

/*
 * Parts that never move against each other are drawn as one. The robot is some
 * ninety panels, and a phone minds the number of them more than their size.
 */
export function weld(group, loose = []) {
  const pieces = [], gone = []
  let kind = null
  for (const part of group.children) {
    if (!part.isMesh || part.children.length || loose.includes(part.name) || !part.visible || part.material.emissive?.getHex() || part.material.map || part.material.transparent) continue
    part.updateMatrix()
    const {material} = part, from = part.geometry, shape = new THREE.BufferGeometry()
    if (!from.attributes.spot) { measure(part,[0,0,0,0],1,() => -9) }
    for (const name of ['position','normal','spot','halfSize','marks','dust']) {
      const {count,itemSize} = from.attributes[name], list = new Float32Array(count*itemSize)
      for (let i = 0; i < count; i++) for (let k = 0; k < itemSize; k++) list[i*itemSize+k] = from.attributes[name].getComponent(i,k)
      shape.setAttribute(name,new THREE.BufferAttribute(list,itemSize))
    }
    const {count} = shape.attributes.position, tone = new Float32Array(count*3)
    for (let i = 0; i < count; i++) material.color.toArray(tone,i*3)
    shape.setAttribute('color',new THREE.BufferAttribute(tone,3))
    shape.setIndex(from.index ? [...from.index.array] : Array.from({length:count},(_,i) => i))
    pieces.push(shape.applyMatrix4(part.matrix))
    gone.push(part)
    if (!kind || material.name === 'Glacier enamel') kind = material
  }
  if (pieces.length < 2) return
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:kind.roughness,metalness:kind.metalness,flatShading:kind.flatShading,...solid})
  const whole = new THREE.Mesh(mergeGeometries(pieces),treat(material))
  whole.castShadow = true
  whole.receiveShadow = gone[0].receiveShadow
  for (const part of gone) group.remove(part)
  group.add(whole)
  // What is left and looks alike, such as the rings around his lamps, goes together as well.
  const alike = new Map()
  for (const part of group.children) if (part.isMesh && part !== whole && !part.children.length && !loose.includes(part.name) && part.visible) alike.set(part.material,[...alike.get(part.material) ?? [],part])
  for (const [material,parts] of alike) if (parts.length > 1) {
    const one = new THREE.Mesh(mergeGeometries(parts.map(part => { part.updateMatrix(); return part.geometry.clone().applyMatrix4(part.matrix) })),material)
    one.castShadow = true
    group.remove(...parts)
    group.add(one)
  }
}

/* Welded things that do move against each other, but have the same finish: one draw for them all. */
export function linked(groups) {
  const all = groups.map(group => group.children[0]), sum = list => list.reduce((a,b) => a+b.count,0)
  const mesh = new THREE.BatchedMesh(all.length,sum(all.map(({geometry}) => geometry.attributes.position)),sum(all.map(({geometry}) => geometry.index)),all[0].material)
  mesh.sortObjects = mesh.perObjectFrustumCulled = mesh.frustumCulled = false
  mesh.castShadow = true
  const were = all.map(({geometry},i) => { mesh.addInstance(mesh.addGeometry(geometry)); groups[i].clear(); return new THREE.Matrix4() })
  // Each stays where its group is, looked up as late as can be: in the water he is drawn in a pose of his own.
  for (const when of ['onBeforeRender','onBeforeShadow']) mesh[when] = function (...how) {
    groups.forEach(({matrixWorld},i) => { if (!were[i].equals(matrixWorld)) mesh.setMatrixAt(i,were[i].copy(matrixWorld)) })
    THREE.BatchedMesh.prototype[when].apply(mesh,how)
  }
  return mesh
}
