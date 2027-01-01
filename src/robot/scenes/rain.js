import * as THREE from 'three'
import { flat, wrap } from '../../sums.js'
import { pools } from '../../world/terrain.js'

/*
 * What rain does to him. The first drop is news. After that he either goes looking for
 * puddles or for a roof, and neither turns out quite as he had it planned.
 */
export function rain({above, around, before_, beneath, blink, body, dab, drips, ease, either, free, front, head, intent, jolt, now,
  perk, place, player, puddles, raining, rest, say, shake, soak, towards, travel, tree, viewYaw, visible, weather}) {
  let felt = 0
  const crown = new THREE.Vector3()
  const top = (side = 0) => head.localToWorld(crown.set(side,.93,-.15))
  // One heavy drop, all the way down onto his head.
  function* plop(side, rise = 2.6, act = () => {}) {
    const lands = drips.over(top(side),rise)
    for (let t = 0; t < lands;) { act(t); t += yield }
    drips.burst(top(side),7)
    dab(player)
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
  const ways = Array.from({length:21},(_,i) => (i-10)*.14)
  const roof = () => place(tree.base,ways,[1.75,2,2.25,2.5],(_,turn,far) => Math.round(Math.abs(turn)/.14)*.1+Math.abs(far-2),
    spot => tree.roof(spot.x,spot.z,.3) && free(spot,.04))
  // Both front feet down at once, as hard as he can, or as hard as he dares.
  function* stamp(at, force) {
    yield* rest(.2+.14*force,{height:-.24-.2*force, squint:force > .6})
    body.height.velocity += 2+3.2*force
    yield* rest(.17+.05*force,{height:.22, neck:.08})
    body.height.velocity -= 3
    yield* rest(.07,{height:-.2})
    puddles.push(at.x,at.z,.24+.12*force,2+3.4*force)
    puddles.heave(at.x,at.z,force)
    dab(at)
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
      when:() => weather.phase === 'gathering' && felt !== weather.count && weather.age > 10,
      *act() {
        felt = weather.count
        const side = either(1)
        yield* rest(.45,{yaw:viewYaw+.3*side, face:viewYaw+.3*side, pitch:.02})
        yield* plop(.08*side,3)
        jolt.x.velocity += .5*side
        blink(true)
        perk(-1)
        yield* rest(.28,{height:-.16, squint:true})
        yield* rest(.5,{squint:false, eye:1.5, height:.02, roll:.2*side})
        // Up there?
        intent.roll = -.06*side
        intent.neck = .12
        yield* ease(.45,k => { intent.pitch = .02+.52*k })
        yield* rest(.55)
        yield* plop(0,3.2)
        jolt.z.velocity -= .9
        say('startled')
        yield* rest(.32,{squint:true, pitch:-.2, height:-.2, neck:0})
        for (const roll of [.24,-.24,.16]) yield* rest(.09,{roll})
        yield* rest(.45,{roll:0, squint:false, height:0, pitch:.1, yaw:viewYaw, eye:1.45})
        // Oh. It is that.
        const hard = weather.kind === 'downpour'
        const next = hard && flat(tree.base,player) < 17 && roof() ? 'shelter' : wade() && 'stomp'
        if (hard) { intent.height = -.12; intent.eye = 1.6; perk(1.4) }
        else { say('happy'); perk(2); now.wiggle = .6 }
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
        const water = above(pool,.1)
        // From behind it, so that it lies between him and the viewer.
        const from = towards(pool)
        const turn = wrap(from-front), angle = front+Math.sign(turn || 1)*Math.min(2.7,Math.max(1.5,Math.abs(turn)))
        const out = 1.06, rim = (a,k) => edge.set(pool.x+Math.sin(a)*(pool.rx*out+k),0,pool.z+Math.cos(a)*(pool.rz*out+k))
        intent.gaze = water
        intent.eye = 1.35
        const goal = free(rim(angle,.45),0) ? edge.clone() : rim(from,.45).clone()
        if (!(yield* travel(goal,3.2,.18))) return
        const face = towards(pool)
        yield* rest(.4,{face, height:-.12, roll:either(.2)})
        intent.roll = 0
        const side = either(1)
        // Tap. Rings go out over it. He watches them go.
        yield* rest(.32,{paw:before_(toe,side)})
        const high = toe.y
        yield* ease(.16,k => { toe.y = high-.17*k })
        puddles.push(toe.x,toe.z,.14,1.4)
        puddles.splash(toe.x,toe.z,5)
        dab(toe)
        yield* rest(.12)
        yield* rest(.5,{paw:null, eye:1.6})
        // In he gets.
        intent.gaze = null
        intent.face = intent.yaw = viewYaw+.3*Math.sign(wrap(face-viewYaw) || 1)
        intent.pitch = -.18
        if (!(yield* travel(at,1.5,.12,undefined,1.4))) return
        yield* rest(.15)
        for (const force of [.3,.6]) {
          yield* stamp(before_(toe,either(.5)),force)
          perk(1.2)
          say('happy')
          yield* rest(.4,{eye:1.3+.4*force, pitch:.1})
          intent.pitch = -.18
        }
        // A look at us. Are you watching? Watch this.
        intent.yaw = viewYaw
        intent.pitch = .12
        intent.roll = .16*side
        now.wiggle = .9
        intent.frame = {at:above(player,1.6), close:1.5, share:1}
        yield* rest(.65)
        yield* rest(.4,{roll:0, fuss:true})
        intent.fuss = false
        yield* stamp(at,1)
        // It all went up. It is all coming down.
        yield* rest(.42,{pitch:.4, eye:1.8, height:.1})
        soak.douse(.75)
        drips.burst(top(),26)
        say('startled')
        yield* rest(.7,{squint:true, pitch:-.24, height:-.34})
        // One eye open.
        yield* rest(.75,{squint:false, lid:.5, pitch:0})
        blink()
        yield* rest(.25,{lid:1, height:-.1})
        yield* shake()
        say('happy')
        now.wiggle = .7
        perk(2.2)
        yield* rest(.5,{pitch:.1})
      }
    },

    // A roof, and a dry spot under it that he found all by himself.
    shelter:{
      // From under the tree there is more to see: all the rain he is not in.
      first:0, every:200, keen:4, far:14, close:.85,
      find() { const stand = roof(); return stand && {at:tree.base, stand, want:raining() && weather.pouring && weather.age < 24} },
      lure:beneath,
      *act({stand}) {
        intent.squint = true
        intent.height = -.2
        intent.pitch = -.2
        if (!(yield* travel(stand,4.6,.1))) return
        intent.squint = false
        const side = Math.sign(wrap(towards(tree.base)-viewYaw)) || 1
        yield* rest(.3,{face:viewYaw+.22*side, yaw:viewYaw+.22*side, pitch:0, height:-.05})
        yield* shake()
        // It is coming down out there. In here it is not.
        intent.eye = 1.2
        for (const turn of [.75,-.6]) {
          yield* rest(.7,{yaw:viewYaw+turn*side, pitch:.16})
        }
        say('happy')
        now.wiggle = .5
        yield* rest(.6,{yaw:viewYaw, pitch:.14, neck:.1, lid:.55, roll:.12*side})
        for (let t = 0; t < 1.5;) { intent.roll = .13*side*Math.cos(t*4.2); intent.height = .03*Math.sin(t*8.4); t += yield }
        intent.lid = .3
        intent.roll = 0
        // Nobody told the tree. The viewer had better come closer for this.
        intent.frame = {at:above(player,2.2), close:1.55, share:1}
        yield* rest(.5)
        yield* plop(0,2.4)
        drips.burst(top(),12)
        soak.douse(.2)
        body.height.velocity -= 2.4
        say('startled')
        yield* rest(.6,{lid:1, neck:0, height:-.34, eye:1.9, pitch:0})
        yield* ease(.5,k => { intent.pitch = .54*k; intent.height = -.34+.2*k })
        yield* rest(.5)
        yield* rest(.65,{pitch:.04, lid:.6})
        yield* rest(.4,{lid:1, face:viewYaw+.2*side, pitch:.12, height:.02})
        // Has it stopped? A foot goes out to see.
        const paw = new THREE.Vector3()
        intent.gaze = intent.paw = before_(paw,-side)
        yield* rest(.55)
        const falls = drips.over(paw,2.6)
        yield* rest(falls)
        drips.burst(paw,6)
        dab(paw)
        intent.gaze = null
        for (let i = 0; i < 4; i++) { paw.y += i%2 ? -.09 : .09; yield* rest(.07) }
        yield* rest(.35,{paw:null, pitch:.02, lid:.75})
        yield* plop(.1*side,2.2)
        drips.burst(top(),10)
        soak.douse(.2)
        // Three in all. He does not even look up.
        yield* rest(.55,{lid:.35, height:-.22, pitch:-.12})
        yield* plop(-.1*side,2.2)
        yield* rest(.75,{height:-.3})
        blink(true)
        perk(1.8)
        yield* rest(.35,{lid:1, eye:1.5, height:0, pitch:.1})
        // He is wet through as it is. He may as well enjoy it.
        if (wade()) return {name:'stomp'}
        yield* shake()
      }
    }
  }
}
