import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { height, offshore, sand, shoreline, tide } from './terrain.js'
import { post } from './meadow.js'
import { finishPlate } from './finish.js'
import { skyShader } from './sky.js'
import { solid, field, glowing } from './stencil.js'

const {lerp, clamp, smoothstep} = THREE.MathUtils
const vec = (x, y, z) => new THREE.Vector3(x,y,z)
const upright = vec(0,1,0)
// Dry sand, the same as the ground's, for whatever has blown up against things.
export const dune = new THREE.Color(.755,.56,.32)

// A spot on the beach: so far along it, and so far up from the waterline.
const spot = (z, up) => { const x = shoreline(z)+up; return vec(x,height(x,z),z) }
// Something standing along `rise`, turned to show its front to `face`.
function stand(at, rise, face, size = 1) {
  const y = vec(...rise).normalize()
  const z = vec(...face)
  z.addScaledVector(y,-z.dot(y)).normalize()
  return new THREE.Matrix4().makeBasis(vec(0,0,0).crossVectors(y,z),y,z).scale(vec(size,size,size)).setPosition(at)
}
const move = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z)
const chain = (...list) => list.reduce((a,b) => a.clone().multiply(b))

/* Things left on the beach by the tide, by people, and by something older. */
export function relics(scene, sky, coarse) {
  let seed = 9041
  const random = () => (seed = seed*16807%2147483647)/2147483647
  const span = (a, b) => a+random()*(b-a)
  const pick = list => list[Math.floor(random()*list.length)]
  const group = new THREE.Group()
  scene.add(group)
  const clock = {value:0}
  const things = [], obstacles = [], targets = [], wet = [], drifts = [], tufts = []
  const notice = (name, at, look, near) => things.push({name,at:vec(at.x,height(at.x,at.z),at.z),look,near})
  const block = (x, z, radius) => obstacles.push(post(vec(x,height(x,z),z),radius+.8))

  const tint = new THREE.Color(), other = new THREE.Color()
  const a = vec(0,0,0), b = vec(0,0,0), c = vec(0,0,0), middle = vec(0,0,0), normal = vec(0,0,0)
  // Every facet gets one flat color. `paint` is a color, or a function of where
  // the facet is and which way it faces that leaves its answer in `tint`.
  function bake(geometry, matrix, paint, uneven = .06) {
    const shape = geometry.index ? geometry.toNonIndexed() : geometry
    shape.deleteAttribute('uv')
    if (matrix) shape.applyMatrix4(matrix)
    const at = shape.attributes.position, color = new Float32Array(at.count*3)
    for (let i = 0; i < at.count; i += 3) {
      a.fromBufferAttribute(at,i)
      b.fromBufferAttribute(at,i+1)
      c.fromBufferAttribute(at,i+2)
      middle.copy(a).add(b).add(c).divideScalar(3)
      normal.crossVectors(b.sub(a),c.sub(a)).normalize()
      if (typeof paint === 'function') paint(middle,normal,i/3)
      else tint.set(paint)
      tint.multiplyScalar(1+span(-uneven,uneven))
      for (let k = 0; k < 9; k += 3) tint.toArray(color,i*3+k)
    }
    shape.setAttribute('color',new THREE.BufferAttribute(color,3))
    shape.computeVertexNormals()
    return shape
  }
  function facets(points) {
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p => [p.x,p.y,p.z]),3))
    return shape
  }
  const quad = (p, q, r, s) => [p,q,r,p,r,s]
  // A plank between two four-cornered ends.
  const plank = (p, q) => [...[0,1,2,3].flatMap(i => { const j = (i+1)%4; return quad(p[i],p[j],q[j],q[i]) }),...quad(p[3],p[2],p[1],p[0]),...quad(q[0],q[1],q[2],q[3])]
  const box = (w, h, d) => new THREE.BoxGeometry(w,h,d)
  const rod = (top, bottom, tall, sides = 8, open = false) => new THREE.CylinderGeometry(top,bottom,tall,sides,1,open)
  // A round thing swept along a curve, ridged like weathered wood if asked.
  function sweep(points, radii, sides, rings, ridge = 0) {
    const curve = new THREE.CatmullRomCurve3(points)
    const frames = curve.computeFrenetFrames(rings,false)
    const loops = [], phase = random()*6
    for (let i = 0; i <= rings; i++) {
      const t = i/rings, s = t*(radii.length-1), k = Math.min(radii.length-2,Math.floor(s))
      const at = curve.getPointAt(t), radius = lerp(radii[k],radii[k+1],s-k)
      loops.push(Array.from({length:sides}, (_,j) => {
        const angle = j/sides*2*Math.PI
        const r = radius*(1+ridge*(.6*Math.sin(angle*3+t*4+phase)+.4*Math.sin(angle*5-t*7)))
        return at.clone().addScaledVector(frames.normals[i],Math.cos(angle)*r).addScaledVector(frames.binormals[i],Math.sin(angle)*r)
      }))
    }
    const list = []
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
      const k = (j+1)%sides
      list.push(...quad(loops[i][j],loops[i][k],loops[i+1][k],loops[i+1][j]))
    }
    for (const [loop,flip] of [[loops[0],true],[loops[rings],false]]) {
      const hub = loop.reduce((sum,p) => sum.add(p),vec(0,0,0)).divideScalar(sides)
      for (let j = 0; j < sides; j++) list.push(hub,...(flip ? [loop[(j+1)%sides],loop[j]] : [loop[j],loop[(j+1)%sides]]))
    }
    return facets(list)
  }
  const plain = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,...solid})
  function settle(parts, material = plain, {shadow = true, target = shadow} = {}) {
    const mesh = new THREE.Mesh(mergeGeometries(parts),material)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    group.add(mesh)
    if (target) targets.push(mesh)
    return mesh
  }

  // Random places on something already in position, where `want` allows it.
  function perch(shape, amount, want) {
    const at = shape.attributes.position, found = [], reach = []
    let sum = 0
    for (let i = 0; i < at.count; i += 3) {
      a.fromBufferAttribute(at,i)
      b.fromBufferAttribute(at,i+1).sub(a)
      c.fromBufferAttribute(at,i+2).sub(a)
      reach.push(sum += b.cross(c).length())
    }
    for (let tries = 0; tries < amount*60 && found.length < amount; tries++) {
      const goal = random()*sum, i = reach.findIndex(r => r >= goal)*3
      let u = random(), v = random()
      if (u+v > 1) { u = 1-u; v = 1-v }
      a.fromBufferAttribute(at,i)
      b.fromBufferAttribute(at,i+1).sub(a)
      c.fromBufferAttribute(at,i+2).sub(a)
      const p = a.clone().addScaledVector(b,u).addScaledVector(c,v)
      const n = b.clone().cross(c).normalize()
      if (want(p,n)) found.push([p,n])
    }
    return found
  }
  const above = p => p.y-Math.max(height(p.x,p.z),tide)
  const outOf = (p, n, size) => stand(p,n.toArray(),Math.abs(n.y) > .9 ? [1,0,.2] : [0,1,0],size)
  // A little volcano with a dark mouth.
  function barnacle(p, n, size) {
    const m = chain(outOf(p,n,size),new THREE.Matrix4().makeRotationY(random()*6))
    return [bake(rod(.5,1,.95,6,true),chain(m,move(0,.35,0)),pick(['#c9c2b6','#b5aea8','#d8d0c0'])),
      bake(new THREE.CircleGeometry(.52,6).rotateX(-Math.PI/2),chain(m,move(0,.72,0)),'#5f5862')]
  }
  // They come in huddles, a few big ones among many small.
  function barnacles(shape, huddles, each, want) {
    return perch(shape,huddles,want).flatMap(([p,n]) => perch(shape,each,(q,m) => q.distanceTo(p) < .42 && m.dot(n) > .6)
      .flatMap(([q,m],i) => barnacle(q,m,i ? span(.04,.07) : span(.08,.11))))
  }

  const buried = (x, z) => drifts.some(d => Math.hypot(d.x-x,d.z-z) < Math.max(d.wide,d.long)*.65+.3)
  // Sand banked around something: thick at the middle, gone at the rim.
  const bank = (x, z, wide, long, turn, high, share = .35) => drifts.push({x,z,wide,long,turn,high,share})

  const eye = elder()
  boat()
  driftwood()
  rocks()
  finds()
  strew()
  shore()
  bury()

  /* ---- The old one. Built like the robot, but bigger, rounder, and tired. ---- */
  function armor() {
    // Its paint is the robot's, after a very long time outside.
    const paint = {shell:'#9095ad',rim:'#cfcbd2',dark:'#3c3648',steel:'#767088',red:'#a8493f',lens:'#2b2434'}
    const parts = []
    const mold = new THREE.Mesh(undefined,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,...solid}))
    // Measured at the robot's own size, so its panel lines and wear are the same
    // ones, only larger. Sand clings to whatever is near the ground.
    function part(shape, matrix, color, marks) {
      mold.geometry = shape.index ? shape.toNonIndexed() : shape
      finishPlate(mold,1)
      const made = mold.geometry
      if (marks) for (let i = 0; i < made.attributes.marks.count; i++) made.attributes.marks.setXYZW(i,...marks)
      if (!made.attributes.normal) made.computeVertexNormals()
      const smooth = made.attributes.normal.clone()
      bake(made,matrix,color,0)
      made.setAttribute('normal',smooth)
      made.attributes.normal.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(matrix))
      const {position,dust} = made.attributes
      for (let i = 0; i < position.count; i++) dust.setX(i,smoothstep(.62-(position.getY(i)-height(position.getX(i),position.getZ(i))),0,.75)*.8)
      parts.push(made)
      return made
    }
    // On a phone the thin ones do without their rounded edges.
    const plate = (w, h, d, bevel = .045) => coarse && bevel <= .03 ? box(w,h,d) : new RoundedBoxGeometry(w,h,d,1,bevel)
    return {parts,part,plate,paint,material:mold.material}
  }
  function elder() {
    const {parts,part,plate,paint,material} = armor()
    const size = 3.05
    const home = spot(-6.4,4.35)
    // Nose toward the water, lifted a little, one ear lower than the other.
    const pose = move(0,0,0,0,-.62,0).multiply(move(0,0,0,-.2,0,.2)).scale(vec(size,size,size)).setPosition(home.x,home.y+.62,home.z)
    const on = (x, y, z, rx, ry, rz) => chain(pose,move(x,y,z,rx,ry,rz))
    const hosts = []
    hosts.push(part(plate(.866,.796,1.44,.06),on(0,0,0),paint.shell,[0,-.1,0,1]))
    for (const side of [-1,1]) {
      part(plate(.294,.15,1.5),on(side*.286,.44,.03),paint.shell,[0,.26,.075,1])
      part(plate(.05,.16,1.44,.015),on(side*.43,.44,.02),paint.rim)
      hosts.push(part(plate(.05,.79,.82,.015),on(side*.455,-.015,.305),paint.rim))
      hosts.push(part(plate(.09,.62,.56,.03),on(side*.51,-.08,.27),paint.dark))
    }
    // One ear is still on. Only the bracket is left of the other.
    part(plate(.24,.26,.81),on(-.6,.15,.06,0,0,.06),paint.shell,[0,.16,.075,1])
    part(plate(.25,.07,.06,.02),on(-.6,.26,.46,0,0,.06),paint.rim)
    part(plate(.1,.16,.16,.03),on(.58,.17,.02),paint.steel)
    // The eye: rings inside rings, with a lid that has come half way down.
    const eye = (r, deep, out, color, sides = 18) => part(rod(r,r,deep,sides).rotateX(Math.PI/2).rotateZ(Math.PI/sides),on(0,-.01,.72+out),color)
    eye(.37,.12,.03,paint.rim)
    eye(.325,.05,.08,paint.dark)
    eye(.285,.06,.09,paint.red)
    eye(.225,.03,.12,paint.lens)
    const lid = new THREE.CylinderGeometry(.3,.3,.075,10,1,false,0,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2)
    part(lid,on(0,.025,.86,0,0,-.05),paint.shell)
    part(plate(.6,.05,.09,.015),on(0,.03,.865,0,0,-.05),paint.rim)
    // What is left of its aerial.
    part(plate(.12,.14,.12,.03),on(.2,.52,-.36),paint.steel)
    part(rod(.022,.028,.34,6),on(.2,.74,-.36),paint.rim)
    part(rod(.018,.022,.2,6),on(.25,.98,-.36,0,0,-.62),paint.rim)
    // A cable has come loose from the jaw and gone under the sand.
    const ground = (x, z, y) => vec(x,height(x,z)+y,z)
    const jaw = vec(.56,-.02,.2).applyMatrix4(pose)
    const slack = [jaw,jaw.clone().add(vec(.55,.12,.4)),ground(jaw.x+.95,jaw.z+1.15,.12),ground(jaw.x+.85,jaw.z+1.65,-.3)]
    part(sweep(slack,[.085,.085],6,14),new THREE.Matrix4(),paint.red)

    // A knee, and beyond it a shin going back down.
    const bone = (from, to, turn = [0,0,1]) => stand(from,to.clone().sub(from).toArray(),turn,size)
    function shin(from, to, wide = 1) {
      const m = bone(from,to), long = to.distanceTo(from)/size
      part(plate(.24,long,.22,.03),chain(m,move(0,long/2,0)),paint.dark)
      hosts.push(part(plate(.48*wide,long*.62,.39*wide,.05),chain(m,move(0,long*.42,0)),paint.shell,[.07,0,0,1]))
      part(plate(.34*wide,.07,.31*wide,.02),chain(m,move(0,long*.86,0)),paint.rim)
    }
    const knee = ground(home.x+1.15,home.z+4.05,1.42)
    shin(knee,ground(knee.x-1.35,knee.z+.95,-.75))
    part(plate(.26,.55,.23,.03),chain(bone(knee,ground(knee.x+.75,knee.z-1.2,-.5)),move(0,.33,0)),paint.shell)
    part(new THREE.IcosahedronGeometry(.17,1),chain(bone(knee,knee.clone().add(upright))),paint.dark)
    part(rod(.12,.12,.4,10).rotateZ(Math.PI/2),chain(bone(knee,knee.clone().add(upright),[-.4,0,1])),paint.red)
    // And one foot, all the way down in the wash.
    const toe = ground(home.x-4.3,home.z+1.9,1.02), heel = ground(toe.x+1.75,toe.z-.9,-.55)
    shin(heel,toe,.94)
    const foot = bone(toe,toe.clone().add(toe.clone().sub(heel)))
    part(plate(.29,.2,.33,.03),chain(foot,move(0,.02,0)),paint.dark)
    part(plate(.36,.2,.4,.05),chain(foot,move(0,.17,0)),paint.shell)
    part(plate(.3,.05,.33,.02),chain(foot,move(0,.285,0)),paint.steel)

    // Only as far up the beach as the sea has ever come.
    const low = p => above(p) > .22 && above(p) < .4+.6*random() && offshore(p.x,p.z) > -3.2
    const whole = mergeGeometries(hosts), pupil = vec(0,0,.8).applyMatrix4(pose)
    const shells = [...barnacles(whole,coarse ? 7 : 20,coarse ? 4 : 7,(p,n) => low(p) && n.y < .7 && n.z > .1 && p.distanceTo(pupil) > 1.05),
      ...barnacles(whole,coarse ? 3 : 6,coarse ? 5 : 7,(p,n) => p.distanceTo(heel) < 2 && above(p) > .05 && above(p) < .6 && n.z > -.1)]
    // An old nest in the channel along the top of its head.
    const nest = chain(pose,move(0,.485,-.1))
    const twigs = Array.from({length:coarse ? 22 : 36}, (_,i) => {
      const angle = i*2.4, r = span(.12,.2), y = .1*(i%4)/3
      return bake(box(.02,.02,span(.14,.24)),chain(nest,move(Math.cos(angle)*r,y,Math.sin(angle)*r,span(-.25,.25),-angle+span(-.35,.35),0)),pick(['#8a6f52','#a78a66','#6f5a48']))
    })
    twigs.push(bake(rod(.17,.13,.05,8),chain(nest,move(0,.01,0)),'#54443a'))
    for (const shape of [...shells,...twigs]) {
      // Not plates, so nothing for the finish to do.
      const {count} = shape.attributes.position
      for (const [name,width] of [['spot',3],['halfSize',3],['marks',4],['dust',1]]) shape.setAttribute(name,new THREE.BufferAttribute(new Float32Array(count*width),width))
      parts.push(shape)
    }
    // Moss, over anything that has faced the sky for long enough.
    const finishing = material.onBeforeCompile
    material.onBeforeCompile = (shader, renderer) => {
      shader.vertexShader = shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt, vFacing;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvAt = position; vFacing = normal;')
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vAt, vFacing;')
        .replace('#include <color_fragment>',`#include <color_fragment>
          float plated = step(.0001,vHalf.x);
          float patchy = .65*blotch(vAt*1.7)+.35*blotch(vAt*5.3+7.);
          // Rain has drawn the color down out of the seams.
          float streak = smoothstep(.5,.85,blotch(vec3(vAt.xz*6.,vAt.y*.7)))*(1.-abs(vFacing.y));
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.3,.2,.15),streak*.28*plated);
          float mossy = smoothstep(.53,.57,patchy+.1*smoothstep(.45,.95,vFacing.y)-.3*(1.-smoothstep(.1,.75,vFacing.y))-.16*smoothstep(-19.4,-20.6,vAt.x)+.04*(vAt.y+${(-home.y).toFixed(2)}))*plated;
          diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.12,.165,.06),vec3(.3,.33,.13),blotch(vAt*9.)),mossy*.92);`)
      finishing(shader,renderer)
    }
    material.customProgramCacheKey = () => 'elder'
    settle(parts,material)

    // The part of the eye that might not be quite dead.
    const ember = new THREE.MeshStandardMaterial({color:'#4b3440',emissive:'#ffa04e',emissiveIntensity:0,roughness:.6,...solid})
    const iris = new THREE.Mesh(rod(.115,.115,.02,12).rotateX(Math.PI/2).applyMatrix4(on(0,-.075,.862)),ember)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:soft(),color:'#ff9a4a',opacity:0,...glowing}))
    halo.position.set(0,-.09,.98).applyMatrix4(pose)
    halo.scale.setScalar(2.6)
    halo.visible = false
    group.add(iris,halo)

    const back = vec(0,0,-.3).applyMatrix4(pose), brow = vec(0,0,.35).applyMatrix4(pose)
    block(brow.x,brow.z,1.45)
    block(back.x,back.z,1.35)
    block(knee.x-.25,knee.z+.1,.75)
    block(toe.x+.35,toe.z-.2,.72)
    wet.push({x:toe.x+.4,z:toe.z-.2,r:.8})
    notice('elder',vec(home.x-2.3,0,home.z+3.3),halo.position.clone(),3.4)
    // Sand has climbed the side away from the sea, and filled in behind.
    const front = vec(0,0,.8).applyMatrix4(pose)
    bank(front.x-.1,front.z-.1,2.1,1.5,-.62,.34)
    bank(back.x+1.5,back.z+.8,2.5,3.1,-.62,.85,.15)
    bank(back.x-1.1,back.z-.2,1.6,2.7,-.62,.5,.2)
    bank(back.x+.7,back.z-1.5,2.9,2.6,-.62,.95,.2)
    bank(knee.x-1.1,knee.z+.75,1.1,.85,0,.3)
    bank(knee.x+.62,knee.z-1,1,.9,0,.3)
    bank(heel.x+.5,heel.z-.2,1.2,.9,.4,.3)
    bank(jaw.x+.9,jaw.z+1.6,.6,.5,0,.14)
    for (const [x,y,z,s] of [[.3,.5,-.52,.62],[-.3,.5,-.44,.55],[.38,.5,.1,.42],[-.1,.4,-.6,.6]]) {
      const p = vec(x,y,z).applyMatrix4(pose)
      tufts.push([p.x,p.y,p.z,s])
    }
    return {ember,halo}
  }

  /* ---- A rowing boat that was pulled up once and never fetched. ---- */
  function boat() {
    const long = 4.5, beam = .86, deep = .82
    const at = spot(10.3,2.7)
    const pose = move(0,0,0,0,-1.02,0).multiply(move(0,0,0,-.085,0,-.11)).setPosition(at.x,at.y+.52,at.z)
    // Where the skin of the hull is: t from stern to bow, a from keel to rail.
    const breadth = t => beam*(t < .5 ? lerp(.7,1,Math.sin(t*Math.PI)) : Math.pow(Math.max(0,1-((t-.5)/.5)**2.3),.75))
    const rail = t => .06*(1-2*t)**2+.42*t**4
    const keel = t => -deep+.12*(1-t)**3+.7*t**7
    const hull = (t, a, out = 0) => {
      const angle = a*Math.PI/2
      return vec((breadth(t)+out)*Math.sin(angle)**.72,lerp(rail(t),keel(t),Math.cos(angle)**1.25)-out*Math.cos(angle),(t-.5)*long+.35*t**4*a)
    }
    const flip = p => vec(-p.x,p.y,p.z)
    const parts = []
    const woods = ['#8d7a69','#a08c78','#7b6a5e','#b09c86'], teal = ['#4f9a96','#5fa8a1','#74b5ac'], cream = ['#e4d8bd','#d9cbae']
    const strakes = [0,.26,.45,.6,.74,.86,1]
    const pieces = 9
    for (const side of [1,-1]) for (let s = 0; s < 6; s++) for (let i = 0; i < pieces; i++) {
      // The near side has lost most of its planks toward the stern.
      const gone = side > 0 ? i < [0,1,3,4,5,4][s] : s > 3 && i > 1 && i < 3+(s-4)
      if (gone) continue
      const t0 = i/pieces, t1 = (i+1)/pieces, a0 = strakes[s], a1 = strakes[s+1]
      const ragged = side > 0 && i === [0,1,3,4,5,4][s] ? span(-.05,.04) : 0
      const end = (t, lap) => [hull(t,a0,lap),hull(t,a1,.012),hull(t,a1,-.035),hull(t,a0,lap-.05)]
      let p = end(t0+ragged,.05), q = end(t1,.05)
      if (side < 0) [p,q] = [q.map(flip),p.map(flip)]
      const bare = random() < .2
      const coat = pick(s === 5 ? cream : teal), wood = pick(woods)
      parts.push(bake(facets(plank(p,q)),pose,(_,__,k) => tint.set((k < 2) && !bare ? coat : wood),.07))
    }
    // Ribs follow the inside. Where the planks are gone they stand by themselves.
    for (let i = 0; i < 8; i++) for (const side of [1,-1]) {
      const t = .07+i*.112, alone = side > 0 && i < 5
      const top = alone ? [1.02,.98,1.12,1.04,1.14][i] : .97
      const rings = coarse ? 3 : 5
      for (let k = 0; k < rings; k++) {
        const end = f => {
          const a = Math.max(0,Math.min(1,f)), over = Math.max(0,f-1)*1.6
          const p = hull(t-.012,a,-.04), q = hull(t+.012,a,-.04), r = hull(t+.012,a,-.13), o = hull(t-.012,a,-.13)
          return [p,q,r,o].map((v,j) => { v.z += j === 0 || j === 3 ? -.03 : .03; v.y += over*2; return v })
        }
        let p = end(k/rings*top), q = end((k+1)/rings*top)
        if (side < 0) [p,q] = [q.map(flip),p.map(flip)]
        parts.push(bake(facets(plank(q,p)),pose,alone ? '#9b8672' : '#7f6b5a',.1))
      }
    }
    const board = (w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0) => parts.push(bake(box(w,h,d),chain(pose,move(x,y,z,rx,ry,rz)),color))
    // Rails, keel, stem, seats.
    for (const side of [1,-1]) for (let i = side > 0 ? 4 : 0; i < pieces; i++) {
      const end = t => { const p = hull(t,1,.05), q = hull(t,1,-.07); return [p,vec(p.x,p.y+.07,p.z),vec(q.x,q.y+.07,q.z),q] }
      let p = end(i/pieces), q = end((i+1)/pieces)
      if (side < 0) [p,q] = [q.map(flip),p.map(flip)]
      parts.push(bake(facets(plank(p,q)),pose,'#a58f79'))
    }
    const stem = [.8,.9,.97,1].map((t,i) => hull(t,0).add(vec(0,[0,.02,.08,.3][i],[.02,.06,.14,.2][i]))), tip = vec(0,rail(1)+.34,long/2+.52)
    parts.push(bake(sweep([...stem,hull(1,.5).setX(0).add(vec(0,.1,.16)),tip],[.07,.08,.08,.075],4,8),pose,'#8b7665'))
    board(1.5,.07,.34,0,-.22,.35,'#a8937d')
    board(.8,.07,.3,-.42,-.24,-.95,'#96826e',0,.1,.16)
    // One oar, still shipped.
    const lie = chain(pose,stand(vec(.42,.13,.72),[.82,.1,.5],[0,1,0]))
    parts.push(bake(rod(.04,.045,2,6),lie,'#b39c82'),bake(box(.26,.6,.05),chain(lie,move(0,1.22,0)),'#e4d9c0'),bake(box(.27,.16,.055),chain(lie,move(0,1.06,0)),'#5fa8a1'))
    settle(parts)
    const bow = vec(0,-.2,1.5).applyMatrix4(pose), stern = vec(0,-.2,-1.3).applyMatrix4(pose), mid = vec(0,-.2,.1).applyMatrix4(pose)
    block(bow.x,bow.z,.62)
    block(mid.x,mid.z,1)
    block(stern.x,stern.z,.95)
    notice('boat',vec(mid.x-.5,0,mid.z+2.3),vec(mid.x,mid.y+.35,mid.z),2.3)
    bank(stern.x+.75,stern.z-.4,1.7,1.5,-1.02,.5,.15)
    bank(mid.x+.9,mid.z+.9,1,1.5,-1.02,.06)
    bank(mid.x-.5,mid.z-1,.9,2,-1.02,.3)
    tufts.push([stern.x+.9,null,stern.z-1.1,.8],[stern.x+1.3,null,stern.z-.3,.95])
  }

  /* ---- A log the sea has finished with, and a very good shot. ---- */
  function driftwood() {
    const at = spot(18,3.2), y = (x, z, h) => vec(at.x+x,height(at.x+x,at.z+z)+h,at.z+z)
    const greys = ['#8c8680','#aaa49b','#c5beb2']
    const silver = (p, n) => tint.set(greys[0]).lerp(other.set(greys[1]),random()).lerp(other.set(greys[2]),clamp(n.y,0,1)*.75)
    const parts = [
      bake(sweep([y(-1.75,.75,.16),y(-.9,.3,.3),y(.1,-.02,.3),y(1,-.5,.2),y(1.75,-.75,-.2)],[.2,.27,.3,.31,.34],9,13,.12),null,silver),
      bake(sweep([y(-.75,.22,.4),y(-.95,.05,.8),y(-1.4,-.08,1.08),y(-1.62,-.1,1.4)],[.14,.1,.075,.035],6,7,.1),null,silver),
      bake(sweep([y(-1.05,0,.84),y(-.86,-.1,1.05),y(-.84,-.05,1.3)],[.07,.05,.025],5,4,.1),null,silver),
      bake(sweep([y(-1.3,.5,.2),y(-1.6,.95,.22),y(-2.05,1.2,.1)],[.13,.09,.04],6,5,.1),null,silver),
      bake(sweep([y(.75,-.3,.42),y(.85,-.24,.66),y(.82,-.2,.78)],[.11,.09,.08],6,3,.1),null,silver)
    ]
    // The arrow. Green feathers, nobody's name on it.
    const into = y(.3,-.02,.45), way = vec(.6,.78,.2).normalize(), shaft = stand(into,way.toArray(),[.3,.5,1])
    parts.push(bake(rod(.036,.036,1.75,5),chain(shaft,move(0,.72,0)),'#dcbb8c'),bake(rod(.05,.045,.1,5),chain(shaft,move(0,1.62,0)),'#8c3f35'))
    for (let i = 0; i < 3; i++) {
      // Two flat to the viewer, one standing up between them.
      const vane = [[.02,.92],[.17,1.08],[.17,1.54],[.02,1.46]].map(([x,h]) => vec(x,h,0)), thick = vane.map(p => p.clone().setZ(.03))
      parts.push(bake(facets(plank(vane,thick)),chain(shaft,new THREE.Matrix4().makeRotationY([0,Math.PI,-Math.PI/2][i])),i > 1 ? '#a6d274' : '#4faa5e'))
    }
    settle(parts)
    block(at.x-.8,at.z+.3,.45)
    block(at.x+.15,at.z-.05,.5)
    block(at.x+1.1,at.z-.5,.5)
    notice('driftwood',vec(at.x-.2,0,at.z-1.75),into.clone().add(vec(0,.5,0)),1.7)
    bank(at.x+1.5,at.z-.7,1.1,.9,.4,.32,.4)
    bank(at.x+.4,at.z+.35,.55,1.3,1.25,.16)
    bank(at.x-1.2,at.z+.7,.6,.9,1.1,.14)
  }

  /* ---- Rocks the tide goes round. ---- */
  function rocks() {
    const parts = [], stones = []
    const wetness = ['#4b4c59','#5c5d68','#6d6b73']
    function stone(x, z, r, squat, turn) {
      const shape = new THREE.IcosahedronGeometry(1,1), p = shape.attributes.position
      const bumps = [span(1,2),span(0,6),span(1,2),span(0,6)]
      for (let i = 0; i < p.count; i++) {
        // The same corner has to go to the same place in every facet it is in.
        a.fromBufferAttribute(p,i)
        a.multiplyScalar(1+.13*Math.sin(a.x*2.3*bumps[0]+bumps[1])+.12*Math.sin(a.z*2.1*bumps[2]-a.y*1.7+bumps[3]))
        p.setXYZ(i,a.x,a.y,a.z)
      }
      const floor = Math.max(height(x,z),tide-.12)
      const m = move(x,floor+r*squat*.3,z,span(-.15,.15),turn,span(-.15,.15)).scale(vec(r,r*squat,r*.82))
      const made = bake(shape,m,(p,n) => {
        const up = above(p)
        tint.set(wetness[0]).lerp(other.set(wetness[1]),clamp(up*1.6+n.y*.3,0,1)).lerp(other.set(wetness[2]),clamp(up*1.1-.5+n.y*.35,0,1))
        // A green skirt where it is never quite dry.
        if (up < r*.32+.08*Math.sin(p.x*5+p.z*3)) tint.lerp(other.set('#4f6440'),.55)
      },.07)
      parts.push(made)
      stones.push({r,made})
      wet.push({x,z,r:r*.95})
    }
    const cluster = (z, up, list) => { const o = spot(z,up); for (const [x,dz,r,squat,turn] of list) stone(o.x+x,o.z+dz,r,squat,turn); return o }
    const west = cluster(-13.6,-.35,[[0,0,1.05,.92,.4],[1.05,.5,.62,.8,2],[-1,.62,.5,.7,1],[.45,1.2,.34,.7,4],[-.6,-1.1,.42,.7,3]])
    const small = cluster(5.9,-.5,[[0,0,.52,.8,1.3],[.62,.42,.3,.75,2.4]])
    const south = cluster(14.3,-.75,[[0,0,.8,.85,2.2],[-.85,.45,.52,.75,.7],[.75,.62,.36,.7,5]])
    for (const {r,made} of stones) {
      if (r < .4) continue
      const wide = Math.round(r*(coarse ? 2 : 5))
      parts.push(...barnacles(made,wide,5,(p,n) => above(p) > .16 && above(p) < .7 && n.z > -.2))
      // Mussels, wedged in side by side.
      for (const [p,n] of perch(made,Math.round(r*(coarse ? 1.4 : 2.4)),(p,n) => above(p) > .08 && above(p) < .5 && n.z > .1 && n.y < .8))
        for (const [q,m] of perch(made,6,(q,m) => q.distanceTo(p) < .24 && m.dot(n) > .5))
          parts.push(bake(new THREE.OctahedronGeometry(1),chain(outOf(q,m,1),move(0,.03,0,span(-.4,.4),span(-.5,.5),0)).scale(vec(.05,.07,.105)),pick(['#2f3350','#3d4066','#262a40'])))
      // Limpets, one here and one there.
      for (const [p,n] of perch(made,Math.round(r*4),(p,n) => above(p) > .3 && n.y > .1 && n.z > -.3))
        parts.push(bake(new THREE.ConeGeometry(1,.75,7,1,true),chain(outOf(p,n,span(.07,.1)),move(0,.3,0)),pick(['#cbb99b','#b7a58e','#ddcfb4'])))
      // Weed, hanging the way the last wave left it.
      for (const [p,n] of perch(made,Math.round(r*(coarse ? 7 : 15)),(p,n) => above(p) > .12 && above(p) < .4+.25*r && n.z > .05 && n.y < .8)) {
        const down = vec(0,-1,0).addScaledVector(n,n.y).normalize(), side = n.clone().cross(down).multiplyScalar(span(.03,.055))
        const from = p.clone().addScaledVector(n,.025), long = span(.2,.4)
        const mid = from.clone().addScaledVector(down,long*.5).addScaledVector(n,.05), end = from.clone().addScaledVector(down,long).addScaledVector(n,.01).addScaledVector(side,span(-1.5,1.5))
        const color = pick(['#566f3a','#465f35','#6b7f42','#4d6638'])
        parts.push(bake(facets([...quad(from.clone().sub(side),mid.clone().addScaledVector(side,-1.2),mid.clone().addScaledVector(side,1.2),from.clone().add(side)),
          mid.clone().addScaledVector(side,-1.2),end,mid.clone().addScaledVector(side,1.2)]),null,color,.12))
      }
    }
    settle(parts)
    block(west.x,west.z,1.05)
    block(west.x+1,west.z+.5,.55)
    block(west.x-1,west.z+.6,.45)
    block(small.x+.1,small.z+.1,.5)
    block(south.x,south.z,.75)
    block(south.x-.85,south.z+.45,.45)
    notice('rocks',vec(west.x+1.6,0,west.z+2.1),vec(west.x,tide+.6,west.z),2.4)
    notice('rocks',vec(south.x+1.5,0,south.z+1.2),vec(south.x,tide+.5,south.z),1.9)
  }

  /* ---- Small things, each on its own stretch of sand. ---- */
  function finds() {
    const parts = [], glass = []
    const put = (m, shape, at, color, uneven) => parts.push(bake(shape,at ? chain(m,at) : m,color,uneven))

    // A skateboard that stopped dead.
    {
      const at = spot(-17,3.2), m = stand(vec(at.x,at.y+.42,at.z),[.42,.78,-.2],[-.62,.1,-1],1.12)
      // Along y, nose down, its underside turned to the viewer.
      const wide = [.13,.22,.26,.27,.27,.27,.27,.27,.26,.22,.13], bend = y => .5*Math.max(0,Math.abs(y)-.58)**1.25
      for (let i = 0; i < 10; i++) {
        const y0 = (i/10-.5)*1.9, y1 = ((i+1)/10-.5)*1.9
        const lanes = [-1,-.36,.36,1]
        for (let k = 0; k < 3; k++) {
          const end = (y, w) => [vec(lanes[k]*w,y,bend(y)),vec(lanes[k+1]*w,y,bend(y)),vec(lanes[k+1]*w,y,bend(y)+.06),vec(lanes[k]*w,y,bend(y)+.06)]
          put(m,facets(plank(end(y1,wide[i+1]),end(y0,wide[i]))),null,(p,n) => {
            const under = n.dot(vec(.5,.25,1).normalize())
            tint.set(under > .6 ? k === 1 ? '#ecdcb6' : '#d7704f' : under < -.6 ? '#3f3c48' : '#c99c70')
          },.05)
        }
      }
      // Only the back truck shows. The other one is why it stopped.
      put(m,box(.16,.2,.06),move(0,.52,-.04),'#8f8d99')
      put(m,box(.4,.07,.07),move(0,.52,-.11),'#a9a7b2')
      for (const side of [-1,1]) put(m,rod(.13,.13,.14,9).rotateZ(Math.PI/2),move(side*.235,.52,-.12),'#86b8a6')
      notice('skateboard',vec(at.x-.5,0,at.z+1.2),vec(at.x+.1,at.y+.7,at.z),1.4)
      bank(at.x-.2,at.z+.05,.85,.75,.3,.2)
    }

    // One corner of a puzzle, mid-turn.
    {
      const at = spot(-11.4,2.5), m = move(at.x,at.y+.04,at.z,.16,.72,.3)
      const colors = {y:'#ece4d2',z:'#c25744',x:'#5c82b4'}, odd = ['#e2bf55','#6f9f67','#dc8a4e']
      const skin = .272
      for (let layer = -1; layer <= 1; layer++) {
        const spun = chain(m,new THREE.Matrix4().makeRotationY(layer === 1 ? .42 : 0))
        put(spun,box(.8,.262,.8),move(0,layer*skin,0),'#2f2d38')
        const sticker = (shape, at, base) => { if (random() > .06) put(spun,shape,at,random() < .3 ? pick(odd) : base,.07) }
        for (let i = -1; i <= 1; i++) {
          sticker(box(.21,.205,.02),move(i*.267,layer*skin,.405),colors.z)
          sticker(box(.02,.205,.21),move(.405,layer*skin,i*.267),colors.x)
          put(spun,box(.02,.205,.21),move(-.405,layer*skin,i*.267),'#6f9f67',.07)
          if (layer === 1) for (let k = -1; k <= 1; k++) sticker(box(.21,.02,.21),move(i*.267,skin+.136,k*.267),colors.y)
        }
      }
      notice('puzzle',vec(at.x-.4,0,at.z+1),vec(at.x,at.y+.3,at.z),1.2)
      bank(at.x,at.z+.05,.85,.75,0,.17)
    }

    // A letter that has not arrived.
    {
      const at = spot(2.6,1.15), m = stand(vec(at.x-.05,at.y+.12,at.z),[-.72,.42,.2],[.2,.5,1],1.25)
      glass.push(bake(rod(.2,.19,.6,10,true),chain(m,move(0,0,0)),'#6db497',0),bake(new THREE.CircleGeometry(.19,10).rotateX(Math.PI/2),chain(m,move(0,-.29,0)),'#5a9c84',0),bake(rod(.075,.2,.16,10,true),chain(m,move(0,.38,0)),'#6db497',0),bake(rod(.08,.075,.2,8,true),chain(m,move(0,.55,0)),'#6db497',0))
      put(m,rod(.1,.1,.09,8),move(0,.63,0),'#6f9f8b')
      put(m,rod(.07,.06,.15,7),move(0,.71,0),'#b98a5c')
      put(m,rod(.105,.105,.44,8),move(.01,-.02,-.03,0,0,.1),'#f0e3c4')
      put(m,rod(.115,.115,.07,8),move(.01,0,-.03,0,0,.1),'#c4534a')
      put(m,box(.035,.4,.02),move(-.07,.03,.19),'#f4fbf2',0)
      notice('bottle',vec(at.x+.8,0,at.z+.5),vec(at.x,at.y+.2,at.z),1.1)
      bank(at.x+.22,at.z,.62,.5,.3,.12)
    }

    // A city by a bay, kept in a ball.
    {
      const at = spot(14.3,2.7), m = stand(vec(at.x+.2,at.y+.26,at.z),[-.56,.72,.1],[.32,.5,1],.95)
      put(m,rod(.4,.47,.26,12),move(0,-.32,0),'#7d4a3c')
      put(m,rod(.42,.42,.05,12),move(0,-.17,0),'#d1a85c')
      // The far inside of the ball: fog, thicker lower down.
      const inside = new THREE.IcosahedronGeometry(.53,coarse ? 1 : 2), p = inside.attributes.position
      for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p,i+1); b.fromBufferAttribute(p,i+2); p.setXYZ(i+1,b.x,b.y,b.z); p.setXYZ(i+2,a.x,a.y,a.z) }
      const inner = m.clone().invert(), hub = move(0,.27,0)
      const foggy = (p, base) => { const h = middle.copy(p).applyMatrix4(inner).y; tint.set(base).lerp(other.set('#f3efe6'),smoothstep(.1-h,0,.3)) }
      put(m,inside,hub,p => foggy(p.clone(),'#9dbccb'),0)
      const red = (shape, at) => put(m,shape,at,p => foggy(p.clone(),'#d03a22'),0)
      for (const side of [-1,1]) {
        for (const leg of [-1,1]) red(box(.075,.66,.05).translate(0,.31,0).toNonIndexed(),move(side*.2,-.02,leg*.05))
        red(box(.06,.05,.16),move(side*.2,.6,0))
        red(box(.06,.045,.14),move(side*.2,.45,0))
      }
      red(box(.96,.06,.13),move(0,.13,0))
      const cable = [[-.47,.19],[-.34,.32],[-.2,.6],[-.12,.36],[0,.22],[.12,.36],[.2,.6],[.34,.32],[.47,.19]]
      for (let i = 0; i < 8; i++) {
        const [x,y] = cable[i], [u,v] = cable[i+1]
        red(box(Math.hypot(u-x,v-y)+.01,.026,.03),move((x+u)/2,(y+v)/2,.05,0,0,Math.atan2(v-y,u-x)))
      }
      glass.push(bake(new THREE.IcosahedronGeometry(.57,coarse ? 2 : 3),chain(m,hub),'#dfeef2',0))
      // Where the sky catches it.
      for (let i = 0; i < 5; i++) {
        const t = 2.05+i*.2, shape = box(.15,[.03,.05,.06,.05,.03][i],.02)
        parts.push(bake(shape,chain(move(m.elements[12],m.elements[13],m.elements[14]),stand(vec(-.17,.22,.14),[0,1,-.6],[.316,.6,.95]),move(Math.cos(t)*.46,Math.sin(t)*.46,.12,0,0,t+Math.PI/2)),'#ffffff',0))
      }
      notice('snow globe',vec(at.x-.4,0,at.z+1),vec(at.x,at.y+.4,at.z),1.2)
      bank(at.x+.3,at.z-.05,.9,.75,.2,.18)
    }

    // A round shield, or the lid of something. Only rings on it.
    {
      const at = spot(6.3,3.9), face = stand(vec(at.x,at.y+.1,at.z),[-.4,.62,.7],[0,1,0],1)
      const rings = [[.2,.18,'#667b94'],[.35,.15,'#cbbfa8'],[.5,.1,'#9f5a4d'],[.64,.045,'#cbbfa8'],[.8,-.035,'#9f5a4d']]
      let r0 = 0, y0 = .19
      const sides = 20
      for (const [r,y,color] of rings) {
        const list = []
        for (let i = 0; i < sides; i++) {
          const p = (r, y, i) => { const t = i/sides*2*Math.PI; return vec(Math.cos(t)*r,y,Math.sin(t)*r) }
          if (r0) list.push(...quad(p(r0,y0,i),p(r0,y0,i+1),p(r,y,i+1),p(r,y,i)))
          else list.push(vec(0,y0,0),p(r,y,i+1),p(r,y,i))
        }
        put(face,facets(list),null,() => { tint.set(color); if (random() < .16) tint.lerp(other.set('#8d8a92'),.45) },.05)
        r0 = r
        y0 = y
      }
      put(face,rod(.81,.78,.06,sides),move(0,-.06,0),'#8d8a96')
      notice('disc',vec(at.x-.5,0,at.z+1.2),vec(at.x,at.y+.4,at.z),1.3)
      bank(at.x+.05,at.z-.1,1.15,.7,.1,.2)
    }

    // Starfish, dropped by the last tide.
    for (const [z,up,r,color,turn] of [[-15.6,1.5,.34,'#d9775a',.4],[4.1,1.9,.27,'#e09a5c',1.3],[15.9,1.3,.31,'#c9667a',2.2]]) {
      const at = spot(z,up), list = []
      const p = i => { const t = i/10*2*Math.PI+turn, d = i%2 ? r*.38 : r, x = at.x+Math.cos(t)*d, zz = at.z+Math.sin(t)*d; return vec(x,height(x,zz)+(i%2 ? .02 : .035),zz) }
      const hub = vec(at.x,at.y+.12,at.z)
      for (let i = 0; i < 10; i++) list.push(hub,p(i+1),p(i))
      parts.push(bake(facets(list),null,color,.05))
      notice('starfish',vec(at.x+.6,0,at.z+.5),hub,1)
    }

    // The line the last high tide drew.
    const wrack = ['#4d3f34','#5f4c3b','#443d33','#5e5836','#6d5842']
    for (let z = -18.8; z < 18.8; z += coarse ? .1 : .04) {
      const thick = Math.sin(z*.62+1)+.6*Math.sin(z*1.7+2)
      if (random() > clamp(thick*.6+.12,.02,.85) || buried(shoreline(z)+3.1,z)) continue
      // It lies along the line it was left on, tangled but never standing up.
      let x = shoreline(z)+3.1+.22*Math.sin(z*1.3)+.1*Math.sin(z*3.7)+(random()+random()-1)*.17*(1+Math.max(0,thick)*.7), at = z+span(-.2,.2), angle = Math.PI/2+span(-.5,.5)
      const wide = span(.018,.04), color = pick(wrack), list = []
      let left = null, right = null
      for (let i = 0; i < 4; i++) {
        const y = height(x,at)+.015+(i%2)*span(.01,.045), w = i === 3 ? .01 : wide
        const l = vec(x-Math.sin(angle)*w,y,at+Math.cos(angle)*w), r = vec(x+Math.sin(angle)*w,y,at-Math.cos(angle)*w)
        if (left) list.push(...quad(left,l,r,right))
        left = l
        right = r
        angle = lerp(angle,Math.PI/2,.35)+span(-.6,.6)
        const step = span(.1,.2)
        x += Math.cos(angle)*step
        at += Math.sin(angle)*step
      }
      parts.push(bake(facets(list),null,color,.15))
      if (random() < .22) parts.push(bake(new THREE.OctahedronGeometry(span(.035,.06)),move(x,height(x,at)+.04,at),'#7a6a3c',.1))
    }
    settle(parts,plain,{shadow:!coarse,target:false})

    // Clear in the middle, and only really there at its edges.
    const pane = new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:.4,...solid})
    pane.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\ndiffuseColor.a = .2+.75*pow(1.-abs(normal.z),1.6);')
    }
    settle(glass,pane,{shadow:false}).renderOrder = 2
  }

  /* ---- Shells, sea glass, small stones. ---- */
  function strew() {
    const transform = new THREE.Object3D()
    const clear = (x, z) => !buried(x,z) && obstacles.every(thing => thing.gap(x,z) > -.55)
    function scatter(shape, amount, colors, low, high, flat, sink) {
      const mesh = new THREE.InstancedMesh(shape,new THREE.MeshStandardMaterial({flatShading:true,roughness:.9,...solid}),amount)
      for (let i = 0; i < amount; i++) {
        let x, z
        do {
          z = span(-19,19)
          // Thickest a little below the line of weed, and in loose patches.
          x = shoreline(z)+2.5+(random()+random()+random()-1.5)*2.3
        } while (!clear(x,z) || sand(x,z) < .6 || random() > .25+.75*smoothstep(Math.sin(z*1.1+x*.6)+Math.sin(z*.47-x*.9+2),-.4,1.2) || z > -.5 && z < 5 && random() < .55)
        const size = lerp(low,high,random()**2.2)
        transform.position.set(x,height(x,z)+size*sink,z)
        transform.rotation.set(span(-.25,.25),random()*6.3,span(-.25,.25))
        transform.scale.set(size,size*flat,size*span(.7,1))
        transform.updateMatrix()
        mesh.setMatrixAt(i,transform.matrix)
        mesh.setColorAt(i,tint.set(pick(colors)).multiplyScalar(span(.9,1.08)))
      }
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      group.add(mesh)
    }
    // Mostly stone, now and then a bit of green or blue glass worn smooth.
    scatter(new THREE.OctahedronGeometry(1),coarse ? 125 : 300,['#a89c92','#8d8790','#c4b7a2','#76727e','#b7a48c','#d8cdb9','#9b8f88','#a39a94','#c9bba5','#8bb8a2','#93b3ba'],.035,.1,.55,.2)
    const fan = [], rays = 6
    for (let i = 0; i < rays; i++) {
      const p = (i, r, y) => { const t = (i/rays-.5)*2.3; return vec(Math.sin(t)*r,y,Math.cos(t)*r-.45) }
      const ridge = i => .34+.1*(i%2)
      fan.push(vec(0,.1,-.5),p(i,.6,ridge(i)),p(i+1,.6,ridge(i+1)),...quad(p(i,.6,ridge(i)),p(i,1.05,.06),p(i+1,1.05,.06),p(i+1,.6,ridge(i+1))))
    }
    const shell = facets(fan)
    shell.computeVertexNormals()
    scatter(shell,coarse ? 26 : 70,['#f3e7d3','#eec9b0','#e6b3a3','#f6eedf','#d9b7c0','#cdb79c'],.08,.15,1,.02)
  }

  /* ---- Tall pale grass, where the sand gives out. ---- */
  function shore() {
    const root = new THREE.Color('#a08a58'), tip = new THREE.Color('#dcd3a0'), position = [], color = [], index = []
    const blades = 7
    for (let i = 0; i < blades; i++) {
      const angle = (i+span(0,.8))/blades*2*Math.PI, dx = Math.cos(angle), dz = Math.sin(angle)
      const tall = span(.62,1.12), lean = tall*span(.18,.62), wide = span(.026,.04), out = span(.02,.12), first = position.length/3
      for (const t of [0,.55,1]) for (const side of t < 1 ? [-1,1] : [0]) {
        const w = wide*(1-t*.45)*side
        position.push(dx*(out+lean*t*t)-dz*w,t*tall*(1-.14*t),dz*(out+lean*t*t)+dx*w)
        tint.copy(root).lerp(tip,t).toArray(color,color.length)
      }
      index.push(first,first+1,first+2,first+2,first+1,first+3,first+2,first+3,first+4)
    }
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    shape.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
    shape.setAttribute('normal',new THREE.Float32BufferAttribute(position.map((_,i) => i%3 === 1 ? 1 : 0),3))
    shape.setIndex(index)
    const spots = tufts.map(([x,y,z,size]) => [x,y ?? height(x,z),z,size])
    const wanted = coarse ? 62 : 175
    for (let tries = 0; tries < 9000 && spots.length < wanted; tries++) {
      const z = span(-19.5,19.5), x = shoreline(z)+span(3.6,7), much = sand(x,z)
      if (much < .25 || much > .985) continue
      // In stands, with bare sand between them.
      if (random() > smoothstep(Math.sin(z*.8+1.3)+.8*Math.sin(z*1.9+x),-.3,1.3)*(much > .92 ? .4 : 1)) continue
      if (z > -.2 && z < 4.6 || things.some(({at}) => Math.hypot(at.x-x,(at.z-z)*.7) < 1.3) || !obstacles.every(thing => thing.gap(x,z) > -.35)) continue
      spots.push([x,height(x,z),z,span(.62,1.08)])
    }
    const material = new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1,...field})
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,sky,{time:clock})
      shader.vertexShader = `uniform float time;\n${skyShader}\n`+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition = instanceMatrix*vec4(transformed,1.);
        // The same slow swells that cross the meadow, off the sea.
        float swell = smoothstep(.35,.75,textureLod(cloudMap,mvPosition.xz*.05-vec2(time*.045,-time*.016),0.).r);
        float bend = position.y*position.y*.55;
        mvPosition.xyz += bend*vec3(.94,-.16,-.34)*(.12+.5*swell+.07*sin(time*2.6+mvPosition.x*2.1+mvPosition.z*1.3)+1.3*gustAt(mvPosition.xz));
        mvPosition = modelViewMatrix*mvPosition;
        gl_Position = projectionMatrix*mvPosition;`)
      // Lit as a stand of grass, not blade by blade.
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;')
    }
    const mesh = new THREE.InstancedMesh(shape,material,spots.length), transform = new THREE.Object3D()
    spots.forEach(([x,y,z,size],i) => {
      transform.position.set(x,y-.03,z)
      transform.rotation.y = random()*6.3
      transform.scale.setScalar(size)
      transform.updateMatrix()
      mesh.setMatrixAt(i,transform.matrix)
      mesh.setColorAt(i,tint.setScalar(span(.82,1.08)))
    })
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    group.add(mesh)
  }

  /* ---- And the sand that is slowly taking all of it. ---- */
  function bury() {
    const list = [], color = [], index = [], rings = coarse ? 4 : 5, sides = coarse ? 12 : 16
    for (const {x,z,wide,long,turn,high,share} of drifts) {
      const s = Math.sin(turn), k = Math.cos(turn), phase = random()*6, first = list.length/3
      for (let i = 0; i <= rings; i++) for (let j = 0; j < sides; j++) {
        const t = i/rings, angle = j/sides*2*Math.PI
        const r = t*(1+.1*Math.sin(angle*3+phase)+.06*Math.sin(angle*5+phase*2))
        const u = Math.cos(angle)*r*wide, v = Math.sin(angle)*r*long
        const px = x+u*k+v*s, pz = z-u*s+v*k
        list.push(px,height(px,pz)+high*(1-smoothstep(t,share,1))+.012,pz)
        color.push(dune.r,dune.g,dune.b,Math.min(1,(1-t)*3))
        if (i === rings) continue
        const a = first+i*sides+j, b = first+i*sides+(j+1)%sides
        index.push(a,b,b+sides,a,b+sides,a+sides)
      }
    }
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(list,3))
    shape.setAttribute('color',new THREE.Float32BufferAttribute(color,4))
    shape.setIndex(index)
    shape.computeVertexNormals()
    const material = new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:1,...field})
    // Cloud shadow goes over it exactly as it does over the ground.
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,sky)
      shader.vertexShader = 'varying vec3 vAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt = position;')
      shader.fragmentShader = `varying vec3 vAt;\n${skyShader}\n`+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= mix(.68,1.06,cloudLight(vAt));')
    }
    const mesh = new THREE.Mesh(shape,material)
    mesh.receiveShadow = true
    mesh.renderOrder = 1
    group.add(mesh)
  }

  function soft() {
    const size = 32, data = new Uint8Array(size*size*4)
    for (let i = 0; i < size*size; i++) {
      const r = Math.hypot(i%size-15.5,Math.floor(i/size)-15.5)/15.5
      data.set([255,255,255,255*Math.max(0,1-r)**2.2],i*4)
    }
    const map = new THREE.DataTexture(data,size,size)
    map.magFilter = THREE.LinearFilter
    map.needsUpdate = true
    return map
  }

  // Once in a while, on a dark night, if someone has been sitting with it.
  let company = 0, wait = 9, glow = 0
  function update(dt, time, player, night) {
    clock.value = time
    const near = night > .55 && Math.hypot(player.x-eye.halo.position.x,player.z-eye.halo.position.z) < 6.5
    company = near ? company+dt : Math.max(0,company-dt*2)
    if (company > wait) { glow = .001; wait = company+span(38,75) }
    if (!company && !glow) wait = span(8,14)
    if (!glow) return
    glow += dt
    // Four seconds to open, a moment of looking, and a long way back down.
    const lit = smoothstep(glow,0,4)*(1-smoothstep(glow,6,11.5))
    eye.ember.emissiveIntensity = lit*.55
    eye.halo.material.opacity = lit*.13
    eye.halo.visible = lit > .001
    if (glow > 11.5) glow = 0
  }
  return {things,obstacles,targets,wet,update}
}
