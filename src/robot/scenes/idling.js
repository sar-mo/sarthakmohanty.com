import * as THREE from 'three'
import { flat } from '../../sums.js'
import { clamp, home, roams } from '../range.js'
import { height } from '../../world/terrain.js'

/*
 * In between things, and what he makes of the visitor.
 */
export function idling({around, before, between, blink, body, bow, either, elsewhere, flock, free, intent,
  last, now, pebbles, perk, player, random, rest, say, towards, travel, tree, viewYaw, wind}) {
  let seen = null
  return {
    // Look around, at things rather than at nothing.
    scan:{
      calm:true,
      *act() {
        const sights = [
          ...flock.flock.filter(fly => fly.state !== 'perch' && flat(fly.position,player) < 7).slice(0,2).map(fly => fly.position),
          ...flat(tree.crown,player) < 11 && flat(tree.crown,player) > 4.5 ? [tree.crown] : [],
          ...pebbles.placed() > 1 && flat(pebbles.pile,player) < 6 ? [pebbles.seat(pebbles.placed()-1,new THREE.Vector3())] : []
        ].filter(point => point !== seen).map(point => ({point,luck:random()})).sort((a,b) => a.luck-b.luck).slice(0,2)
        for (const {point} of sights) {
          seen = point
          intent.gaze = point
          intent.fuss = true
          intent.neck = .08
          intent.face = towards(point)
          intent.roll = random() < .5 ? either(.14) : 0
          yield* rest(between(.5,.8))
        }
        // And out over the field.
        intent.gaze = null
        intent.yaw = intent.face = elsewhere()
        intent.pitch = .05
        intent.roll = 0
        yield* rest(between(.6,1))
      }
    },

    // Nowhere in particular, but roughly toward something, taking its time.
    stroll:{
      *act(toward) {
        const point = new THREE.Vector3()
        const way = toward ? Math.atan2(toward.x-player.x,toward.z-player.z) : random()*2*Math.PI
        const far = toward ? clamp(flat(toward,player)-2.4,2,7) : 3.5
        for (let i = 0; i < 40; i++) {
          const angle = way+between(-.35,.35)*(1+i*.2)
          const radius = far*between(.75,1)
          around(player,angle,radius,point)
          if (free(point,.15)) break
        }
        if (!free(point)) return
        yield* rest(.35,{yaw:towards(point)})
        intent.yaw = null
        yield* travel(point,between(2.2,3))
        yield* rest(between(.1,.3))
      }
    },

    // Nothing at all. Weight on one side, eye half shut, listening to the field.
    pause:{
      calm:true,
      *act() {
        intent.yaw = intent.face = elsewhere()
        yield* rest(.7,{pitch:.1, slow:true})
        const side = either(.07)
        const lasts = between(1.2,2.2)
        for (let t = 0; t < lasts;) {
          intent.height = -.06+.03*Math.sin(t*1.5)
          intent.roll = side
          intent.lid = .72
          t += yield
        }
        blink()
        yield* rest(.3,{lid:1})
      }
    },

    settle:{
      calm:true,
      *act() {
        yield* rest(.4,{height:-.13, fuss:true})
        blink()
        yield* rest(.4,{height:0})
      }
    },

    // Still painted, and finds that he can move. Only then he notices who is there.
    wake:{
      calm:true,
      *act() {
        intent.yaw = viewYaw
        intent.pitch = .5
        intent.face = viewYaw
        intent.neck = .1
        yield* rest(.05)
        blink(true)
        yield* rest(.25)
        intent.roll = either(.13)
        perk(.5)
        yield* rest(.7)
        return {name:'greet'}
      }
    },

    // The first thing he does is notice the visitor, unless they have met.
    greet:{
      calm:true, when:() => last.greet === undefined && last.manual === undefined,
      *act() {
        yield* rest(.55,{yaw:viewYaw, pitch:.5, face:viewYaw, fuss:true, neck:.1})
        const side = either(.24)
        yield* rest(.5,{roll:side, eye:1.3})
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
        yield* rest(.35,{paw:null})
        intent.roll = 0
        // A nod.
        yield* rest(.17,{pitch:.16})
        perk(1)
        yield* rest(.7,{pitch:.5})
      }
    },

    // Someone left it a long way out. Head back to where things happen.
    home:{
      when:() => Math.hypot(player.x,player.z) > home+.6 && !roams(player),
      *act() {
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
      }
    },

    // Touched. Whatever he was at, he stops and looks right up at whoever it was, and then shows them the view.
    called:{
      calm:true, hold:10, when:() => now.called,
      *act() {
        intent.yaw = intent.face = viewYaw
        intent.fuss = true
        intent.neck = .12
        intent.eye = 1.35
        perk(.8)
        while (now.called) {
          intent.pitch = now.called === 'up' ? .56 : .08
          yield
        }
      }
    },

    // Somebody has the controls. All he does himself is keep his head up, and he cannot help
    // showing that he likes it at the end of the rainbow.
    manual:{
      hold:9, when:() => now.taken,
      *act() {
        now.wiggle = 0
        perk(1.2)
        body.eye.velocity += 26
        intent.still = true
        intent.eye = 1.15
        while (now.taken) {
          if (bow.entered) { perk(2.2); body.eye.velocity += 22; now.wiggle = .7; say('happy') }
          yield
        }
        return {name:'settle'}
      }
    },

    // Get low, lean into it, and watch it go over the grass.
    brace:{
      hold:4, when:() => wind.at(player) > .5,
      *act() {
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
}
