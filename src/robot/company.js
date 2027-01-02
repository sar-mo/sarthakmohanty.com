import * as THREE from 'three'
import { flat } from '../sums.js'
import { within } from '../plants/plot.js'
import { clamp } from './range.js'
import { height, sand } from '../world/terrain.js'

/*
 * Other animals: who is worth a visit, where to stand, and how to play along.
 */
// On tiptoe, and how near he comes that way: they mind the hurry more than they mind him, and he
// stays a little further off than they would let him.
const creep = 1.2
// He dances with a crab on the beach, and never from the grass beside it.
const fits = ({kind}, {x,z}) => kind !== 'crab' || sand(x,z) > .85
const berth = friend => Math.max(2,friend.bears(creep)+.5)

export function company({blink, body, both, dab, during, either, free, intent, jolt, last, now, perk, place, player, random,
  rest, say, toUs, towards, travel, tree, viewYaw, visible, wilt}) {
  // Whom he went to see last, and whether anything came back.
  let watched = null, answered = false
  // Its idea of how each of them moves.
  function* mimic(kind, round) {
    if (kind === 'rabbit') {
      // Down, down, and up, with a kick in it. Higher every time.
      yield* rest(.3,{height:-.42})
      body.height.velocity += 3.4+round*.7
      body.lean.velocity -= 1.4
      jolt.x.velocity += either(1.2)
      yield* rest(.42,{height:.16})
      dab(player,'path')
      yield* rest(.18,{height:-.2})
    } else if (kind === 'crab') {
      for (const side of [.36,-.36,.36,-.36,0]) yield* rest(.22,{height:-.34, shift:side*.4, roll:-side})
    } else if (kind === 'duck' || kind === 'duckling') {
      // The waddle.
      for (const side of [1,-1,1,-1]) { yield* rest(.16,{roll:.36*side, height:-.22}); yield* rest(.12,{height:-.04}) }
    } else if (kind === 'gull') {
      // Head down, then thrown right back to shout about it.
      yield* rest(.35,{lean:.2, height:-.3, nod:-.3})
      say('happy')
      for (let i = 0; i < 3; i++) { perk(.9); yield* rest(.17,{lean:-.12, height:.1, nod:.5}) }
      intent.nod = null
    } else if (kind === 'bird') {
      // Three notes, or something like them.
      for (const tilt of [.2,-.2,.12]) { perk(1.1); say('happy'); yield* rest(.26,{roll:tilt}) }
    } else {
      for (const nod of [.2,-.04,.2,-.04]) yield* rest(.24,{lean:nod, height:-nod*1.6})
    }
  }
  // Where to stand to talk to somebody: to one side of them, from which both
  // faces can be seen. Nothing if there is no getting there.
  // His head sticks out further than the rest of him, and the oak hangs low.
  function leafy(x, z, at) {
    const far = Math.hypot(at.x-x,at.z-z) || 1, out = 1.1/far
    return [0,out].some(k => tree.covers(leaf.set(x+(at.x-x)*k,0,z+(at.z-z)*k),1.1))
  }
  const leaf = new THREE.Vector3()
  function stance(friend) {
    const {at} = friend
    // Not through the middle of them.
    const past = ({x,z}) => {
      const dx = x-player.x, dz = z-player.z, t = clamp(((at.x-player.x)*dx+(at.z-player.z)*dz)/(dx*dx+dz*dz || 1),0,1)
      return Math.hypot(player.x+dx*t-at.x,player.z+dz*t-at.z) >= friend.bears(creep)
    }
    return place(at,both([.75,1.1,1.45,.4,1.75,2.1]),[-berth(friend)],(spot,turn) => {
      const cost = flat(spot,player)*.7+4*Math.abs(Math.abs(turn)-.9)+(visible(spot) ? 0 : 2.5)+(leafy(spot.x,spot.z,at) ? 9 : 0)
      // Rather nowhere than anywhere.
      return cost < 14 ? cost : Infinity
    },spot => within(spot.x,spot.z) <= -.6 && past(spot) && fits(friend,spot) && free(spot,.05))
  }
  function* visit(friend) {
    const {at} = friend, keep = berth(friend)
    yield* rest(.35,{gaze:at, eye:1.4, roll:either(.16)})
    intent.roll = 0
    intent.height = -.16
    const stand = stance(friend)
    // Quick while it is far off, and on tiptoe for the last of it. Near enough
    // will do, but not with his back to the viewer: then he goes the rest of the way round.
    const seen = () => (at.x-player.x)*toUs.x+(at.z-player.z)*toUs.z > .5*flat(at,player)
    let crept = 0
    const enough = () => flat(at,player) < friend.bears(creep)+.15 ||
      fits(friend,player) && crept > (seen() ? 1.6 : 3.2) && flat(at,player) < keep+.8
    if (stand) yield* during(travel(stand,2.4,.15,enough,1.4),dt => {
      const near = flat(at,player) < keep+2
      if (near) crept += dt
      intent.speed = near ? creep : 2.4
      intent.height = near ? -.24 : -.05
    })
    else if (flat(at,player) > keep+.6) {
      const away = flat(at,player), go = away-keep
      const spot = new THREE.Vector3(player.x+(at.x-player.x)/away*go,0,player.z+(at.z-player.z)/away*go)
      if (free(spot)) yield* travel(spot,1.6,.12,() => flat(at,player) < keep,1.2)
    }
    // Another time, then, and sooner than usual.
    if (!fits(friend,player)) { last.company = now.clock-20; return true }
    intent.height = -.4
    intent.neck = .06
    for (let t = 0; t < .8; ) {
      if (flat(at,player) >= 8) return
      intent.face = towards(at)
      intent.eye = flat(at,player) < 2 ? 1.6 : 1.2
      intent.roll = t < .4 ? .24 : -.22
      t += yield
    }
    // It cannot help itself.
    say('happy')
    now.wiggle = .9
    perk(2.6)
    yield* rest(.45,{roll:0, height:.05})
    // It was heard. Up comes a head, and now somebody is looking back.
    now.wild.life.greet(player,8)
    yield* rest(.5,{height:-.3, eye:1.7})
    // Its turn, then theirs: it does what they do, as well as something that
    // shape can, and they show it how that really goes.
    const {kind} = friend
    const rounds = random() < .5 ? 2 : 3
    for (let round = 0; round < rounds; round++) {
      yield* mimic(kind,round)
      intent.roll = intent.shift = intent.lean = 0
      intent.height = -.14
      const long = inSight(friend) ? friend.reply?.() ?? 0 : 0
      if (!long) {
        if (round === 1 && !answered) return
        if (round) break
        yield* rest(.3)
        continue
      }
      answered = true
      intent.eye = 1.55
      for (let t = 0; t < long;) {
        intent.face = towards(at)
        t += yield
      }
      // A bird answers from up on something, and may well be out of reach there.
      if (!inSight(friend)) break
      // Delighted, every time.
      say('happy')
      perk(1.8)
      now.wiggle = .7
      if (round < rounds-1) {
        // With his back to the viewer nobody would know: round he comes to show it.
        if (!seen()) {
          yield* rest(.75,{gaze:null, yaw:viewYaw})
          Object.assign(intent,{gaze:at, yaw:null})
        }
        yield* rest(.35)
        continue
      }
      yield* rest(.35)
      // Did you see that?
      yield* rest(.8,{gaze:null, yaw:viewYaw, pitch:.25, roll:either(.2)})
    }
    blink()
    yield* rest(.35,{roll:0, shift:0, lean:0, height:0, eye:1.3})
    return true
  }
  // Someone to watch, who is on the ground.
  function inSight({at,shown = true}) {
    return shown && at.y > -1.4 && at.y-height(at.x,at.z) < 1.4
  }
  // Worth walking up to: someone who is up, about, able to answer, and not
  // already leaving. A crab down its hole and a gull out at sea are on the list too.
  function willing(friend) {
    return friend.bears && friend.free && within(friend.at.x,friend.at.z) < -.6 && inSight(friend) &&
      (flat(friend.at,player) < 6 && friend.kind !== 'crab' && !leafy(player.x,player.z,friend.at) || !!stance(friend))
  }
  function nearby() {
    const friend = now.wild?.life.near(player,11,null,watched,willing)
    // Coming out of the garden he is on top of the rabbits before they can get used to him.
    return now.lately === 'twin' && friend?.kind === 'rabbit' ? null : friend
  }

  return {
    // Somebody else lives here. It gets down low and keeps very still, because
    // the last time it did not, they left.
    company:{
      first:6, every:86, keen:2.2, far:10, close:1.32,
      after:{ford:1.6, parade:0, twin:.3},
      find() { const friend = nearby(); return friend && {at:friend.at, with:friend} },
      *act({with:friend}) {
        watched = friend
        answered = false
        // Both of them ought to be in the picture.
        intent.beside = friend.at
        // Everybody can see him coming. They stay for it, if they were only pottering. Whoever
        // leaves all the same, before there was an answer, has ended it, whatever he was at just then.
        let tell = 0
        const well = yield* during(visit(friend),dt => {
          tell -= dt
          if (!inSight(friend)) { intent.beside = null; return !answered }
          if (tell > 0) return
          tell = .25
          friend.visited?.(flat(friend.at,player) < berth(friend)+2.5)
        })
        if (well) return
        // Somebody else will do, and sooner than usual.
        last.company = now.clock-20
        yield* wilt(friend)
      }
    }
  }
}
