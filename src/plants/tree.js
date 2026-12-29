import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { flood, height, grove, shade, tide } from '../world/terrain.js'
import { post } from './meadow.js'
import { skyShader } from '../world/sky.js'
import { solid } from '../drawing/stencil.js'

const base = new THREE.Vector3(grove.x,height(grove.x,grove.z),grove.z)
const girth = .5
const tall = '4.4'
// Layers of foliage at the ends of the limbs: center, spread, thickness, and
// how far each has turned.
export const pads = [
  [-2.55,3.75,.6,1.42,.62,.25],[2.5,4.05,.15,1.45,.66,.1],[1.2,3.9,2.05,1.15,.5,.45],[-.45,4.6,-1.95,1.45,.68,.2],
  [-1.5,4.95,-.3,1.4,.72,0],[1.35,5.25,-.25,1.35,.72,.15],[-.1,6,-.1,1.28,.78,0],
  [-3.55,3.1,-.35,.8,.38,.7],[3.65,3.3,.7,.74,.36,.6],[-.75,3.95,1.35,.85,.4,.35]
]
const tones = ['#f5c552','#eda63c','#dd7c2f','#b9482a','#e8b84a'].map(tone => new THREE.Color(tone))

// A pointed leaf, folded along its middle and curling at the tip.
function leafShape(length, wide, curl) {
  const at = [[0,0,0],[wide,.42*length,.12*length],[0,.4*length,0],[-wide,.42*length,.12*length],[0,length,curl*length]]
  return {points:at,faces:[[0,1,2],[0,2,3],[2,1,4],[2,4,3]]}
}
function build(parts) {
  const points = [], index = []
  for (const {points:list,faces,matrix} of parts) {
    const first = points.length/3
    for (const p of list) points.push(...new THREE.Vector3(...p).applyMatrix4(matrix))
    for (const f of faces) index.push(...f.map(i => i+first))
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
const matrix = (x, y, z, rx, ry, rz, s = 1) => new THREE.Matrix4().compose(
  new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(s,s,s))

/* One old tree on its own small rise, with everything that lives beneath it. */
export function tree(scene, sky, view, coarse, random = Math.random) {
  let seed = 4021
  const fixed = () => (seed = seed*16807%2147483647)/2147483647
  const span = (a,b) => a+fixed()*(b-a)
  const group = new THREE.Group()
  group.position.copy(base)
  scene.add(group)
  const uniforms = {time:{value:0},veil:{value:0},rattle:{value:0},sway:{value:new THREE.Vector2()},lag:{value:new THREE.Vector2()}}

  // Bark: swept along a curve, ridged, and tinted by where each part sits.
  const wood = []
  const barks = ['#5d463e','#86695a','#a98b76','#7d8450'].map(tone => new THREE.Color(tone))
  const tint = new THREE.Color()
  function limb(points, radii, sides = 8, ridge = .13) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    const rings = Math.max(6,Math.round(curve.getLength()*5))
    const frames = curve.computeFrenetFrames(rings,false)
    const position = [], color = [], index = []
    const phase = fixed()*6
    for (let i = 0; i <= rings; i++) {
      const t = i/rings
      const at = curve.getPointAt(t)
      const s = t*(radii.length-1), k = Math.min(radii.length-2,Math.floor(s))
      const radius = THREE.MathUtils.lerp(radii[k],radii[k+1],s-k)
      for (let j = 0; j < sides; j++) {
        const angle = j/sides*2*Math.PI+t*1.7
        const bump = Math.sin(angle*3+t*5+phase)*.6+Math.sin(angle*5-t*9+phase*2)*.4
        const r = radius*(1+ridge*bump)
        const out = frames.normals[i].clone().multiplyScalar(Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle))
        position.push(at.x+out.x*r,at.y+out.y*r,at.z+out.z*r)
        // Dark in the creases, pale on the ridges, moss low on the shady side.
        tint.copy(barks[0]).lerp(barks[1],.5+.5*bump).lerp(barks[2],Math.max(0,bump)*.55*fixed()+Math.max(0,out.y)*.2)
        const damp = Math.max(0,out.x*.7-out.z*.35+out.y*.5)*THREE.MathUtils.clamp(1.25-at.y*.55,0,1)
        tint.lerp(barks[3],Math.min(.8,damp*(.6+.6*fixed())))
        color.push(tint.r,tint.g,tint.b)
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
      const a = i*sides+j, b = i*sides+(j+1)%sides
      index.push(a,b,a+sides,b,b+sides,a+sides)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
    geometry.setIndex(index)
    wood.push(geometry)
  }
  // It has leaned away from the wind its whole life.
  limb([[.02,-.35,0],[.06,.35,.02],[-.14,1.05,.06],[.1,1.8,.02],[.06,2.55,-.05]],[.72,.5,.4,.36,.33],12,.16)
  limb([[.04,2.35,-.05],[-.26,3.3,0],[.06,4.25,-.1],[-.08,5.75,-.1]],[.3,.22,.14,.04])
  limb([[.02,1.6,.03],[-.75,2.4,.2],[-1.6,2.85,.38],[-2.6,3.6,.58]],[.25,.2,.14,.05])
  limb([[.08,1.95,0],[.85,2.72,.08],[1.7,3.15,.1],[2.55,3.95,.15]],[.26,.2,.14,.05])
  limb([[.06,1.8,.06],[.5,2.5,.75],[1.02,2.92,1.4],[1.25,3.7,2.1]],[.22,.18,.13,.05])
  limb([[.05,2.3,-.05],[-.25,3.15,-.9],[-.42,4.4,-1.9]],[.2,.14,.05])
  limb([[-.2,3.2,0],[-.85,4,-.2],[-1.5,4.8,-.3]],[.15,.1,.04],6)
  limb([[.02,4,-.1],[.7,4.5,-.18],[1.35,5.15,-.25]],[.13,.09,.04],6)
  limb([[-1.5,2.82,.36],[-2.5,2.75,-.02],[-3.5,3,-.35]],[.12,.08,.03],6)
  limb([[1.6,3.1,.1],[2.65,3.02,.42],[3.6,3.2,.7]],[.12,.08,.03],6)
  limb([[-.7,2.35,.2],[-.9,3.05,.85],[-.75,3.85,1.35]],[.11,.07,.03],6)
  // Roots ride over the ground before they go under.
  for (let i = 0; i < 8; i++) {
    const angle = i/8*2*Math.PI+span(-.25,.25)
    const long = span(1.15,2.2)
    const bend = span(-.45,.45)
    const root = t => {
      const a = angle+bend*t*t
      const x = Math.cos(a)*(.3+long*t), z = Math.sin(a)*(.3+long*t)
      const ground = height(base.x+x,base.z+z)-base.y
      return [x,ground+[.42,.12,.045,-.14][Math.round(t*3)],z]
    }
    limb([root(0),root(1/3),root(2/3),root(1)],[.2,.15,.1,.035],7,.1)
  }
  const bark = new THREE.Mesh(mergeGeometries(wood),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,...solid}))
  bark.castShadow = bark.receiveShadow = true
  // Rooted: the higher up, the further it goes.
  bark.material.onBeforeCompile = shader => {
    shader.uniforms.sway = uniforms.sway
    shader.vertexShader = 'uniform vec2 sway;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float high = max(0.,position.y)/${tall};
      transformed.xz += sway*high*high;`)
  }
  bark.userData.round = true
  group.add(bark)

  // Foliage in sprigs of five leaves.
  const sprig = build(Array.from({length:5}, (_,i) => ({...leafShape(.5,.125,-.16),matrix:matrix(0,0,0,.55+.3*(i%2),i*1.2566+.3*(i%3),0)})))
  const amount = coarse ? 1500 : 2900
  const leaves = new THREE.InstancedMesh(sprig,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.85,...solid}),amount)
  const outward = new Float32Array(amount*4)
  const trait = new Float32Array(amount*2)
  const transform = new THREE.Object3D()
  const way = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const local = new THREE.Vector3()
  const zenith = new THREE.Vector3(0,1,0)
  const right = new THREE.Vector3(view.z,0,-view.x).normalize()
  const up = new THREE.Vector3().crossVectors(view,right)
  const fork = new THREE.Vector3(-1.15,3,.38)
  const weight = pads.reduce((sum,pad) => sum+pad[3]**2,0)
  for (let i = 0; i < amount; i++) {
    let pick = fixed()*weight
    const pad = pads.find(option => (pick -= option[3]**2) <= 0) ?? pads[0]
    const [x,y,z,wide,thick,turned] = pad
    do way.set(fixed()*2-1,fixed()*2-1,fixed()*2-1); while (way.lengthSq() > 1 || way.lengthSq() < .02)
    way.normalize()
    if (way.y < -.35 && fixed() < .6) way.y *= -1
    const buried = fixed() < .24
    const out = buried ? .75*Math.cbrt(fixed()) : span(.82,1.04)
    const angle = Math.atan2(way.z,way.x)
    // Lobed and drooping at the rim, so no layer is a plain ellipse.
    const lobe = 1+.17*Math.sin(angle*3+x*2.3)+.1*Math.sin(angle*7+z*3)
    const rim = way.x**2+way.z**2
    spot.set(x+way.x*wide*out*lobe,y+way.y*thick*out*(way.y < 0 ? .6 : 1)-.24*rim*rim*out,z+way.z*wide*out*lobe)
    transform.position.copy(spot)
    // Leaves lie open to the light and hang a little at the rim.
    local.copy(way).multiplyScalar(.75).add(zenith).normalize()
    transform.quaternion.setFromUnitVectors(zenith,local)
    transform.rotateY(fixed()*6.3)
    transform.rotateX(span(-.35,.35))
    // Shorter shoots on the near side of the nesting fork. Project along
    // the fixed view so the far side still gives the nest a leafy backdrop.
    local.subVectors(spot,fork)
    const gap = Math.hypot(local.dot(right),local.dot(up))+.15*Math.sin(i*2.4)
    const growth = local.dot(view) > -.12 ? THREE.MathUtils.smoothstep(gap,.45,.85) : 1
    transform.scale.setScalar(span(.6,1)*growth)
    transform.updateMatrix()
    leaves.setMatrixAt(i,transform.matrix)
    const light = THREE.MathUtils.clamp(.42+way.y*.42+(spot.y-4.3)*.13+span(-.22,.22)-turned*.55,0,1)
    tint.copy(tones[3]).lerp(tones[2],Math.min(1,light*2.4)).lerp(tones[1],THREE.MathUtils.clamp(light*2.4-.8,0,1)).lerp(tones[0],THREE.MathUtils.clamp(light*2.6-1.7,0,1))
    if (fixed() < .08) tint.lerp(tones[4],.6)
    tint.multiplyScalar(buried ? .42 : .84+.2*way.y)
    leaves.setColorAt(i,tint)
    way.y = way.y*1.3+.25
    way.normalize().multiplyScalar(.8).add(local.set(spot.x,(spot.y-4)*.8,spot.z).multiplyScalar(.09)).normalize()
    outward.set([way.x,way.y,way.z,fixed()],i*4)
    trait.set([pads.indexOf(pad),Math.hypot(x,z)/3.6],i*2)
  }
  sprig.setAttribute('outward',new THREE.InstancedBufferAttribute(outward,4))
  sprig.setAttribute('trait',new THREE.InstancedBufferAttribute(trait,2))
  leaves.castShadow = leaves.receiveShadow = true
  leaves.frustumCulled = false
  leaves.material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,sky,uniforms)
    shader.vertexShader = `attribute vec4 outward;\nattribute vec2 trait;\nuniform float time, veil, rattle;\nuniform vec2 sway, lag;\n${skyShader}\n`+shader.vertexShader
      .replace('#include <beginnormal_vertex>','vec3 objectNormal = outward.xyz;')
      .replace('#include <defaultnormal_vertex>','vec3 transformedNormal = normalMatrix*objectNormal;')
      .replace('#include <begin_vertex>',`
        float luck = outward.w;
        vec3 transformed = position*(1.-smoothstep(luck-.12,luck,veil));`)
      .replace('#include <project_vertex>',`
        vec4 mvPosition = instanceMatrix*vec4(transformed,1.);
        float squall = gustAt((modelMatrix*mvPosition).xz);
        // Every layer rides its own limb, further out swinging wider.
        float ride = time*(.75+.09*trait.x)+trait.x*2.1;
        mvPosition.xyz += trait.y*(.03+.16*squall)*vec3(.9*sin(ride),1.2*sin(ride*1.31+1.),.6*cos(ride));
        mvPosition.xyz += vec3(.94,-.12,-.34)*squall*(.3+.07*sin(time*6.5+luck*9.))*(.4+trait.y);
        // It goes with its limb, and the ends of the limbs arrive late.
        float high = max(0.,mvPosition.y)/${tall};
        vec2 behind = lag-sway;
        mvPosition.y -= dot(normalize(mvPosition.xz+.001),behind)*trait.y*.8;
        mvPosition.xz += sway*high*high+behind*trait.y;
        // Each sprig stirs, and rustles for a moment if the trunk is struck.
        // The speeds never change, only how far: a changing speed would make
        // the whole crown buzz.
        float tip = length(position);
        mvPosition.xyz += (outward.xyz*.6+vec3(luck-.5,.3,.5-luck))*tip*(.05*sin(time*(2.1+2.3*luck)+luck*50.)+(.13*squall+.11*rattle)*sin(time*(7.+2.6*luck)+luck*91.));
        mvPosition = modelViewMatrix*mvPosition;
        gl_Position = projectionMatrix*mvPosition;`)
    shader.fragmentShader = `uniform float night;\n`+shader.fragmentShader
      .replace('#include <normal_fragment_begin>','float faceDirection = 1.;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;')
      // Light comes through leaves.
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb*diffuseColor.rgb*mix(.42,.06,night);')
  }
  group.add(leaves)

  // What grows in the shade: ferns by the roots, bluebells further out.
  const swaying = (material,amount) => {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,sky,uniforms)
      shader.vertexShader = `uniform float time;\n${skyShader}\n`+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition = instanceMatrix*vec4(transformed,1.);
        float bend = position.y*position.y*${amount.toFixed(2)};
        mvPosition.xyz += bend*vec3(.94,-.1,-.34)*(.1+.13*sin(time*1.4+mvPosition.x*1.9+mvPosition.z)+1.3*gustAt(mvPosition.xz));
        mvPosition = modelViewMatrix*mvPosition;
        gl_Position = projectionMatrix*mvPosition;`)
    }
    return material
  }
  const paint = (geometry,color) => {
    const c = new THREE.Color(color), list = []
    for (let i = 0; i < geometry.attributes.position.count; i++) list.push(c.r,c.g,c.b)
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(list,3))
    return geometry.index ? geometry.toNonIndexed() : geometry
  }
  const frond = []
  for (let k = 0; k < 9; k++) {
    const turn = k*.698+span(-.2,.2), long = span(.62,.95)
    for (let i = 0; i < 9; i++) {
      const t = (i+1)/9.5
      const out = long*t, up = long*(.95*t-.72*t*t)
      const size = .27*Math.sin(Math.PI*Math.min(1,t*.86+.14))*long
      for (const side of [-1,1]) frond.push({...leafShape(size,.055*long,-.25),
        matrix:new THREE.Matrix4().makeRotationY(turn).multiply(matrix(0,up,out,1.45,side*1.15,0))})
    }
  }
  const plant = (geometry,material,spots) => {
    const mesh = new THREE.InstancedMesh(geometry,material,spots.length)
    spots.forEach(([x,z,size],i) => {
      transform.position.set(x,height(x,z)-.02,z)
      transform.rotation.set(0,fixed()*6.3,0)
      transform.scale.setScalar(size)
      transform.updateMatrix()
      mesh.setMatrixAt(i,transform.matrix)
    })
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }
  const ring = (angle,away) => [grove.x+Math.cos(angle)*away,grove.z+Math.sin(angle)*away]
  // Kept off the front, where the robot comes and goes.
  plant(build(frond),swaying(new THREE.MeshStandardMaterial({color:'#5f8a3a',side:THREE.DoubleSide,...solid}),.5),
    [[3.5,1.15],[3.95,1.7],[4.45,1.3],[5.2,1.6],[5.75,1.25],[2.85,1.55],[2.35,1.9]].map(([a,r]) => [...ring(a,r),span(.75,1.15)]))
  const bell = [paint(new THREE.CylinderGeometry(.012,.018,.5,4).translate(0,.25,0),'#5b7a3a')]
  for (let i = 0; i < 5; i++) {
    const side = i%2 ? 1 : -1, y = .3+i*.055
    bell.push(paint(new THREE.CylinderGeometry(.018,.05,.085,5).translate(side*(.075-.008*i),y-.02,.02*side),i > 3 ? '#8f8fe8' : '#6f73d6'))
  }
  const clumps = Array.from({length:11}, (_,i) => ring(i*.571+span(-.15,.15),span(2.75,3.95)))
  plant(mergeGeometries(bell),swaying(new THREE.MeshStandardMaterial({vertexColors:true,...solid}),1.1),
    clumps.flatMap(([x,z]) => Array.from({length:9}, () => [x+span(-.42,.42),z+span(-.42,.42),span(.75,1.25)])))
  const cap = new THREE.SphereGeometry(.1,8,4,0,Math.PI*2,0,Math.PI*.55).scale(1,.72,1).translate(0,.12,0)
  // Toadstools. A few are always there; after rain they swell, and others come up between them.
  const caps = [[1.05,.98],[1.25,1.12],[1.16,1.3],[2.25,1.05],[2.4,1.22],[.2,1.15],[.05,1.32],[.3,1.4],[1.4,1.36],[1.02,1.24],[2.12,1.3],[2.52,1.42],[.42,1.18],[-.08,1.12]]
    .map(([a,r],i) => [...ring(a,r),[1.7,1.15,.8,1.5,.95,1.35,.9,.65,1.05,.7,.75,1.1,.8,.6][i]])
  const early = 8
  let risen = 0, shownAt = -1
  const swell = dt => {
    const {value:damp} = sky.soaked
    risen = Math.min(1,Math.max(0,risen+(damp > .35 ? dt/45 : -dt/420)))
    if (Math.abs(risen-shownAt) < .004) return
    shownAt = risen
    caps.forEach(([x,z,size],i) => {
      const k = Math.min(1,Math.max(0,risen*1.7-(i%5)*.16)), up = k*k*(3-2*k)
      transform.position.set(x,height(x,z)-.02,z)
      transform.rotation.set(0,i*1.9,0)
      transform.scale.setScalar(Math.max(.0001,size*(i < early ? 1+.4*up : 1.15*up)))
      transform.updateMatrix()
      toadstools.setMatrixAt(i,transform.matrix)
    })
    toadstools.instanceMatrix.needsUpdate = true
  }
  const toadstools = plant(mergeGeometries([paint(new THREE.CylinderGeometry(.026,.036,.15,6).translate(0,.07,0),'#eadcc0'),paint(cap,'#b8442f')]),
    new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,...solid}),
    caps)

  // Every fallen leaf, whether it is on the ground, in the air, or on a robot.
  const carpet = coarse ? 260 : 460
  const limit = carpet+110
  const single = build([{...leafShape(1,.27,.3),matrix:matrix(0,-.5,0,0,0,0)}])
  const fallen = new THREE.InstancedMesh(single,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,flatShading:true,...solid}),limit)
  fallen.frustumCulled = false
  fallen.castShadow = fallen.receiveShadow = true
  scene.add(fallen)
  const between = (a,b) => a+random()*(b-a)
  const hidden = new THREE.Matrix4().makeScale(0,0,0)
  const quaternion = new THREE.Quaternion()
  const size = new THREE.Vector3()
  const place = new THREE.Matrix4()
  const floor = (x,z) => height(x,z)+.05+.2*(1-shade(x,z))
  const draw = (leaf,i,full = leaf.size) => fallen.setMatrixAt(i,place.compose(leaf.at,quaternion.setFromEuler(leaf.turn),size.setScalar(Math.max(.0001,full))))
  const loose = Array.from({length:limit}, (_,i) => {
    const leaf = {stage:'idle',keeps:i < carpet,at:new THREE.Vector3(),speed:new THREE.Vector3(),turn:new THREE.Euler(0,0,0,'YXZ'),
      matrix:new THREE.Matrix4(),local:new THREE.Matrix4(),phase:fixed()*9,size:span(.17,.28),age:0,rest:0}
    fallen.setMatrixAt(i,hidden)
    fallen.setColorAt(i,tint.copy(tones[Math.floor(fixed()*5)]).multiplyScalar(span(.72,1)))
    if (leaf.keeps) {
      const [x,z] = ring(fixed()*6.3,.75+3.7*Math.sqrt(fixed())*span(.7,1.12))
      leaf.stage = 'rest'
      leaf.at.set(x,floor(x,z)+span(0,.05),z)
      leaf.turn.set(-Math.PI/2+span(-.4,.4),fixed()*6.3,span(-.4,.4))
      draw(leaf,i)
    }
    return leaf
  })
  let next = 0
  function drop(x, y, z, vx = 0, vy = 0, vz = 0) {
    next = (next+1)%(limit-carpet)
    const leaf = loose[carpet+next]
    if (leaf.stage === 'stuck') return
    Object.assign(leaf,{stage:'fall',phase:between(0,9),size:between(.2,.3),age:0,rest:between(6,14)})
    leaf.at.set(x,y,z)
    leaf.speed.set(vx,vy,vz)
    leaf.turn.set(between(0,6),between(0,6),between(0,6))
  }
  function dropFrom([x,y,z,wide]) {
    drop(base.x+x+between(-wide,wide)*.8,base.y+y-.2,base.z+z+between(-wide,wide)*.8,between(-.4,.4),between(-.6,.2),between(-.4,.4))
  }
  function toss(leaf, x, y, z) {
    leaf.stage = 'fall'
    leaf.age = .7
    leaf.speed.set(x,y,z)
  }

  // The trunk is one slow spring and the ends of the limbs another, hung on it.
  const trunk = {x:0, y:0, vx:0, vy:0}
  const limbs = {x:0, y:0, vx:0, vy:0}
  const wind = new THREE.Vector2()
  function spring(state, axis, goal, speed, damping, h) {
    state['v'+axis] += (speed*speed*(goal-state[axis])-2*damping*speed*state['v'+axis])*h
    state[axis] += state['v'+axis]*h
  }
  const crown = base.clone().setY(base.y+4.4)
  const before = new THREE.Vector3()
  const anyone = () => pads[Math.floor(random()*pads.length)]
  let due = []
  let idle = 2

  return {
    base, crown, girth, trunk:[bark], leaves, loose, group,
    // For whoever eats them.
    toadstools:caps.map(([x,z,size]) => ({x,z,size})),
    leaf:{geometry:single,material:fallen.material,tones},
    obstacle:post(base,girth+.98),
    /* Would the canopy hide something standing here? */
    covers(point, margin = 0) {
      local.set(point.x,height(point.x,point.z)+1,point.z).sub(crown)
      return local.dot(view) < 0 && Math.hypot(local.dot(right)/(3.3+margin),local.dot(up)/(2+margin)) < 1
    },
    /* Where the wood that was at this height has swayed to. */
    shift(y, target) { return target.set(trunk.x,0,trunk.y).multiplyScalar((Math.max(0,y)/tall)**2) },
    /* Something hit the trunk. */
    bump(x, z, force = 1) {
      trunk.vx += x*force*1.05
      trunk.vy += z*force*1.05
      uniforms.rattle.value = Math.min(1,force*.8)
      for (let i = 0; i < 44*force; i++) due.push({wait:between(.05,1.3)**1.4,pad:anyone()})
      this.shaken?.(force)
    },
    /* Let one go directly above a spot. */
    over(point, rise = 1.7, spread = .12, fall = -.3) { drop(point.x+between(-spread,spread),point.y+rise,point.z+between(-spread,spread),0,fall,0) },
    /* Whatever landed on the robot goes flying. */
    shed() {
      for (const leaf of loose) if (leaf.stage === 'stuck') {
        leaf.at.setFromMatrixPosition(leaf.matrix)
        toss(leaf,between(-2.6,2.6),between(1.4,2.8),between(-2.6,2.6))
      }
    },
    /* Is there a roof of leaves over this spot? */
    roof(x, z, margin = 0) { return pads.some(([a,,b,wide]) => Math.hypot(x-base.x-a,z-base.z-b) < wide*.95-margin) },
    /* Lets a drop go from somewhere along the edge of a layer of leaves. */
    drip(spot) {
      const [x,y,z,wide] = anyone(), a = random()*2*Math.PI, r = wide*(.45+.5*random())
      return spot.set(base.x+x+Math.cos(a)*r,base.y+y-.3,base.z+z+Math.sin(a)*r)
    },
    get riders() { return loose.filter(leaf => leaf.stage === 'stuck').length },
    update(dt, time, player, head, gusts, feet = [player]) {
      swell(dt)
      uniforms.time.value = time
      uniforms.rattle.value *= Math.exp(-1.5*dt)
      const squall = gusts.at(base)
      // A gust leans it over and lets it rock; a knock sets it swaying.
      wind.set(gusts.direction.x,gusts.direction.z).multiplyScalar(squall*.2*(1+.3*Math.sin(time*2.1)+.18*Math.sin(time*3.4+1)))
      const steps = Math.ceil(dt*120)
      for (let i = 0; i < steps; i++) for (const axis of ['x','y']) {
        spring(trunk,axis,wind[axis],6.6,.13,dt/steps)
        spring(limbs,axis,trunk[axis],8.4,.17,dt/steps)
      }
      uniforms.sway.value.set(trunk.x,trunk.y)
      uniforms.lag.value.set(limbs.x,limbs.y)
      // Thin out while someone is driven behind it.
      const goal = this.covers(player) ? .74 : 0
      uniforms.veil.value += THREE.MathUtils.clamp(goal-uniforms.veil.value,-1.4*dt,1.4*dt)

      idle -= dt*(1+squall*26)
      if (idle < 0) { dropFrom(anyone()); idle = between(1.3,4) }
      due = due.filter(leaf => (leaf.wait -= dt) > 0 || dropFrom(leaf.pad))

      const pace = before.lengthSq() ? before.distanceTo(player)/dt : 0
      const stirring = pace > .5 && pace < 20 && Math.hypot(player.x-base.x,player.z-base.z) < 6
      let changed = false
      loose.forEach((leaf,i) => {
        const {at,speed,turn} = leaf
        if (leaf.stage === 'idle') return
        if (leaf.stage === 'rest') {
          if (stirring || squall > .3) {
            // Kicked up by feet, or swept along by a gust.
            let dx = 9, dz = 9, d = 9
            if (stirring) for (const foot of feet) {
              const x = at.x-foot.x, z = at.z-foot.z, away = Math.hypot(x,z)
              if (away < d) { d = away || .01; dx = x; dz = z }
            }
            if (stirring && d < .5 && random() < dt*pace*2.6) this.kicked?.(at),toss(leaf,dx/d*.8+(player.x-before.x)/dt*.45,between(.7,1.3+.35*pace),dz/d*.8+(player.z-before.z)/dt*.45)
            else if (squall > .3 && random() < dt*squall*.8) toss(leaf,gusts.direction.x*4,between(.6,2),gusts.direction.z*4)
          }
          if (leaf.keeps || leaf.stage !== 'rest') return
        }
        changed = true
        leaf.age += dt
        if (leaf.stage === 'stuck') {
          // Rides along for a bit, then slides off; sooner if it is moving.
          leaf.rest -= dt*(1+pace*1.6+squall*8)
          leaf.matrix.multiplyMatrices(head.matrixWorld,leaf.local)
          if (leaf.rest < 0) {
            at.setFromMatrixPosition(leaf.matrix)
            local.set(at.x-player.x,0,at.z-player.z).normalize()
            toss(leaf,local.x*1.3-(player.x-before.x)/dt*.2,.35,local.z*1.3-(player.z-before.z)/dt*.2)
          }
          fallen.setMatrixAt(i,leaf.matrix)
          return
        }
        let full = leaf.size
        if (leaf.stage === 'fall') {
          // Slip one way, stall, slip the other.
          const t = leaf.age*2.6+leaf.phase
          speed.y += (-.95-.4*Math.sin(t*2)-speed.y)*(1-Math.exp(-3*dt))
          speed.x += (.95*Math.sin(t)+.25+gusts.direction.x*squall*6-speed.x)*(1-Math.exp(-2.4*dt))
          speed.z += (.6*Math.cos(t*.8)-.08+gusts.direction.z*squall*6-speed.z)*(1-Math.exp(-2.4*dt))
          at.addScaledVector(speed,dt)
          turn.x += dt*(1.3+Math.sin(t))
          turn.z = .8*Math.sin(t)
          turn.y += dt*.9
          // Over the sea it is no longer this tree's.
          if (speed.y < 0 && at.y < tide+flood.value+.3 && this.adrift?.(at,turn,leaf.size,fallen.getColorAt(i,tint) ?? tint)) { leaf.stage = 'idle'; draw(leaf,i,0); return }
          const ground = floor(at.x,at.z)
          if (at.y < ground && speed.y < 0) {
            at.y = ground
            leaf.stage = 'rest'
            leaf.age = 0
            turn.set(-Math.PI/2+between(-.35,.35),between(0,6),between(-.35,.35))
          } else if (head && !leaf.keeps && leaf.age > .3 && leaf.age !== .7 && speed.y < 0) {
            head.worldToLocal(local.copy(at))
            if (local.y > .82 && local.y < 1.02 && Math.abs(local.x) < .4 && local.z > -.66 && local.z < .55 && this.riders < 5) {
              leaf.stage = 'stuck'
              leaf.rest = between(4,9)
              local.y = .925+.012*this.riders
              leaf.local.compose(local,quaternion.setFromEuler(turn.set(-Math.PI/2+between(-.15,.15),between(0,6),between(-.15,.15))),size.setScalar(leaf.size))
              leaf.matrix.multiplyMatrices(head.matrixWorld,leaf.local)
            }
          }
        } else {
          full *= 1-THREE.MathUtils.smoothstep(leaf.age,leaf.rest,leaf.rest+2)
          if (leaf.age > leaf.rest+2) leaf.stage = 'idle'
        }
        draw(leaf,i,full)
      })
      before.copy(player)
      if (changed) fallen.instanceMatrix.needsUpdate = true
    }
  }
}
