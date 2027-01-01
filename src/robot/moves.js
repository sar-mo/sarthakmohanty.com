import * as THREE from 'three'
import { flat, wrap } from '../sums.js'
import { roams } from './range.js'
import { hull } from '../world/solids.js'
import { height } from '../world/terrain.js'

/*
 * Getting about, and the small motions that every scene is made of. Scenes are
 * generators: each `yield` is one frame, and gives back how long it took.
 */
export function moves({intent, jaw, look, now, obstacles, player, tree, view}) {
  let steering = 0
  // Towards the viewer: as an angle, and as one metre that way.
  const front = Math.atan2(view.x,view.z), toUs = new THREE.Vector3(view.x,0,view.z).normalize()
  // This far out from something, in that direction.
  const around = (at, angle, far, target = new THREE.Vector3()) => target.set(at.x+Math.sin(angle)*far,0,at.z+Math.cos(angle)*far)
  // All the way round, or to either side.
  const ring = Array.from({length:24},(_,i) => i*Math.PI/12)
  const both = turns => turns.flatMap(turn => [-turn,turn])
  // The best place by something: of these turns away from the viewer and these distances,
  // the one that costs least and will do. Null if none will.
  function place(at, turns, fars, cost, fits) {
    const spot = new THREE.Vector3(), best = new THREE.Vector3()
    let least = Infinity
    for (const turn of turns) for (const far of fars) {
      const price = cost(around(at,front+turn,far,spot),turn,far)
      if (price < least && fits(spot)) { least = price; best.copy(spot) }
    }
    return least < Infinity ? best : null
  }
  const free = (point, margin = 0) => roams(point) &&
    obstacles.every(rock => rock === intent.past || rock.gap(point.x,point.z) > hull+margin) && !tree.covers(point,.9)
  // Whether most of him would show from the camera, looking past whatever is in between on a line
  // from the middle of him and from either side. A post does not hide him, and a low rock does not.
  const visible = point => {
    const {x,z} = toUs, rise = view.y/Math.hypot(view.x,view.z), waist = height(point.x,point.z)+1
    const hides = (thing, side) => {
      const {center, radius, crest = Infinity} = thing, dx = center.x-point.x, dz = center.z-point.z
      const along = dx*x+dz*z
      if (thing.open || along+radius < 0 || Math.abs(dx*z-dz*x-side) > radius) return false
      for (let s = Math.max(.2,along-radius); s < Math.min(9,along+radius); s += .15) {
        if (waist+s*rise < crest && thing.gap(point.x+x*s+z*side,point.z+z*s-x*side) < 0) return true
      }
      return false
    }
    return [-.4,0,.4].filter(side => !obstacles.every(thing => !hides(thing,side))).length < 2 && !shaded(point)
  }
  // The hibiscus is wider than the part of it he can bump into.
  const shaded = point => {
    const bush = now.wild?.hibiscus
    if (!bush) return false
    const dx = bush.at.x-point.x, dz = bush.at.z-point.z, along = dx*toUs.x+dz*toUs.z, across = dx*toUs.z-dz*toUs.x
    return along > 0 && along < 3.4 && Math.abs(across) < 1.9
  }
  // Fan out from the direct route and take the smallest detour that is open.
  function route(goal) {
    const direct = Math.atan2(goal.x-player.x,goal.z-player.z)
    const reach = Math.min(3,flat(goal,player))
    let best = direct
    let cost = Infinity
    for (let i = 0; i < 19; i++) {
      const offset = Math.ceil(i/2)*.3*(i%2 ? 1 : -1)
      const angle = direct + offset
      const price = Math.abs(offset) + .3*Math.abs(wrap(angle-steering))
      if (price >= cost) continue
      const dx = Math.sin(angle)
      const dz = Math.cos(angle)
      const open = obstacles.every(rock => {
        if (rock === intent.past) return true
        // Already brushing past something: only refuse to go further in.
        const here = rock.gap(player.x,player.z)-hull
        for (let along = .25; along <= reach; along += .25) {
          const gap = rock.gap(player.x+dx*along,player.z+dz*along)-hull
          if (gap > 3) return true
          if (gap < Math.min(.04,here-.002)) return false
        }
        return true
      })
      if (open) { best = angle; cost = price }
    }
    return steering = best
  }
  // Move into something over a while: calls back with 0 to 1.
  function* ease(seconds, act) {
    for (let t = 0; t < seconds;) {
      t += yield
      act(THREE.MathUtils.smoothstep(t/seconds,0,1))
    }
  }
  // Hold still for so long, like this. Whatever is not said stays as it was.
  function* rest(seconds, pose) {
    Object.assign(intent,pose)
    while (seconds > 0) seconds -= yield
  }
  // Until it has got that far by itself, or it clearly will not.
  function* until(done, most) {
    for (let t = 0; t < most && !done();) t += yield
  }
  function* travel(point, speed, reach = .2, enough = () => false, patience = 3) {
    intent.goal = point
    intent.speed = speed
    intent.reach = reach
    let closest = Infinity
    let stalled = 0
    try {
      while (stalled < patience && !enough()) {
        const distance = flat(player,point)
        if (distance <= reach + .05) break
        if (distance < closest - .05) { closest = distance; stalled = 0 }
        stalled += yield
      }
    } finally { intent.goal = null }
    return flat(player,point) <= reach + .3
  }
  // A spot out in front, off to one side, and this far up.
  const before = (out, side, rise, target = new THREE.Vector3()) => {
    const s = Math.sin(look.yaw.value), c = Math.cos(look.yaw.value)
    target.set(player.x-s*out+c*side,0,player.z-c*out-s*side)
    target.y = height(target.x,target.z)+rise
    return target
  }
  // Which way he stands to look at something.
  const towards = at => Math.atan2(player.x-at.x,player.z-at.z)
  // A front foot held up, on one side.
  const before_ = (toe,side) => before(1.25,.3*side,.42,toe)
  // Run one action while doing something else every frame, which can also call it off. Then it gives
  // back nothing.
  function* during(run, act) {
    try {
      let step = run.next()
      while (!step.done) {
        const dt = yield
        if (act(dt)) return
        step = run.next(dt)
      }
      return step.value
    } finally { run.return() }
  }
  // Bring the chin to where intent.grip says, and hold it there.
  function* reach(close, patience = 3.4) {
    let calm = 0
    for (let t = 0; t < patience && calm < .12;) {
      const dt = yield
      t += dt
      calm = jaw.point.distanceTo(intent.grip) < close ? calm+dt : 0
    }
    return calm >= .12
  }

  // This far off the ground.
  const above = ({x,z}, up) => new THREE.Vector3(x,height(x,z)+up,z)
  // Where a butterfly goes that is to lead him to the oak: round the front of it, and up into the leaves.
  const beneath = ({at}) => ({at, near:3.1, over:above({x:at.x+toUs.x*1.7,z:at.z+toUs.z*1.7},2.3), look:tree.crown})

  return {front, toUs, around, ring, both, place, above, beneath, towards, free, visible, route, ease, rest, until, travel, before, before_, during, reach}
}
