import * as THREE from 'three'
import { flat } from '../range.js'
import { hull } from '../../world/solids.js'

/*
 * The oak, and the swing that hangs from it.
 */
export function oak({above, beneath, blink, body, either, free, intent, jolt, now, perk, drips, pivot, player, random, rest, shake, soak, swing,
  travel, tree, view, viewYaw, weather}) {
  return {
    // Shake something loose.
    bump:{
      first:14, every:120,
      after:{play:1.6, nap:.3, company:.4, hatch:0, chick:0, shelter:.2},
      find:() => tree && {at:tree.base},
      lure:beneath,
      *act() {
        const {base,crown} = tree
        const reach = tree.obstacle.radius+hull+.06
        const facing = new THREE.Vector3()
        const stand = new THREE.Vector3()
        let best = Infinity
        const front = Math.atan2(view.x,view.z)
        for (const side of [-1,1]) for (const turn of [1.35,1.55,1.75]) {
          const angle = front+side*turn
          const goal = new THREE.Vector3(base.x-Math.sin(angle)*reach,0,base.z-Math.cos(angle)*reach)
          // On the right the low branches hang between him and us.
          const right = (goal.x-base.x)*view.z-(goal.z-base.z)*view.x
          const cost = flat(goal,player)+(right > 0 ? 20 : 0)
          if (cost < best && free(goal,.05)) { best = cost; stand.copy(goal); facing.set(Math.sin(angle),0,Math.cos(angle)) }
        }
        if (best === Infinity) return
        intent.gaze = crown
        intent.roll = either(.16)
        yield* rest(.25)
        intent.roll = 0
        if (!(yield* travel(stand,2.9,.06))) return
        intent.face = Math.atan2(-facing.x,-facing.z)
        intent.neck = .1
        yield* rest(.35)
        intent.gaze = null
        intent.neck = 0
        intent.yaw = intent.face
        intent.fuss = true
        // After rain it is not only leaves that come down.
        const full = weather?.crown > .12, under = new THREE.Vector3()
        const knocks = 2
        for (let i = 0; i < knocks; i++) {
          intent.pitch = -.22
          intent.height = -.16
          intent.shift = -.3
          yield* rest(.42)
          intent.shift = .72
          body.shift.velocity += 4.4
          yield* rest(.15)
          tree.bump(facing.x,facing.z,i ? 1.5 : 1)
          // Bounce off.
          body.shift.velocity = -3.4
          intent.shift = 0
          intent.squint = true
          yield* rest(.3)
          intent.squint = false
        }
        // Uh oh. It steps out in front, and looks up as the whole lot comes down.
        intent.height = 0
        intent.eye = 1.5
        const side = facing.x*Math.cos(front)-facing.z*Math.sin(front) > 0 ? -1 : 1
        const out = new THREE.Vector3()
        const clear = [.35,.6,.1,.85].some(turn => free(out.set(base.x+Math.sin(front+side*turn)*2.1,0,base.z+Math.cos(front+side*turn)*2.1),.03))
        if (clear) yield* travel(out,3.4,.15)
        intent.face = intent.yaw = viewYaw-side*.25
        intent.pitch = .34
        for (let i = 0; i < 40; i++) {
          tree.over(pivot,1.3+random()*1.1,i%3 ? .75 : .2,-2.2)
          if (full) {
            drips.over(under.copy(pivot).add({x:random()-.5,y:.35,z:random()-.5}),1.6+random())
            if (i%4 === 3) { drips.burst(under,4); soak.douse(.05) }
          }
          if (i%2) yield* rest(.05)
        }
        // Buried.
        intent.pitch = -.12
        intent.eye = .7
        intent.height = -.22
        yield* rest(.55)
        blink(true)
        yield* rest(.2)
        yield* shake()
      }
    },

    // Pushes the swing with a front foot, harder each time, and then takes its
    // eye off it. The plank itself decides what happens.
    play:{
      first:22, every:130,
      after:{bump:2.4, nap:1.5, hatch:.4, chick:.8},
      find:() => swing && {at:swing.rest},
      lure:({at}) => ({at, near:2.7, over:above(at,1.8), look:swing.seat}),
      *act() {
        const {way,seat,rest:still} = swing
        const stand = new THREE.Vector3(), away = new THREE.Vector3(), hand = new THREE.Vector3()
        const at = (side,far) => stand.copy(still).setY(0).addScaledVector(way,side*far)
        const near = flat(player,at(1,2)) < flat(player,at(-1,2)) ? 1 : -1
        const side = [near,-near].find(side => free(at(side,1.42),.02))
        if (!side) return
        at(side,1.42)
        // Everything from here is measured along the way it pushes.
        away.copy(way).multiplyScalar(-side)
        const reachTo = far => { hand.copy(still).addScaledVector(away,far).y = seat.y+.04 }
        function* push(far, seconds) {
          const from = swing.along(away)-.5
          reachTo(from)
          intent.paw = hand
          for (let t = 0; t < seconds;) {
            const k = Math.min(1,t/seconds)
            reachTo(from+(far-from)*k*k*(3-2*k))
            intent.shift = -.1+.3*k
            const dt = yield
            t += dt
            // A foot is a poor thing to push with. All his weight goes in as well.
            const short = 3.4*far-swing.pace(away)
            if (k > .4 && short > 0) swing.nudge(-side*Math.min(short,14*dt))
          }
          yield* rest(.06)
          intent.paw = null
          intent.shift = -.12
        }
        intent.gaze = seat
        intent.roll = either(.16)
        yield* rest(.2)
        intent.roll = 0
        if (!(yield* travel(stand,2.9,.05))) return
        intent.face = Math.atan2(way.x*side,way.z*side)
        intent.fuss = true
        yield* rest(.3)
        intent.fuss = false
        intent.shift = -.12
        intent.eye = 1.45
        for (const far of [.45,.75]) {
          // Once it is moving, wait for it to come back and stop, just in front.
          for (let t = 0; t < 2.6 && Math.abs(swing.along(away))+Math.abs(swing.pace(away)) > .12;) {
            t += yield
            if (swing.along(away) < -.04 && swing.pace(away) > -.06) break
          }
          yield* push(far,.34)
          perk(.8)
        }
        // Did you see that? It steps in and turns its back on it, so to speak.
        const seenAt = now.clock
        intent.gaze = null
        intent.yaw = viewYaw
        intent.pitch = .06
        intent.eye = 1.3
        intent.shift = 0
        intent.height = -.12
        intent.past = swing.obstacle
        intent.goal = at(side,1.1)
        intent.speed = 1.4
        intent.reach = .03
        now.wiggle = .5
        let hit = false
        for (let t = 0, pace = 0; t < 2.6 && !hit;) {
          intent.roll = .14*Math.sin(t*5)
          t += yield
          // Coming back at him, and then all at once it is not.
          const back = swing.pace(away)
          hit = now.knocked >= seenAt || pace < -.9 && back > pace*.6
          pace = back
        }
        intent.goal = null
        intent.roll = 0
        if (hit) {
          intent.squint = true
          if (now.knocked < seenAt) {
            now.daze = .6
            jolt.x.velocity -= away.x*3.4
            jolt.z.velocity -= away.z*3.4
            perk(1.4)
          }
          yield* rest(.4)
          intent.squint = false
          intent.gaze = seat
          intent.eye = 1.6
          intent.height = .06
          intent.neck = .1
          yield* rest(.45)
          // Backs off to a respectful distance, and hopes nobody was looking.
          intent.face = null
          yield* travel(at(side,2.3),2.6,.1)
          intent.gaze = null
          intent.yaw = intent.face = viewYaw
          intent.neck = 0
          intent.height = -.1
          yield* rest(.35)
          blink(true)
          intent.height = 0
        }
        now.wiggle = .6
        perk(1.2)
        yield* rest(.35)
      }
    }
  }
}
