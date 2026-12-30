import * as THREE from 'three'
import { flat, wrap } from '../range.js'

/*
 * He goes to see where the rainbow comes down, and it turns out that one can stand in it.
 * It is all over him. If it goes before he has had enough of it, he looks for where it went.
 */
export function rainbowEnd({before_, between, blink, bow, either, flock, free, intent, now, perk, rest, say, travel, view, viewYaw, player}) {
  const l = Math.hypot(view.x,view.z), near = {x:view.x/l, z:view.z/l}
  const top = new THREE.Vector3(), foot = new THREE.Vector3(), before = new THREE.Vector3(), leg = new THREE.Vector3(), toe = new THREE.Vector3()
  return {
    rainbow:{
      // It will not be there for long, so hardly anything else counts.
      first:0, every:300, keen:60, far:16, hold:5,
      find:() => bow?.ready && {at:bow.ends[1]},
      *act() {
        foot.copy(bow.ends[1])
        // Up over his head, to wherever along it he follows it with his eyes.
        const follow = part => { const a = part*Math.PI; top.lerpVectors(bow.ends[1],bow.ends[0],(1-Math.cos(a))/2).y += 5*Math.sin(a); intent.gaze = top }
        // The same from inside it, but only half turned away: his face is worth seeing here.
        const away = Math.sign(wrap(Math.atan2(foot.x-bow.ends[0].x,foot.z-bow.ends[0].z)-viewYaw))
        const face = (aside, pitch = .05) => { intent.gaze = null; intent.yaw = viewYaw+away*aside; intent.pitch = pitch }
        // For a while, or until there is nothing left to stand in.
        function* spend(seconds, act) {
          for (let t = 0; t < seconds && bow.there;) { act?.(t/seconds); t += yield }
        }
        follow(.4)
        intent.eye = 1.6
        perk(1.6)
        yield* rest(1.1)
        say?.('curious')
        // Over there, to just short of it, on the far side if he can: then he looks out through it.
        before.copy(foot).addScaledVector(near,-1.7)
        if (!free(before,.1)) before.copy(foot).addScaledVector(near,1.7)
        if (flat(before,player) > .6) yield* travel(before,3.6,.3,() => { intent.gaze = foot; return !bow.there },12)
        if (!bow.there) return
        intent.face = Math.atan2(player.x-foot.x,player.z-foot.z)
        yield* spend(1.4,part => face(.75*part,.5*part))
        intent.yaw = intent.pitch = null
        intent.gaze = foot
        intent.neck = .14
        intent.lean = .1
        yield* rest(.9)
        blink(true)
        // In he goes.
        intent.neck = intent.lean = 0
        intent.face = null
        yield* travel(foot,1.1,.16,() => { intent.gaze = null; return !bow.there },4)
        intent.face = viewYaw
        perk(1.8)
        say?.('happy')
        // It is on his legs, on one side and on the other.
        const way = either(1)
        for (const side of [way,-way]) {
          leg.set(player.x-near.z*side*.6,player.y-.5,player.z+near.x*side*.6).add(before.set(near.x*.6,0,near.z*.6))
          intent.gaze = leg
          intent.roll = .1*side
          yield* rest(.95)
        }
        intent.roll = 0
        face(0)
        now.wiggle = 1.1
        yield* rest(1.2)
        // He stays a while, or as long as it lasts: holds a foot into it, looks up along it, sits and
        // lets it shine on his face, and watches whoever comes flying through.
        const idle = [
          function* () {
            intent.height = 0
            face(0,-.1)
            yield* spend(.5)
            const side = either(1)
            before_(toe,side)
            intent.paw = toe
            intent.gaze = toe
            intent.roll = -.12*side
            yield* spend(between(1.8,2.6))
            intent.paw = null
            intent.roll = 0
          },
          function* () {
            intent.height = -.3
            yield* spend(between(2.6,3.6),part => face(.35+.6*part,.2+.34*Math.sin(part*Math.PI)))
            blink()
          },
          function* () {
            intent.height = -.42
            face(either(.25),.22)
            intent.lid = .3
            intent.roll = either(.08)
            yield* spend(between(2.6,3.8))
            intent.lid = 1
            intent.roll = 0
            perk(.8)
          },
          function* () {
            const fly = flock.flock.find(fly => flat(fly.position,player) < 3.5 && (fly.position.x-player.x)*near.x+(fly.position.z-player.z)*near.z > -.8)
            if (!fly) return
            intent.height = -.2
            yield* spend(2.4,() => { intent.gaze = fly.position })
          }
        ]
        intent.eye = 1.3
        for (let i = 0; bow.there && i < 9; i++) yield* idle[i%4]()
        if (bow.there) {
          // Up along it once more, all the way over to where it goes.
          Object.assign(intent,{height:0, lid:1, roll:0, paw:null, yaw:null, pitch:null})
          yield* spend(2.6,part => follow(.15+.6*part))
          return
        }
        // Gone. Not over there, not behind him, and not on his foot either.
        Object.assign(intent,{height:0, lid:1, roll:0, paw:null})
        blink(true)
        for (const side of [1,-.8]) { face(side); yield* rest(.8) }
        before_(toe,way)
        intent.gaze = intent.paw = toe
        yield* rest(1)
        intent.paw = null
        face(0)
        say?.('curious')
        yield* rest(.8)
      }
    }
  }
}
