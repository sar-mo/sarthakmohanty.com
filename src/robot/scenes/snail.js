import * as THREE from 'three'
import { height } from '../../world/terrain.js'
import { flat } from '../range.js'

/*
 * Somebody very small is crossing the trail, and was there first. He waits. He is not
 * good at it. The snail goes about its business either way.
 */
export function snailcross({before, blink, body, dab, during, either, free, intent, now, perk, player, rest, say, travel, view, viewYaw}) {
  const front = new THREE.Vector3(view.x,0,view.z).normalize()
  return {
    *snail() {
      const snails = now.wild?.snails
      const snail = snails?.crossing(player,14) ?? snails?.all.filter(one => one.free).sort((a,b) => flat(a.at,player)-flat(b.at,player))[0]
      if (!snail) return
      const {at} = snail, eyes = at.clone(), spot = new THREE.Vector3(), toe = new THREE.Vector3()
      const frame = {at:at.clone(), close:1.55, share:.65}
      // As long as he is careful where he puts his feet, it does not mind him. He looks
      // not quite down at it, or all there would be to see is the top of him.
      const watch = dt => { eyes.copy(at).y += .75; frame.at.lerp(at,1-Math.exp(-3*dt)); snail.visited(false) }
      const act = run => during(run,watch)
      // Behind it, so that it is between him and the viewer.
      const behind = far => spot.set(at.x-front.x*far,0,at.z-front.z*far)
      intent.gaze = eyes
      intent.eye = 1.3
      if (!free(behind(1.9),.05)) return
      if (!(yield* act(travel(spot,2.4,.15))) || !snail.free) return
      // Whoa.
      body.height.velocity += 1.8
      intent.frame = frame
      intent.face = intent.yaw = viewYaw
      intent.eye = 1.8
      perk(1.2)
      say?.('startled')
      yield* act(rest(.45))
      // All the way down, to see who it is.
      intent.low = true
      intent.height = -.55
      intent.shift = .3
      intent.lean = .1
      yield* act(rest(.9))
      blink()
      yield* act(rest(.5))
      // After you.
      const side = either(1)
      intent.roll = .16*side
      yield* act(rest(.9))
      // Any time now. He looks at whoever is watching: are you seeing this?
      intent.gaze = null
      intent.height = -.2
      intent.shift = 0
      intent.lean = 0
      intent.roll = 0
      intent.pitch = .1
      intent.lid = .7
      yield* act(rest(.7))
      blink()
      yield* act(rest(.35))
      // A foot begins to tap, all by itself.
      intent.gaze = eyes
      for (let i = 0; i < 4 && snail.free; i++) {
        intent.paw = before(1.05,.62*side,.2,toe)
        yield* act(rest(.13))
        toe.y -= .17
        yield* act(rest(.13))
        dab?.(toe)
      }
      intent.paw = null
      intent.lid = 1
      yield* act(rest(.35))
      if (!snail.free) return
      // It has noticed the foot. It would like to know what that is.
      intent.low = true
      intent.height = -.5
      intent.shift = .25
      intent.eye = 1.5
      toe.copy(at).addScaledVector(front,-.42)
      toe.y = height(toe.x,toe.z)+.1
      intent.paw = toe
      yield* act(rest(.5))
      if (snail.greet(toe)) for (let t = 0; t < 2 && !snail.touched && snail.touch;) { const dt = yield; t += dt; watch(dt) }
      if (snail.touched) {
        // He does not dare to move.
        intent.still = true
        intent.eye = 1.9
        yield* act(rest(.8))
        intent.still = false
        intent.paw = null
        // It likes him!
        intent.gaze = null
        intent.low = false
        intent.shift = 0
        intent.height = .06
        intent.pitch = .14
        intent.yaw = viewYaw
        perk(2.2)
        say?.('happy')
        now.wiggle = .9
        yield* act(rest(1))
      }
      intent.paw = null
      // And off it goes, as fast as it can.
      snail.hasten()
      intent.gaze = eyes
      intent.low = false
      intent.height = -.12
      intent.shift = 0
      intent.eye = 1.2
      intent.roll = -.14*side
      yield* act(rest(1.3))
      intent.roll = 0
      intent.gaze = null
      blink()
      yield* rest(.3)
    }
  }
}
