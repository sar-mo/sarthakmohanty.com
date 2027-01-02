import * as THREE from 'three'
import { height } from '../world/terrain.js'

// The big rocks, and how big.
export const boulderSpots = [[4.1,-7.8,1.88],[-5.5,5.8,1.46],[-3.3,-7.9,1.32],
  [-7,-3,1.9],[6,-10,1.68],[-6,-12,1.45],[8,8,1.75],[-9,0,1.24],[8,13,1.52],
  [28.6,-13.4,1.7],[16.5,-22.5,1.85],[-9.5,-25,1.45],[30.6,8.6,1.4],[21.5,25.2,1.65],[-9.6,27,1.55]]

/*
 * What each of them is like, in the same order. Sizes are in parts of its radius, and
 * x and z are as the visitor sees it: right, and nearer. `wide` and `deep` are only a
 * proportion, since the widest reach is always about the radius.
 *   sides, batter   how many big planes stand round it, and how far they lean in
 *   crown           planes between those and the top
 *   tip             which way the top slopes, and how steeply
 *   lean            how far it leans for every step up
 *   beds            [how high it ends, how far it is set back, from which side]
 *   split           [which way it is cracked, where, how wide open, how far the halves fell]
 *   seams           [how high, how thick, how light]: a vein, or a softer layer
 *   bits            [x, z, size, height]: what broke off it and lies at its foot
 */
const [warm,pale,slate,sandy,dove] = ['#938d86','#aaa397','#7f7f89','#a3988a','#918f90']
const kinds = [
  // A tall one, leaning.
  {seed:3, color:warm, wide:.8, deep:.7, tall:1.95, sides:5, batter:.13, crown:3, tip:[.7,.2,.42], lean:[.36,.05], seams:[[.92,.05,1.2]], bits:[[-.72,.5,.44,.52],[.8,.32,.31,.39]]},
  // Layers, each weathered back a little further than the one below.
  {seed:11, color:sandy, wide:1, deep:.85, tall:1.3, sides:6, batter:.05, crown:1, tip:[-.5,.6,.13], beds:[[.42,0],[.68,.16,2.4],[1.02,.05],[2,.2,.6]], tilt:.09, seams:[[.2,.07,.88],[.84,.05,.9]], bits:[[.78,.42,.46,.31]]},
  // A round one the ice brought.
  {seed:5, color:slate, wide:.84, deep:1, tall:1.35, sides:9, batter:.24, crown:9, tip:[.1,.3,.12], wear:1.5, bits:[[-.8,.3,.41,.52]]},
  // Cracked in two.
  {seed:21, color:warm, wide:1, deep:.8, tall:1.5, sides:6, batter:.12, crown:3, tip:[.4,.5,.2], split:[.35,.12,.075,.085], bits:[[-.62,.72,.38,.39],[.5,.85,.22,.26]]},
  // A steep roof of a rock.
  {seed:8, color:pale, wide:1, deep:.8, tall:1.6, sides:5, batter:.1, crown:2, tip:[.75,.65,.72], seams:[[.5,.045,.86]], bits:[[-.8,.3,.51,.44]]},
  // Low and broad, to sit on.
  {seed:14, color:dove, wide:1, deep:.82, tall:.72, sides:7, batter:.06, crown:1, tip:[.3,.8,.07], beds:[[.4,0],[2,.1,1.2]], tilt:.05, bits:[[.8,.45,.44,.55],[-.85,.3,.26,.26]]},
  // A shoulder, and a block standing on it.
  {seed:27, color:pale, wide:1, deep:.86, tall:1.55, sides:6, batter:.12, crown:2, tip:[-.6,.5,.24], beds:[[.62,0],[2,.36,1.1]], tilt:.12, seams:[[.3,.05,.9]], bits:[[.78,.5,.41,.52],[.42,.86,.23,.26]]},
  {seed:33, color:slate, wide:.9, deep:.85, tall:1.75, sides:5, batter:.2, crown:3, tip:[-.5,.4,.5], lean:[-.1,0], seams:[[.7,.05,1.24],[.82,.025,1.2]], bits:[[.74,.4,.46,.47]]},
  {seed:41, color:sandy, wide:1, deep:.8, tall:1.2, sides:6, batter:.08, crown:2, tip:[.6,.3,.2], beds:[[.3,.04],[.78,0],[2,.24,2.8]], tilt:-.13, seams:[[.52,.06,.88]], bits:[[-.8,.42,.44,.34],[-.5,.84,.26,.26]]},
  {seed:52, color:dove, wide:1, deep:.9, tall:1.5, sides:8, batter:.2, crown:7, tip:[-.2,.4,.15], wear:1.4, split:[1.9,-.3,.05,.04], bits:[[.8,.36,.46,.57]]},
  {seed:63, color:warm, wide:.95, deep:.8, tall:2, sides:5, batter:.16, crown:3, tip:[-.5,.6,.55], beds:[[.7,0],[2,.14,.4]], tilt:.16, lean:[-.12,0], bits:[[.76,.44,.54,.65],[-.7,.62,.28,.26]]},
  {seed:71, color:pale, wide:1, deep:.8, tall:.85, sides:6, batter:.14, crown:2, tip:[.7,.5,.24], seams:[[.4,.05,.88]], bits:[[-.8,.4,.51,.65]]},
  {seed:85, color:sandy, wide:1, deep:.84, tall:1.5, sides:6, batter:.04, crown:1, tip:[.4,.4,.16], beds:[[.36,0],[.6,.12,.8],[1.12,.03],[2,.26,2.2]], tilt:.07, bits:[[.8,.4,.44,.29],[.5,.82,.26,.21]]},
  {seed:94, color:slate, wide:1, deep:.78, tall:1.7, sides:5, batter:.1, crown:3, tip:[.6,.6,.36], split:[2.7,.36,.06,.07], seams:[[.6,.05,1.2]], bits:[[-.76,.5,.44,.44]]},
  {seed:102, color:warm, wide:1, deep:.92, tall:1.2, sides:8, batter:.26, crown:8, tip:[.3,.2,.2], wear:1.5, bits:[[-.8,.34,.46,.52],[.7,.6,.26,.31]]}
]
// Which way the visitor looks from. They are laid out to be seen from there.
const front = .32

