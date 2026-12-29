import * as THREE from 'three'
import { bank, breadth, heading, level, path, run } from '../../world/terrain.js'
import { clamp, flat, wrap } from '../range.js'

/*
 * A leaf is coming down the stream, and he is terribly invested in it. He runs along on
 * the far bank, where his feet stay dry and it lies between him and the viewer. All that
 * happens to it happens by itself; he only has feelings about it, and a helpful paw.
 */
export function leafboat({before, blink, body, dab, during, ease, either, free, intent, jolt, now, perk, player, puddles, rest, say, travel, viewYaw}) {
  const spot = new THREE.Vector3()
  // As close to the water as stays dry, at this point along it, or round whatever is there.
  function shore(x, dry = 1.55) {
    x = clamp(x,-10.9,6.1)
    for (let more = 0; more < 2.6; more += .2) {
      spot.set(x,0,run(x)-(breadth(x)+dry+more)*Math.hypot(1,heading(x)))
      if (free(spot,.08)) break
    }
    return spot
  }
  return {
    *boat() {
      // Asked for by name, there may not be one yet.
      const ship = now.wild?.boat
      if (!ship || ship.phase === 'none' && !ship.begin(11)) return
      const {at, going} = ship, goal = new THREE.Vector3(), eyes = new THREE.Vector3()
      const frame = intent.frame = {at:at.clone(), close:1.2, share:.3}
      const lost = () => ship.phase === 'none' || flat(at,player) > 15
      const watch = dt => { frame.at.lerp(at,1-Math.exp(-2.5*dt)); eyes.copy(at).y += .15 }
      const act = run => during(run,watch)
      const facing = () => Math.atan2(player.x-at.x,player.z-at.z)
      eyes.copy(at)
      intent.gaze = eyes
      intent.face = facing()
      intent.eye = 1.7
      intent.neck = .16
      perk(2.2)
      say?.('curious')
      yield* act(rest(.6))
      intent.neck = 0
      // Only by the stones, if it is on the other side.
      if (player.z > run(player.x)) for (const [off,speed] of [[2.9,3.2],[-3,1.9]]) {
        const z = run(-.2)+off
        yield* act(travel(new THREE.Vector3(path(z),0,z),speed,.2))
      }
      intent.face = null
      // The first time it is stuck is a calamity. After that he knows what to do.
      let helped = 0, cheer = 2.4, dizzy = 0
      while (!lost() && at.x > -13.6) {
        if (ship.stuck) { yield* help(helped++); intent.face = null; cheer = 2; continue }
        const dt = yield
        watch(dt)
        if (ship.whirl > .5) {
          // Round it goes, and round go his eyes.
          dizzy += dt
          intent.goal = null
          intent.speed = 1
          intent.face = facing()
          intent.height = -.16+.05*Math.sin(ship.heading*2)
          intent.roll = .34*Math.sin(ship.heading)
          intent.shift = .12*Math.cos(ship.heading)
          intent.eye = 1.5
          continue
        }
        if (dizzy > 1.2) {
          now.daze = Math.min(.85,.25*dizzy)
          blink(true)
          say?.('startled')
          jolt.x.velocity += either(.9)
        }
        dizzy = 0
        intent.roll = intent.shift = 0
        intent.eye = 1.35
        // A little ahead of it, so that he can look back and see how it is doing.
        const want = clamp(at.x+going.x*.7-.25,-10.9,6.1)
        const far = want-player.x, close = bank(player.x,player.z) < 3.2
        // Along the water and not across the bends of it.
        goal.copy(shore(close ? player.x+clamp(far,-1.5,1.5) : want))
        intent.goal = goal
        intent.reach = .1
        intent.speed = clamp(Math.hypot(going.x,going.z)+Math.abs(far)*1.1,1.3,3.7)
        intent.face = Math.abs(far) < .3 ? facing() : null
        // It is going ever so well.
        if ((cheer -= dt) < 0) {
          cheer = 1.7+1.5*Math.random()
          body.height.velocity += 2.4
          now.wiggle = .4
          if (Math.random() < .5) say?.('happy')
        }
        intent.height = -.05+.05*Math.sin(now.clock*7)
      }
      intent.goal = null
      intent.height = intent.roll = intent.shift = 0
      if (lost()) return
      yield* farewell()

      function* help(times) {
        const toe = new THREE.Vector3(), first = !times
        intent.goal = null
        intent.height = .1
        intent.eye = 1.8
        intent.roll = 0
        perk(2.4)
        if (first) say?.('startled')
        yield* act(travel(shore(at.x-.1).clone(),2.6,.12))
        intent.face = facing()
        // Oh no. Will nobody do anything?
        intent.height = -.2
        intent.lean = .12
        intent.roll = .22
        yield* act(rest(first ? .55 : .2))
        intent.roll = -.2
        yield* act(rest(first ? .45 : .2))
        intent.roll = 0
        if (first && ship.stuck) {
          intent.gaze = null
          intent.yaw = viewYaw
          intent.lean = 0
          intent.pitch = .1
          intent.height = 0
          blink()
          yield* act(rest(.65))
          intent.gaze = eyes
          intent.yaw = null
          intent.pitch = null
        }
        // Very carefully: too carefully, the first time.
        for (let i = first ? 0 : 1; i < 4 && ship.stuck; i++) {
          intent.lean = .16
          intent.height = -.22
          const d = flat(at,player), out = Math.min(1.45,d-.15)
          toe.copy(player).lerp(at,out/d).setY(level(at.x)+.62)
          intent.paw = toe
          yield* act(rest(i ? .3 : .55))
          if (!ship.stuck) break
          const high = toe.y, low = level(at.x)+.03
          yield* act(ease(i ? .11 : .3,k => { toe.y = high+(low-high)*k }))
          puddles?.push(toe.x,toe.z,.18,i ? 3.4 : 1.2)
          puddles?.splash(toe.x,toe.z,i ? 9 : 2)
          dab?.(toe)
          ship.nudge(toe,i ? 1.1+.3*i : .5)
          yield* act(rest(.12))
          intent.paw = null
          // And now it has to get there.
          intent.height = -.3
          intent.eye = 1.5
          for (let t = 0; t < 1.25 && ship.stuck;) { const dt = yield; t += dt; watch(dt) }
          if (ship.stuck) { blink(); intent.height = -.12; yield* act(rest(.25)) }
        }
        intent.paw = null
        intent.lean = 0
        // Whoever did it, it is off again!
        if (ship.stuck) return
        intent.eye = 1.6
        intent.height = .1
        body.height.velocity += 3.2
        now.wiggle = .8
        say?.('happy')
        yield* act(rest(first ? .55 : .25))
      }

      function* farewell() {
        ship.seenOff()
        frame.close = 1.1
        yield* act(travel(shore(-10.9).clone(),2.6,.15,() => at.x < -17.5))
        // As tall as he can, for as long as it can be seen.
        intent.face = facing()
        intent.neck = .3
        intent.height = .14
        intent.eye = 1.5
        for (let t = 0; t < 6 && at.x > -18.4 && !lost();) { const dt = yield; t += dt; watch(dt); intent.face = facing() }
        // A small wave: to it, and half of it to us.
        const side = 1, toe = new THREE.Vector3()
        intent.face = viewYaw+.5*wrap(facing()-viewYaw)
        for (let t = 0; t < 1.7;) {
          intent.paw = before(1.05,.62*side+.15*Math.sin(t*13),1.05,toe)
          intent.roll = -.12*side
          const dt = yield
          t += dt
          watch(dt)
        }
        intent.paw = null
        intent.neck = 0
        // There it goes. He sinks a little, and turns round to whoever was watching too.
        intent.roll = 0
        intent.height = -.2
        intent.eye = 1
        yield* act(rest(.9))
        frame.share = .1
        intent.gaze = null
        intent.yaw = intent.face = viewYaw
        intent.pitch = .1
        intent.lid = .75
        yield* act(rest(.75))
        intent.lid = 1
        intent.eye = 1.4
        intent.height = .02
        say?.('happy')
        now.wiggle = .7
        perk(1.8)
        yield* act(rest(.9))
      }
    }
  }
}
