import { flat, wrap } from '../sums.js'

/*
 * Things that come over him: a shake, a sneeze, a good long sniff.
 */
export function fits({above, between, blink, body, burst, ease, either, flock, flowers, intent, jolt, last, look, now,
  perch, perk, player, pollen, random, rest, say, soak, towards, tree, viewYaw}) {
  // Like a wet dog.
  function* shake() {
    const yaw = look.yaw.value
    // It takes longer if he really is one.
    const long = .85+.5*Math.min(1,soak.value*1.5)
    intent.still = false
    intent.height = -.1
    intent.pitch = 0
    now.wiggle = long+.05
    for (let t = 0; t < long;) {
      intent.yaw = yaw+.42*Math.sin(t*27)
      intent.roll = .34*Math.sin(t*27+1)
      const before = t
      soak.shake(1)
      t += yield
      if (before < .3 && t >= .3) tree.shed()
    }
    perk(1.3)
    yield* rest(.35,{yaw, roll:0, height:0, eye:1.3})
  }
  // Up, up, and out: whatever is in front of it goes flying.
  function* sneeze(way, then) {
    intent.gaze = null
    intent.yaw = Math.atan2(-way.x,-way.z)
    intent.squint = true
    for (const [pitch,shift,wait] of [[.28,-.1,.26],[.55,-.26,.36]]) {
      yield* rest(wait,{pitch, shift, height:.06})
    }
    body.lean.velocity += 3.4
    yield* rest(.09,{pitch:-.5, shift:.5, height:-.26})
    const spot = above({x:player.x+way.x*1.55,z:player.z+way.z*1.55},.55)
    burst(spot,way)
    then?.()
    for (const fly of flock.flock) if (flat(fly.position,spot) < 3.5) flock.shoo(fly,player)
    jolt.x.velocity -= way.x*4
    jolt.z.velocity -= way.z*4
    yield* rest(.28)
    blink(true)
    yield* rest(.45,{squint:false, shift:-.08, height:.04, pitch:.12, eye:1.6})
    yield* shake()
  }
  // What a noseful of flower does to it. Mostly it is simply lovely; sometimes it
  // blows on them to see them move; and once in a while it gets up its nose.
  let whiff = 0
  // It keeps its head still for somebody, for as long as it is at this.
  function invite(range) {
    if (now.clock-(last.guest ?? -99) < 80) return null
    let best = null, nearest = range
    for (const fly of flock.flock) {
      if (fly.state === 'dance' || fly.fear || fly.guide) continue
      const far = flat(fly.position,player)
      if (far < nearest) { best = fly; nearest = far }
    }
    if (!best) return null
    intent.welcome = true
    flock.visit(best,perch)
    return best
  }
  function* inhale(way, then) {
    if (now.clock-(last.sneeze ?? -60) > 200 && random() < .45) {
      last.sneeze = now.clock
      return yield* sneeze(way,then)
    }
    const yaw = Math.atan2(-way.x,-way.z)
    intent.gaze = null
    intent.yaw = yaw
    if (whiff++%2) {
      yield* rest(.42,{shift:-.14, height:.04, eye:1.25})
      intent.height = -.2
      intent.pitch = -.12
      const spot = above({x:player.x+way.x*1.7,z:player.z+way.z*1.7},.75)
      pollen.puff(spot)
      for (let t = 0, stir = 0; t < .85;) {
        intent.shift = .34
        intent.squint = true
        const dt = yield
        t += dt
        stir -= dt
        if (stir > 0) continue
        stir = .1
        for (const one of flowers) {
          const d = flat(one,spot)
          if (d < 1.9) one.nudge(way.x*2.4*(1-d/1.9)+between(-.5,.5),way.z*2.4*(1-d/1.9)+between(-.5,.5))
        }
      }
      intent.squint = false
      then?.()
      for (const fly of flock.flock) if (flat(fly.position,spot) < 2.4) flock.shoo(fly,player)
      yield* rest(.45,{shift:.1, pitch:.1, eye:1.45, roll:either(.2)})
      // Look at that.
      say('happy')
      perk(1.6)
      now.wiggle = .5
      yield* rest(.5,{roll:0, yaw:yaw+wrap(viewYaw-yaw)*.6})
    } else {
      // Up, eyes shut, face to the sun, and then it sways a little to nobody's
      // tune. That close to the flowers, still and smelling of them, it may well
      // be taken for one.
      const fly = invite(3.2)
      const turned = yaw+wrap(viewYaw-yaw)*.6
      intent.shift = -.04
      intent.squint = true
      yield* ease(.5,k => { intent.height = -.2+.28*k; intent.pitch = .3*k; intent.yaw = yaw+(turned-yaw)*k })
      say('happy')
      for (let t = 0; t < 1.25 || fly?.seat && t < 4;) {
        const k = Math.min(1,t/.3)
        intent.roll = .32*k*Math.sin(t*5.2)
        intent.height = .05-.07*k*Math.abs(Math.sin(t*5.2))
        t += yield
      }
      blink(true)
      yield* rest(.3,{squint:false, pitch:.1, roll:0, height:-.06})
    }
  }
  // Somebody has gone who was nice to have about. He watches them go, if they can be seen, and wilts.
  function* wilt({at, shown = true}) {
    perk(1.6)
    Object.assign(intent,{gaze:shown ? at : null, roll:0, shift:0, lean:0, nod:null, height:.1, neck:.16, eye:1.6})
    for (let t = 0; t < .8;) {
      if (shown) intent.face = towards(at)
      t += yield
    }
    intent.gaze = null
    intent.yaw = intent.face = viewYaw+either(.5)
    intent.neck = 0
    yield* ease(.45,k => { intent.height = .1-.4*k; intent.pitch = -.35*k; intent.lid = 1-.4*k })
    yield* rest(.45)
    now.wiggle = .5
    blink()
    yield* rest(.3,{lid:1, pitch:0, height:0})
  }

  return {shake, invite, inhale, wilt}
}
