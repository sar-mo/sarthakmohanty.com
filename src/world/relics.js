import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { height, sand, shoreline, tide } from './terrain.js'
import { post } from '../plants/meadow.js'
import { skyShader } from './sky.js'
import { solid, field } from '../drawing/stencil.js'
import { either } from '../nodes/trial.js'
import { driftNodes, duneNodes, paneNodes } from '../nodes/relics.js'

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

/* The few things left on the beach by the tide, and by people. */
export function relics(scene, sky, coarse) {
  let seed = 9041
  const random = () => (seed = seed*16807%2147483647)/2147483647
  const span = (a, b) => a+random()*(b-a)
  const pick = list => list[Math.floor(random()*list.length)]
  const group = new THREE.Group()
  scene.add(group)
  const clock = {value:0}
  const things = [], obstacles = [], targets = [], wet = [], afloat = [], drifts = [], tufts = [], perches = []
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

  // Which way the skateboard leans, and how fast that is changing.
  const board = {x:0, z:0, vx:0, vz:0, knock(dx, dz, force) { board.vx += dx*force; board.vz += dz*force }}

  boat()
  rocks()
  finds()
  strew()
  shore()
  bury()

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
    // Where a bird might stand: the tip of the bow, and the rail behind it.
    perches.push({kind:'boat',at:tip.clone().add(vec(0,.007,-.02)).applyMatrix4(pose)},{kind:'boat',at:flip(hull(.62,1,-.01)).add(vec(0,.075,0)).applyMatrix4(pose)})
    const bow = vec(0,-.2,1.5).applyMatrix4(pose), stern = vec(0,-.2,-1.3).applyMatrix4(pose), mid = vec(0,-.2,.1).applyMatrix4(pose)
    block(bow.x,bow.z,.62)
    afloat.push({x:bow.x,z:bow.z,r:.42},{x:mid.x,z:mid.z,r:.72})
    block(mid.x,mid.z,1)
    block(stern.x,stern.z,.95)
    notice('boat',vec(mid.x-.5,0,mid.z+2.3),vec(mid.x,mid.y+.35,mid.z),2.3)
    bank(stern.x+.75,stern.z-.4,1.7,1.5,-1.02,.5,.15)
    bank(mid.x+.9,mid.z+.9,1,1.5,-1.02,.06)
    bank(mid.x-.5,mid.z-1,.9,2,-1.02,.3)
    tufts.push([stern.x+.9,null,stern.z-1.1,.8],[stern.x+1.3,null,stern.z-.3,.95])
  }

  function highest(shape) {
    const p = shape.attributes.position, top = vec(0,-99,0)
    for (let i = 0; i < p.count; i++) if (p.getY(i) > top.y) top.fromBufferAttribute(p,i)
    return top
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
      if (r > .45) perches.push({kind:'rock',at:highest(made)})
      wet.push({x,z,r:r*.95})
    }
    const cluster = (z, up, list) => { const o = spot(z,up); for (const [x,dz,r,squat,turn] of list) stone(o.x+x,o.z+dz,r,squat,turn); return o }
    const west = cluster(-13.6,-.35,[[0,0,1.05,.92,.4],[1.05,.5,.62,.8,2],[-1,.62,.5,.7,1],[.45,1.2,.34,.7,4],[-.6,-1.1,.42,.7,3]])
    const small = cluster(5.9,-.5,[[0,0,.52,.8,1.3],[.62,.42,.3,.75,2.4]])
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
    notice('rocks',vec(west.x+1.6,0,west.z+2.1),vec(west.x,tide+.6,west.z),2.4)
  }

  /* ---- Small things, each on its own stretch of sand. ---- */
  function finds() {
    const parts = [], glass = []
    const deck = []
    const put = (m, shape, at, color, uneven, into = parts) => into.push(bake(shape,at ? chain(m,at) : m,color,uneven))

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
          },.05,deck)
        }
      }
      // Only the back truck shows. The other one is why it stopped.
      put(m,box(.16,.2,.06),move(0,.52,-.04),'#8f8d99',.06,deck)
      put(m,box(.4,.07,.07),move(0,.52,-.11),'#a9a7b2',.06,deck)
      for (const side of [-1,1]) put(m,rod(.13,.13,.14,9).rotateZ(Math.PI/2),move(side*.235,.52,-.12),'#86b8a6',.06,deck)
      notice('skateboard',vec(at.x-.5,0,at.z+1.2),vec(at.x+.1,at.y+.7,at.z),1.4)
      bank(at.x-.2,at.z+.05,.85,.75,.3,.2)
      // Stuck by the nose, so it rocks about that point when something hits it.
      const mesh = settle(deck)
      mesh.geometry.translate(-at.x,-at.y,-at.z)
      mesh.position.copy(at)
      block(at.x+.12,at.z-.04,.34)
      Object.assign(board,{at,mesh,obstacle:obstacles.at(-1)})
      // A tap sets it twanging, whoever does the tapping.
      things.at(-1).tap = board.knock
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

    // A starfish, dropped by the last tide.
    for (const [z,up,r,color,turn] of [[-7.4,1.7,.3,'#d9775a',.4]]) {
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
      if (random() > clamp(thick*.4-.02,0,.5) || buried(shoreline(z)+3.1,z)) continue
      // Nothing behind the hibiscus, which has the sand to itself.
      if (z > -1 && z < 7) continue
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
    settle(glass,either('glass',pane,paneNodes),{shadow:false}).renderOrder = 2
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
    scatter(new THREE.OctahedronGeometry(1),coarse ? 45 : 100,['#a89c92','#8d8790','#c4b7a2','#76727e','#b7a48c','#d8cdb9','#9b8f88','#a39a94','#c9bba5','#8bb8a2','#93b3ba'],.035,.1,.55,.2)
    const fan = [], rays = 6
    for (let i = 0; i < rays; i++) {
      const p = (i, r, y) => { const t = (i/rays-.5)*2.3; return vec(Math.sin(t)*r,y,Math.cos(t)*r-.45) }
      const ridge = i => .34+.1*(i%2)
      fan.push(vec(0,.1,-.5),p(i,.6,ridge(i)),p(i+1,.6,ridge(i+1)),...quad(p(i,.6,ridge(i)),p(i,1.05,.06),p(i+1,1.05,.06),p(i+1,.6,ridge(i+1))))
    }
    const shell = facets(fan)
    shell.computeVertexNormals()
    scatter(shell,coarse ? 10 : 24,['#f3e7d3','#eec9b0','#e6b3a3','#f6eedf','#d9b7c0','#cdb79c'],.08,.15,1,.02)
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
    const wanted = coarse ? 45 : 120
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
    const mesh = new THREE.InstancedMesh(shape,either('dunes',material,old => duneNodes(old,sky,clock)),spots.length), transform = new THREE.Object3D()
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
    const mesh = new THREE.Mesh(shape,either('drifts',material,old => driftNodes(old,sky)))
    mesh.receiveShadow = true
    mesh.renderOrder = 1
    group.add(mesh)
  }

  const update = (dt, time) => {
    clock.value = time
    if (Math.abs(board.x)+Math.abs(board.z)+Math.abs(board.vx)+Math.abs(board.vz) < .0005) return
    // In small steps: it is stiff, and the sand soon stops it.
    for (let left = dt; left > 0; left -= .008) {
      const step = Math.min(.008,left)
      board.vx += (-150*board.x-5.5*board.vx)*step
      board.vz += (-150*board.z-5.5*board.vz)*step
      board.x = clamp(board.x+board.vx*step,-.34,.34)
      board.z = clamp(board.z+board.vz*step,-.34,.34)
    }
    board.mesh.rotation.set(board.z,0,-board.x)
  }
  return {board,things,obstacles,targets,wet,afloat,perches,update}
}
