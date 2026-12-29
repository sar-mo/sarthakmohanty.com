import * as THREE from 'three'
import { flat } from '../range.js'

/*
 * He would only like to stand in the end of the rainbow. However far he runs, it is as far
 * off as it was, and in the end he sits down and looks at it, which is what it is for.
 */
export function rainbowEnd({blink, body, bow, either, free, intent, now, perk, player, random, rest, say, travel, view, viewYaw}) {
  // Away from whoever is watching, which is where it always is.
  const l = Math.hypot(view.x,view.z), far = {x:-view.x/l, z:-view.z/l}
  const there = new THREE.Vector3()
  const look = () => { intent.gaze = there.set(player.x+far.x*30,player.y+9,player.z+far.z*30); return there }
  function ahead(least, most) {
    const spot = new THREE.Vector3()
    let best = null, reach = least
    for (let i = 0; i < 60; i++) {
      const a = (random()-.5)*1.1, r = least+random()*(most-least), s = Math.sin(a), c = Math.cos(a)
      spot.set(player.x+(far.x*c-far.z*s)*r,0,player.z+(far.z*c+far.x*s)*r)
      const on = (spot.x-player.x)*far.x+(spot.z-player.z)*far.z
      if (on > reach && Math.hypot(spot.x,spot.z) < 17 && free(spot,.3)) { reach = on; best = spot.clone() }
    }
    return best
  }
  return {
    *rainbow() {
      if (!bow?.ready) return
      const standing = () => bow.phase === 'standing'
      intent.face = Math.atan2(-far.x,-far.z)
      look()
      intent.eye = 1.6
      perk(1.6)
      yield* rest(1.6)
      say?.('curious')
      yield* rest(.7)
      // Two goes at it: at a trot, and as fast as he can.
      for (const pace of [3,4.8]) {
        const end = ahead(3,9)
        if (!end || !standing()) break
        intent.face = null
        intent.height = 0
        yield* travel(end,pace,.3,() => { look(); return !standing() },4)
        if (!standing()) break
        // Not a step nearer.
        look()
        intent.face = Math.atan2(-far.x,-far.z)
        intent.neck = .12
        intent.eye = 1.7
        yield* rest(.7)
        blink(true)
        const way = either(1)
        for (const side of [way,-way]) { intent.roll = .16*side; intent.shift = .1*side; yield* rest(.45) }
        intent.roll = intent.shift = intent.neck = 0
        if (flat(player,end) > 2) break
      }
      // Is anybody else seeing this?
      intent.gaze = null
      intent.yaw = viewYaw
      intent.pitch = .06
      yield* rest(1)
      say?.('happy')
      now.wiggle = .6
      yield* rest(.8)
      // Then he settles down and has it as it is.
      intent.yaw = null
      intent.pitch = 0
      look()
      intent.face = Math.atan2(-far.x,-far.z)
      intent.height = -.42
      intent.eye = 1.3
      yield* rest(1.4)
      const way = either(.09)
      for (let t = 0; t < 7 && standing(); t += 1.4) { intent.roll = t%2.8 < 1.4 ? way : 0; yield* rest(1.4) }
    }
  }
}
