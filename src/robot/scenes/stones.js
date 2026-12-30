import * as THREE from 'three'
import { clamp, flat } from '../range.js'
import { height } from '../../world/terrain.js'

/*
 * His pile of stones.
 */
export function stones({between, blink, either, flock, free, intent, jaw, look, now, obstacles, pebbles, perk,
  player, random, reach, rest, say, travel, view, viewYaw}) {
  return {
    // Carry stones home in its jaw, one at a time, and balance them. It has no
    // hands, so all the care is in how it lowers its head.
    stack:{
      first:14, every:105, keen:.8, dry:true, hold:2, close:1.2,
      after:{mirror:1.6, play:1.3},
      find() { const stone = pebbles?.next(player); return stone && {at:stone.position, stone} },
      *act({stone}) {
        const {pile} = pebbles
        // Every pause in here, well under half as long as it was first written.
        const beat = seconds => rest(seconds*.42)
        const stand = new THREE.Vector3()
        const goal = new THREE.Vector3()
        const front = Math.atan2(view.x,view.z)
        const away = 1.36, close = .76
        const heap = obstacles.find(rock => flat(rock.center,pile) < .01)
        // Somewhere to stand that shows its face, without going far for it.
        const beside = point => {
          let best = Infinity
          for (let i = 0; i < 24; i++) {
            const angle = i*Math.PI/12
            goal.set(point.x+Math.sin(angle)*away,0,point.z+Math.cos(angle)*away)
            const cost = 1.7*Math.max(0,Math.cos(angle-front)+.25)+.3*flat(goal,player)
            if (cost < best && free(goal,.03)) { best = cost; stand.copy(goal) }
          }
          return best < Infinity
        }
        // How far above its own feet something is: 0 on the ground, 1 at eye level.
        const high = y => clamp((y-height(player.x,player.z)-.1)/1.05,0,1)
        // The last little way, straight in, with the stone between its feet.
        function* creep(point) {
          intent.past = heap
          const line = stand.clone().sub(point).setY(0).normalize()
          intent.fuss = true
          yield* travel(goal.copy(point).addScaledVector(line,close),1.5,.05)
        }
        function* retreat() {
          yield* travel(goal.copy(stand),1.8,.1)
          intent.past = null
        }
        const toward = point => Math.atan2(player.x-point.x,player.z-point.z)
        const up = new THREE.Vector3()
        try {
          intent.gaze = stone.position
          intent.roll = either(.22)
          intent.eye = 1.3
          yield* beat(.8)
          intent.roll = 0
          let drops = 0
          for (let carried = 0; carried < 1 && stone; carried++) {
            if (!beside(stone.position)) return
            intent.gaze = stone.position
            intent.eye = 1.15
            if (!(yield* travel(stand,3.4,.05))) return
            intent.face = toward(stone.position)
            intent.fuss = true
            intent.neck = .08
            intent.roll = either(.14)
            yield* beat(.6)
            yield* creep(stone.position)
            intent.face = toward(stone.position)
            // Down on its elbows, fingers out.
            intent.roll = intent.neck = 0
            intent.squint = true
            const lift = high(stone.position.y)
            intent.nod = THREE.MathUtils.lerp(-.5,-.14,lift)
            intent.low = true
            intent.height = THREE.MathUtils.lerp(-.42,.05,lift)
            jaw.out = THREE.MathUtils.lerp(.95,.4,lift)
            jaw.gap = .36
            yield* beat(.35)
            intent.grip = stone.position
            if (!(yield* reach(.06))) return
            jaw.hold(stone)
            intent.grip = null
            yield* beat(.3)
            // It is heavier than it looks.
            intent.shift = -.1
            intent.height = -.34
            yield* beat(.22)
            intent.squint = false
            intent.shift = 0
            intent.nod = .1
            intent.height = 0
            intent.low = false
            jaw.out = .3
            perk(.8)
            yield* beat(.6)
            intent.past = null

            if (!beside(pile)) return
            intent.gaze = null
            intent.nod = .02
            const slip = !drops && random() < .22 ? between(.6,1.6) : Infinity
            let gone = 0
            const trip = travel(stand,3,.04)
            let step = trip.next()
            while (!step.done && gone < slip) {
              const dt = yield
              gone += dt
              // Head up and a bit proud, swaying with the weight.
              intent.roll = .05*Math.sin(now.clock*7)
              step = trip.next(dt)
            }
            intent.roll = 0
            if (!step.done) {
              // Something went past. It turned to look, and opened its mouth.
              const fly = flock.flock.filter(fly => flat(fly.position,player) < 6)[0]
              intent.goal = null
              intent.nod = null
              intent.gaze = fly?.position ?? null
              if (!fly) intent.yaw = look.yaw.value+either(1)
              intent.eye = 1.5
              intent.neck = .1
              yield* beat(.55)
              jaw.gap = .38
              jaw.drop()
              pebbles.release(stone)
              yield* beat(.6)
              intent.neck = 0
              intent.gaze = stone.position
              intent.height = -.2
              intent.eye = .7
              jaw.rest()
              yield* beat(1)
              blink(true)
              intent.height = 0
              drops++
              carried--
              continue
            }
            if (!step.value) return

            // Over the top of the tower, stop, then down by its own weight.
            const slot = pebbles.placed()
            const seat = pebbles.seat(slot,new THREE.Vector3())
            intent.face = toward(pile)
            intent.yaw = null
            intent.gaze = seat
            yield* creep(pile)
            intent.face = toward(pile)
            intent.fuss = true
            intent.low = slot < 3
            const rise = high(seat.y)
            intent.nod = THREE.MathUtils.lerp(-.46,-.1,rise)
            intent.height = THREE.MathUtils.lerp(-.3,.1,rise)
            intent.neck = .06*slot
            intent.eye = .9
            jaw.out = THREE.MathUtils.lerp(.85,.36,rise)
            up.copy(seat)
            up.y += .2
            intent.grip = up
            yield* beat(.2)
            if (!(yield* reach(.07,3))) return
            intent.squint = intent.still = true
            yield* beat(.2)
            for (let t = 0; t < .55;) {
              const dt = yield
              t += dt
              up.y = seat.y+.2*(1-THREE.MathUtils.smoothstep(t,0,.5))
            }
            yield* reach(.035,1.2)
            // Let go, and hardly dare to move.
            jaw.gap = .37
            jaw.drop()
            pebbles.place(stone)
            yield* beat(.35)
            up.y += .42
            yield* beat(.4)
            intent.grip = null
            intent.squint = intent.still = intent.low = false
            intent.nod = null
            intent.height = 0
            intent.shift = -.16
            intent.neck = 0
            jaw.rest()
            intent.gaze = seat
            intent.eye = 1.15
            intent.shift = 0
            yield* retreat()
            intent.face = toward(pile)
            yield* beat(.3)
            if (slot > 2 && random() < .16) {
              // So close.
              pebbles.topple()
              intent.eye = 1.6
              intent.shift = -.25
              perk(1.8)
              yield* beat(.9)
              intent.shift = 0
              intent.height = -.36
              intent.eye = .55
              intent.gaze = null
              intent.pitch = -.42
              yield* beat(1.7)
              blink(true)
              yield* beat(.6)
              return
            }
            intent.shift = 0
            stone = pebbles.next(player)
          }
          // Look it over from one side, then the other, then at you.
          const top = pebbles.seat(Math.max(0,pebbles.placed()-1),new THREE.Vector3())
          intent.gaze = top
          intent.neck = .12
          intent.roll = .24
          intent.height = -.08
          yield* beat(.9)
          intent.roll = -.22
          intent.height = .03
          yield* beat(.8)
          intent.roll = intent.height = 0
          intent.gaze = null
          intent.yaw = intent.face = viewYaw
          intent.pitch = .2
          intent.eye = 1.4
          yield* beat(.7)
          say?.('happy')
          now.wiggle = .6
          perk(1.8)
          yield* beat(1.3)
        } finally {
          jaw.drop()
          jaw.rest()
          pebbles.release(stone)
        }
      }
    }
  }
}
