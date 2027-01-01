import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'
import { drench, waded } from './wet.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { enamelNodes } from '../nodes/finish.js'

/*
 * Surface finish, worked out from each part's own box: brighter bevels, worn
 * edges, thin panel lines, a few recessed bolts, and dust climbing the feet.
 * One pixel is about three centimeters here, so nothing is finer than that.
 */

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
  const spot = new Float32Array(position.count*3), half = new Float32Array(position.count*3)
  const mark = new Float32Array(position.count*4), dust = new Float32Array(position.count)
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
  // Those that say the same of themselves are one.
  const key = [material.vertexColors,material.flatShading,material.side,material.roughness,material.metalness,material.color.getHex(),material.emissive.getHex()].join()
  if (!done.has(key)) done.set(key,enamelNodes(material,{drench,waded}))
  const worn = done.get(key)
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
  for (const part of group.children) {
    if (!part.isMesh || part === whole || part.children.length || loose.includes(part.name) || !part.visible) continue
    alike.set(part.material,[...alike.get(part.material) ?? [],part])
  }
  for (const [material,parts] of alike) if (parts.length > 1) {
    const shapes = parts.map(part => {
      part.updateMatrix()
      return part.geometry.clone().applyMatrix4(part.matrix)
    })
    const one = new THREE.Mesh(mergeGeometries(shapes),material)
    one.castShadow = true
    group.remove(...parts)
    group.add(one)
  }
}

/* Welded things that do move against each other, but have the same finish: one draw for them all. */
export function linked(groups) {
  const all = groups.map(group => group.children[0])
  const sum = list => list.reduce((a,b) => a+b.count,0)
  const corners = sum(all.map(({geometry}) => geometry.attributes.position)), indices = sum(all.map(({geometry}) => geometry.index))
  const mesh = new THREE.BatchedMesh(all.length,corners,indices,all[0].material)
  mesh.sortObjects = mesh.perObjectFrustumCulled = mesh.frustumCulled = false
  mesh.castShadow = true
  for (const {geometry} of all) mesh.addInstance(mesh.addGeometry(geometry))
  for (const group of groups) group.clear()
  const were = groups.map(() => new THREE.Matrix4())
  // Each stays where its group is, looked up as late as can be: in the water he is drawn in a pose of his own.
  for (const when of ['onBeforeRender','onBeforeShadow']) mesh[when] = function (...how) {
    groups.forEach(({matrixWorld},i) => { if (!were[i].equals(matrixWorld)) mesh.setMatrixAt(i,were[i].copy(matrixWorld)) })
    THREE.BatchedMesh.prototype[when].apply(mesh,how)
  }
  return mesh
}
