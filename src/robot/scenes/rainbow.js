import * as THREE from 'three'
import { flat, wrap } from '../range.js'

/*
 * The end of the rainbow. He would only like to stand in it, and it would only like to
 * be left alone.
 */
export function rainbowEnd({blink, body, bow, during, either, intent, now, perk, player, rest, say, travel, viewYaw}) {
  return {
    *rainbow() {
      if (!bow?.ready) return
      const {foot} = bow, high = new THREE.Vector3(), frame = intent.frame = {at:new THREE.Vector3(), close:.92, share:.45}
      const watch = dt => { high.copy(foot).y += 1.2; frame.at.lerp(high,1-Math.exp(-3*dt)) }
      frame.at.copy(foot)
      const act = run => during(run,watch)
      const facing = () => Math.atan2(player.x-foot.x,player.z-foot.z)
      const settled = () => bow.phase !== 'standing'
      // All the way up it, and down again to where it ends.
      high.copy(foot).y += 6
      intent.gaze = high
      intent.eye = 1.6
      intent.face = facing()
      perk(1.6)
      yield* rest(1.3)
      watch(1)
      say?.('curious')
      yield* act(rest(.7))
      if (settled()) return
      intent.face = null
      // Three goes at it: straight there, on tiptoe, and as fast as he can.
      for (const [pace,low,close] of [[3.2,0,1],[1.25,-.32,1.12],[4.4,.02,1]]) {
        const {slips} = bow, end = foot.clone(), gone = () => bow.slips > slips || settled()
        frame.close = close
        intent.height = low
        intent.neck = low ? .12 : 0
        intent.gaze = high
        for (let i = 0; i < 2 && !gone(); i++) yield* act(travel(end.copy(foot),pace,.3,gone))
        if (settled() || !gone()) break
        // It was here a moment ago.
        intent.goal = null
        intent.height = -.08
        intent.neck = 0
        intent.gaze = end.setY(end.y+.2)
        blink(true)
        yield* act(rest(.45))
        intent.gaze = high
        intent.face = facing()
        intent.roll = either(.26)
        intent.eye = 1.5
        yield* act(rest(.75))
        intent.roll = 0
        intent.face = null
      }
      if (settled() && bow.phase !== 'coming' && bow.phase !== 'worn') return
      // That's that, then. He turns to whoever is watching, and sinks.
      frame.close = 1.4
      intent.gaze = null
      intent.goal = null
      intent.yaw = intent.face = viewYaw
      intent.eye = .8
      intent.pitch = -.04
      yield* act(rest(.7))
      intent.height = -.38
      intent.pitch = -.2
      intent.lid = .55
      say?.('sorry')
      for (let t = 0; t < 7 && bow.phase === 'standing'; t += yield) watch(.02)
      if (bow.phase === 'none' || bow.phase === 'fading') return
      // He is the last to know.
      for (let t = 0; t < 4 && bow.phase === 'coming'; t += yield) watch(.02)
      yield* act(rest(1.1))
      intent.lid = 1
      intent.eye = 1.3
      intent.pitch = 0
      blink(true)
      yield* act(rest(.5))
      // One side of himself, and then the other.
      const way = either(1)
      for (const side of [way,-way]) {
        intent.yaw = viewYaw+.95*side
        intent.pitch = -.34
        intent.roll = .16*side
        intent.height = -.14
        yield* act(rest(side === way ? .85 : .7))
      }
      intent.eye = 1.8
      intent.yaw = viewYaw
      intent.pitch = .06
      intent.roll = 0
      intent.height = .06
      perk(2.6)
      say?.('happy')
      yield* act(rest(.6))
      // All the way round, so that it can be admired from every side.
      const slow = {turned:0}
      for (; slow.turned < 2*Math.PI;) {
        const dt = yield
        watch(dt)
        slow.turned += dt*3.4
        intent.face = intent.yaw = wrap(viewYaw+way*slow.turned)
        intent.height = .05+.05*Math.sin(slow.turned*3)
      }
      intent.face = intent.yaw = viewYaw
      now.wiggle = 1
      body.height.velocity += 2.6
      say?.('happy')
      yield* act(rest(1.3))
    }
  }
}
