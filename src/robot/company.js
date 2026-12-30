import * as THREE from 'three'
import { within } from '../plants/plot.js'
import { clamp, flat } from './range.js'
import { height } from '../world/terrain.js'

/*
 * Other animals: who is worth a visit, where to stand, and how to play along.
 */
// Who it likes to watch, and how close it dares to come.
const shy = {rabbit:3.5, bird:3.6, gull:4, crab:3.5, duck:4.1, duckling:4, snail:2}
const kinds = Object.keys(shy)

export function company({blink, body, dab, during, ease, either, free, intent, jolt, last, now, perk, player, random,
  rest, say, travel, tree, view, viewYaw, visible}) {
  // Whom he went to see last.
  let watched = null
  // Its idea of how each of them moves.
  function* mimic(kind, round) {
    if (kind === 'rabbit') {
      // Down, down, and up, with a kick in it. Higher every time.
      intent.height = -.42
      yield* rest(.3)
      intent.height = .16
      body.height.velocity += 3.4+round*.7
      body.lean.velocity -= 1.4
      jolt.x.velocity += either(1.2)
      yield* rest(.42)
      dab?.(player,'path')
      intent.height = -.2
      yield* rest(.18)
    } else if (kind === 'crab') {
      for (const side of [.36,-.36,.36,-.36,0]) { intent.height = -.34; intent.shift = side*.4; intent.roll = -side; yield* rest(.22) }
    } else if (kind === 'duck' || kind === 'duckling') {
      // The waddle.
      for (const side of [1,-1,1,-1]) { intent.roll = .36*side; intent.height = -.22; yield* rest(.16); intent.height = -.04; yield* rest(.12) }
    } else if (kind === 'gull') {
      // Head down, then thrown right back to shout about it.
      intent.lean = .2; intent.height = -.3; intent.nod = -.3
      yield* rest(.35)
      intent.lean = -.12; intent.height = .1; intent.nod = .5
      say?.('happy')
      for (let i = 0; i < 3; i++) { perk(.9); yield* rest(.17) }
      intent.nod = null
    } else if (kind === 'bird') {
      // Three notes, or something like them.
      for (const tilt of [.2,-.2,.12]) { intent.roll = tilt; perk(1.1); say?.('happy'); yield* rest(.26) }
    } else {
      for (const nod of [.2,-.04,.2,-.04]) { intent.lean = nod; intent.height = -nod*1.6; yield* rest(.24) }
    }
  }
  // They left before it could say hello. It watches them go, and wilts.
  function* missed({at,hidden}) {
    // Somebody else will do, and sooner than usual.
    last.company = now.clock-20
    intent.goal = null
    intent.gaze = hidden ? null : at
    intent.roll = 0
    intent.height = .1
    intent.neck = .16
    intent.eye = 1.6
    perk(1.6)
    for (let t = 0; t < .8;) {
      if (!hidden) intent.face = Math.atan2(player.x-at.x,player.z-at.z)
      t += yield
    }
    intent.gaze = null
    intent.yaw = intent.face = viewYaw+either(.5)
    intent.neck = 0
    yield* ease(.45,k => { intent.height = .1-.4*k; intent.pitch = -.35*k; intent.lid = 1-.4*k })
    yield* rest(.45)
    intent.lid = 1
    intent.pitch = intent.height = 0
    now.wiggle = .5
    blink()
    yield* rest(.3)
  }
  // Where to stand to talk to somebody: to one side of them, from which both
  // faces can be seen. Nothing if there is no getting there.
  // His head sticks out further than the rest of him, and the oak hangs low.
  function leafy(x, z, at) {
    const far = Math.hypot(at.x-x,at.z-z) || 1, out = 1.1/far
    return !!tree && [0,out].some(k => tree.covers(leaf.set(x+(at.x-x)*k,0,z+(at.z-z)*k),1.1))
  }
  const leaf = new THREE.Vector3()
  function stance({kind,at}) {
    const keep = shy[kind] ?? 3.5
    const stand = new THREE.Vector3(), spot = new THREE.Vector3(), front = Math.atan2(view.x,view.z)
    let best = 14
    for (const turn of [.75,1.1,1.45,.4,1.75,2.1]) for (const side of [-1,1]) {
      const angle = front+side*turn, x = at.x-Math.sin(angle)*keep, z = at.z-Math.cos(angle)*keep
      const cost = Math.hypot(x-player.x,z-player.z)*.7+4*Math.abs(turn-.9)+(visible(spot.set(x,0,z)) ? 0 : 2.5)+(leafy(x,z,at) ? 9 : 0)
      if (within(x,z) > -.6) continue
      // Not through the middle of them.
      const dx = x-player.x, dz = z-player.z, t = clamp(((at.x-player.x)*dx+(at.z-player.z)*dz)/(dx*dx+dz*dz || 1),0,1)
      if (cost >= best || Math.hypot(player.x+dx*t-at.x,player.z+dz*t-at.z) < keep*.72 || !free(spot.set(x,0,z),.05)) continue
      best = cost; stand.set(x,0,z)
    }
    return best < 14 ? stand : null
  }
  function* visit(friend) {
    const {at} = friend, keep = shy[friend.kind] ?? 3.5
    intent.gaze = at
    intent.eye = 1.4
    intent.roll = either(.16)
    yield* rest(.35)
    if (!inSight(friend)) return yield* missed(friend)
    intent.roll = 0
    intent.height = -.16
    const stand = stance(friend)
    // Quick while it is far off, and on tiptoe for the last of it: they mind the
    // hurry more than they mind him. Near enough will do, but not with his back
    // to the viewer: then he goes the rest of the way round.
    const slow = {bird:1.35, rabbit:1.35, gull:1.6}[friend.kind] ?? 1
    const seen = () => (at.x-player.x)*view.x+(at.z-player.z)*view.z > .5*flat(at,player)*Math.hypot(view.x,view.z)
    let crept = 0
    if (stand) yield* during(travel(stand,2.4,.15,() => !inSight(friend) || flat(at,player) < keep*.7 || crept > (seen() ? 1.6 : 3.2) && flat(at,player) < keep+.8,1.4),dt => {
      const near = flat(at,player) < keep+2
      if (near) crept += dt
      intent.speed = near ? slow : 2.4
      intent.height = near ? -.24 : -.05
    })
    else if (flat(at,player) > keep+.6) {
      const away = flat(at,player), go = away-keep
      const spot = new THREE.Vector3(player.x+(at.x-player.x)/away*go,0,player.z+(at.z-player.z)/away*go)
      if (free(spot)) yield* travel(spot,1.6,.12,() => !inSight(friend) || flat(at,player) < keep,1.2)
    }
    if (!inSight(friend)) return yield* missed(friend)
    intent.height = -.4
    intent.neck = .06
    for (let t = 0; t < .8; ) {
      if (!inSight(friend) || flat(at,player) >= 8) return yield* missed(friend)
      intent.face = Math.atan2(player.x-at.x,player.z-at.z)
      intent.eye = flat(at,player) < 2 ? 1.6 : 1.2
      intent.roll = t < .4 ? .24 : -.22
      t += yield
    }
    if (!inSight(friend)) return yield* missed(friend)
    // It cannot help itself.
    intent.roll = 0
    intent.height = .05
    say?.('happy')
    now.wiggle = .9
    perk(2.6)
    yield* rest(.45)
    // It was heard. Up comes a head, and now somebody is looking back.
    now.wild.life.startle(player,8,'hello',.3)
    intent.height = -.3
    intent.eye = 1.7
    yield* rest(.5)
    if (!inSight(friend)) return yield* missed(friend)
    // Its turn, then theirs: it does what they do, as well as something that
    // shape can, and they show it how that really goes.
    const {kind} = friend
    const rounds = random() < .5 ? 2 : 3
    let answered = false
    for (let round = 0; round < rounds; round++) {
      yield* mimic(kind,round)
      intent.roll = intent.shift = intent.lean = 0
      intent.height = -.14
      const long = inSight(friend) ? friend.reply?.() ?? 0 : 0
      if (!long) {
        if (round === 1 && !answered) return yield* missed(friend)
        if (round) break
        yield* rest(.3)
        continue
      }
      answered = true
      intent.eye = 1.55
      for (let t = 0; t < long;) {
        intent.face = Math.atan2(player.x-at.x,player.z-at.z)
        t += yield
      }
      if (!inSight(friend)) break
      // Delighted, every time.
      say?.('happy')
      perk(1.8)
      now.wiggle = .7
      if (round < rounds-1) {
        // With his back to the viewer nobody would know: round he comes to show it.
        if (!seen()) { intent.gaze = null; intent.yaw = viewYaw; yield* rest(.75); intent.gaze = at; intent.yaw = null }
        yield* rest(.35)
        continue
      }
      yield* rest(.35)
      // Did you see that?
      intent.gaze = null
      intent.yaw = viewYaw
      intent.pitch = .25
      intent.roll = either(.2)
      yield* rest(.8)
    }
    intent.roll = intent.shift = intent.lean = 0
    intent.height = 0
    intent.eye = 1.3
    blink()
    yield* rest(.35)
  }
  // Someone to watch, who is on the ground and was not the last one either.
  function inSight({at,hidden,out,here}) {
    return !hidden && out !== false && here !== false && at.y > -1.4 && at.y-height(at.x,at.z) < 1.4
  }
  // Worth walking up to: someone who is up, about, able to answer, and not
  // already leaving. A crab down its hole and a gull out at sea are on the list too.
  function willing(friend) {
    return friend.free && within(friend.at.x,friend.at.z) < -.6 && inSight(friend) &&
      (flat(friend.at,player) < 6 && !leafy(player.x,player.z,friend.at) || !!stance(friend))
  }
  function nearby() {
    const friend = now.wild?.life.near(player,11,kinds,watched,willing)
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
        // Both of them ought to be in the picture.
        intent.beside = friend.at
        // Everybody can see him coming. They stay for it, if they were only pottering.
        let tell = 0
        yield* during(visit(friend),dt => {
          if (!inSight(friend)) intent.beside = null
          if ((tell -= dt) > 0 || !inSight(friend)) return
          tell = .25
          if (friend.visited) friend.visited(flat(friend.at,player) < (shy[friend.kind] ?? 3.5)+2.5)
          else friend.startled?.(player,0,'hello')
        })
      }
    }
  }
}
