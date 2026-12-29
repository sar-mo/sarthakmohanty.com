import * as THREE from 'three'
import { flat } from '../range.js'

/*
 * He goes to see where the rainbow comes down, and it turns out that one can stand in it.
 * It is all over him. When it goes, he looks for where it went.
 */
export function rainbowEnd({blink, bow, either, free, intent, now, perk, rest, say, travel, view, viewYaw, player}) {
  const l = Math.hypot(view.x,view.z), near = {x:view.x/l, z:view.z/l}
  const top = new THREE.Vector3(), foot = new THREE.Vector3(), before = new THREE.Vector3(), leg = new THREE.Vector3()
  return {
    *rainbow() {
      if (!bow?.ready) return
      const standing = () => bow.phase === 'standing'
      foot.copy(bow.ends[1])
      // Up over his head, to wherever along it he follows it with his eyes.
      const follow = part => { const a = part*Math.PI; top.lerpVectors(bow.ends[1],bow.ends[0],(1-Math.cos(a))/2).y = 6*Math.sin(a); intent.gaze = top }
      follow(.4)
      intent.eye = 1.6
      perk(1.6)
      yield* rest(1.1)
      say?.('curious')
      // Over there, to just short of it.
      before.copy(foot).addScaledVector(near,1.7)
      if (!free(before,.1)) before.copy(foot).addScaledVector(near,-1.7)
      if (flat(before,player) > .6) yield* travel(before,3.6,.3,() => { intent.gaze = foot; return !standing() },12)
      if (!standing()) return
      intent.face = Math.atan2(player.x-foot.x,player.z-foot.z)
      for (let t = 0; t < 1.4;) { follow(.5*t/1.4); t += yield }
      intent.gaze = foot
      intent.neck = .14
      intent.lean = .1
      yield* rest(.9)
      blink(true)
      // In he goes.
      intent.neck = intent.lean = 0
      intent.face = null
      yield* travel(foot,1.1,.16,() => { intent.gaze = null; return !standing() },4)
      intent.face = viewYaw
      perk(1.8)
      say?.('happy')
      // It is on his legs, on one side and on the other.
      const way = either(1)
      for (const side of [way,-way]) {
        leg.set(player.x-near.z*side*.6,player.y-.5,player.z+near.x*side*.6).add(before.set(near.x*.6,0,near.z*.6))
        intent.gaze = leg
        intent.roll = .1*side
        yield* rest(.95)
      }
      intent.roll = 0
      intent.gaze = null
      intent.yaw = viewYaw
      intent.pitch = .05
      now.wiggle = 1.1
      yield* rest(1.2)
      // He sits down in it and has it for as long as it lasts.
      intent.yaw = null
      intent.height = -.4
      intent.eye = 1.3
      let t = 0
      while (standing() && t < 22) { follow(.28+.2*Math.sin(t*.45)); t += yield }
      if (standing()) return
      intent.height = 0
      for (const side of [1,-1]) { intent.gaze = null; intent.yaw = viewYaw+side*.7; yield* rest(.8) }
      intent.yaw = viewYaw
      say?.('curious')
      yield* rest(.8)
    }
  }
}
