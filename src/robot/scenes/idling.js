import * as THREE from 'three'
import { clamp, flat, wrap } from '../range.js'
import { height } from '../../world/terrain.js'

/*
 * In between things, and what he makes of the visitor.
 */
export function idling({attention, before, between, blink, cursor, ease, either, elsewhere, flock, free, intent,
  look, now, pebbles, perk, player, random, rest, travel, tree, viewYaw, wind}) {
  return {
    // Look around, at things rather than at nothing.
    *scan() {
      const sights = [
        ...flock.flock.filter(fly => fly.state !== 'perch' && flat(fly.position,player) < 7).slice(0,2).map(fly => fly.position),
        ...tree && flat(tree.crown,player) < 11 && flat(tree.crown,player) > 4.5 ? [tree.crown] : [],
        ...pebbles?.placed() > 1 && flat(pebbles.pile,player) < 6 ? [pebbles.seat(pebbles.placed()-1,new THREE.Vector3())] : []
      ].filter(point => point !== now.seen).sort(() => random()-.5).slice(0,2)
      for (const point of sights) {
        now.seen = point
        intent.gaze = point
        intent.fuss = true
        intent.neck = .08
        intent.face = Math.atan2(player.x-point.x,player.z-point.z)
        intent.roll = random() < .5 ? either(.14) : 0
        yield* rest(between(.5,.8))
      }
      // And out over the field.
      intent.gaze = null
      intent.yaw = intent.face = elsewhere()
      intent.pitch = .05
      intent.roll = 0
      yield* rest(between(.6,1))
    },

    // Nowhere in particular, but roughly toward something, taking its time.
    *stroll(toward) {
      const point = new THREE.Vector3()
      const way = toward ? Math.atan2(toward.x-player.x,toward.z-player.z) : random()*2*Math.PI
      const far = toward ? clamp(flat(toward,player)-2.4,2,7) : 3.5
      for (let i = 0; i < 40; i++) {
        const angle = way+between(-.35,.35)*(1+i*.2)
        const radius = far*between(.75,1)
        point.set(player.x+Math.sin(angle)*radius,0,player.z+Math.cos(angle)*radius)
        if (free(point,.15)) break
      }
      if (!free(point)) return
      intent.yaw = Math.atan2(player.x-point.x,player.z-point.z)
      yield* rest(.35)
      intent.yaw = null
      yield* travel(point,between(2.2,3))
      yield* rest(between(.1,.3))
    },

    // Nothing at all. Weight on one side, eye half shut, listening to the field.
    *pause() {
      intent.yaw = intent.face = elsewhere()
      intent.pitch = .1
      intent.slow = true
      yield* rest(.7)
      const side = either(.07)
      const lasts = between(1.2,2.2)
      for (let t = 0; t < lasts;) {
        intent.height = -.06+.03*Math.sin(t*1.5)
        intent.roll = side
        intent.lid = .72
        t += yield
      }
      intent.lid = 1
      blink()
      yield* rest(.3)
    },

    *settle() {
      intent.height = -.13
      intent.fuss = true
      yield* rest(.4)
      blink()
      intent.height = 0
      yield* rest(.4)
    },

    // Someone left it a long way out. Head back to where things happen.
    *home() {
      const out = Math.atan2(player.x,player.z)
      const point = new THREE.Vector3()
      for (let i = 0; i < 30; i++) {
        const angle = out+between(-.5,.5)*(1+i*.1), away = between(7,11.5)
        point.set(Math.sin(angle)*away,0,Math.cos(angle)*away)
        if (free(point,.2)) break
      }
      yield* rest(.4)
      yield* travel(point,2.6,.4)
      yield* rest(.4)
    },

    *greet() {
      intent.yaw = viewYaw
      intent.pitch = .5
      intent.face = viewYaw
      intent.fuss = true
      intent.neck = .1
      yield* rest(.55)
      const side = either(.24)
      intent.roll = side
      intent.eye = 1.3
      yield* rest(.5)
      blink(true)
      yield* rest(.3)
      intent.roll = -side*.8
      // A wave, near enough.
      const hand = new THREE.Vector3()
      // Well out to the side, where it can be seen for what it is.
      const which = Math.sign(side)*1.2
      for (let t = 0; t < 1.35;) {
        intent.paw = before(.55,which+.2*Math.sin(t*11),1.3+.12*Math.cos(t*11),hand)
        t += yield
      }
      intent.paw = null
      yield* rest(.35)
      intent.roll = 0
      // A nod.
      intent.pitch = .16
      yield* rest(.17)
      intent.pitch = .5
      perk(1)
      yield* rest(.7)
    },

    // The cursor supplies the gaze; this is the posture that goes with it.
    *watch() {
      perk(1.2)
      intent.neck = .11
      intent.eye = 1.35
      let cock = .5
      while (attention.on) {
        const near = cursor.distance < .6
        intent.shift = near ? -.06 : .17
        intent.height = near ? -.1 : 0
        intent.fuss = true
        if (intent.face === null || Math.abs(wrap(look.yaw.value-intent.face)) > .5) intent.face = look.yaw.value
        const dt = yield
        cock -= dt
        if (cock < 0) {
          // Tip one way, then usually the other, craning a little each time.
          intent.roll = random() < .25 ? 0 : -Math.sign(intent.roll || random()-.5)*between(.2,.36)
          intent.neck = between(.06,.2)
          cock = between(.55,1.25)
        }
      }
      yield* rest(.25)
    },

    // The cursor stopped moving. Deflate, look elsewhere, shake it off.
    *shrug() {
      intent.yaw = look.yaw.value
      intent.pitch = -.3
      intent.height = -.12
      yield* rest(.45)
      blink()
      intent.yaw = look.yaw.value + either(between(.8,1.3))
      intent.pitch = 0
      yield* rest(.65)
      intent.height = 0
      now.wiggle = .4
      yield* rest(.5)
    },

    // Seen enough of it, however much it still moves. The lid comes down, a
    // sigh, one last look over its shoulder, and off to do something better.
    *bored() {
      const yaw = intent.yaw = look.yaw.value
      const side = either(1)
      intent.pitch = .05
      yield* ease(.25,k => { intent.lid = 1-.5*k })
      yield* rest(.2)
      yield* ease(.4,k => { intent.height = -.13*k; intent.pitch = .05-.25*k })
      blink()
      intent.yaw = yaw+side*1.5
      intent.face = intent.yaw
      intent.fuss = true
      intent.pitch = 0
      yield* rest(.4)
      intent.yaw = yaw+side*.7
      yield* rest(.3)
      intent.yaw = yaw+side*1.7
      intent.lid = 1
      intent.height = 0
      yield* rest(.15)
    },

    // Get low, lean into it, and watch it go over the grass.
    *brace() {
      const passing = new THREE.Vector3()
      intent.yaw = Math.atan2(wind.direction.x,wind.direction.z)
      intent.pitch = .02
      intent.height = -.3
      intent.lean = .16
      intent.shift = .14
      intent.fuss = true
      intent.eye = .75
      let held = 0
      while (wind.at(player) > .42 && held < 4) {
        intent.roll = .05*Math.sin(now.clock*23)
        held += yield
      }
      intent.roll = 0
      intent.lean = intent.shift = 0
      intent.height = -.06
      intent.eye = 1.3
      intent.gaze = passing
      for (let t = 0; t < 1.3;) {
        const away = 4+t*6
        passing.set(player.x+wind.direction.x*away,height(player.x,player.z)+2.2,player.z+wind.direction.z*away)
        t += yield
      }
      now.wiggle = .6
      perk(1.2)
      yield* rest(.7)
    }
  }
}