const v = (x, y, z) => new THREE.Vector3(x,y,z)
const middleOf = ring => ring.reduce((sum,p) => sum.add(p),v(0,0,0)).divideScalar(ring.length)
// Square to a flat ring, and twice as long as the ring is large.
const facing = ring => {
  const sum = v(0,0,0)
  for (let i = 2; i < ring.length; i++) sum.add(ring[i-1].clone().sub(ring[0]).cross(ring[i].clone().sub(ring[0])))
  return sum
}
const thrower = seed => {
  let roll = seed*7919
  return (a = 0, b = 1) => {
    roll = roll*16807%2147483647
    return a+(b-a)*roll/2147483647
  }
}

/* ---- Cutting ---- */
// A stone is a list of flat faces, {way, ring, thin}, and is made as a mason would:
// from a block that is too big, one plane at a time.

/* The part of a flat ring of points on the inner side of a plane. */
function trim(ring, way, far, fresh) {
  const kept = []
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i+1)%ring.length], a = p.dot(way)-far, b = q.dot(way)-far
    if (a <= 1e-6) kept.push(p)
    if (a < -1e-6 && b > 1e-6 || a > 1e-6 && b < -1e-6) {
      const edge = p.clone().lerp(q,a/(a-b))
      kept.push(edge); fresh?.push(edge)
    } else if (Math.abs(a) <= 1e-6) fresh?.push(p)
  }
  return kept.length > 2 ? kept : null
}
function cut(stone, way, far, thin = 0) {
  const rim = [], left = []
  for (const face of stone) { const ring = trim(face.ring,way,far,rim); if (ring) left.push({...face,ring}) }
  if (!left.length || left.length === stone.length && rim.length < 3) return left.length ? stone : []
  const points = rim.filter((p, i) => rim.findIndex(q => q.distanceToSquared(p) < 1e-7) === i)
  if (points.length < 3) return left
  const middle = middleOf(points)
  const u = points[0].clone().sub(middle).normalize(), w = way.clone().cross(u)
  const turn = p => { const d = p.clone().sub(middle); return Math.atan2(d.dot(w),d.dot(u)) }
  points.sort((a,b) => turn(a)-turn(b))
  return [...left,{way:way.clone(),ring:points,thin}]
}
function block(size) {
  const sides = [v(1,0,0),v(0,1,0),v(0,0,1)].flatMap(way => [way,way.clone().negate()])
  return sides.map(way => {
    const u = v(way.y,way.z,way.x), w = way.clone().cross(u)
    return {way, thin:0, ring:[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b]) => way.clone().addScaledVector(u,a).addScaledVector(w,b).multiplyScalar(size))}
  })
}
const carve = planes => planes.reduce((stone,[way,far]) => cut(stone,way,far),block(9))
function moved(stone, move) {
  return stone.map(({ring,thin}) => {
    const points = ring.map(p => move(p.clone()))
    return {way:facing(points).normalize(),ring:points,thin}
  })
}
const expanse = ring => facing(ring).length()/2

