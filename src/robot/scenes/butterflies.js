import * as THREE from 'three'
import { clamp, flat, home, wrap } from '../range.js'
import { clearing, height } from '../../world/terrain.js'
import { hull, roomAt } from '../../world/solids.js'

/*
 * Butterflies, and where they lead.
 */
export function butterflies({above, before, between, blink, body, ease, either, flock, flowers, free, inhale, intent, look,
  now, obstacles, perk, pivot, player, pollen, random, rest, say, since, travel, tree, velocity, view, viewYaw, visible}) {
  const smelled = []
  // Those that can be run after, nearest first.
  const about = () => flock.flock
    .filter(fly => fly.state !== 'dance' && !fly.fear && !fly.seat && !tree?.covers(fly.position,1.2) && flat(fly.position,player) < 6 && Math.hypot(fly.position.x,fly.position.z) < home-1)
    .sort((a,b) => flat(a.position,player)-flat(b.position,player))
  // On its way down to him.
  const landing = () => flock.flock.find(fly => fly.seat && (fly.state === 'perch' || fly.position.distanceTo(pivot) < 1.8))
  // Tall flowers only, so there is something to see him lean into, and not one of the last few.
  const tall = (near, far) => flowers.filter(flower => flower.length > .66 && flower.health === 1 && smelled.every(old => flat(old,flower) > 3) &&
    flat(flower,player) > near && flat(flower,player) < far && flat(flower,clearing) > clearing.radius+1.6).sort((a,b) => flat(a,player)-flat(b,player))

  return {
    // A butterfly going the same way. It trots along behind, and by the time it
    // has lost it, it is standing in front of something else.
    follow:{
      // Now and then there is one a little way off, just when he is about to go somewhere.
      lead(at) {
        const away = flat(at,player)
        return away > 2.8 && away < 13 && since('follow') > 30 && since('chase') > 8 &&
          about().find(fly => flat(fly.position,player) < 5.8 && flat(fly.position,player) > .9)
      },
      *act({fly, place, then}) {
        if (!flock.lead(fly,place.over,13)) return
        say?.('curious',14)
        intent.gaze = fly.position
        intent.neck = .12
        intent.eye = 1.35
        intent.roll = either(.18)
        perk(1.1)
        yield* rest(.45)
        intent.roll = 0
        intent.neck = .06
        let hop = between(.8,1.6)
        let there = false
        for (let left = 12; left > 0;) {
          const ahead = flat(fly.position,player)
          there = flat(place.at,player) < place.near
          if (there || !fly.guide && ahead > 5 || fly.fear || ahead > 7) break
          // Once it has crossed over, finish the walk.
          intent.goal = fly.guide ? fly.position : place.at
          intent.reach = fly.guide ? 1.2 : place.near-.3
          intent.speed = ahead > 2.6 ? 3 : 2.2
          const dt = yield
          left -= dt
          if ((hop -= dt) < 0 && velocity.length() > 1.4) { perk(1.7); hop = between(.9,2) }
        }
        intent.goal = null
        // Up and away it goes.
        yield* rest(there ? .5 : .8)
        if (!there) return
        // And what is this?
        intent.gaze = place.look
        intent.neck = 0
        yield* rest(.3)
        return then
      }
    },

    chase:{
      first:3, every:62, keen:.7, dry:true,
      after:{romp:2.4, sniff:2.4, mirror:1.6, bump:.8, stack:1.4, guest:4, company:.8, twin:1.5},
      find() { const [fly] = about(); return fly && {at:fly.position, fly} },
      *act({fly}) {
        // Where the two of them can run: open ground with nothing in the way, and
        // never off behind something or straight away from us.
        const front = Math.atan2(view.x,view.z)
        const legs = []
        const open = (from, to) => {
          for (let k = .25; k <= 1; k += .25) {
            const x = from.x+(to.x-from.x)*k, z = from.z+(to.z-from.z)*k
            if (!roomAt(obstacles,x,z,hull+.35)) return false
          }
          return true
        }
        let from = fly.position, side = either(1)
        for (const turn of [1.35,.55]) {
          const to = new THREE.Vector3()
          let found = false
          for (let i = 0; i < 14 && !found; i++) {
            const angle = front+side*(turn+between(-.3,.3)), far = between(3,4.2)
            to.set(from.x+Math.sin(angle)*far,0,from.z+Math.cos(angle)*far)
            found = Math.hypot(to.x,to.z) < home-1 && to.z < 13 && free(to,.5) && visible(to) && open(from,to)
            if (!found && i%2) side = -side
          }
          if (!found) break
          to.y = height(to.x,to.z)+1.25
          legs.push(from = to)
          side = -side
        }
        if (!legs.length) return
        say?.('happy',14)
        intent.gaze = fly.position
        intent.neck = .12
        intent.roll = either(.2)
        intent.eye = 1.45
        perk(1.3)
        yield* rest(.3)
        // Wind up like a cat, then go.
        intent.roll = 0
        intent.neck = 0
        intent.height = -.24
        intent.lean = .08
        intent.fuss = true
        now.wiggle = .5
        yield* rest(.35)
        intent.height = intent.lean = 0
        intent.fuss = false
        intent.neck = .08
        perk(1.7)
        let hop = .35
        for (const spot of legs) {
          // It is up and off the moment it sees what is coming.
          if (fly.fear || !flock.lead(fly,spot,5)) break
          fly.timer = 0
          for (let left = 3.4; left > 0 && (fly.guide || fly.state === 'perch') && !fly.fear;) {
            const away = flat(fly.position,player)
            if (away > 8) return
            intent.goal = fly.position
            intent.reach = 1.35
            intent.speed = away > 2.4 ? 3.7 : 3
            const dt = yield
            left -= dt
            if ((hop -= dt) < 0 && away < 3) { perk(2.4); hop = between(.5,.9) }
          }
        }
        intent.goal = null
        if (fly.guide) fly.guide = null
        // Now. Down, and up at it with a foot out, and it is not there any more.
        const near = flat(fly.position,player) < 3.4
        intent.neck = 0
        intent.height = -.36
        intent.lean = .1
        yield* rest(.24)
        intent.lean = 0
        intent.height = .16
        perk(3.4)
        body.shift.velocity += 2.6
        if (near) flock.shoo(fly,player)
        const swipe = new THREE.Vector3()
        for (let t = 0; t < .6;) {
          before(1.25,.34*Math.cos(t*10),1.15+.34*Math.sin(t*10),swipe)
          intent.paw = swipe
          t += yield
        }
        intent.paw = null
        // Up there it goes. Oh well.
        intent.height = 0
        intent.neck = .12
        yield* rest(.5)
        intent.gaze = null
        intent.yaw = viewYaw+clamp(wrap(look.yaw.value-viewYaw),-.5,.5)
        intent.pitch = -.12
        intent.neck = 0
        intent.height = -.16
        intent.roll = either(.14)
        intent.eye = 1
        blink()
        yield* rest(.65)
      }
    },

    // A butterfly has decided its head is as good a place as any.
    guest:{
      hold:2, calm:true, counts:true, close:1.35,
      when() { const fly = since('guest') > 45 && landing(); return fly && {fly} },
      *act({fly}) {
        now.hosting = now.clock+9
        intent.goal = null
        intent.gaze = fly.position
        intent.height = -.05
        for (let wait = 6; fly.seat && fly.state !== 'perch' && wait > 0;) {
          // Hold still for the final approach.
          if (fly.position.distanceTo(pivot) < 1.3) { intent.gaze = null; intent.still = true }
          wait -= yield
        }
        if (fly.state !== 'perch' || !fly.seat) { now.hosting = -9; return }
        // Nobody move. Round to us, very slowly, to show what it has there.
        intent.gaze = null
        intent.still = intent.slow = true
        intent.yaw = look.yaw.value+clamp(wrap(viewYaw-look.yaw.value),-1.2,1.2)
        intent.pitch = .26
        intent.eye = 1.6
        yield* rest(.9)
        say?.('happy')
        // One way and then the other: it stays on.
        for (const tip of [.15,-.15]) {
          intent.roll = tip
          intent.pitch = .14
          for (let t = 0; t < .8 && fly.seat && fly.state === 'perch';) t += yield
        }
        intent.roll = 0
        now.hosting = -9
        // And it is off again, out in front where both can be seen.
        if (fly.seat) {
          const way = viewYaw+either(.5)
          flock.lead(fly,new THREE.Vector3(player.x-Math.sin(way)*4,height(player.x,player.z)+2.2,player.z-Math.cos(way)*4),4)
          fly.timer = 0
        }
        intent.slow = intent.still = false
        intent.gaze = fly.position
        intent.neck = .14
        perk(1.4)
        yield* rest(1)
        intent.neck = 0
        now.wiggle = .5
        yield* rest(.45)
      }
    },

    // Walk up, and get its nose right in.
    sniff:{
      first:4, every:110, keen:.6, close:1.3,
      after:{chase:1.5, stack:1.4, nap:1.4, guest:1.4},
      find() {
        const at = tall(1.5,7).filter(flower => Math.hypot(flower.x,flower.z) < home-1)[0]
        return at && {at}
      },
      lure:({at}) => ({at, near:2.3, over:above(at,1.3), look:above(at,.7)}),
      *act({at:led}) {
        const stand = new THREE.Vector3()
        const facing = new THREE.Vector3()
        const nearby = tall(1,7.5)
        let flower
        for (let i = 0; i < 80 && !flower && nearby.length; i++) {
          const option = led && i < 8 ? led : nearby[Math.floor(random()*Math.min(nearby.length,8+i))]
          // Approach side-on to the camera so the inspection reads clearly.
          const angle = Math.atan2(view.x,view.z) + either(between(.45,1.05))
          facing.set(Math.sin(angle),0,Math.cos(angle))
          stand.set(option.x,0,option.z).addScaledVector(facing,-1.5)
          if (free(stand,.1) && visible(stand) && visible(option)) flower = option
        }
        if (!flower) return
        smelled.push(flower)
        if (smelled.length > 4) smelled.shift()
        intent.gaze = flower.top(new THREE.Vector3())
        intent.roll = either(.12)
        yield* rest(.2)
        intent.roll = 0
        if (!(yield* travel(stand,2.9,.08))) return
        intent.face = Math.atan2(-facing.x,-facing.z)
        intent.fuss = true
        yield* rest(.25)
        // In with its nose.
        intent.low = true
        yield* ease(.35,k => { intent.height = -.42*k; intent.shift = .38*k })
        for (let i = 0; i < 2; i++) {
          flower.nudge(-facing.x*1.5,-facing.z*1.5)
          if (i) pollen?.puff(intent.gaze)
          intent.shift = .46
          yield* rest(.16)
          intent.shift = .36
          yield* rest(.14)
        }
        intent.low = false
        yield* inhale(facing)
      }
    }
  }
}
