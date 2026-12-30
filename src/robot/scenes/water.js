import * as THREE from 'three'
import { height, path, run, seaward, steps, waterline } from '../../world/terrain.js'
import { clamp, flat, wrap } from '../range.js'
import { hull, roomAt } from '../../world/solids.js'

/*
 * The beach and the stream.
 */
// The stretch of beach with nothing on it to trip over.
const open = [-9.5,4.6]

export function water({above, before, before_, between, blink, dab, during, ease, either, finds, intent, jolt, now, obstacles,
  perk, player, puddles, rest, say, sea, shake, travel, view, viewYaw, visible}) {
  const found = []
  return {
    // The sea keeps coming at it and then thinking better of it.
    dare:{
      first:16, every:135, far:9,
      after:{romp:2, comb:1.5, stomp:.4, blossom:1.5},
      // Not from the far side of the meadow: that is all walk and no sea.
      find() { const z = clamp(player.z,...open); return sea && {at:new THREE.Vector3(waterline(z)+3.6,0,z), want:player.x < 3} },
      lure:({at}) => ({at, near:4, over:above({x:at.x+1,z:at.z},1.6), look:above({x:at.x-4,z:at.z},.4)}),
      *act() {
        // Not where the hibiscus stands between him and us, going in or coming out.
        const middle = player.z+between(-1.5,1.5), at = new THREE.Vector3()
        const far = Math.hypot(view.x,view.z)
        const seen = z => [.8,2.6,3.6].every(up => visible(at.set(waterline(z)+up,0,z)) && visible(at.set(at.x+view.x/far*1.3,0,z+view.z/far*1.3)))
        const z = [0,1.5,-1.5,3,-3,4.5,-4.5].map(off => clamp(middle+off,...open)).find(seen) ?? clamp(middle,...open)
        const spot = new THREE.Vector3(), edge = new THREE.Vector3()
        const place = up => spot.set(waterline(z)+up,0,z)
        const watch = () => {
          const x = waterline(z)+sea.wash(z)
          intent.gaze = edge.set(x-.5,height(x,z)+.1,z)
        }
        if (!(yield* during(travel(place(2.6),flat(place(2.6),player) > 9 ? 3.8 : 2.8,.25),watch))) return
        // In it marches, eye nearly shut, up to the ankles.
        intent.eye = .5
        intent.height = -.1
        yield* during(travel(place(-.45),2.8,.15),watch)
        intent.goal = null
        intent.gaze = null
        // Side-on to the sea, so that both it and his face can be seen.
        intent.yaw = intent.face = viewYaw+.3*Math.sign(Math.sin(Math.PI/2-viewYaw))
        perk(3)
        intent.eye = 1.7
        intent.height = .14
        yield* rest(.4)
        // The next one worth running from is that many seconds off.
        const comes = () => {
          for (let s = 0; s < 6; s += .2) if (sea.wash(z,s+.3) > sea.wash(z,s)+.1 && sea.wash(z,s+1) > .75) return s
          return 9
        }
        // Oh. That is quite nice. One foot, then the other, until it is not.
        const toe = new THREE.Vector3()
        let side = either(1)
        for (let i = 0; i < 8 && (i < 4 || comes() < 6); i++) {
          if (i > 1 && comes() < .35) break
          if (i === 4) {
            intent.pitch = .14
            say?.('happy')
            now.wiggle = .6
            perk(1.8)
            yield* rest(.5)
          }
          before_(toe,side)
          intent.paw = toe
          intent.roll = .2*side
          intent.pitch = -.14
          intent.height = -.04
          yield* rest(i ? .15 : .32)
          const from = toe.y
          yield* ease(.13,t => { toe.y = from-.2*t })
          sea.push(toe.x,toe.z,.2,2.2)
          sea.drops(toe.x,toe.z,18,1.3,2.8)
          dab?.(toe)
          intent.paw = null
          intent.eye = 1.3
          perk(1.1)
          side = -side
          yield* rest(.12)
        }
        intent.roll = 0
        if (comes() < 2) {
          // Here it comes. A look at it, a look at us, and out of there.
          intent.gaze = edge.set(waterline(z)-3,height(waterline(z)-3,z)+.6,z)
          intent.eye = 1.7
          intent.height = .12
          intent.shift = -.2
          say?.('startled')
          perk(2.6)
          yield* rest(.35)
          intent.gaze = null
          intent.shift = 0
          intent.yaw = viewYaw
          intent.face = null
          yield* travel(place(3.6),4.6,.2)
        } else {
          intent.face = intent.yaw = null
          intent.pitch = 0
          yield* travel(place(3),3.2,.3)
        }
        intent.height = 0
        intent.eye = 1.1
        intent.yaw = intent.face = viewYaw
        intent.pitch = .08
        yield* rest(.3)
        yield* shake()
        intent.pitch = 0
      }
    },

    // Something is sticking out of the sand.
    comb:{
      first:0, every:80, keen:.8, close:1.24,
      after:{dare:1.8, blossom:1.5},
      find() {
        const [find] = finds.filter(find => !found.includes(find) && sea?.water(find.at.x,find.at.z) < .05).sort((a,b) => flat(a.at,player)-flat(b.at,player))
        return find && {at:find.at, find, want:player.x < -8}
      },
      *act({find}) {
        say?.('curious',14)
        // Not the same one again until he has been to most of the others.
        found.push(find)
        if (found.length > finds.length-2) found.shift()
        const {look, name} = find
        const big = look.y-height(look.x,look.z) >= 1 || name === 'boat' || name === 'rocks'
        intent.gaze = look
        intent.eye = 1.35
        intent.roll = either(.2)
        yield* rest(.25)
        intent.roll = 0
        // The far side of it, so that it lies between him and the visitor, or as
        // near to that as there is room for.
        const front = Math.atan2(view.x,view.z), stand = new THREE.Vector3(), spot = new THREE.Vector3()
        let best = Infinity
        for (let i = 0; i < 24; i++) for (const far of big ? [1.7,2.1,2.5,2.9] : [1.25,1.5]) {
          const angle = front+i*Math.PI/12
          spot.set(look.x+Math.sin(angle)*far,0,look.z+Math.cos(angle)*far)
          // A little to one side is better than square behind it.
          const turn = Math.abs(wrap(angle-front))
          const cost = 1.3*Math.abs(turn-2.3)+.22*flat(spot,player)+.7*far+(visible(spot) ? 0 : 3)
          // One of them lies a little outside his patch. For that he will go.
          if (cost < best && roomAt(obstacles,spot.x,spot.z,hull+.05) && seaward(spot.x,spot.z) < .3) { best = cost; stand.copy(spot) }
        }
        if (best === Infinity) return
        if (!(yield* travel(stand,3,.12))) return
        intent.face = Math.atan2(player.x-look.x,player.z-look.z)
        const side = either(1)
        // What have we here? Right down to it, one way and then the other.
        intent.lean = .12
        intent.height = big ? -.1 : -.3
        intent.neck = .1
        intent.roll = .4*side
        yield* rest(.5)
        intent.roll = -.35*side
        yield* rest(.4)
        blink()
        intent.roll = 0
        // Is it alive? Two taps, and wait.
        const toe = new THREE.Vector3(), way = new THREE.Vector3(look.x-player.x,0,look.z-player.z).normalize()
        const reach = Math.min(1.3,flat(look,player)-.1)
        for (let i = 0; i < 2; i++) {
          toe.set(player.x+way.x*reach,look.y+.4,player.z+way.z*reach)
          intent.paw = toe
          yield* rest(i ? .16 : .4)
          yield* ease(.12,t => { toe.y = look.y+.4-.38*t })
          dab?.(toe,'sand')
          find.tap?.(way.x,way.z,i ? 4.5 : 1.6)
        }
        intent.paw = null
        // It moved. Or it might have.
        intent.eye = 1.7
        intent.shift = -.36
        intent.height = .1
        intent.lean = -.1
        perk(2.8)
        if (find.tap) say?.('startled')
        // Half a step back from it, to be on the safe side.
        yield* during(rest(.5),() => { intent.goal = spot.set(stand.x-way.x*.4,0,stand.z-way.z*.4); intent.speed = 2.4; intent.reach = .05 })
        intent.goal = null
        // Look what he found!
        intent.shift = intent.lean = 0
        intent.gaze = null
        intent.yaw = intent.face = viewYaw
        intent.pitch = .16
        intent.eye = 1.35
        intent.neck = 0
        intent.height = -.04
        yield* rest(.35)
        say?.('happy')
        now.wiggle = .7
        perk(1.8)
        yield* rest(.65)
        intent.pitch = 0
      }
    },

    // Over the stream, one stone at a time, with a look at the water halfway.
    ford:{
      first:26, every:170, keen:.8, far:8,
      after:{stomp:.4, parade:.3},
      find:() => ({at:new THREE.Vector3(path(13),0,player.z < 15.7 ? 13 : 18.4), want:Math.abs(player.x) < 13 && player.z > 3}),
      *act() {
        const north = player.z < run(-.2), way = north ? 1 : -1
        const bank = side => { const z = run(-.2)+side*3; return new THREE.Vector3(path(z),0,z) }
        if (!(yield* travel(bank(-way),2.8,.2))) return
        const ahead = north ? steps : [...steps].reverse()
        const eyes = new THREE.Vector3(ahead[0].x,ahead[0].top,ahead[0].z)
        intent.gaze = eyes
        intent.face = north ? Math.PI : 0
        intent.lean = .1
        intent.height = -.12
        yield* rest(.35)
        const toward = new THREE.Vector3(), toe = new THREE.Vector3(), spot = new THREE.Vector3()
        for (const [i,stone] of ahead.entries()) {
          const next = ahead[i+1]
          eyes.set(next?.x ?? stone.x,stone.top,next?.z ?? stone.z+way*2)
          yield* travel(toward.set(path(stone.z),0,stone.z),2,.12,undefined,1)
          if (i !== 2) continue
          // Halfway: one foot misses, and in it goes.
          // Into the open water between the stones, on the side we can see.
          let side = 1, best = -Infinity
          for (const turn of [-1,1]) for (const out of [.5,.75,1]) {
            before(out,.85*turn,0,toe)
            const clear = Math.min(...steps.map(s => Math.hypot(toe.x-s.x,toe.z-s.z)-s.r))
            const score = Math.min(clear,.3)*4-Math.abs(toe.z-run(toe.x))*1.5+.2*(toe.x*view.x+toe.z*view.z)
            if (score > best) { best = score; side = turn; spot.copy(toe) }
          }
          toe.copy(spot).y += .75
          intent.paw = toe
          intent.gaze = toe
          yield* rest(.3)
          const from = toe.y
          yield* ease(.16,k => { toe.y = from-.74*k; intent.roll = -.42*side*k; intent.height = -.12-.2*k })
          puddles?.push(toe.x,toe.z,.24,2.6)
          puddles?.splash?.(toe.x,toe.z,34)
          dab?.(toe)
          say?.('startled')
          jolt.x.velocity += either(1.6)
          intent.eye = 1.7
          intent.paw = null
          perk(3)
          // All the way over to the other side, and back.
          for (const lean of [.42,-.3,.12]) { intent.roll = lean*side; intent.height = -.1; yield* rest(.2) }
          intent.roll = 0
          intent.eye = 1.2
          intent.gaze = eyes
        }
        intent.height = 0
        intent.lean = 0
        intent.gaze = null
        yield* travel(bank(way),3.2,.25)
        // Made it. One wet foot, held up to the visitor and shaken out.
        intent.yaw = intent.face = viewYaw
        intent.pitch = .14
        yield* rest(.4)
        const side = either(1)
        for (let t = 0; t < .8;) {
          intent.paw = before(1.05,.62*side+.13*Math.sin(t*26),1.05,toe)
          intent.roll = -.14*side
          t += yield
        }
        intent.paw = null
        intent.roll = 0
        now.wiggle = .5
        perk(1.4)
        yield* rest(.45)
      }
    }
  }
}