/* Takes the sharpness off every edge, more here than there, which is what catches the light. */
function wear(stone, depth, dice) {
  const edges = []
  stone.forEach((one, i) => one.ring.forEach((p, k) => {
    const q = one.ring[(k+1)%one.ring.length]
    const other = stone.findIndex((face, j) => j > i && [p,q].every(at => Math.abs(at.dot(face.way)-face.ring[0].dot(face.way)) < 1e-4))
    if (other > 0 && p.distanceTo(q) > depth*4 && one.way.dot(stone[other].way) < .9) edges.push([p,one.way.clone().add(stone[other].way).normalize()])
  }))
  for (const [p,way] of edges) stone = cut(stone,way,p.dot(way)-depth*(dice() < .14 ? 2.3 : dice(.45,1.15)),1)
  return stone
}
/* Knocks off a few corners. */
function chip(stone, count, deep, dice) {
  for (let i = 0; i < count; i++) {
    const a = dice(0,6.28), way = v(Math.cos(a),dice(-.05,.8),Math.sin(a)).normalize()
    const far = Math.max(...stone.flatMap(({ring}) => ring.map(p => p.dot(way))))
    stone = cut(stone,way,far-deep*dice(.4,1))
  }
  return stone
}

/* The planes round a rock of radius about 1, standing on 0. */
function quarry({wide = 1, deep = 1, tall, sides, batter, crown, tip}, dice) {
  const reach = a => Math.hypot(wide*Math.cos(a),deep*Math.sin(a))
  const round = [], start = dice(0,6.28)
  for (let i = 0; i < sides; i++) {
    const a = start+(i+dice(-.28,.28))/sides*6.283, b = batter+dice(-.1,.14), far = reach(a)*dice(.82,1)
    const way = v(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))
    round.push([way,way.dot(v(Math.cos(a)*far,.25*tall,Math.sin(a)*far)),a])
  }
  const over = []
  for (let i = 0; i < crown; i++) {
    const a = start+1+(i+dice(-.3,.3))/crown*6.283, b = dice(.55,1), far = reach(a)*dice(.6,.76)
    const way = v(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))
    over.push([way,way.dot(v(Math.cos(a)*far,tall*dice(.8,.93),Math.sin(a)*far))])
  }
  const l = Math.hypot(tip[0],tip[1]) || 1, way = v(tip[0]/l*Math.sin(tip[2]),Math.cos(tip[2]),tip[1]/l*Math.sin(tip[2]))
  over.push([way,way.y*tall])
  return {round,over}
}

