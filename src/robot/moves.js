import * as THREE from 'three'
import { flat, roams, wrap } from './range.js'
import { hull } from '../world/solids.js'
import { height } from '../world/terrain.js'

/*
 * Getting about, and the small motions that every scene is made of. Scenes are
 * generators: each `yield` is one frame, and gives back how long it took.
 */
export function moves({intent, jaw, look, now, obstacles, player, tree, view}) {
  let steering = 0
  const free = (point, margin = 0) => roams(point) &&
    obstacles.every(rock => rock === intent.past || rock.gap(point.x,point.z) > hull+margin) && !tree?.covers(point,.9)
  // Nothing tall between this spot and the camera.
  const visible = point => obstacles.every(({center,radius}) => {
    const along = (center.x-point.x)*view.x + (center.z-point.z)*view.z
    const across = (center.x-point.x)*view.z - (center.z-point.z)*view.x
    return along < 0 || along > 3.2 || Math.abs(across) > radius - .1
  }) && !shaded(point)
  // The hibiscus is wider than the part of it he can bump into.
  const shaded = point => {
    const bush = now.wild?.hibiscus
    if (!bush?.at) return false
    const far = Math.hypot(view.x,view.z), dx = bush.at.x-point.x, dz = bush.at.z-point.z
    const along = (dx*view.x+dz*view.z)/far, across = (dx*view.z-dz*view.x)/far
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
  function* rest(seconds) {
    while (seconds > 0) seconds -= yield
  }
  function* travel(point, speed, reach = .2, enough = () => false, patience = 3) {
    intent.goal = point
    intent.speed = speed
    intent.reach = reach
    let closest = Infinity
    let stalled = 0
    while (stalled < patience && !enough()) {
      const distance = flat(player,point)
      if (distance <= reach + .05) break
      if (distance < closest - .05) { closest = distance; stalled = 0 }
      stalled += yield
    }
    intent.goal = null
    return flat(player,point) <= reach + .3
  }
  // A spot out in front, off to one side, and this far up.
  const before = (out, side, rise, target = new THREE.Vector3()) => {
    const s = Math.sin(look.yaw.value), c = Math.cos(look.yaw.value)
    target.set(player.x-s*out+c*side,0,player.z-c*out-s*side)
    target.y = height(target.x,target.z)+rise
    return target
  }
  // A front foot held up, on one side.
  const before_ = (toe,side) => before(1.25,.3*side,.42,toe)
  // Run one action while doing something else every frame.
  function* during(run, act) {
    let step = run.next()
    while (!step.done) {
      const dt = yield
      act(dt)
      step = run.next(dt)
    }
    return step.value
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
  const beneath = ({at}) => {
    const far = Math.hypot(view.x,view.z)
    return {at, near:3.1, over:above({x:at.x+view.x/far*1.7,z:at.z+view.z/far*1.7},2.3), look:tree.crown}
  }

  return {above, beneath, free, visible, route, ease, rest, travel, before, before_, during, reach}
}
