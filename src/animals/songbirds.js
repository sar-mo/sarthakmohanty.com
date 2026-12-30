import * as THREE from 'three'
import { bank, flood, grove, height, path, pools, reclaimed, run, sand, shade, surface, tide, tread, verge, wet } from '../world/terrain.js'
import { cropped, posts, within } from '../plants/plot.js'
import { boulders } from '../plants/meadow.js'
import { roomAt } from '../world/solids.js'
import { nearing } from '../plants/near.js'
import { recall, keep } from '../keep.js'
import { finch, skin } from './finch.js'
import { nest } from './nest.js'
import { chick } from './chick.js'
import { worms } from './worms.js'

const {clamp, smoothstep} = THREE.MathUtils
const between = (a, b) => a+Math.random()*(b-a)
const chance = p => Math.random() < p
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a))
// The way toward the viewer, on the ground.
const front = .32

// What the body does when it does nothing else.
const stand = {}
const low = {pitch:.34, crouch:.5}
const upright = {pitch:.95, crouch:0, nod:-.05, tail:.05}
const down = {pitch:-.62, crouch:.42, nod:.95, tail:-.1}
const flat = {pitch:.05, tail:0}
const flared = {pitch:1.05, fan:1, tail:.45, nod:-.1}
const spring = {pitch:.85, crouch:.75, tail:.1}
const asleep = {pitch:.24, crouch:.85, fluff:.14, turn:2.5, nod:.45, tail:-.2}
const song = {pitch:1.02, crouch:.05, nod:-.5, tail:-.25}
const beg = {pitch:.12, crouch:.7, nod:-.55, beak:1, tail:.25}
const offer = {pitch:.3, crouch:.2, nod:.2}
const sunny = {pitch:.12, crouch:.95, fluff:.12, fan:1.1, beak:.45, tilt:.5, nod:-.2}
const dip = {pitch:-.55, crouch:.5, nod:.85}
const swallow = {pitch:.95, crouch:.1, nod:-.75, beak:.25}
const sat = {pitch:.12, crouch:.7, fluff:.07, tail:.32}
/* How far some solid reaches along `w` at each of some spots, seen flat along the
   other two ways, or, for a group, any of what is in it. One pass over its faces does for every spot at once, where a
   ray for each would go through the whole meadow every time. */