/* One stone of about radius 1 with its middle at 0, for whoever needs a small one. */
export function cobble(seed, worn = true) {
  const dice = thrower(seed)
  const {round,over} = quarry({tall:1.75,sides:worn ? 6 : 5,batter:.1,crown:worn ? 3 : 1,tip:[dice(-1,1),dice(-1,1),.15]},dice)
  let stone = cut(moved(carve([...round,...over]),p => p.setY(p.y-.9)),v(0,-1,0),.8)
  const far = Math.max(...stone.flatMap(({ring}) => ring.map(p => Math.hypot(p.x,p.z))))
  stone = moved(stone,p => v(p.x/far,p.y,p.z/far))
  if (worn) stone = wear(stone,.055,dice)
  const position = [], edge = []
  for (const {ring,thin} of stone) for (let i = 2; i < ring.length; i++) for (const p of [ring[0],ring[i-1],ring[i]]) { position.push(p.x,p.y,p.z); edge.push(thin) }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  shape.setAttribute('edge',new THREE.Float32BufferAttribute(edge,1))
  return shape
}

/* ---- The big ones ---- */
/* The stones one boulder is made of, in metres, with its foot at 0. */
function hew(kind, size, dice) {
  const {beds = [[9,0]], tilt = 0, lean = [0,0], split, wear:rub = 1} = kind
  const {round,over} = quarry(kind,dice), up = v(Math.sin(tilt),Math.cos(tilt),.4*Math.sin(tilt)).normalize()
  let stones = beds.map(([end,back,from], k) => {
    const sides = round.map(([way,far,a]) => [way,far-back*(from === undefined ? 1 : Math.max(.12,Math.cos(a-from)))-(k ? dice(0,.035) : 0)])
    const bed = [...sides,...over,[up,end*up.y]]
    if (k) bed.push([up.clone().negate(),-(beds[k-1][0]-.02)*up.y])
    return carve(bed)
  })
  if (split) {
    const [a,at,gap,fell] = split, way = v(Math.cos(a),.06,Math.sin(a)).normalize(), hinge = v(-way.z,0,way.x).normalize()
    // The halves have come apart and lean away from each other.
    stones = [1,-1].flatMap(s => stones.map(stone => moved(cut(stone,way.clone().multiplyScalar(s),s*at-gap*.5),p => p.applyAxisAngle(hinge,-s*fell*(s < 0 ? 1.4 : .5)))))
  }
  stones = stones.filter(stone => stone.length).map(stone => moved(chip(stone,5,.15,dice),p => v(p.x+lean[0]*(p.y-.4),p.y,p.z+lean[1]*(p.y-.4))))
  const far = Math.max(...stones.flatMap(stone => stone.flatMap(({ring}) => ring.map(p => p.y < -.2 ? 0 : Math.hypot(p.x,p.z)))))
  // The worn stone before these did not quite fill its radius either, and paths run close by.
  const wide = .93*size/far
  return stones.map(stone => {
    const cutaway = cut(stone,v(0,-1,0),.4)
    return wear(moved(cutaway,p => v(p.x*wide,p.y*size,p.z*wide)),.038*rub*Math.sqrt(size),dice).filter(({way}) => way.y > -.98)
  })
}

const mossy = ['#6f8443','#7d9048','#5f763f'].map(c => new THREE.Color(c))
const lichens = ['#c3c0a4','#b9a45e','#d0cdc0'].map(c => new THREE.Color(c))
const earth = new THREE.Color('#6d5d41'), turf = new THREE.Color('#71863f')

/*
 * Paints stones that stand somewhere, face by face, and grows moss and lichen on them.
 * Returns a shape with position and color, in the place it belongs.
 */
