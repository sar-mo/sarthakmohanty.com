import * as THREE from 'three'
import { clearing, height, pools } from '../../world/terrain.js'
import { flat } from '../range.js'
import { inPlot, within } from '../../plants/plot.js'

/*
 * Things to do in the grass and among the flowers.
 */
export function meadow({above, before, between, blink, body, clocks, dab, during, ease, either, free, inhale, intent,
  invite, jolt, look, now, perk, pivot, player, puddles, random, rest, say, shake, travel, tree, view, viewYaw,
  visible}) {
  // The nearest puddle big enough to see itself in, from the side where the
  // visitor sees it too.
  function reflecting() {
    const toward = new THREE.Vector3(view.x,0,view.z).normalize()
    return pools.filter(pool => pool.rx > 1).map(pool => {
      const reach = 1/Math.hypot(toward.x/pool.rx,toward.z/pool.rz)
      const center = new THREE.Vector3(pool.x,0,pool.z)
      const stand = center.clone().addScaledVector(toward,-reach-.74)
      const water = center.clone().addScaledVector(toward,-reach*.3)
      water.y = height(water.x,water.z)
      return {stand,toward,water}
    }).filter(({stand}) => flat(stand,player) < 9 && free(stand,.02)).sort((a,b) => flat(a.stand,player)-flat(b.stand,player))[0]
  }
  function blooming() {
    const bush = now.wild?.hibiscus, down = bush?.fallen?.[0]
    if (!bush?.at) return null
    return down && random() < .6 ? {at:down.at,near:1.45}
      : {at:new THREE.Vector3(bush.at.x,bush.at.y+1.1,bush.at.z),near:(bush.radius ?? 1.3)+1.25}
  }

  return {
    // Straight through the dandelions, several times, for no reason at all.
    romp:{
      first:5, every:115, dry:true,
      after:{chase:1.5, sniff:1.4, mirror:1.5, dare:1.6, stomp:1.8, rainbow:1.8, hatch:1.5},
      find:() => ({at:clearing, want:clocks?.ripeness > .55}),
      lure:({at}) => ({at, near:clearing.radius+1.2, over:above(at,1.3), look:above(at,.6)}),
      *act() {
        const {x,z,radius} = clearing
        const spot = new THREE.Vector3()
        const middle = new THREE.Vector3(x,height(x,z)+.6,z)
        const front = Math.atan2(view.x,view.z)
        const at = (angle,away) => spot.set(x+Math.sin(angle)*away,0,z+Math.cos(angle)*away)
        const edge = (angle, away) => {
          for (let i = 0; i < 15; i++) if (free(at(angle+Math.ceil(i/2)*.3*(i%2 ? 1 : -1),away),.45)) return true
          return false
        }
        if (!edge(Math.atan2(player.x-x,player.z-z),radius+.5)) return
        // It has seen them, and it knows what they do.
        say?.('happy',14)
        intent.gaze = middle
        intent.eye = 1.45
        perk(1.6)
        const bound = function* (point, speed, reach) {
          let hop = .25
          yield* during(travel(point,speed,reach),dt => {
            if ((hop -= dt) < 0) { perk(2.4); hop = between(.45,.75) }
          })
        }
        yield* bound(spot.clone(),3.4,.3)
        if (flat(player,middle) > radius+1.6) return
        intent.face = Math.atan2(player.x-x,player.z-z)
        intent.height = -.28
        intent.lean = .1
        intent.fuss = true
        now.wiggle = .6
        yield* rest(.5)
        intent.gaze = null
        intent.height = intent.lean = 0
        intent.fuss = false
        perk(2.4)
        // Right across as we see it, and back to the far side of what is left. There
        // are not so many that it can do more and still have some to blow on.
        const side = Math.sin(Math.atan2(player.x-x,player.z-z)-front) > 0 ? 1 : -1
        for (const [angle,away] of [[front-side*1.7,.8],[front+Math.PI,.35]]) {
          if (!edge(angle,radius*away)) continue
          yield* bound(spot.clone(),3.8,.35)
          // Pull up short: weight pitches forward, then settles.
          body.shift.velocity += 1.6
          body.height.velocity -= 1.5
          body.lean.velocity += 1.1
          yield* rest(.12)
        }
        // The ones still standing are between it and us. A great big breath...
        intent.yaw = intent.face = viewYaw
        yield* rest(.3)
        intent.shift = -.2
        intent.height = .1
        intent.pitch = .34
        intent.eye = 1.3
        yield* rest(.5)
        // ...and out, from one side to the other.
        intent.squint = true
        intent.shift = .36
        intent.height = -.24
        intent.pitch = -.2
        const way = either(.5)
        for (let t = 0, puffs = 0; t < .8;) {
          intent.yaw = viewYaw+way*(1-t/.4)
          t += yield
          if (t < puffs*.2+.12) continue
          puffs++
          const s = -Math.sin(look.yaw.value), c = -Math.cos(look.yaw.value)
          clocks.puff(spot.set(player.x+s*1.9,0,player.z+c*1.9),1.4,s*2.6,c*2.6)
        }
        intent.squint = false
        intent.shift = -.06
        intent.height = .06
        intent.eye = 1.6
        say?.('happy')
        // Up they go, and its head goes up after them.
        yield* ease(.9,k => { intent.pitch = -.2+.6*k; intent.yaw = viewYaw+.45*k; intent.roll = .16*Math.sin(k*5) })
        intent.roll = 0
        intent.yaw = viewYaw
        intent.pitch = .1
        now.wiggle = .6
        perk(1.6)
        yield* rest(.5)
      }
    },

    // Someone lives in the puddle, and does everything it does.
    mirror:{
      first:10, every:120, dry:true, close:1.24,
      // To see all of himself in the water he has to look well down into it.
      down:-1.12,
      after:{romp:1.8, chase:1.5, stack:1.5, nap:1.6, company:1.5, ford:.5, stomp:.2, rainbow:2, parade:.4},
      find() { const pool = reflecting(); return pool && {at:pool.stand, pool} },
      lure:({at, pool:{water}}) => ({at, near:1.5, over:water.clone().setY(water.y+.8), look:water}),
      *act({pool}) {
        const {stand,toward,water} = pool
        // Something moved down there, as it was going by.
        say?.('curious',14)
        intent.gaze = water
        intent.eye = 1.4
        intent.roll = either(.16)
        yield* rest(.25)
        intent.roll = 0
        if (!(yield* travel(stand,2.5,.08))) return
        const facing = Math.atan2(-toward.x,-toward.z)
        intent.face = facing
        intent.gaze = water
        intent.lean = .12
        intent.height = -.12
        intent.neck = .1
        yield* rest(.5)
        // It tilts its head. So does the other one.
        const side = either(1)
        intent.eye = 1.5
        intent.roll = .52*side
        yield* rest(.5)
        intent.roll = -.52*side
        yield* rest(.5)
        intent.roll = 0
        // A quick bob, to see if it can keep up.
        intent.height = -.48
        yield* rest(.3)
        intent.height = .16
        yield* rest(.35)
        intent.yaw = null
        intent.gaze = water
        intent.eye = 1.65
        yield* rest(.24)
        say?.('startled')
        perk(3.6)
        body.shift.velocity -= 5
        jolt.x.velocity -= toward.x*4.5
        jolt.z.velocity -= toward.z*4.5
        intent.shift = -.45
        intent.height = .12
        intent.neck = .16
        blink(true)
        yield* rest(.5)
        // Well. One foot, slowly.
        intent.shift = .3
        intent.height = -.3
        intent.lean = .14
        intent.neck = .06
        intent.roll = .2*side
        yield* rest(.4)
        const toe = new THREE.Vector3()
        const near = before(1.3,.3*side,.42,toe).clone()
        intent.paw = toe.copy(near)
        yield* rest(.35)
        yield* ease(.22,t => { toe.y = near.y-.36*t })
        puddles?.push(toe.x,toe.z,.24,2.6)
        puddles?.splash?.(toe.x,toe.z,12)
        dab?.(toe)
        // It broke.
        yield* rest(.12)
        intent.paw = null
        intent.roll = 0
        intent.eye = 1.6
        intent.shift = -.36
        intent.height = .05
        perk(2.4)
        yield* rest(.6)
        // Did you see that?
        say?.('happy')
        intent.gaze = null
        intent.yaw = facing
        intent.pitch = .16
        intent.shift = 0
        intent.height = .02
        now.wiggle = .7
        perk(1.6)
        yield* rest(.7)
      }
    },

    // Out of the sun, or just out of the way.
    nap:{
      first:110, every:260, keen:.45, dry:true, hold:2, calm:true,
      after:{romp:.3, chase:.4, mirror:.4, bump:1.6, play:1.8, stack:1.5, dare:.3},
      find:() => tree && {at:tree.base},
      *act() {
        const {base} = tree
        const spot = new THREE.Vector3()
        const front = Math.atan2(view.x,view.z)
        const first = either(1)
        const side = [first,-first].find(side => {
          const angle = front+side*between(.5,.85)
          return free(spot.set(base.x+Math.sin(angle)*2,0,base.z+Math.cos(angle)*2),.05)
        })
        if (!side) return
        if (!(yield* travel(spot,2.9,.1))) return
        const facing = viewYaw-side*.45
        intent.face = intent.yaw = facing
        intent.pitch = .1
        yield* rest(.3)
        // Turns on the spot first. Nobody knows why.
        intent.fuss = true
        intent.nod = -.35
        const way = either(1)
        yield* ease(1.3,k => {
          intent.face = intent.yaw = facing+way*k*2*Math.PI
          intent.height = -.16*k
        })
        intent.nod = null
        intent.face = intent.yaw = facing
        yield* rest(.2)
        // Down in two goes.
        intent.low = true
        intent.height = -.3
        intent.eye = .8
        yield* rest(.4)
        blink()
        intent.height = -.76
        intent.pitch = -.2
        intent.lid = .45
        yield* rest(.6)
        intent.lid = .07
        intent.eye = .5
        intent.roll = side*.13
        intent.still = true
        // Long enough to be sure of it, and then something lands on its head.
        let fly = null, leaves = -1, woken = 9
        intent.asleep = true
        say?.('sleepy',3)
        for (let t = 0; t < Math.min(woken,6);) {
          intent.height = -.75+.05*Math.sin(t*2.1)
          const before = t
          t += yield
          if (before < .4 && t >= .4) fly = invite(4.5)
          if (t >= 1.7 && leaves < 0 && !fly?.seat) { leaves = tree.riders; tree.over(pivot,1) }
          // A moment to feel it. A leaf that misses is still a leaf going by.
          if (woken === 9 && (fly?.seat && fly.state === 'perch' || leaves >= 0 && (tree.riders > leaves || t > 3.4))) woken = Math.max(2.4,t+.35)
        }
        intent.asleep = false
        intent.slow = false
        intent.roll = 0
        if (fly?.seat && fly.state === 'perch') {
          // One eye, then up, as gently as it can.
          intent.lid = .5
          yield* rest(.45)
          intent.lid = 1
          intent.low = false
          yield* ease(.7,k => { intent.height = -.75+.7*k; intent.pitch = -.2+.4*k })
          return {name:'guest', found:{fly}}
        }
        // Awake at once, and what was that?
        intent.lid = 1
        intent.eye = 1.6
        intent.height = 0
        intent.pitch = .3
        perk(1.9)
        yield* rest(.45)
        intent.yaw = facing+.8
        yield* rest(.4)
        intent.yaw = facing-.5
        yield* rest(.45)
        intent.yaw = facing
        intent.pitch = 0
        intent.eye = 1
        yield* rest(.15)
        yield* shake()
      }
    },

    // The hibiscus, or one of yesterday's flowers on the ground beneath it.
    blossom:{
      first:0, every:200, keen:.7, far:7, close:1.24,
      find() { const flower = blooming(); return flower && {at:flower.at, flower} },
      *act({flower}) {
        const {at, near} = flower
        // Beside it and a little back, so that it looks our way over the flowers.
        const front = Math.atan2(view.x,view.z), stand = new THREE.Vector3(), spot = new THREE.Vector3()
        let best = Infinity
        for (const side of [-1,1]) for (const turn of [2.2,2.05,2.35,1.9,1.6,1.3]) {
          const angle = front+side*turn
          spot.set(at.x+Math.sin(angle)*near,0,at.z+Math.cos(angle)*near)
          const cost = flat(spot,player)+Math.abs(turn-2.2)*5
          if (cost < best && free(spot,.05) && visible(spot)) { best = cost; stand.copy(spot) }
        }
        if (best === Infinity) return
        if (!(yield* travel(stand,2.6,.15))) return
        const low = at.y-height(at.x,at.z) < .5
        intent.gaze = at
        intent.face = Math.atan2(player.x-at.x,player.z-at.z)
        intent.lean = low ? .16 : .08
        intent.height = low ? -.34 : .02
        intent.neck = .12
        yield* rest(.4)
        for (let i = 0; i < 2; i++) {
          intent.shift = .2
          yield* rest(.16)
          intent.shift = .06
          yield* rest(.14)
        }
        yield* inhale(new THREE.Vector3(at.x-player.x,0,at.z-player.z).normalize(),() => now.wild?.hibiscus?.tremble?.(player,1))
      }
    },

    // Someone in the garden who looks a good deal like it, and has no manners.
    twin:{
      first:34, every:320, far:11, close:1.2, dry:true,
      // Only from the side the gate is on. Round the back there is a fence.
      find() {
        const him = now.wild?.garden?.scarecrow
        return him && {at:him.at, him, want:player.z < 6.5 && player.x > -4}
      },
      *act({him}) {
        const gate = inPlot(2.45,-3.5), stand = inPlot(2.5,-.7), {at} = him, face = new THREE.Vector3(at.x,at.y+1.7,at.z)
        if (within(player.x,player.z) < 0 && !(yield* travel(new THREE.Vector3(gate.x,0,gate.z),2.9,.5))) return
        if (!(yield* travel(new THREE.Vector3(stand.x,0,stand.z),2.4,.15))) return
        const toHim = () => Math.atan2(player.x-at.x,player.z-at.z)
        intent.gaze = face
        intent.face = toHim()
        intent.eye = 1.3
        intent.roll = .24
        yield* rest(.45)
        intent.roll = -.24
        yield* rest(.4)
        // The same way round, the same height, and an arm out. Is that how it is done?
        intent.gaze = null
        intent.roll = 0
        intent.yaw = intent.face = viewYaw
        intent.height = .12
        yield* rest(.4)
        const arm = new THREE.Vector3(), off = Math.sign((player.x-at.x)*Math.cos(viewYaw)-(player.z-at.z)*Math.sin(viewYaw)) || 1
        yield* ease(1.1,() => { intent.paw = before(.25,1.5*off,1.05,arm); intent.still = true; intent.roll = -.06*off })
        // A look along at him, without moving anything else.
        intent.still = false
        intent.yaw = null
        intent.gaze = face
        yield* rest(.6)
        intent.paw = null
        intent.roll = 0
        blink()
        // Still nothing. A nudge, then.
        intent.face = toHim()
        intent.height = -.12
        intent.shift = -.12
        yield* rest(.35)
        intent.shift = .34
        intent.lean = .16
        yield* rest(.16)
        him.knock(15)
        intent.shift = -.05
        intent.lean = 0
        // Round it comes, and there is an arm on that side too.
        for (let t = 0; t < .7 && Math.abs(him.angle) < 2.3;) t += yield
        const hit = new THREE.Vector3(player.x-at.x,0,player.z-at.z).normalize()
        now.daze = .9
        jolt.x.velocity += hit.x*4.5
        jolt.z.velocity += hit.z*4.5
        intent.squint = true
        intent.height = -.36
        intent.roll = .24
        say?.('startled')
        yield* rest(.45)
        // Turns to see whether anybody saw that.
        intent.squint = false
        intent.gaze = null
        intent.yaw = intent.face = viewYaw
        intent.pitch = .1
        intent.eye = 1.7
        intent.roll = 0
        intent.height = -.16
        yield* rest(.7)
        intent.eye = 1
        yield* shake()
        intent.pitch = 0
      }
    }
  }
}
