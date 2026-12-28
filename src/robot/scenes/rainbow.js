import * as THREE from 'three'
import { flat, wrap } from '../range.js'

/*
 * The end of the rainbow. He would only like to stand in it. It is there until he gets
 * there, every time; and when he has given up, everybody can see where it ends but him.
 */
export function rainbowEnd({blink, body, bow, during, either, free, intent, now, perk, player, rest, say, travel, viewYaw}) {
  return {
    *rainbow() {
      if (!bow?.ready) return
      const {foot} = bow, high = new THREE.Vector3(), frame = intent.frame = {at:foot.clone(), close:.8, share:.55}
      const watch = dt => { high.copy(foot).y += 1.6; frame.at.lerp(high,1-Math.exp(-2.4*dt)) }
      const act = run => during(run,watch)
      const facing = () => Math.atan2(player.x-foot.x,player.z-foot.z)
      const standing = () => bow.phase === 'standing'
      // All the way up it, and down again to where it ends.
      high.copy(foot).y += 6
      intent.gaze = high
      intent.eye = 1.6
      intent.face = facing()
      perk(1.6)
      yield* rest(1.2)
      say?.('curious')
      yield* act(rest(.6))
      // Three goes at it: at a trot, on tiptoe, and as fast as he can.
      for (const go of [0,1,2]) {
        if (!standing()) return
        const {slips} = bow, end = foot.clone(), gone = () => bow.slips > slips || !standing()
        intent.face = null
        intent.gaze = high
        frame.close = .92
        if (go === 1) {
          // Perhaps it is shy. The first half does not count.
          yield* act(travel(end,3.4,.3,() => gone() || flat(player,end) < 6.4))
          intent.height = -.34
          intent.neck = .12
        }
        yield* act(travel(end,[3.1,1.7,4.8][go],.3,gone,5))
        if (!standing()) return
        // On to the very spot, slower and slower. There is only grass.
        intent.eye = 1.1
        intent.gaze = end.setY(end.y+.1)
        intent.height = -.12
        yield* travel(end,go === 2 ? 2.4 : 1.5,1.1,undefined,1)
        intent.goal = null
        intent.neck = .1
        blink(true)
        yield* rest(.35)
        if (go < 2) {
          // Under this foot? Under that one?
          const way = either(1)
          for (const side of [way,-way]) { intent.roll = .2*side; intent.shift = .1*side; yield* rest(.36) }
          intent.roll = intent.shift = intent.neck = intent.height = 0
          intent.gaze = null
          intent.yaw = viewYaw
          intent.eye = 1.3
          for (let t = 0; t < 3 && standing() && bow.strength < .35;) { const dt = yield; t += dt; watch(dt) }
          // There it is. Over there, now.
          if (!standing()) return
          intent.yaw = null
          intent.gaze = high
          intent.face = facing()
          intent.eye = 1.7
          perk(1.8)
          yield* act(rest(.7))
        }
      }
      // Nobody would see him give up behind a tree. He plods out from there first.
      if (bow.hidden(player.x,player.z)) {
        const spot = new THREE.Vector3()
        let open = null, least = Infinity
        for (let r = 1; r < 9; r += .8) for (let a = 0; a < 6.2; a += .4) {
          spot.set(player.x+Math.sin(a)*r,0,player.z+Math.cos(a)*r)
          if (r < least && free(spot,.2) && !bow.hidden(spot.x,spot.z)) { least = r; open = spot.clone() }
        }
        intent.gaze = null
        intent.height = -.2
        intent.eye = .9
        if (open) yield* act(travel(open,2.2,.2))
      }
      // That's that, then. He turns to whoever is watching, and sinks.
      frame.close = 1.3
      frame.share = .3
      const him = dt => { high.set(player.x,foot.y+2.2,player.z); frame.at.lerp(high,1-Math.exp(-2*dt)) }
      const be = run => during(run,him)
      intent.gaze = null
      intent.neck = 0
      intent.yaw = intent.face = viewYaw
      intent.eye = .8
      yield* be(rest(.6))
      intent.height = -.38
      intent.pitch = -.2
      intent.lid = .55
      say?.('sorry')
      for (let t = 0, dt = 0; t < 9 && (standing() || bow.phase === 'ending'); t += dt) { dt = yield; him(dt) }
      if (bow.phase !== 'worn') return
      // He is the last to know.
      yield* be(rest(1.3))
      intent.lid = 1
      intent.eye = 1.3
      intent.pitch = 0
      blink(true)
      yield* be(rest(.5))
      // One side of himself, and then the other.
      const way = either(1)
      for (const side of [way,-way]) {
        intent.yaw = viewYaw+.95*side
        intent.pitch = -.34
        intent.roll = .16*side
        intent.height = -.14
        yield* be(rest(side === way ? .85 : .7))
      }
      intent.eye = 1.8
      intent.yaw = viewYaw
      intent.pitch = .06
      intent.roll = 0
      intent.height = .06
      perk(2.6)
      say?.('happy')
      yield* be(rest(.6))
      // All the way round, so that it can be admired from every side.
      for (let turned = 0; turned < 2*Math.PI;) {
        const dt = yield
        him(dt)
        turned += dt*3.4
        intent.face = intent.yaw = wrap(viewYaw+way*turned)
        intent.height = .05+.05*Math.sin(turned*3)
      }
      intent.face = intent.yaw = viewYaw
      now.wiggle = 1
      body.height.velocity += 2.6
      say?.('happy')
      yield* be(rest(1.3))
    }
  }
}