function extent(mesh, spots, u, v, w, most) {
  if (!mesh.geometry) {
    const each = mesh.children.map(part => extent(part,spots,u,v,w,most))
    return spots.map((_, i) => Math.max(...each.map(far => far[i])))
  }
  const at = mesh.geometry.attributes.position, index = mesh.geometry.index, all = at.array, {elements:m} = mesh.matrixWorld
  const flat = new Float32Array(at.count*3)
  for (let i = 0; i < at.count; i++) {
    const a = all[i*3], b = all[i*3+1], c = all[i*3+2]
    const x = m[0]*a+m[4]*b+m[8]*c+m[12], y = m[1]*a+m[5]*b+m[9]*c+m[13], z = m[2]*a+m[6]*b+m[10]*c+m[14]
    flat[i*3] = x*u.x+y*u.y+z*u.z; flat[i*3+1] = x*v.x+y*v.y+z*v.z; flat[i*3+2] = x*w.x+y*w.y+z*w.z
  }
  const from = spots.map(p => [p.x*u.x+p.y*u.y+p.z*u.z,p.x*v.x+p.y*v.y+p.z*v.z]), far = spots.map(() => -Infinity)
  const count = index ? index.count : at.count
  for (let i = 0; i < count; i += 3) {
    const a = (index ? index.getX(i) : i)*3, b = (index ? index.getX(i+1) : i+1)*3, c = (index ? index.getX(i+2) : i+2)*3
    const ax = flat[a], ay = flat[a+1], bx = flat[b], by = flat[b+1], cx = flat[c], cy = flat[c+1]
    const low = Math.min(ax,bx,cx), high = Math.max(ax,bx,cx), near = Math.min(ay,by,cy), off = Math.max(ay,by,cy)
    for (let k = 0; k < from.length; k++) {
      const x = from[k][0], y = from[k][1]
      if (x < low || x > high || y < near || y > off) continue
      const area = (bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
      if (!area) continue
      const s = ((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/area, t = ((bx-ax)*(y-ay)-(x-ax)*(by-ay))/area
      if (s < 0 || t < 0 || s+t > 1) continue
      const along = flat[a+2]+s*(flat[b+2]-flat[a+2])+t*(flat[c+2]-flat[a+2])
      if (along > far[k] && (most === undefined || along <= most[k])) far[k] = along
    }
  }
  return far
}

const braced = {pitch:.7, crouch:.45, nod:.35, tail:-.35, fan:.4}

/* A pair of small birds, their nest, and the worms they live on. */
// Too busy for company: startled, bathing, or with something in the beak.
const occupied = new Set(['fly','call','guard','alarm','bathe','shake','give','tug','weave','mould','brood','flee'])

export function songbirds(world) {
  const {zoo, oak, life, robot, puddles, sparks, sky, plank, scene, obstacles, wind, camera, view} = world
  const home = nest(world), bugs = worms(world)
  const sway = new THREE.Vector3(), spot = new THREE.Vector3(), ahead = new THREE.Vector3(), beak = new THREE.Vector3()
  const water = new THREE.Color(), east = new THREE.Vector3(1,0,0), south = new THREE.Vector3(0,0,1), up = new THREE.Vector3(0,1,0)
  let trust = recall('trust',0), clock = 0, still = 0, gull = null

  // Bare twigs that stand clear of the leaves, for whoever wants a view.
  const bough = skin([[0,0,.045,.045],[.2,.012,.043,.039],[.45,.03,.034,.037],[.66,.012,.032,.029],[.85,.0,.026,.027],[1.12,.05,.0,.0]],7,(x,y,z) => Math.sin(Math.atan2(x,y)*5+z*7) > .2 ? '#94765f' : y > .01 ? '#7d6252' : '#664c42')
  const sprig = skin([[0,0,.022,.022],[.2,.02,.018,.018],[.4,.0,.0,.0]],3,'#7d6050')
  const spurs = [
    {key:'nest', from:[-.2,1.72,.2], to:[-1.62,2.44,1.3]},
    {key:'top', from:[-.05,5.9,-.1], to:[.2,7.65,.25]}, {key:'west', from:[-3.3,2.95,-.3], to:[-5.05,3.95,.1]},
    {key:'east', from:[3.35,3.15,.62], to:[5.0,4.1,.8]}, {key:'south', from:[1.35,3.35,2.5], to:[2.0,4.35,4.0]}
  ].map(({key,from,to}) => {
    const root = new THREE.Group(), base = new THREE.Vector3(...from), tip = new THREE.Vector3(...to).sub(base)
    const long = tip.length(), side = zoo.part(sprig)
    root.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tip.divideScalar(long))
    const wood = zoo.part(bough)
    wood.scale.z = long/1.02
    // This one has a house on the end of it.
    if (key === 'nest') { wood.scale.x = wood.scale.y = 1.7; side.visible = false }
    side.position.set(0,.02,long*.6)
    side.rotation.set(-.7,.5,0)
    root.add(wood,side)
    zoo.add(root)
    return {key, root, base, tip, long, dip:0, fall:0, rest:root.quaternion.clone()}
  })
  oak.group.updateMatrixWorld(true)
  const onWood = (x, z, from) => {
    const at = [new THREE.Vector3(oak.base.x+x,0,oak.base.z+z)], most = [oak.base.y+from]
    const y = Math.max(...oak.trunk.map(mesh => extent(mesh,at,east,south,up,most)[0]))
    return (y > -99 ? y : most[0]-.4)-oak.base.y
  }

  /* Somewhere to be off the ground: where it is just now, and what it is. */
  const places = []
  const inTree = (key, x, z, from) => {
    const y = onWood(x,z,from)
    return {key, kind:'bough', high:true, at(out) { return oak.shift(y,out).add(oak.base).add(spot.set(x,y,z)) }}
  }
  // The first holds the nest, and that is place enough.
  for (const spur of spurs.slice(1)) places.push({key:spur.key, kind:'twig', high:true, spur, at(out) {
    out.copy(spur.tip).multiplyScalar(spur.long*.86).add(spur.base).add(oak.base)
    out.y += .02-spur.dip
    return out.add(oak.shift(spur.base.y+spur.tip.y,sway))
  }})
  const beside = [inTree('near',-1.62,.36,3.5), inTree('nearer',-1.92,.4,3.6)]
  places.push(...beside)
  const cup = {key:'nest', kind:'nest', high:true, at(out) {
    out.copy(home.at).setY(home.at.y+home.rim*1.2)
    // Once there is somebody in it, she sits across the back.
    if (young.hatched) { out.x -= Math.sin(front)*.15; out.z -= Math.cos(front)*.15 }
    return out
  }}
  // A place on the edge of the nest, on the side that stands out against the grass below.
  const rimmed = () => {
    const side = front+1.9+between(-.3,.3)
    // Further out once there is somebody in there to bump into.
    return {key:'rim', kind:'rim', high:true, face:side+Math.PI, at(out) { const far = young.hatched ? .53 : .45; return out.copy(home.at).add(sway.set(Math.sin(side)*far,home.rim-.015,Math.cos(side)*far)) }}
  }
  // Bulrush heads. A stalk dips when someone settles.
  for (const [i,one] of (world.banks?.perches ?? []).entries()) places.push({key:one.kind+i, kind:one.kind, sit:one.sit, at:out => out.copy(one.at)})
  places.push({key:'swing', kind:'swing', at:out => out.copy(plank.seat).setY(plank.seat.y+.045)})
  const crown = {key:'robot', kind:'robot', at:out => { const head = robot.head; if (!head) return out.copy(robot.at); head.updateWorldMatrix(true,false); return out.set(.24,.925,.12).applyMatrix4(head.matrixWorld) }}
  for (const [i,at] of (world.garden?.perches ?? []).slice(0,posts.length).entries()) places.push({key:'post'+i, kind:'post', at:out => out.copy(at)})
  // The scarecrow's arms and hat turn with him, and it takes a while to trust him.
  const him = world.garden?.scarecrow
  him?.perches.forEach((at,i) => places.push({key:'scarecrow'+i, kind:'scarecrow', at:out => out.copy(at)}))
  // The wrecked boat is shared with the gulls, so it goes by the name they use.
  for (const one of world.buried?.perches ?? []) if (one.kind === 'boat') places.push({key:one, kind:'boat', at:out => out.copy(one.at)})
  // The boulders, and the bigger stones along the stream.
  // One frame for how high they are, and the next for which can be seen.
  const surveys = [cover,tops]
  function tops() {
    const rocks = scene.getObjectByName('rocks')
    if (!rocks) return
    const spots = [...obstacles.filter(o => o.radius > .24).map(o => ({x:o.center.x,y:0,z:o.center.z,o})),
      ...boulders.filter(({r}) => r > .42).map(({x,z}) => ({x,y:0,z}))]
    const high = extent(rocks,spots,east,south,up)
    spots.forEach(({x,z,o}, i) => {
      const y = high[i]
      if (y < height(x,z)+.3) return
      if (o) o.top = y
      places.push({key:'rock'+i, kind:'rock', at:out => out.set(x,y,z)})
    })
  }
  // Which of them a boulder stands in front of, even by half. Nobody would see
  // who sat there. What is under its feet does not count.
  function cover() {
    const rocks = scene.getObjectByName('rocks')
    if (!rocks) return
    const still = places.filter(p => !p.high && p.kind !== 'swing')
    const right = new THREE.Vector3().crossVectors(up,view).normalize(), above = new THREE.Vector3().crossVectors(view,right)
    const seen = still.flatMap(p => { const at = p.at(new THREE.Vector3()); return [[0,.05],[-.16,.2],[.16,.2]].map(([x,y]) => at.clone().addScaledVector(right,x).addScaledVector(up,y)) })
    const nearest = extent(rocks,seen,right,above,view)
    still.forEach((p, i) => { p.hidden = [0,1,2].some(k => nearest[i*3+k] > seen[i*3+k].dot(view)+.25) })
  }
  const shown = new THREE.Vector3()
  /* Is a spot in the picture just now, with neither a rock nor the robot in front? */
  function inView(at, hidden) {
    if (hidden) return false
    if (nearing.on && at.distanceTo(nearing.camera.position) > 18) return false
    shown.copy(at).project(nearing.camera ?? camera)
    if (nearing.on && shown.z > 1) return false
    if (Math.abs(shown.x) > .86 || shown.y > .78 || shown.y < -.86) return false
    if (nearing.on) return true
    const dx = at.x-robot.at.x, dz = at.z-robot.at.z, back = -(dx*Math.sin(front)+dz*Math.cos(front))
    return back < 0 || back > 4 || Math.abs(dx*Math.cos(front)-dz*Math.sin(front)) > 1.3
  }

  const clear = (x, z, size = .16) => roomAt(obstacles,x,z,size)
  // Ground low enough to see and be seen on: the path, the litter under the tree,
  // the garden, the lawn the rabbits keep, and sand the tide does not reach.
  const bare = (x, z) => wet(x,z) > 1.02 && !life.hot(x,z) && clear(x,z) && (sand(x,z) > .7 ? sand(x,z) > .94 && height(x,z) > tide+flood.value+.5
    : verge(x,z) < -.3 && reclaimed(x,z) < .55 || shade(x,z) > .5 && Math.abs(Math.hypot(x-grove.x,z-grove.z)-2) < .6 || within(x,z) > .4 || cropped(x,z) > .7)
  /* A patch of ground around somewhere, or null. */
  function patch(around, reach, test = bare, tries = 40) {
    for (let i = 0; i < tries; i++) {
      const a = between(0,6.3), r = reach*Math.sqrt(Math.random()), x = around.x+Math.sin(a)*r, z = around.z+Math.cos(a)*r
      if (Math.hypot(x-robot.at.x,z-robot.at.z) > 2.4-trust*.9 && Math.abs(x) < 24 && Math.abs(z) < 19 && test(x,z)) return ground(x,z)
    }
    return null
  }
  const ground = (x, z, sink = 0) => ({kind:'ground', x, z, at:out => out.set(x,tread(x,z)-sink,z)})
  // The edge of a puddle or of the ford, and which way the water is.
  function shore(around, inside) {
    let best = null, far = 14
    for (const pool of [...pools,{x:path(run(0)),z:run(0),stream:true}]) {
      const d = Math.hypot(pool.x-around.x,pool.z-around.z)*between(.7,1.3)
      if (d < far) { far = d; best = pool }
    }
    if (!best) return null
    for (let i = 0; i < 20; i++) {
      let x, z
      if (best.stream) { x = between(-2.2,1.9); const s = chance(.5) ? 1 : -1; z = run(x)+s*1.35; for (let k = 0; k < 30 && bank(x,z) > (inside ? -.12 : .05); k++) z -= s*.03 }
      else { const a = between(0,6.3), q = inside ? between(.44,.62) : 1.03; x = best.x+Math.cos(a)*best.rx*q; z = best.z+Math.sin(a)*best.rz*q }
      if (!clear(x,z) || Math.hypot(x-robot.at.x,z-robot.at.z) < 2.2-trust*.8) continue
      // Leave space for both wings, with the breast turned partly into view.
      if (inside && !best.stream && i < 14) {
        const angle = Math.abs(wrap(Math.atan2(best.x-x,best.z-z)-front))
        if (angle < .55 || angle > 1.55 || verge(x,z) > -.15) continue
      }
      const place = inside && !best.stream ? {kind:'ground', x, z, at:out => out.set(x,surface(x,z)-.045,z)} : ground(x,z)
      place.key = 'bath'+Math.round(best.x)
      place.face = Math.atan2(best.x-x,best.z-z)
      return place
    }
    return null
  }

  function hatch(sex) {
    const body = finch(zoo,sex)
    const b = {
      sex, body, at:body.root.position, from:new THREE.Vector3(), to:new THREE.Vector3(), speed:new THREE.Vector3(),
      yaw:0, face:0, steps:[], step:null, age:0, plan:'', last:'', place:null, doing:'', phase:0, t:0, n:0,
      open:0, tuck:0, sit:0, beatRate:0, reach:1, bounce:0, spring:0, flick:0, flying:false,
      look:0, turn:0, nod:0, tilt:0, alert:0, nerve:0, flee:0, hop:-1, rest:0, u:0, gone:0, long:1, lift:0, side:0, fold:0, bob:0, rise:0, worm:null, bow:0, ride:0, think:Math.random()*.2,
      need:{food:between(.3,.7), drink:between(.1,.5), wash:between(.2,.6), young:.5, nest:sex === 'she' ? .8 : .5, rest:.2, sun:.2},
      // She is the builder and the careful one; he is bold and likes to be heard.
      bold:sex === 'he' ? 1 : .65
    }
    b.life = life.add({kind:'bird', at:b.at, size:.18, pace:0, doing:'', asleep:false, mood:'calm', sex, get game() { return !(b.flying || b.flee || b.asleep || !idling(b)) }, get free() { return this.game && !occupied.has(this.doing) }, reply() {
      if (!b.life.game) return 0
      // From the ground, up onto something first, to be seen. Then it stays put
      // for a while, in case there is more.
      const to = b.plan === 'answer' ? null : lookout(b), up = to ? airtime(b.at.distanceTo(to.at(spot))) : 0
      call(b,'answer',[...(to ? [fly(to)] : []),{act:'sing',n:1,soon:true},{act:'wait',time:between(5,6.5),up:true}])
      return up+2.4
    },
    // From below he may come nearer.
    bears:pace => (.85+(nearing.on ? .7 : 0)+(pace > .25 ? 1+pace*.5 : 0)-trust*.45)*(b.at.y-height(robot.at.x,robot.at.z) > 2.2 ? .35 : 1)/Math.sqrt(b.bold),
    noticed() { b.alert = Math.max(b.alert,1.2) },
    visited() { b.alert = Math.max(b.alert,1.2) },
    startled(from, force, by) {
      if (by === b.life || by === b.mate?.life && force < .3 && b.flying) return
      b.alert = Math.max(b.alert,1.2)
      if (force > .16/b.bold && !b.flying && !b.flee) { b.flee = between(.04,.3); b.threat = {x:from.x,z:from.z}; b.nerve = Math.min(1,b.nerve+force) }
    }})
    // A gull that wants the place gets it.
    b.crowded = gull => { if (!b.flying && !b.flee) { b.flee = .1; b.threat = gull.at } }
    return b
  }
  const he = hatch('he'), she = hatch('she'), pair = [he,she]
  he.mate = she
  she.mate = he

  // The little one. It decides for itself; these two only see to it that it is fed.
  const young = chick({zoo, life, robot, sparks, sky, say:world.say, home, parents:() => pair})
  // Somebody is looking in, and nobody should sit on the show.
  let guests = 0

  /* ---- Moving ---- */
  function occupy(b, place) {
    if (place.key && !life.claim(place.key,b)) return false
    if (b.place?.key && b.place.key !== place.key) life.leave(b.place.key,b)
    b.place = place
    return true
  }
  // How high it must be to pass over a spot.
  function over(x, z) {
    let y = height(x,z)
    for (const o of obstacles) if (o.top && o.gap(x,z) < .4) y = Math.max(y,o.top)
    return y+.5
  }
  function curve(b, u, out) {
    const {from,to} = b, v = 1-u, dx = to.x-from.x, dz = to.z-from.z
    const a = 3*v*v*u, c = 3*v*u*u, e = u*u*u
    out.x = from.x+dx*(a*.3+c*.72+e)-dz/b.long*b.side*(a+c)
    out.z = from.z+dz*(a*.3+c*.72+e)+dx/b.long*b.side*(a+c)
    out.y = from.y*(v*v*v+a)+to.y*(c+e)+b.lift*(a+c*.8)
    return out
  }
  function takeOff(b, s) {
    b.from.copy(b.at)
    s.to.at(b.to)
    b.long = Math.max(.3,b.from.distanceTo(b.to))
    b.side = b.long*between(-.16,.16)
    b.lift = clamp(b.long*.12,.12,1)
    b.u = b.gone = b.fold = b.bob = b.rise = 0
    b.phase = 0
    b.burst = between(.6,.9)
    for (let i = 0; i < 14; i++) {
      let ok = true
      for (let u = .15; u < .9 && ok; u += .12) {
        curve(b,u,ahead)
        if (ahead.y < over(ahead.x,ahead.z)) { b.lift += .3; ok = false }
        else if (Math.hypot(ahead.x-oak.base.x,ahead.z-oak.base.z) < .7 && ahead.y < oak.base.y+2.6) { b.side += (b.side < 0 ? -1 : 1)*.5; ok = false }
      }
      if (ok) break
    }
  }
  const acts = {
    fly:{
      start(b, s) {
        if (s.pick) s.to = s.pick()
        // Taken meanwhile: it stays put a moment and thinks again.
        if (!s.to || !occupy(b,s.to)) { s.to = null; b.steps = [wait(.6,1.5)]; return }
        takeOff(b,s)
        s.to.at(b.to)
        const turn = wrap(Math.atan2(b.to.x-b.at.x,b.to.z-b.at.z)-b.yaw)
        b.face = b.yaw+turn*.8
      },
      tick(b, dt, s) {
        const {body} = b
        if (!s.to) return true
        // A crouch and a spring, wings already opening.
        if (!b.flying) {
          body.ask(spring)
          if (b.age < (s.hurry ? .05 : .13)) return false
          b.flying = true
          b.open = .5
          if (b.on?.kind === 'swing') plank.nudge(-.22)
          if (b.on?.spur) b.on.spur.fall -= .5
          b.on?.sit?.(0)
        }
        s.to.at(b.to)
        const left = Math.max(0,b.long*(1-b.u)), done = b.gone
        const pace = Math.min(s.hurry ? 7.2 : 5.6,(s.hurry ? 2.6 : 1.7)+done*3.6,s.air ? 9 : 1+left*2.5)
        curve(b,b.u,spot)
        curve(b,Math.min(1,b.u+.02),ahead)
        const per = ahead.distanceTo(spot)/.02 || 1
        b.u = Math.min(1,b.u+pace*dt/per)
        b.gone += pace*dt
        curve(b,b.u,ahead)
        // A burst of beats, then a moment shut like a dart: the path bounds.
        const cruising = done > 1.1 && left > 1.5
        b.burst -= dt
        if (b.burst < 0) { b.fold = b.fold || !cruising ? 0 : 1; b.burst = b.fold ? between(.2,.36) : between(.32,.75) }
        if (!cruising) b.fold = 0
        if (b.fold) b.rise -= 5.5*dt
        else b.rise += (-b.bob*26-b.rise*7+(cruising ? 1.6 : 0))*dt
        b.bob += b.rise*dt
        // Whatever is left of it is gone by the time the feet touch.
        const bob = b.bob*Math.min(1,left/1.5)
        const dx = ahead.x-spot.x, dz = ahead.z-spot.z, dy = ahead.y+bob-b.at.y
        b.at.set(ahead.x,ahead.y+bob,ahead.z)
        if (dx*dx+dz*dz > 1e-7) b.face = Math.atan2(dx,dz)
        const flare = !s.air && left < .75
        const climb = clamp(dy/Math.max(.004,Math.hypot(dx,dz)),-1.2,1.2)
        body.ask(flare ? flared : flat)
        if (!flare) body.goal.pitch = .08+Math.atan(climb)*.55+(done < .5 ? .5 : 0)
        body.goal.roll = clamp(-wrap(b.face-b.yaw)*2.2,-.7,.7)
        b.wide = b.fold ? .04 : 1
        b.up = flare && left < .45 ? .1 : 1
        b.reach = flare || done < .8 ? 1.15 : .92
        b.beatRate = flare || done < .8 ? 66 : 56
        if (b.u < .999 && (s.air || left > .03)) return false
        if (s.air) return true
        land(b,s.to)
        return true
      },
      end(b) { b.flying = false }
    },
    hop:{
      start(b, s) { b.hop = -1; b.rest = between(0,.15); b.n = s.max ?? 14 },
      tick(b, dt, s) {
        const {body, at} = b
        if (b.hop >= 0) {
          b.hop += dt/b.time
          const t = Math.min(1,b.hop)
          at.lerpVectors(b.from,b.to,t)
          at.y += Math.sin(t*Math.PI)*b.arc
          body.ask(low)
          body.goal.crouch = .05
          body.goal.pitch = .5-.5*t
          if (t < 1) return false
          b.hop = -1
          b.flick = chance(.3) ? 1 : b.flick
          b.rest = chance(.18) ? between(.4,1.3) : between(.03,.17)
          b.spring = 1
          return false
        }
        idle(b,dt,low)
        const dx = s.x-at.x, dz = s.z-at.z, d = Math.hypot(dx,dz)
        if (d < (s.near ?? .1) || b.n <= 0) return true
        if ((b.rest -= dt) > 0) return false
        b.n--
        let a = Math.atan2(dx,dz)+between(-.35,.35)*Math.min(1,d), step = Math.min(d,between(.13,.27))
        for (let i = 0; i < 6; i++) {
          b.to.set(at.x+Math.sin(a)*step,0,at.z+Math.cos(a)*step)
          if (clear(b.to.x,b.to.z,.1) && (s.wade || wet(b.to.x,b.to.z) > .96)) break
          a += i%2 ? 1.2*i : -1.2*i
          if (i === 5) return true
        }
        b.to.y = tread(b.to.x,b.to.z)-(s.sink ?? 0)
        b.from.copy(at)
        b.face = a
        b.hop = 0
        b.time = .1+step*.28
        b.arc = .035+step*.22
        return false
      }
    },
    wait:{tick(b, dt, s) { idle(b,dt,s.up ? upright : s.pose ?? stand); return b.age > s.time }},
    /* Head down, once or several times, looking up between. */
    peck:{
      start(b, s) { b.n = s.n; b.t = between(.1,.4); b.phase = 0 },
      tick(b, dt, s) {
        b.t -= dt
        if (b.phase) {
          b.body.ask(down)
          b.body.goal.beak = b.t < .05 ? 1 : .2
          b.body.goal.turn = b.turn*.25
          if (b.t < 0) { b.phase = 0; b.t = chance(.55) ? between(.07,.16) : between(.35,1.3); b.need.food -= s.dry ? 0 : .018; if (--b.n <= 0) return true }
        } else { idle(b,dt,low); if (b.t < 0) { b.phase = 1; b.t = between(.1,.17); b.turn = between(-.5,.5) } }
        return false
      }
    },
    /* Listening for it with the head on one side, then the tug of war. */
    tug:{
      start(b, s) { b.phase = 0; b.t = between(.5,1.1); b.n = 2+Math.floor(between(0,3)); b.wins = chance(.74); b.face = Math.atan2(s.worm.at.x-b.at.x,s.worm.at.z-b.at.z); b.bow = 0 },
      tick(b, dt, s) {
        const {body} = b, {worm} = s
        b.t -= dt
        b.face = Math.atan2(worm.hole.x-b.at.x,worm.hole.z-b.at.z)
        if (b.phase === 0) {
          body.ask(low); body.goal.tilt = .62; body.goal.nod = .3; body.goal.turn = .35
          if (!worm.free) return lost(b)
          if (b.t < 0) { b.phase = 1; b.t = .12 }
        } else if (b.phase === 1) {
          body.ask(down); body.goal.beak = 1
          if (b.t < 0) {
            if (!worm.free) return lost(b)
            b.phase = 2; b.t = between(.35,.7); b.from.copy(b.at)
            bugs.pull(worm,body.tip(beak))
          }
        } else if (b.phase === 2) {
          // Leaning back with all its weight, a heave at a time.
          b.bow = Math.max(0,b.bow-dt*2.2)
          body.ask(braced)
          body.goal.pitch = .1+.75*b.bow+.06*Math.sin(b.age*37)
          body.goal.nod = .85-.6*b.bow
          if (b.t < 0) {
            b.bow = 1; b.flick = .5
            b.t = between(.3,.65)
            // Feet braced, it shuffles back a little each time.
            const x = b.at.x-Math.sin(b.yaw)*.1, z = b.at.z-Math.cos(b.yaw)*.1
            if (clear(x,z,.1) && wet(x,z) > .96) { b.at.set(x,tread(x,z),z); b.spring = .7 }
            if (--b.n < 0) {
              b.bounce = 1.4; b.phase = 3; b.t = .5
              if (b.wins) { bugs.lift(worm); b.worm = worm }
              else { bugs.slip(worm); b.worm = null }
              worm.who = null
            }
          }
        } else {
          // One or the other gives, and it sits back on its tail.
          body.ask(b.wins ? upright : flared); body.goal.crouch = .3; body.goal.fan = .8
          b.wide = b.t > .25 ? .5 : 0
          if (b.t < 0) { b.wide = 0; if (!b.wins) { b.steps.unshift({act:'peck',n:2,dry:true},{act:'wait',time:.8,pose:low}); b.need.food += .05 } return true }
        }
        return false
      },
      end(b, s) { b.wide = 0; if (s.worm.state === 'held') bugs.slip(s.worm); if (s.worm.who === b) s.worm.who = null }
    },
    gulp:{
      start(b) { b.t = between(.5,.9); b.phase = 0 },
      tick(b, dt) {
        b.t -= dt
        if (!b.worm) return true
        if (!b.phase) { b.body.ask(low); b.body.goal.nod = .3; b.body.goal.turn = .4*Math.sin(b.age*26); b.worm.swing = 1; if (b.t < 0) { b.phase = 1; b.t = .55; bugs.eat(b.worm) } return false }
        b.body.ask(swallow)
        b.body.goal.beak = .5+.5*Math.sin(b.age*20)
        if (b.t > 0) return false
        b.worm = null
        b.need.food -= .5
        return true
      }
    },
    /* Beak to beak. She shivers her wings for it. */
    give:{
      start(b) { b.t = 1.5; b.phase = 0; call(b.mate,'fed',[{act:'beg',time:2.4}]) },
      tick(b, dt) {
        const {mate} = b
        b.t -= dt
        if (mate.flying || b.at.distanceTo(mate.at) > .6) { b.steps.unshift({act:'gulp'}); return true }
        b.face = Math.atan2(mate.at.x-b.at.x,mate.at.z-b.at.z)
        b.body.ask(offer)
        if (b.t < .55) { b.body.goal.pitch = -.05; b.body.goal.nod = mate.sit > .4 ? .7 : .25 }
        if (b.t < .3 && !b.phase) { b.phase = 1; if (b.worm) { bugs.eat(b.worm); mate.worm = b.worm; b.worm = null } mate.need.food -= .5 }
        if (b.t > -.25) return false
        mate.worm = null
        return true
      }
    },
    beg:{
      start(b) { b.wide = .3 },
      tick(b, dt, s) {
        const {mate} = b
        b.face = Math.atan2(mate.at.x-b.at.x,mate.at.z-b.at.z)
        b.body.ask(b.worm && b.age > 1.5 ? swallow : beg)
        b.wide = b.sit > .4 ? .16 : .3; b.reach = .16; b.beatRate = 82
        return b.age > s.time
      },
      end(b) { b.wide = 0; b.worm = null }
    },
    /* Down that enormous mouth. */
    feed:{
      start(b) { b.t = 1.35; b.phase = 0; young.hungry() },
      tick(b, dt) {
        b.t -= dt
        b.face = Math.atan2(home.at.x-b.at.x,home.at.z-b.at.z)
        b.body.ask(offer)
        if (b.t < .6) { b.body.goal.pitch = -.3; b.body.goal.nod = .85+.12*Math.sin(b.age*32) }
        if (b.t < .3 && !b.phase) { b.phase = 1; if (b.worm) bugs.eat(b.worm); b.worm = null; young.fed() }
        return b.t < -.3
      }
    },
    drink:{
      start(b, s) { b.n = 2+Math.floor(between(0,3)); b.phase = 0; b.t = .4; b.face = s.face },
      tick(b, dt, s) {
        b.t -= dt
        b.face = s.face
        if (b.phase === 0) { idle(b,dt,low); if (b.t < 0) { b.phase = 1; b.t = .42 } }
        else if (b.phase === 1) {
          b.body.ask(dip)
          if (b.t < .28 && !b.wetted) { b.wetted = true; b.body.tip(beak); puddles.push(beak.x+Math.sin(b.yaw)*.05,beak.z+Math.cos(b.yaw)*.05,.05,.3) }
          if (b.t < 0) { b.phase = 2; b.t = between(.55,.85); b.wetted = false }
        } else {
          // It has to tip its head back to get it down.
          b.body.ask(swallow)
          if (b.t < 0) { b.need.drink -= .3; b.phase = 0; b.t = between(.2,.9); if (--b.n <= 0) { b.need.drink = Math.min(0,b.need.drink); return true } }
        }
        return false
      }
    },
    bathe:{
      start(b, s) { b.t = between(.4,.8); b.phase = 0; b.n = 4+Math.floor(between(0,4)); b.due = 0; water.copy(sky.direct.value).multiplyScalar(.28).add(sky.ambient.value).multiplyScalar(1.1) },
      tick(b, dt) {
        b.t -= dt
        if (b.phase) {
          // Down on its breast, ducking its head and beating the water up over its back.
          b.body.ask(low)
          b.body.goal.crouch = 1
          b.body.goal.pitch = -.12+.3*Math.sin(b.age*13)
          b.body.goal.nod = .5*Math.sin(b.age*13+1)
          b.body.goal.roll = .28*Math.sin(b.age*21)
          b.body.goal.fluff = .16; b.body.goal.fan = .7
          b.wide = .52; b.reach = .45; b.beatRate = 74
          if ((b.due -= dt) < 0) {
            // A pair of short fans from the wings, strongest on the low side.
            b.due += .115
            for (let side = -1; side <= 1; side += 2) {
              const a = b.yaw+side*between(1.3,2), dx = Math.sin(a), dz = Math.cos(a)
              const x = b.at.x+dx*.19, z = b.at.z+dz*.19
              const out = between(.65,1.4), up = between(2.2,3.2)+side*b.body.goal.roll
              sparks.droplet(x,b.at.y+.1,z,dx*out,up,dz*out,water,.85,between(.05,.082))
            }
            if (chance(.6)) puddles.push(b.at.x,b.at.z,.16,.72)
          }
          if (b.t < 0) { b.phase = 0; b.wide = 0; b.t = between(.25,1.1); if (--b.n <= 0) return true }
        } else { idle(b,dt,low); b.body.goal.fluff = .06; if (b.t < 0) { b.phase = 1; b.due = 0; b.t = between(.5,1.2) } }
        return false
      },
      end(b) { b.wide = 0; b.need.wash = 0; b.damp = 1; b.mate.need.wash += .22 }
    },
    /* Fluffed right up, and shaken from the head back. */
    shake:{tick(b, dt) {
      b.body.ask(stand)
      b.body.goal.fluff = .2
      if (b.age > .25 && b.age < .95) {
        b.body.goal.roll = .5*Math.sin(b.age*58)
        b.body.goal.tilt = .6*Math.sin(b.age*58+1)
        b.body.goal.tail = .3*Math.sin(b.age*50)
        b.wide = .22; b.reach = .5; b.beatRate = 80
        if (b.damp && chance(dt*36)) { const a = between(0,6.3); sparks.droplet(b.at.x,b.at.y+.14,b.at.z,Math.sin(a),between(.4,1.1),Math.cos(a),water,.6,.04) }
      } else b.wide = 0
      return b.age > 1.5
    }, end(b) { b.wide = 0; b.damp = 0 }},
    /* Beak through the breast, then a wing, then along the tail. */
    preen:{
      start(b) { b.t = 0; b.phase = 0; b.n = 2+Math.floor(between(0,3)) },
      tick(b, dt) {
        b.t -= dt
        if (b.t < 0) { b.phase = 1+Math.floor(between(0,4)); b.t = between(.7,1.8); if (--b.n < 0) return true }
        const {body} = b, nibble = Math.sin(b.age*30)
        body.ask(stand)
        body.goal.fluff = .07
        if (b.phase === 1) { body.goal.nod = 1.05+.09*nibble; body.goal.turn = .25; body.goal.pitch = .75 }
        else if (b.phase === 2) { body.goal.turn = 2.1; body.goal.nod = .62+.08*nibble; b.wide = .14 }
        else if (b.phase === 3) { body.goal.turn = -2.2; body.goal.nod = .5+.08*nibble; body.goal.fan = .8; body.goal.tail = .3 }
        else idle(b,dt,stand)
        if (b.phase !== 2) b.wide = 0
        return false
      },
      end(b) { b.wide = 0 }
    },
    /* One wing and one leg out behind it, slowly. */
    stretch:{tick(b) { b.body.ask(flat); b.body.goal.pitch = .15; b.body.goal.fan = .9; b.body.goal.nod = -.1; b.wide = smoothstep(b.age,.1,.7)*(1-smoothstep(b.age,1.3,1.9))*.75; b.reach = 0; return b.age > 2 }, end(b) { b.wide = 0; b.reach = 1 }},
    wipe:{tick(b) { b.body.ask(down); b.body.goal.pitch = -.1; b.body.goal.turn = .7*Math.sin(b.age*15); b.body.goal.roll = .2*Math.sin(b.age*15); return b.age > .85 }},
    /* Flat out in the sun with everything open, too warm to care. */
    sun:{tick(b, dt, s) {
      b.body.ask(sunny)
      b.body.goal.tilt = .5*Math.sin(b.age*.35+1)
      b.wide = .72*smoothstep(b.age,.3,1.6); b.reach = .06; b.beatRate = 1.3
      return b.age > s.time || b.alert > 0
    }, end(b) { b.wide = 0; b.reach = 1; b.need.sun = 0 }},
    sing:{
      start(b, s) { b.n = s.n; b.phase = 0; b.t = s.soon ? .15 : .6 },
      tick(b, dt) {
        b.t -= dt
        if (b.phase) {
          b.body.ask(song)
          const run = 1-b.t/b.span
          // It starts slowly, runs downhill and ends with a flourish.
          b.body.goal.beak = .35+.65*Math.abs(Math.sin(run*run*46+run*14))
          b.body.goal.nod = -.5+.1*Math.sin(b.age*22)
          b.body.goal.fluff = .15
          b.body.goal.tail = -.25+.07*Math.sin(b.age*44)
          // The whole of it goes into the song: rocking from side to side, with
          // its wings shivering open for the last of it. That is what shows from afar.
          b.body.goal.roll = .2*Math.sin(b.age*7)
          b.wide = run > .62 && run < .93 ? .42 : 0
          b.reach = .3; b.beatRate = 46
          if (b.t < 0) { b.phase = 0; b.wide = 0; b.flick = 1; b.t = between(.9,2); if (--b.n <= 0) return true }
        } else {
          idle(b,dt,upright)
          if (b.t < 0) {
            b.phase = 1; b.span = b.t = between(1.7,2.2)
            // Breast toward the viewer, a little to one side or the other.
            if (b.place?.kind !== 'robot') b.face = front+(wrap(b.yaw-front) < 0 ? -1 : 1)*between(.6,1.05)
            b.bounce = .8
          }
        }
        return false
      },
      end(b) { b.wide = 0; b.reach = 1 }
    },
    /* A sharp note and a flick of the tail; everyone small keeps still. */
    alarm:{
      start(b, s) { b.n = s.n; b.t = .1 },
      tick(b, dt) {
        idle(b,dt,upright)
        b.t -= dt
        if (b.t < .1) { b.body.goal.beak = 1; b.body.goal.nod = -.2 }
        if (b.t < 0) { b.flick = 1.3; b.spring = .5; b.t = between(.45,1.1); life.startle(b.at,7,b.life,.15); if (--b.n <= 0) return true }
        return false
      }
    },
    /* Tugging at something dry until it comes away. */
    gather:{
      start(b) { b.n = 2+Math.floor(between(0,3)); b.t = .3; b.phase = 0 },
      tick(b, dt, s) {
        b.t -= dt
        b.body.ask(down)
        if (b.phase % 2) { b.body.goal.pitch = -.2+.1*Math.sin(b.age*30); b.body.goal.nod = .7 }
        if (b.t < 0) {
          b.t = between(.16,.4)
          if (++b.phase > b.n*2) { if (s.hay) him.straw(); b.body.hold(s.what); b.bounce = .7; return true }
        }
        return false
      }
    },
    /* Pushed into the ring and worked in with a trembling beak. */
    weave:{
      start(b) { b.t = between(1.6,2.8); b.phase = 0; b.sit = 0 },
      tick(b, dt) {
        b.t -= dt
        b.face = b.on.face ?? b.face
        b.body.ask(down)
        const poke = Math.sin(b.age*8)
        b.body.goal.pitch = -.25+.14*poke
        b.body.goal.nod = .62+.12*Math.sin(b.age*41)
        b.body.goal.turn = .35*Math.sin(b.age*2.3)
        if (b.age > .8 && !b.phase) {
          b.phase = 1
          if (b.body.holding) { home.add(b.body.tip(beak)); b.body.hold(null);  }
        }
        if (chance(dt*4)) home.press(.16)
        return b.t < 0
      }
    },
    /* That one will not do. Out it comes. */
    pluck:{tick(b, dt) {
      b.face = b.on.face ?? b.face
      b.body.ask(down)
      b.body.goal.pitch = -.2+.12*Math.sin(b.age*24)
      if (chance(dt*5)) home.press(.2)
      if (b.age < .9) return false
      if (!home.undo()) b.steps.length = 0
      else b.body.hold('twig')
      b.bounce = .5
      return true
    }},
    /* Turning round and round on her breast until it fits her. */
    mould:{
      start(b, s) { b.n = s.n ?? 7; b.t = 0; b.way = chance(.5) ? 1 : -1; b.wide = .1 },
      tick(b, dt) {
        b.t -= dt
        if (b.t < 0) { if (--b.n < 0) return true; b.t = between(.35,.7); b.face += b.way*between(.4,.9); home.press(.5); b.spring = .8; if (chance(.15)) b.way *= -1 }
        b.body.ask(sat)
        b.body.goal.pitch = -.08+.08*Math.sin(b.age*19)
        b.body.goal.tail = .5
        return false
      },
      end(b) { b.wide = 0 }
    },
    brood:{
      start(b, s) { b.t = between(3,6) },
      tick(b, dt, s) {
        idle(b,dt,sat)
        if ((b.t -= dt) < 0 && !young.hatched) { b.t = 9; b.steps.unshift({act:'mould',n:1+Math.floor(between(0,3))},{...s,time:s.time-b.age}); return true }
        return b.age > s.time || guests > 0
      }
    },
    sleep:{tick(b, dt) {
      b.body.ask(asleep)
      b.body.goal.fluff = .13+.025*Math.sin(b.age*1.6)
      // Now and then one eye, and back under.
      if (b.alert > 0) idle(b,dt,sat)
      b.life.asleep = b.alert <= 0
      return life.now.night < .4 && b.age > 6
    }, end(b) { b.life.asleep = false }},
    /* One watches while the other has its head under. */
    guard:{tick(b, dt) {
      if (b.mate.plan !== 'bathe' && b.age > 1) return true
      if (b.age > 3 && chance(dt*.5)) { b.steps.unshift({act:chance(.5) ? 'alarm' : 'wipe',n:1},{act:'guard'}); return true }
      idle(b,dt,upright)
      return false
    }},
    drop:{tick(b) { b.body.hold(null); return true }},
    call:{tick(b, dt, s) { s.run(b); return true }}
  }
  const lost = b => { b.steps.unshift({act:'peck',n:1,dry:true},{act:'wait',time:1.2,pose:low}); return true }
  function land(b, to) {
    to.at(b.at)
    b.spring = 1.5
    b.flick = 1.2
    b.fold = 0
    b.wide = 0
    b.up = 0
    b.on = to
    if (to.spur) to.spur.fall += 1.1
    to.sit?.(.3,b.at.x > b.from.x ? .7 : -.7,.2)
    if (to.kind === 'swing') plank.nudge(.42)
    if (to.kind === 'rim' || to.kind === 'nest') home.press(.5)
    // Side on is how a bird is best seen, and how it likes to sit.
    if (to.face !== undefined || to.high || to.kind === 'post' || to.kind === 'rock') b.face = to.face !== undefined ? to.face : to === cup && young.hatched ? front+(chance(.5) ? 1.45 : -1.6) : front+(chance(.5) ? 1 : -1)*between(.5,1.9)
  }

  /* Eyes and head: quick glances, held for a moment, at whatever matters. */
  function idle(b, dt, pose) {
    b.look -= dt
    if (b.look < 0) {
      b.look = .2+between(0,1.05)**2
      b.tilt = chance(.28) ? between(-.6,.6) : 0
      b.nod = between(-.15,.18)
      const other = chance(.5) ? null : chance(.45) ? b.mate.life : chance(.5) ? {at:robot.at} : life.near(b.at,7,null,b.life,({shown = true}) => shown)
      const want = other ? wrap(Math.atan2(other.at.x-b.at.x,other.at.z-b.at.z)-b.yaw) : between(-1.5,1.5)
      b.turn = clamp(want,-1.45,1.45)
      // To look further round it turns with a little hop.
      if (Math.abs(want) > 1.5 && chance(.4) && b.sit < .3 && b.place?.kind !== 'rim') { b.face = b.yaw+want*.7; b.bounce = Math.max(b.bounce,.5) }
      if (chance(.16)) b.flick = 1
    }
    b.body.ask(pose)
    if (pose === stand && b.place?.high && life.now.night > .3) b.body.goal.fluff = .06
    b.body.goal.turn = b.turn
    b.body.goal.tilt = b.tilt
    b.body.goal.nod = (pose.nod ?? 0)+b.nod
  }

  /* ---- Deciding ---- */
  const fly = (to, more) => ({act:'fly',to,...more})
  const wait = (a, b, pose) => ({act:'wait',time:between(a,b),pose})
  const call = (b, plan, steps) => { drop(b); b.plan = plan; b.steps = steps }
  function perch(b, want, around = b.at, reach = 15) {
    let best = null, most = -99
    for (const place of places) {
      if (place.hidden || place.kind === 'scarecrow' && chance(him.fear*.9) || place === b.place || life.holder(place.key) && life.holder(place.key) !== b) continue
      place.at(spot)
      const d = Math.hypot(spot.x-around.x,spot.z-around.z), near = Math.hypot(spot.x-robot.at.x,spot.z-robot.at.z)
      if (d > reach || !place.high && near < 2.6-trust || want && !want(place,spot) || !roomy(b,place)) continue
      const score = between(0,6)-d*.3-(near > 9 ? 2 : 0)-(place === b.before ? 4 : 0)+(inView(spot,place.hidden) ? 2.5 : 0)
      if (score > most) { most = score; best = place }
    }
    if (best) b.before = best
    return best
  }
  // Not right beside the other one, beside a fire, or under a gull's nose. `spot` is there.
  function roomy(b, place) {
    if (place.high) return true
    const {x,y,z} = spot, on = b.mate.place
    if (on && on.kind !== 'ground' && on.at(ahead).distanceToSquared(spot) < .16) return false
    return !life.hot(x,z) && !(place.kind === 'boat' && life.near({x,y,z},4,['gull']))
  }
  /* Where to answer him from: the nearest thing to stand on that is in the picture
     and still low enough for him to look at. Failing that, open ground. Null if it
     is well placed already. */
  function lookout(b) {
    const {at} = b, up = b.place && b.place.kind !== 'ground'
    if (up && inView(at,b.place.hidden)) return null
    let best = null, most = 6.5
    for (const place of places) {
      if (place.high || place.hidden || place === b.place || place.kind === 'scarecrow' && him.fear > .5 || life.holder(place.key) && life.holder(place.key) !== b) continue
      place.at(spot)
      const d = Math.hypot(spot.x-at.x,spot.z-at.z), near = Math.hypot(spot.x-robot.at.x,spot.z-robot.at.z)
      const far = d+.35*Math.abs(near-3.6)
      if (far >= most || near < 2.4 || near > 6.5 || spot.y-height(spot.x,spot.z) > 1.35 || !inView(spot) || !roomy(b,place)) continue
      most = far; best = place
    }
    if (best || up || bare(at.x,at.z) && inView(at)) return best
    return patch(at,3,(x,z) => bare(x,z) && inView(spot.set(x,tread(x,z),z)),24)
  }
  // About how long a flight takes, from the spring to the landing.
  function airtime(d) {
    let t = .2
    for (let gone = 0; gone < d*1.1-.03; t += .04) gone += Math.min(5.6,1.7+gone*3.6,1+(d*1.1-gone)*2.5)*.04
    return t
  }
  // They keep each other in sight, and are drawn a little to the robot.
  const about = b => Math.hypot(b.at.x-b.mate.at.x,b.at.z-b.mate.at.z) > 6 && chance(.7) ? b.mate.at : chance(.55) && Math.hypot(robot.at.x-grove.x,robot.at.z-grove.z) < 17 ? robot.at : b.at
  // Across the view, so that what is between two things can be seen.
  const sideOn = (at, x, z) => Math.abs(Math.sin(Math.atan2(x-at.x,z-at.z)-front)) > .8
  const small = b => chance(.28) ? [{act:'preen'}] : chance(.4) ? [{act:'wipe'},wait(.6,2)] : chance(.35) ? [{act:'stretch'},wait(.5,2)] : []

  const plans = {
    forage(b) {
      const to = patch(about(b),6)
      if (!to) return null
      const list = [fly(to),wait(.4,1.2,low)]
      for (let i = 0, x = to.x, z = to.z; i < 2+between(0,3); i++) {
        const nx = x+between(-.8,.8), nz = z+between(-.8,.8)
        if (bare(nx,nz)) { x = nx; z = nz }
        list.push({act:'hop',x,z},{act:'peck',n:1+Math.floor(between(0,4))},wait(.2,1.2,low))
      }
      return list
    },
    worm(b) {
      const worm = bugs.nearest(b.at,13)
      if (!worm || Math.hypot(worm.hole.x-robot.at.x,worm.hole.z-robot.at.z) < 1.9-trust*.7) return null
      const to = patch(worm.hole,1.1,(x,z) => wet(x,z) > 1.02 && clear(x,z) && Math.hypot(x-worm.hole.x,z-worm.hole.z) > .5 && sideOn(worm.hole,x,z),40)
      if (!to) return null
      worm.who = b
      return [fly(to),wait(.3,.9,low),{act:'hop',x:worm.hole.x,z:worm.hole.z,near:.36,max:9},{act:'tug',worm},{act:'call',run:prize}]
    },
    drink(b) { const to = shore(about(b)); return to && [fly(to),wait(.3,1),{act:'drink',face:to.face},wait(.4,1.5)] },
    bathe(b) {
      const to = shore(about(b),true)
      if (!to) return null
      const look = perch(b.mate,p => p.kind !== 'nest' && p.kind !== 'robot',to,9)
      if (look && !b.mate.flying && !busy(b.mate)) call(b.mate,'guard',[wait(.2,.9),fly(look),{act:'guard'}])
      return [fly(to),wait(.5,1.2,low),{act:'bathe'},{act:'fly',pick:() => perch(b,p => ['rock','post','twig'].includes(p.kind),b.at,12) ?? beside[0]},{act:'shake'},{act:'preen'},{act:'shake'}]
    },
    perch(b) { const to = perch(b,p => p.kind !== 'bough',about(b)); return to && [fly(to),wait(.7,1.8),...small(b),wait(.6,2),...(chance(.4) ? small(b) : [])] },
    ride(b) { return still > 25 && robot.head && !life.holder('robot') ? [fly(crown),wait(1,2.5),{act:'preen'},wait(1,2.5),{act:'peck',n:2,dry:true},...small(b),{act:'sing',n:1}] : null },
    sun(b) { const to = perch(b,p => p.kind === 'rock',about(b),12) ?? patch(about(b),5); return to && [fly(to),wait(.6,1.5),{act:'sun',time:between(5,8)},{act:'shake'},wait(.5,2)] },
    // Where he can be seen as well as heard, or else from the very top of the tree.
    sing(b) { return [fly(perch(b,(p,at) => p.kind !== 'bough' && inView(at,p.hidden),robot.at,10) ?? places[0]),wait(.6,1.6),{act:'sing',n:life.now.dawn > .3 ? 4 : 2},wait(.5,2)] },
    build(b) {
      const straw = home.count > 8 && chance(.7), hay = places.find(p => p.kind === 'scarecrow')
      const from = straw && hay && him.straws && chance(.4) && Math.hypot(hay.at(spot).x-robot.at.x,spot.z-robot.at.z) > 2 ? hay
        : patch(straw ? about(b) : grove,straw ? 7 : 4,straw ? (x,z) => wet(x,z) > 1.02 && clear(x,z) && Math.abs(verge(x,z)+.25) < .2 : bare)
      if (!from) return null
      const list = [fly(from),wait(.4,1.1,low)]
      if (from.kind === 'ground') list.push({act:'hop',x:from.x+between(-.4,.4),z:from.z+between(-.4,.4)})
      list.push({act:'gather',what:straw ? 'grass' : 'twig',hay:from === hay},wait(.3,.9),{act:'fly',pick:rimmed},wait(.3,.8),{act:'weave'})
      if (b === she && home.count > 11 && chance(.55)) list.push(fly(cup),{act:'mould'})
      if (b === he) list.push({act:'call',run:judged})
      return [...list,wait(.5,2)]
    },
    // Nobody turns round and round with a little one underfoot.
    brood() { return [fly(cup),wait(.4,1,sat),...(young.hatched ? [] : [{act:'mould',n:4}]),{act:'brood',time:between(24,50)},{act:'stretch'}] },
    // Something small in the beak, for somebody with a big one.
    feed(b) {
      const to = patch(Math.hypot(robot.at.x-grove.x,robot.at.z-grove.z) < 9 ? grove : about(b),6)
      return to && [fly(to),wait(.3,.9,low),{act:'peck',n:2},{act:'hop',x:to.x+between(-.6,.6),z:to.z+between(-.6,.6)},{act:'peck',n:2},{act:'fly',pick:rimmed},wait(.15,.4),{act:'feed'},wait(.8,2)]
    },
    roost(b) { return [fly(b === she ? cup : b === he ? beside[0] : beside[1]),wait(1,4),{act:'preen'},{act:'sleep'}] }
  }
  // What to do with a worm: some of them are for her.
  function prize(b) {
    if (!b.worm) return
    if (young.idle && !guests && chance(.7)) { b.steps.push({act:'fly',pick:rimmed},wait(.15,.4),{act:'feed'},wait(.8,2)); return }
    const {mate} = b, brooding = mate.place?.key === 'nest', on = mate.place
    if (b === he && !mate.flying && (brooding || chance(.5)) && (brooding || on?.kind === 'ground')) {
      const a = front+(chance(.5) ? 1 : -1)*between(1.2,1.9)
      const to = brooding ? rimmed() : ground(mate.at.x+Math.sin(a)*.36,mate.at.z+Math.cos(a)*.36)
      if (brooding || clear(to.x,to.z) && wet(to.x,to.z) > 1) { b.plan = 'court'; if (!brooding) call(mate,'waiting',[wait(6,8)]); b.steps.push(fly(to),{act:'give'},wait(.5,1.5)); return }
    }
    b.steps.push({act:'gulp'},{act:'wipe'},wait(.3,1.5))
  }
  // She has her own idea of where his sticks should go.
  function judged(b) {
    const {mate} = b
    if (home.count < 9 || home.done || busy(mate) || !chance(.45)) return
    b.steps.length = 0
    b.steps.push({act:'fly',to:beside[0]},wait(1.5,2.5),{act:'preen'},wait(1,3))
    call(mate,'mend',[wait(.6,1.2),{act:'fly',pick:rimmed},wait(.5,1),{act:'pluck'},wait(.7,1.3),{act:'hop',x:0,z:0,max:0},{act:'weave'},fly(cup),{act:'mould',n:4},wait(.5,2,sat)])
  }
  const busy = b => ['answer','attend','bathe','court','fed','mend','flee','mob','worm'].includes(b.plan) || Boolean(b.worm) || Boolean(b.body.holding)

  // Nothing it could not leave: not with its beak full, or in the middle of a bath,
  // a tug of war or the nest.
  const idling = b => !b.worm && !b.body.holding && !['tug','bathe','gather','give','beg'].includes(b.step?.act) &&
    !['brood','court','fed','mend','mob','flee','roost'].includes(b.plan) && !['robot','nest','rim'].includes(b.place?.key)
  // He is coming over to play. It keeps to where it is, one eye on him, to see
  // what he wants, instead of going off just as he gets there.
  const courted = b => robot.mind?.beside === b.at && idling(b) && !['answer','attend'].includes(b.plan)
  function attend(b) {
    letGo(b)
    b.plan = 'attend'
    b.steps = [b.place?.kind === 'ground' && chance(.6) ? {act:'peck',n:1+Math.floor(between(0,2))} : wait(.8,1.8)]
  }

  const weights = {forage:0, worm:0, drink:0, bathe:0, perch:0, ride:0, sun:0, sing:0, build:0, brood:0, feed:0}
  function decide(b) {
    const {need} = b, {night, dawn, hour} = life.now, rain = life.weather.rain.value, w = weights
    if (b.body.holding) { b.plan = 'build'; b.steps = [{act:'fly',pick:rimmed},{act:'weave'},wait(.5,1.5)]; return }
    if (b.worm) { b.steps = [{act:'gulp'}]; return }
    if (robot.mind?.beside === b.at && b.plan !== 'flee') { attend(b); return }
    if (night > .5 || rain > .4) { if (night > .5 || !b.place?.high) { b.plan = 'roost'; b.steps = night > .5 ? plans.roost(b) : [fly(perch(b,p => p.kind === 'bough') ?? cup),wait(10,20,sat)]; return }
      // Up under the leaves already, and staying there.
      b.plan = 'roost'; b.steps = [wait(6,12,sat)]; return }
    const wary = 1-b.nerve*.85
    w.forage = (.7+need.food)*wary
    w.worm = (.8+2.4*need.food)*wary
    // Rain brings the worms up, and leaves a bath in every hollow.
    const after = rain < .05 ? life.weather.wet.value : 0
    w.worm *= 1+2.5*after
    w.drink = need.drink > .5 ? 2.2*need.drink*wary : 0
    w.bathe = need.wash > .6-.35*after && b.mate.plan !== 'bathe' && hour > 7 && hour < 19.5 ? (2+2*after)*need.wash*wary : 0
    w.perch = 1.1+b.nerve*3
    w.ride = still > 25 ? .5+trust+b.bold*.4 : 0
    w.sun = need.sun > .6 && hour > 8.5 && hour < 17 ? 1.2*need.sun*wary : 0
    w.sing = b === he ? (dawn > .3 ? 3.5 : hour > 16 && hour < 19 ? 1.2 : .8) : 0
    w.build = !home.done ? 2.6*need.nest : 0
    w.brood = b === she && !guests ? (home.done ? 3 : 1.1)*need.nest : 0
    w.feed = young.idle && !guests ? 2.6*need.young : 0
    if (guests) w.build = 0
    if (b.last) w[b.last] *= .12
    for (let i = 0; i < 5; i++) {
      let pick = 0
      for (const name in w) pick += w[name]
      pick *= Math.random()
      let name = 'perch'
      for (const each in w) if ((pick -= w[each]) < 0) { name = each; break }
      const steps = plans[name](b)
      if (!steps) { w[name] = 0; continue }
      b.plan = b.last = name
      b.steps = steps
      if (name === 'build') need.nest = b === she ? .1 : 0
      if (name === 'brood') need.nest = -.15
      if (name === 'feed') need.young = b.mate.need.young *= .3
      return
    }
    b.steps = [wait(1,3)]
  }

  // A worm it was on its way to is anybody's again.
  const letGo = b => { for (const {worm} of b.steps) if (worm?.who === b) worm.who = null }
  /* Give up whatever it is at. */
  function drop(b) {
    // Still crouching for the spring: it has not left yet.
    if (b.step?.act === 'fly' && !b.flying && b.on && b.place !== b.on) occupy(b,b.on)
    letGo(b)
    if (b.step) acts[b.step.act].end?.(b,b.step)
    b.step = null
    b.steps.length = 0
    b.wide = 0
    b.hop = -1
    if (b.worm && b.worm.state === 'carried') bugs.eat(b.worm)
    b.worm = null
  }
  function flush(b) {
    const {threat} = b
    drop(b)
    b.flee = 0
    b.plan = 'flee'
    b.last = ''
    b.alert = 3
    let best = beside[0], most = -99
    for (const place of places) {
      const who = life.holder(place.key)
      if (who && who !== b || place === b.place || place.kind === 'swing') continue
      place.at(spot)
      const score = Math.min(9,Math.hypot(spot.x-threat.x,spot.z-threat.z))-.45*spot.distanceTo(b.at)+(place.high ? 2 : 0)+between(0,2)-(roomy(b,place) ? 0 : 9)
      if (score > most) { most = score; best = place }
    }
    b.steps = [fly(best,{hurry:true}),...(chance(.6*b.bold) ? [{act:'alarm',n:3+Math.floor(between(0,4))}] : []),wait(1.5,3.5,upright),{act:'alarm',n:2},wait(.8,2,upright)]
    if (b.body.holding && chance(.5)) b.body.hold(null)
    // The clap of wings is a warning too.
    life.startle(b.at,5,b.life,.14)
  }
  /* A gull has no business near a nest. They go at it in turns from above. */
  function mob(b) {
    const {at} = gull, pass = side => ({kind:'air', at:out => out.set(at.x+side*1.3,Math.max(at.y+.7,over(at.x,at.z)-.1),at.z+.5*side)})
    const above = {kind:'air', at:out => out.set(at.x,at.y+.42,at.z)}
    call(b,'mob',[])
    for (let i = 0; i < 3; i++) b.steps.push(fly(pass(i%2 ? 1 : -1),{air:true,hurry:true}),fly(above,{air:true,hurry:true}),{act:'call',run:() => gull?.startled?.(b.at,.35,b.life)})
    b.steps.push({act:'fly',pick:() => perch(b,p => p.high)},{act:'alarm',n:4},wait(2,4,upright))
  }

  let started = false
  function begin() {
    started = true
    for (const [b,place] of [[he,places[0]],[she,beside[0]]]) {
      occupy(b,place)
      place.at(b.at)
      b.on = place
      b.face = b.yaw = front+(b === he ? 1.1 : -1.2)
      b.steps = life.now.night > .5 ? plans.roost(b).slice(-1) : [wait(b === he ? 5 : 1.5,b === he ? 9 : 3)]
    }
    if (life.now.night <= .5 && !home.done) she.plan = 'perch', she.need.nest = 1.5
  }
  function sense(b) {
    const {at, need} = b, d = Math.hypot(at.x-robot.at.x,at.z-robot.at.z), {pace} = robot
    const every = .2
    need.food += every/110; need.drink += every/150; need.wash += every/230; need.nest += every/(home.done ? 60 : 45); need.sun += every/260; need.young += every/40
    b.nerve = Math.max(0,b.nerve-every/22)
    // It gets used to a robot that means no harm.
    if (d < 5 && pace < 1 && !b.nerve) { trust = Math.min(1,trust+every*.0009); if (chance(.01)) keep('trust',+trust.toFixed(3)) }
    const comfort = b.life.bears(pace)
    const riding = b.place?.key === 'robot'
    if (b.flying) return
    if (riding ? pace > .12 || still < 1 : d < comfort) { b.threat = robot.at; flush(b); return }
    if (d < comfort*1.7 && pace > .2) {
      b.alert = Math.max(b.alert,.6)
      // It has seen him, and makes room before it comes to flying: a few hops out of his way.
      if (b.place?.kind === 'ground' && pace < 2.9 && b.hop < 0 && !b.worm && clock > (b.aside ?? 0) && ['wait','peck','hop'].includes(b.step?.act)) {
        b.aside = clock+1.6
        const a = Math.atan2(at.x-robot.at.x,at.z-robot.at.z)
        const way = [.9,-.9].map(t => ({act:'hop',x:at.x+Math.sin(a+t)*.8,z:at.z+Math.cos(a+t)*.8,max:4})).filter(({x,z}) => bare(x,z)).sort((p,q) => Math.abs(wrap(Math.atan2(p.x-at.x,p.z-at.z)-b.yaw))-Math.abs(wrap(Math.atan2(q.x-at.x,q.z-at.z)-b.yaw)))[0]
        if (way) { b.alert = Math.min(b.alert,.8); b.steps.unshift(way); leaveOff(b) }
      }
    }
    if (oak.shift(4.4,sway).length() > .5 && b.place?.high) { b.threat = {x:oak.base.x,z:oak.base.z}; flush(b); return }
    if (b.step?.act !== 'fly' && courted(b)) attend(b)
    // Room for others on the ground.
    if (b.place?.kind === 'ground' && b.hop < 0 && (b.step?.act === 'wait' || b.step?.act === 'peck')) {
      const other = life.near(at,.55,null,b.life,one => one.size > .12 && one !== b.mate.life && one.kind !== 'butterfly' && one.kind !== 'firefly')
      if (other) { b.face = Math.atan2(at.x-other.at.x,at.z-other.at.z); b.steps.unshift({act:'hop',x:at.x+Math.sin(b.face)*.7,z:at.z+Math.cos(b.face)*.7}); leaveOff(b) }
    }
    if (gull && robot.mind?.beside !== at && b.plan !== 'mob' && b.plan !== 'roost' && !b.worm && !b.body.holding && clock > (b.mobbed ?? 0)) { b.mobbed = clock+between(40,70); mob(b) }
  }
  // Break off one step and go on with the next.
  const leaveOff = b => { acts[b.step.act].end?.(b,b.step); b.step = null }

  function live(b, dt) {
    b.age += dt
    b.alert = Math.max(0,b.alert-dt)
    if ((b.think -= dt) < 0) { b.think += .2; sense(b) }
    if (b.flee && (b.flee -= dt) <= 0) flush(b)
    if (!b.step) {
      if (!b.steps.length) decide(b)
      b.step = b.steps.shift()
      b.age = 0
      b.step && acts[b.step.act].start?.(b,b.step)
    }
    const {step} = b
    // Frozen for a moment by an alarm: head up, thin and still.
    if (step) {
      if (b.alert > .9 && !b.flying && ['wait','peck','hop'].includes(step.act) && b.hop < 0) b.body.ask(upright)
      else if (acts[step.act].tick(b,dt,step) && b.step === step) { acts[step.act].end?.(b,step); b.step = null }
    }
    // Whatever it sits on carries it along.
    const {on, body} = b
    if (!b.flying && on && on.kind !== 'ground') {
      spot.copy(b.at)
      on.at(b.at)
      // It rides out a gentle rocking, but not a shove.
      if (on.kind === 'swing' || on.kind === 'scarecrow') {
        b.ride += (spot.distanceTo(b.at)/dt-b.ride)*(1-Math.exp(-8*dt))
        if (b.ride > .9 && !b.flee) { b.flee = .05; b.threat = {x:b.at.x,z:b.at.z} }
      }
    } else b.ride = 0
    const inCup = !b.flying && on?.key === 'nest'
    b.sit += ((inCup ? .8 : 0)-b.sit)*(1-Math.exp(-9*dt))
    b.yaw += wrap(b.face-b.yaw)*(1-Math.exp(-(b.flying ? 12 : 19)*dt))
    b.open += ((b.wide ?? 0)-b.open)*(1-Math.exp(-(b.flying ? 24 : 15)*dt))
    b.tuck += ((b.flying ? b.up ?? 1 : 0)-b.tuck)*(1-Math.exp(-14*dt))
    b.bounce = Math.max(0,b.bounce-dt*7)
    b.spring *= Math.exp(-11*dt)
    b.flick *= Math.exp(-9*dt)
    b.life.pace = b.flying ? 5 : b.hop >= 0 ? 1 : 0
    b.life.doing = b.flying ? 'flying' : step?.act ?? b.life.doing
    b.life.mood = b.alert > 0 || b.nerve > .4 ? 'wary' : 'calm'
    if (!body.root.visible) return
    body.root.rotation.y = b.yaw
    body.goal.crouch += b.spring*.55
    body.goal.tail += b.flick*.55*Math.sin(b.age*30)
    if (!b.flying && !inCup) { const gust = wind?.at?.(b.at) ?? 0; if (gust > .15) { body.goal.crouch += gust*.4; body.goal.pitch -= gust*.3 } }
    body.open = b.open
    body.tuck = b.tuck
    body.sit = b.sit
    body.reach = b.reach
    body.beat += b.beatRate*dt
    body.pose(dt)
    if (b.bounce > 0) b.lifted = Math.sin(Math.min(1,b.bounce)*Math.PI)*.045
    else b.lifted = 0
    body.root.position.y += b.lifted
    // Follow the bill after the nod, turn and bounce, including the swallow.
    const catchInBill = b.worm ?? (step?.worm?.state === 'held' && step.worm.who === b ? step.worm : null)
    if (catchInBill) {
      body.tip(catchInBill.tip)
      catchInBill.side.set(Math.cos(b.yaw),0,-Math.sin(b.yaw))
    }
  }

  return {
    pair, worms:bugs, nest:home, young, places,
    /* Someone wants to look into the nest for a while. Whoever is on it moves over. */
    part(seconds) {
      guests = Math.max(guests,seconds)
      for (const b of pair) if (['nest','rim','near'].includes(b.place?.key) && !b.flying) call(b,'room',[fly(b === she ? places[0] : places[1]),wait(3,5)])
      for (const b of pair) if (b.step?.act === 'fly' && ['nest','rim'].includes(b.step.to?.key) || b.steps.some(step => step.act === 'weave' || step.act === 'feed')) call(b,'room',[fly(b === she ? places[0] : places[1]),wait(3,5)])
    },
    /* It is out, or it is where it should not be: they come at once. */
    fetch() {
      call(she,'family',[{act:'fly',pick:rimmed},{act:'feed'},wait(1.2,2),{act:'preen'},wait(1,2)])
      call(he,'family',[wait(.3,.7),fly(beside[0]),{act:'sing',n:1,soon:true},wait(2,3)])
    },
    scold() { call(she,'family',[{act:'fly',to:beside[0]},{act:'alarm',n:2},wait(3,4,upright)]) },
    /* Have one of them do something now, if it can. */
    ask(b, plan) { const steps = plans[plan](b); if (steps) call(b,plan,steps); return Boolean(steps) },
    update(dt, time) {
      if (!dt) return
      clock += dt
      if (!started) begin()
      surveys.pop()?.()
      still = robot.pace < .08 ? still+dt : 0
      if (Math.floor(clock*2) !== Math.floor((clock-dt)*2)) {
        gull = life.near(home.at,7,['gull']) ?? life.near(he.at,4,['gull'])
      }
      for (const spur of spurs) {
        spur.fall += (-spur.dip*190-spur.fall*7)*dt
        spur.dip += spur.fall*dt
        oak.shift(spur.base.y+.5*spur.tip.y,sway)
        spur.root.position.copy(oak.base).add(spur.base).add(sway)
        spur.root.rotation.setFromQuaternion(spur.rest)
        spur.root.rotateX(spur.dip/spur.long)
      }
      home.update(dt)
      guests = Math.max(0,guests-dt)
      young.update(dt)
      for (const b of pair) {
        b.at.y -= b.lifted ?? 0
        live(b,dt)
      }
      bugs.update(dt)
    }
  }
}
