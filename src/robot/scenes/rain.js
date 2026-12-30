import * as THREE from 'three'
import { height, pools } from '../../world/terrain.js'
import { flat, wrap } from '../range.js'

/*
 * What rain does to him. The first drop is news. After that he either goes looking for
 * puddles or for a roof, and neither turns out quite as he had it planned.
 */
export function rain({before_, beneath, blink, body, dab, drips, ease, either, free, head, intent, jolt, now,
  perk, player, puddles, raining, random, rest, say, shake, soak, travel, tree, view, viewYaw, visible, weather}) {
  let felt = 0
  const crown = new THREE.Vector3()
  const top = (side = 0) => head.localToWorld(crown.set(side,.93,-.15))
  // One heavy drop, all the way down onto his head.
  function* plop(side, rise = 2.6, act = () => {}) {
    const lands = drips.over(top(side),rise)
    for (let t = 0; t < lands;) { act(t); t += yield }
    drips.burst(top(side),7)
    dab?.(player)
    soak.douse(.06)
  }
  // A puddle big enough to be worth it, with nothing between it and the viewer.
  function wade() {
    let best = null, least = 17
    for (const pool of pools) {
      if (pool.rx < 1.2) continue
      const at = new THREE.Vector3(pool.x,0,pool.z), cost = flat(at,player)
      if (cost < least && free(at,-.2) && visible(at)) { least = cost; best = {pool,at} }
    }
    return best
  }
  // Under the leaves, but out in front of them, where he can still be seen.
  function roof() {
    const spot = new THREE.Vector3(), stand = new THREE.Vector3(), front = Math.atan2(view.x,view.z)
    let best = Infinity
    for (let i = -10; i <= 10; i++) for (const far of [1.75,2,2.25,2.5]) {
      const angle = front+i*.14
      spot.set(tree.base.x+Math.sin(angle)*far,0,tree.base.z+Math.cos(angle)*far)
      const cost = Math.abs(i)*.1+Math.abs(far-2)
      if (cost < best && tree.roof(spot.x,spot.z,.3) && free(spot,.04)) { best = cost; stand.copy(spot) }
    }
    return best < Infinity ? stand : null
  }
  // Both front feet down at once, as hard as he can, or as hard as he dares.
  function* stamp(at, force) {
    intent.height = -.24-.2*force
    intent.squint = force > .6
    yield* rest(.2+.14*force)
    intent.height = .22
    body.height.velocity += 2+3.2*force
    intent.neck = .08
    yield* rest(.17+.05*force)
    intent.height = -.2
    body.height.velocity -= 3
    yield* rest(.07)
    puddles.push(at.x,at.z,.24+.12*force,2+3.4*force)
    puddles.heave(at.x,at.z,force)
    dab?.(at)
    intent.neck = 0
    intent.squint = false
  }

  return {
    // The rain is over and he is still dripping. Whatever comes next can wait that long.
    wring:{
      when:() => soak.value > .3 && !raining(),
      *act() {
        blink(true)
        yield* rest(.25)
        yield* shake()
      }
    },

    // Something hit him. He looks up to see what it was, and is hit by another.
    drop:{
      hold:3, close:1.24,
      // Which shower he has already been surprised by.
      when:() => weather?.phase === 'gathering' && felt !== weather.count && weather.age > 10,
      *act() {
        felt = weather.count
        const side = either(1)
        intent.yaw = intent.face = viewYaw+.3*side
        intent.pitch = .02
        yield* rest(.45)
        yield* plop(.08*side,3)
        jolt.x.velocity += .5*side
        intent.height = -.16
        intent.squint = true
        blink(true)
        perk(-1)
        yield* rest(.28)
        intent.squint = false
        intent.eye = 1.5
        intent.height = .02
        intent.roll = .2*side
        yield* rest(.5)
        // Up there?
        intent.roll = -.06*side
        intent.neck = .12
        yield* ease(.45,k => { intent.pitch = .02+.52*k })
        yield* rest(.55)
        yield* plop(0,3.2)
        intent.squint = true
        intent.pitch = -.2
        intent.height = -.2
        intent.neck = 0
        jolt.z.velocity -= .9
        say?.('startled')
        yield* rest(.32)
        for (const roll of [.24,-.24,.16]) { intent.roll = roll; yield* rest(.09) }
        intent.roll = 0
        intent.squint = false
        intent.height = 0
        intent.pitch = .1
        intent.yaw = viewYaw
        intent.eye = 1.45
        yield* rest(.45)
        // Oh. It is that.
        const hard = weather.kind === 'downpour'
        const next = hard && flat(tree.base,player) < 17 && roof() ? 'shelter' : wade() && 'stomp'
        if (hard) { intent.height = -.12; intent.eye = 1.6; perk(1.4) }
        else { say?.('happy'); perk(2); now.wiggle = .6 }
        yield* rest(.35)
        return next && {name:next}
      }
    },

    // First a toe. Then a foot. Then all of him.
    stomp:{
      first:0, every:150, far:14, close:1.2,
      after:{ford:.3, shelter:3},
      find() { const found = wade(); return found && {...found, want:raining() ? 3 : weather.brim.value > .35 ? .8 : 0} },
      *act({pool, at}) {
        const toe = new THREE.Vector3(), edge = new THREE.Vector3()
        const water = new THREE.Vector3(pool.x,height(pool.x,pool.z)+.1,pool.z)
        // From behind it, so that it lies between him and the viewer.
        const from = Math.atan2(player.x-pool.x,player.z-pool.z), front = Math.atan2(view.x,view.z)
        const turn = wrap(from-front), angle = front+Math.sign(turn || 1)*Math.min(2.7,Math.max(1.5,Math.abs(turn)))
        const out = 1.06, rim = (a,k) => edge.set(pool.x+Math.sin(a)*(pool.rx*out+k),0,pool.z+Math.cos(a)*(pool.rz*out+k))
        intent.gaze = water
        intent.eye = 1.35
        const goal = free(rim(angle,.45),0) ? edge.clone() : rim(from,.45).clone()
        if (!(yield* travel(goal,3.2,.18))) return
        const face = Math.atan2(player.x-pool.x,player.z-pool.z)
        intent.face = face
        intent.height = -.12
        intent.roll = either(.2)
        yield* rest(.4)
        intent.roll = 0
        const side = either(1)
        // Tap. Rings go out over it. He watches them go.
        before_(toe,side)
        intent.paw = toe
        yield* rest(.32)
        const high = toe.y
        yield* ease(.16,k => { toe.y = high-.17*k })
        puddles.push(toe.x,toe.z,.14,1.4)
        puddles.splash(toe.x,toe.z,5)
        dab?.(toe)
        yield* rest(.12)
        intent.paw = null
        intent.eye = 1.6
        yield* rest(.5)
        // In he gets.
        intent.gaze = null
        intent.face = intent.yaw = viewYaw+.3*Math.sign(wrap(face-viewYaw) || 1)
        intent.pitch = -.18
        if (!(yield* travel(at,1.5,.12,undefined,1.4))) return
        yield* rest(.15)
        for (const force of [.3,.6]) {
          yield* stamp(before_(toe,either(.5)),force)
          intent.eye = 1.3+.4*force
          perk(1.2)
          intent.pitch = .1
          say?.('happy')
          yield* rest(.4)
          intent.pitch = -.18
        }
        // A look at us. Are you watching? Watch this.
        intent.yaw = viewYaw
        intent.pitch = .12
        intent.roll = .16*side
        now.wiggle = .9
        intent.frame = {at:new THREE.Vector3(player.x,height(player.x,player.z)+1.6,player.z), close:1.5, share:1}
        yield* rest(.65)
        intent.roll = 0
        intent.fuss = true
        yield* rest(.4)
        intent.fuss = false
        yield* stamp(at,1)
        // It all went up. It is all coming down.
        intent.pitch = .4
        intent.eye = 1.8
        intent.height = .1
        yield* rest(.42)
        soak.douse(.75)
        drips.burst(top(),26)
        intent.squint = true
        intent.pitch = -.24
        intent.height = -.34
        say?.('startled')
        yield* rest(.7)
        // One eye open.
        intent.squint = false
        intent.lid = .5
        intent.pitch = 0
        yield* rest(.75)
        blink()
        intent.lid = 1
        intent.height = -.1
        yield* rest(.25)
        yield* shake()
        intent.pitch = .1
        say?.('happy')
        now.wiggle = .7
        perk(2.2)
        yield* rest(.5)
      }
    },

    // A roof, and a dry spot under it that he found all by himself.
    shelter:{
      // From under the tree there is more to see: all the rain he is not in.
      first:0, every:200, keen:4, far:14, close:.85,
      find() { const stand = tree && roof(); return stand && {at:tree.base, stand, want:raining() && weather.pouring && weather.age < 24} },
      lure:beneath,
      *act({stand}) {
        intent.squint = true
        intent.height = -.2
        intent.pitch = -.2
        if (!(yield* travel(stand,4.6,.1))) return
        intent.squint = false
        const side = Math.sign(wrap(Math.atan2(-(tree.base.x-player.x),-(tree.base.z-player.z))-viewYaw)) || 1
        intent.face = intent.yaw = viewYaw+.22*side
        intent.pitch = 0
        intent.height = -.05
        yield* rest(.3)
        yield* shake()
        // It is coming down out there. In here it is not.
        intent.eye = 1.2
        for (const turn of [.75,-.6]) {
          intent.yaw = viewYaw+turn*side
          intent.pitch = .16
          yield* rest(.7)
        }
        intent.yaw = viewYaw
        intent.pitch = .14
        intent.neck = .1
        intent.lid = .55
        intent.roll = .12*side
        say?.('happy')
        now.wiggle = .5
        yield* rest(.6)
        for (let t = 0; t < 1.5;) { intent.roll = .13*side*Math.cos(t*4.2); intent.height = .03*Math.sin(t*8.4); t += yield }
        intent.lid = .3
        intent.roll = 0
        // Nobody told the tree. The viewer had better come closer for this.
        intent.frame = {at:new THREE.Vector3(player.x,height(player.x,player.z)+2.2,player.z), close:1.55, share:1}
        yield* rest(.5)
        yield* plop(0,2.4)
        drips.burst(top(),12)
        soak.douse(.2)
        body.height.velocity -= 2.4
        intent.lid = 1
        intent.neck = 0
        intent.height = -.34
        intent.eye = 1.9
        intent.pitch = 0
        say?.('startled')
        yield* rest(.6)
        yield* ease(.5,k => { intent.pitch = .54*k; intent.height = -.34+.2*k })
        yield* rest(.5)
        intent.pitch = .04
        intent.lid = .6
        yield* rest(.65)
        intent.lid = 1
        intent.face = viewYaw+.2*side
        intent.pitch = .12
        intent.height = .02
        yield* rest(.4)
        // Has it stopped? A foot goes out to see.
        const paw = new THREE.Vector3()
        before_(paw,-side)
        intent.paw = paw
        intent.gaze = paw
        yield* rest(.55)
        const falls = drips.over(paw,2.6)
        yield* rest(falls)
        drips.burst(paw,6)
        dab?.(paw)
        intent.gaze = null
        for (let i = 0; i < 4; i++) { paw.y += i%2 ? -.09 : .09; yield* rest(.07) }
        intent.paw = null
        intent.pitch = .02
        intent.lid = .75
        yield* rest(.35)
        yield* plop(.1*side,2.2)
        drips.burst(top(),10)
        soak.douse(.2)
        // Three in all. He does not even look up.
        intent.lid = .35
        intent.height = -.22
        intent.pitch = -.12
        yield* rest(.55)
        yield* plop(-.1*side,2.2)
        intent.height = -.3
        yield* rest(.75)
        blink(true)
        intent.lid = 1
        intent.eye = 1.5
        intent.height = 0
        intent.pitch = .1
        perk(1.8)
        yield* rest(.35)
        // He is wet through as it is. He may as well enjoy it.
        if (wade()) return {name:'stomp'}
        yield* shake()
      }
    }
  }
}
