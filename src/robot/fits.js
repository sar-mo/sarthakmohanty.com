import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { flat, wrap } from './range.js'

/*
 * Things that come over him: a shake, a sneeze, a good long sniff.
 */
export function fits({between, blink, body, burst, ease, either, flock, flowers, intent, jolt, last, look, now,
  perch, perk, player, pollen, random, rest, say, soak, tree, viewYaw}) {
  // Like a wet dog.
  function* shake() {
    const yaw = look.yaw.value
    // It takes longer if he really is one.
    const long = .85+.5*Math.min(1,(soak?.value ?? 0)*1.5)
    intent.still = false
    intent.height = -.1
    intent.pitch = 0
    now.wiggle = long+.05
    for (let t = 0; t < long;) {
      intent.yaw = yaw+.42*Math.sin(t*27)
      intent.roll = .34*Math.sin(t*27+1)
      const before = t
      soak?.shake(1)
      t += yield
      if (before < .3 && t >= .3) { tree?.shed(); now.wild?.docks?.hat?.off(random()-.5,2.2,random()-.5) }
    }
    intent.yaw = yaw
    intent.roll = 0
    intent.height = 0
    intent.eye = 1.3
    perk(1.3)
    yield* rest(.35)
  }
  // Up, up, and out: whatever is in front of it goes flying.
  function* sneeze(way, then) {
    intent.gaze = null
    intent.yaw = Math.atan2(-way.x,-way.z)
    intent.squint = true
    for (const [pitch,shift,wait] of [[.28,-.1,.26],[.55,-.26,.36]]) {
      intent.pitch = pitch
      intent.shift = shift
      intent.height = .06
      yield* rest(wait)
    }
    intent.pitch = -.5
    intent.shift = .5
    intent.height = -.26
    body.lean.velocity += 3.4
    yield* rest(.09)
    const spot = new THREE.Vector3(player.x+way.x*1.55,0,player.z+way.z*1.55)
    spot.y = height(spot.x,spot.z)+.55
    burst?.(spot,way)
    then?.()
    for (const fly of flock.flock) if (flat(fly.position,spot) < 3.5) flock.shoo(fly,player)
    jolt.x.velocity -= way.x*4
    jolt.z.velocity -= way.z*4
    yield* rest(.28)
    intent.squint = false
    intent.shift = -.08
    intent.height = .04
    intent.pitch = .12
    intent.eye = 1.6
    blink(true)
    yield* rest(.45)
    yield* shake()
  }
  // What a noseful of flower does to it. Mostly it is simply lovely; sometimes it
  // blows on them to see them move; and once in a while it gets up its nose.
  let whiff = 0
  // Until when it is keeping its head still for somebody.
  function invite(range) {
    if (now.clock-(last.guest ?? -99) < 80) return null
    let best = null
    for (const fly of flock.flock) if (fly.state !== 'dance' && !fly.fear && !fly.guide && flat(fly.position,player) < range && (!best || flat(fly.position,player) < flat(best.position,player))) best = fly
    if (!best) return null
    now.hosting = now.clock+9
    flock.visit(best,perch)
    return best
  }
  function* inhale(way, then) {
    if (now.clock-(last.sneeze ?? -60) > 200 && random() < .45) { last.sneeze = now.clock; return yield* sneeze(way,then) }
    const yaw = Math.atan2(-way.x,-way.z)
    intent.gaze = null
    intent.yaw = yaw
    if (whiff++%2) {
      intent.shift = -.14
      intent.height = .04
      intent.eye = 1.25
      yield* rest(.42)
      intent.height = -.2
      intent.pitch = -.12
      const spot = new THREE.Vector3(player.x+way.x*1.7,0,player.z+way.z*1.7)
      spot.y = height(spot.x,spot.z)+.75
      pollen?.puff(spot)
      for (let t = 0, stir = 0; t < .85;) {
        intent.shift = .34
        intent.squint = true
        const dt = yield
        t += dt; stir -= dt
        if (stir > 0) continue
        stir = .1
        for (const one of flowers) { const d = flat(one,spot); if (d < 1.9) one.nudge(way.x*2.4*(1-d/1.9)+between(-.5,.5),way.z*2.4*(1-d/1.9)+between(-.5,.5)) }
      }
      intent.squint = false
      then?.()
      for (const fly of flock.flock) if (flat(fly.position,spot) < 2.4) flock.shoo(fly,player)
      intent.shift = .1
      intent.pitch = .1
      intent.eye = 1.45
      intent.roll = either(.2)
      yield* rest(.45)
      // Look at that.
      intent.roll = 0
      intent.yaw = yaw+wrap(viewYaw-yaw)*.6
      say?.('happy')
      perk(1.6)
      now.wiggle = .5
      yield* rest(.5)
    } else {
      // Up, eyes shut, face to the sun, and then it sways a little to nobody's
      // tune. That close to the flowers, still and smelling of them, it may well
      // be taken for one.
      const fly = invite(3.2)
      const turned = yaw+wrap(viewYaw-yaw)*.6
      intent.shift = -.04
      intent.squint = true
      yield* ease(.5,k => { intent.height = -.2+.28*k; intent.pitch = .3*k; intent.yaw = yaw+(turned-yaw)*k })
      say?.('happy')
      for (let t = 0; t < 1.25 || fly?.seat && t < 4;) {
        const k = Math.min(1,t/.3)
        intent.roll = .32*k*Math.sin(t*5.2)
        intent.height = .05-.07*k*Math.abs(Math.sin(t*5.2))
        t += yield
      }
      intent.squint = false
      intent.pitch = .1
      intent.roll = 0
      intent.height = -.06
      blink(true)
      yield* rest(.3)
    }
    intent.roll = intent.shift = 0
    intent.height = 0
  }

  return {shake, invite, inhale}
}
