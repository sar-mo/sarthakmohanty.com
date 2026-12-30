import * as THREE from 'three'
import { flat } from '../range.js'
import { hull, roomAt } from '../../world/solids.js'

/*
 * He has set the grass on fire again.
 */
export function fire({ablaze, between, beyond, blink, body, dab, during, ease, either, elsewhere, intent, look, now,
  obstacles, perk, player, pose, random, rest, say, travel, view, viewYaw, visible}) {
  // One foot, again and again on the same spot, the other three holding on. At
  // least so many, and after that until the thing is done. The foot is left
  // where it came down, for whoever asked to pick up again.
  function* stomp(flame, side, done, least, most) {
    const sole = new THREE.Vector3()
    const c = Math.cos(look.yaw.value), s = Math.sin(look.yaw.value)
    const aim = (up,off) => sole.set(flame.x+(side*.1+off)*c,flame.y+up,flame.z-(side*.1+off)*s)
    pose.hasty = true
    intent.paw = sole
    // All its weight goes over to the other side, and stays there.
    intent.roll = -.15*side
    try {
      for (let i = 0; i < most && (i < least || !done()); i++) {
        // The first is wound up. The rest are as fast as it can manage, and no
        // two quite alike.
        aim(i ? between(.52,.68) : .82,0)
        sole.quick = i ? 34 : 24
        intent.height = i ? .03 : .1
        intent.shift = -.08
        for (let t = 0, wait = i ? between(.085,.13) : .2; t < wait;) t += yield
        aim(.19,between(-.05,.05))
        sole.quick = 60
        intent.height = -.17
        intent.shift = .2
        body.height.velocity -= 2.6
        body.shift.velocity += .8
        for (let t = 0; t < .075;) t += yield
        dab?.(sole,'path')
        for (let t = 0, wait = between(.05,.1); t < wait;) t += yield
      }
    } finally { pose.hasty = false }
    return sole
  }

  return {
    // It set the field on fire. A jump, a look at you, a run, and then it
    // stamps on every flame until there are none, checks, and breathes out.
    // Called back to it after an interruption, it goes straight to the stamping.
    guilt:{
      hold:6, counts:true, when:() => ablaze().length > 0,
      *act() {
        if (!ablaze().length) return
        // Only the first time is news.
        const caught = now.regret
        now.regret = false
        say?.('startled',2)
        const sight = new THREE.Vector3(), middle = new THREE.Vector3().copy(ablaze()[0])
        const stare = flame => { intent.gaze = sight.copy(flame); sight.y += .4 }
        stare(middle)
        if (caught) {
          // Sees it, and jumps.
          intent.eye = 1.7
          intent.shift = -.36
          intent.height = .1
          perk(3.4)
          yield* rest(.42)
          // You. The fire. You!
          intent.gaze = null
          intent.yaw = viewYaw
          intent.pitch = .4
          intent.shift = -.1
          intent.height = 0
          now.wiggle = .4
          yield* rest(.36)
        }
        intent.eye = 1.6
        const all = ablaze()
        if (all.length > 1) {
          // Which one first?
          for (const flame of [all.at(-1),all[0],all[Math.floor(all.length/2)]]) {
            stare(flame)
            perk(1.2)
            yield* rest(.17)
          }
        }
        intent.gaze = sight
        const near = new THREE.Vector3(), stand = new THREE.Vector3()
        // The same foot for all of it.
        const side = either(1)
        let sole = null
        const lift = () => { intent.paw = sole = null; intent.shift = intent.height = intent.roll = 0 }
        const missed = new Map()
        const blocked = []
        const miss = (flame,most) => {
          missed.set(flame,(missed.get(flame) ?? 0)+1)
          if (missed.get(flame) >= most) beyond.set(flame,flame.seed)
        }
        for (let flame; flame = ablaze()[0];) {
          const mine = flame.seed
          const out = () => !flame.burning || flame.seed !== mine
          // Somewhere with room to stand, a foot's reach from it: this side of it
          // if possible, and not where a boulder would hide the whole thing.
          const from = Math.atan2(player.x-flame.x,player.z-flame.z)
          let best = Infinity
          for (let i = 0; i < 16; i++) {
            const angle = from+Math.ceil(i/2)*.39*(i%2 ? 1 : -1)
            stand.set(flame.x+Math.sin(angle)*1.02,0,flame.z+Math.cos(angle)*1.02)
            // Not between the fire and whoever is watching.
            const hides = Math.max(0,(Math.sin(angle)*view.x+Math.cos(angle)*view.z)/Math.hypot(view.x,view.z)+.35)
            const cost = Math.ceil(i/2)*.39+2*hides+(visible(stand) ? 0 : 1.6)+(blocked.some(at => flat(at,stand) < .5) ? 4 : 0)
            if (cost < best && roomAt(obstacles,stand.x,stand.z,hull+.03)) { best = cost; near.copy(stand) }
          }
          if (best === Infinity) { beyond.set(flame,mine); continue }
          stare(flame)
          middle.copy(flame)
          const far = flat(near,player) > 1.6
          intent.face = Math.atan2(near.x-flame.x,near.z-flame.z)
          intent.fuss = !far
          // Scrambles over there, half hopping.
          let hop = .1
          const there = yield* during(travel(near,far ? 5.4 : 3.2,far ? .14 : .08,out,1),dt => {
            if ((hop -= dt) < 0) { perk(.8); hop = between(.2,.32) }
          })
          intent.fuss = false
          // Ran right over it. That still gets a couple, to be sure.
          if (out()) {
            if (flat(flame,player) < 1.25) {
              sole = yield* stomp(flame,side,out,2,2)
              if (ablaze().length) lift()
            }
            continue
          }
          // Something in the way. Near enough will do; if not, try another side.
          if (!there && (flat(flame,player) > 1.18 || flat(flame,player) < .45)) {
            blocked.push(near.clone())
            miss(flame,4)
            continue
          }
          intent.face = Math.atan2(player.x-flame.x,player.z-flame.z)
          // Pulls up too late, and has to catch itself.
          body.shift.velocity += .9
          // Out, out, out, out: and once more after it has gone.
          sole = yield* stomp(flame,side,out,3+Math.floor(random()*2),7)
          if (ablaze().length) lift()
          // Missed: again, from somewhere else.
          if (!out()) {
            blocked.push(near.clone())
            miss(flame,4)
          }
        }
        intent.face = null
        if (sole) {
          // Silence. Nobody move.
          intent.gaze = sight.copy(sole)
          sight.y += .1
          intent.eye = 1.7
          yield* rest(.5)
          // It picks the foot up slowly, and looks underneath.
          const low = sole.y
          sole.quick = 9
          yield* ease(.55,k => { sole.y = low+.5*k; intent.height = -.17-.1*k; intent.shift = .2-.02*k; intent.roll = -.15*side-.1*side*k })
          yield* rest(.45)
          lift()
          yield* rest(.18)
        } else {
          sight.copy(middle).y += .15
          intent.gaze = sight
          yield* rest(.5)
        }
        // It is out. Up on its toes with one long breath in, and then everything
        // it was holding goes at once: head, shoulders, eyelids. All of it to us.
        intent.gaze = null
        intent.yaw = viewYaw
        intent.eye = 1.25
        yield* ease(.5,k => { intent.height = .15*k; intent.pitch = .24*k; intent.shift = -.1*k })
        yield* rest(.12)
        say?.('relief')
        yield* ease(1.05,k => { intent.height = .15-.51*k; intent.pitch = .24-.56*k; intent.shift = -.1+.12*k; intent.lid = 1-.72*k; intent.eye = 1.25-.25*k })
        yield* rest(.75)
        say?.('sorry',3)
        // Lighter, now. Looks up at the rest of the day.
        intent.yaw = elsewhere()
        yield* ease(.55,k => { intent.height = -.36+.36*k; intent.pitch = -.32+.4*k; intent.lid = .28+.72*k; intent.shift = .02*(1-k) })
        blink(true)
        perk(1.5)
        yield* rest(.8)
        intent.pitch = 0
      }
    }
  }
}