function dress(stones, at, turn, {color, seams = [], tall}, size, dice) {
  const position = [], colors = [], tone = new THREE.Color(), base = new THREE.Color(color), up = v(0,1,0), foot = at.y
  const soiled = new THREE.Color()
  const lay = (points, tint, stained = 0) => {
    for (let i = 2; i < points.length; i++) for (const p of [points[0],points[i-1],points[i]]) {
      soiled.copy(tint).lerp(earth,stained*.55*Math.min(1,Math.max(0,1-(p.y-foot)/.45)))
      position.push(p.x,p.y,p.z); colors.push(soiled.r,soiled.g,soiled.b)
    }
  }
  // Something growing on a face: its own outline, cut off where the face ends.
  function grow({way,ring}, middle, wide, high, tint) {
    const u = v(way.y,way.z,way.x).cross(way).normalize(), w = way.clone().cross(u), spin = dice(0,6), sides = high < .02 ? 5 : 7
    let patch = Array.from({length:sides}, (_, i) => {
      const a = spin+i/sides*6.283, r = wide*dice(.72,1.12)
      return middle.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(w,Math.sin(a)*r)
    })
    for (let i = 0; patch && i < ring.length; i++) {
      const out = ring[(i+1)%ring.length].clone().sub(ring[i]).cross(way).normalize()
      patch = trim(patch,out,ring[i].dot(out))
    }
    if (!patch || expanse(patch) < wide*wide*.3) return
    if (high < .02) return lay(patch.map(p => p.addScaledVector(way,high)),tint)
    // Moss is a low cushion, no two sides of it equally light.
    const heart = middleOf(patch), top = patch.map(p => p.clone().lerp(heart,.4).addScaledVector(way,high*dice(.8,1.15)))
    patch.forEach((p, i) => {
      const k = (i+1)%patch.length
      if (p.distanceTo(patch[k]) > .03) lay([p,patch[k],top[k],top[i]],tone.copy(tint).multiplyScalar(dice(.8,.98)))
    })
    lay(top,tint)
  }
  const faces = stones.flatMap(stone => moved(stone,p => p.applyAxisAngle(up,turn).add(at)))
  const shady = []
  for (const face of faces) {
    const {way,ring,thin} = face
    // Paler where the sun gets at it, darker toward the ground.
    const lit = (1+.13*Math.max(0,way.y))*(1+.26*thin)*dice(.975,1.025)
    let rest = [[ring,1]]
    for (const [y,thick,light] of seams) rest = rest.flatMap(([part,was]) => {
      const low = foot+y*size, slope = v(.12,1,.07).normalize(), from = slope.dot(v(at.x,low,at.z)), to = from+thick*size
      const under = trim(part,slope,from), above = trim(part,slope.clone().negate(),-to)
      const inner = trim(part,slope,to)
      const band = inner && trim(inner,slope.clone().negate(),-from)
      return [[under,was],[above,was],[band,light]].filter(([points]) => points)
    })
    rest = rest.flatMap(([part,was]) => [[trim(part,up,foot+.45),was],[trim(part,v(0,-1,0),-foot-.45),was]].filter(([points]) => points))
    for (const [part,light] of rest) {
      const y = part.reduce((sum,p) => sum+p.y,0)/part.length-foot
      tone.copy(base).multiplyScalar(lit*light*(.84+.18*Math.min(1,y/(tall*size))))
      lay(part,tone,1)
    }
    if (thin) continue
    const middle = middleOf(ring)
    const area = expanse(ring)
    if (area < .05 || middle.y < foot) continue
    const somewhere = out => {
      const a = ring[Math.floor(dice(0,ring.length))], b = ring[Math.floor(dice(0,ring.length))]
      return middle.clone().lerp(a.clone().lerp(b,dice()),out)
    }
    for (let i = 0, n = way.y > -.1 ? Math.min(2,area*.6) : 0; i < n; i++) {
      const spot = somewhere(dice(.1,.8)), kind = lichens[Math.floor(dice(0,3))].clone().lerp(base,.35)
      for (let k = 0; k < 3; k++) {
        const aside = k ? v(dice(-.17,.17),dice(-.17,.17),dice(-.17,.17)).projectOnPlane(way) : v(0,0,0)
        grow(face,spot.clone().add(aside),k ? dice(.025,.06) : dice(.06,.13),.008,kind)
      }
    }
    // Level, or turned from the sun: moss starts by an edge here.
    if (area > .12 && way.y*.8-way.z*.55-way.x*.3 > .6) shady.push([somewhere(dice(.6,.9)),area])
  }
  // It spreads in cushions, over whatever edge is in the way.
  shady.sort((a,b) => b[1]-a[1])
  for (const [from,area] of shady.slice(0,5)) {
    const much = Math.min(1,.45+area*.3)*Math.sqrt(size)
    for (let i = 0; i < 4; i++) {
      const wide = much*(i ? dice(.1,.24) : .34), a = dice(0,6.28), d = i ? much*dice(.2,.52) : 0
      const middle = from.clone().add(v(Math.cos(a)*d,0,Math.sin(a)*d))
      const tint = mossy[i%3], high = dice(.02,.045)
      for (const face of faces) {
        const off = middle.dot(face.way)-face.ring[0].dot(face.way)
        if (Math.abs(off) < wide*.75) {
          const size = Math.sqrt(wide*wide-off*off)*(face.way.y < .4 && face.way.z > -.2 ? .5 : 1)
          grow(face,middle.clone().addScaledVector(face.way,-off),size,high,tint)
        }
      }
    }
  }
  return {position,colors}
}

/* Soil and moss banked up where a stone goes into the ground. */
function embed(stones, at, turn, dice, {position,colors}) {
  const tint = new THREE.Color(), up = v(0,1,0)
  for (const stone of stones) {
    const ring = cut(moved(stone,p => p.applyAxisAngle(up,turn).add(at)),up,at.y).at(-1)?.ring
    if (!ring || ring.some(p => Math.abs(p.y-at.y) > .01)) continue
    const middle = middleOf(ring), steps = []
    ring.forEach((p, i) => {
      const q = ring[(i+1)%ring.length], n = Math.max(1,Math.round(p.distanceTo(q)/.3))
      for (let k = 0; k < n; k++) steps.push(p.clone().lerp(q,k/n))
    })
    const rows = steps.map(p => {
      const out = p.clone().sub(middle).setY(0).normalize(), r = dice(.08,.24), x = p.x+out.x*r, z = p.z+out.z*r
      return [v(p.x-out.x*.07,height(p.x,p.z)+dice(.05,.17),p.z-out.z*.07),v(x,height(x,z)-.03,z)]
    })
    rows.forEach(([a,b], i) => {
      const [c,d] = rows[(i+1)%rows.length]
      tint.copy(earth).lerp(turf,dice(.25,.9))
      for (const p of [a,b,c,c,b,d]) { position.push(p.x,p.y,p.z); colors.push(tint.r,tint.g,tint.b) }
    })
  }
}

const shaped = (position, colors) => {
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  shape.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  return shape
}

/*
 * All of them. `rocks` are what stops him, the laser and the eye, one for every stone
 * that lies by itself; `pieces` is the same again with its colours, and the soil round it.
 */
export function hewn() {
  const rocks = [], pieces = []
  boulderSpots.forEach(([x,z,size], n) => {
    const kind = kinds[n], dice = thrower(kind.seed)
    const stand = (stones, x, z, turn, how, size) => {
      const at = v(x,height(x,z),z), {position,colors} = dress(stones,at,turn,how,size,dice)
      const rock = new THREE.Mesh(shaped(position,colors).translate(-at.x,-at.y,-at.z))
      rock.position.copy(at)
      rock.updateMatrixWorld()
      rocks.push(rock)
      const soil = {position:[],colors:[]}
      embed(stones,at,turn,dice,soil)
      pieces.push(shaped(position,colors),shaped(soil.position,soil.colors))
    }
    stand(hew(kind,size,dice),x,z,front,kind,size)
    for (const [right,near,big,tall] of kind.bits) {
      const bit = {tall:tall/big, sides:5, batter:.12, crown:2, tip:[dice(-1,1),dice(-1,1),dice(.1,.45)], deep:.8, color:kind.color}
      const r = big*size
      stand(hew(bit,r,dice),x+(right*Math.cos(front)+near*Math.sin(front))*size,z+(near*Math.cos(front)-right*Math.sin(front))*size,front+dice(-1,1),bit,r)
    }
  })
  return {rocks,pieces}
}
