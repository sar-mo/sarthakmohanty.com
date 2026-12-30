import * as THREE from 'three'
import { bank, path, wet } from '../../world/terrain.js'
import { flat, wrap } from '../range.js'

/*
 * Five ducklings take him for their mother. He would only like to go for a walk.
 */
export function parade({blink, body, during, either, free, intent, jolt, now, perk, player, random, rest, say, since, travel, viewYaw, visible}) {
  const ducks = () => now.wild?.ducks
  // A walk that starts beside them and takes the shortest way through the grass, which is
  // taller than they are, to the bare path. All that matters happens there, where they can
  // be seen, and away from the viewer: when he turns round to them he turns round to us.
  let kept = null, keptAt = -9
  const along = z => new THREE.Vector3(path(z)+.1,0,z)
  function course() {
    if (now.clock-keptAt < 3) return kept
    keptAt = now.clock
    kept = null
    const alone = ducks().troop.left, at = new THREE.Vector3()
    if (!alone.length) return null
    for (const b of alone) at.addScaledVector(b.at,1/alone.length)
    const up = [8.4,5.7,3.6,1.6,-.4].map(along), spot = new THREE.Vector3()
    const clear = (a,b) => { for (let t = 0; t <= 1; t += .5/Math.max(.5,flat(a,b))) if (!free(spot.lerpVectors(a,b,t),.2) || bank(spot.x,spot.z) < .4) return false; return true }
    if (!up.every((p,i) => !i || clear(up[i-1],p))) return null
    let least = Infinity
    for (let i = 0; i < 160; i++) {
      const a = random()*2*Math.PI, r = 1.8+random()*1.9, start = new THREE.Vector3(at.x+Math.sin(a)*r,0,at.z+Math.cos(a)*r)
      const half = new THREE.Vector3().lerpVectors(start,up[0],.5).add(spot.set(random()-.5,0,random()-.5).multiplyScalar(3))
      const cost = flat(start,half)+flat(half,up[0])+.4*flat(start,player)+(visible(start) ? 0 : 3)
      if (cost < least && wet(half.x,half.z) > .8 && clear(start,start) && clear(start,half) && clear(half,up[0])) { least = cost; kept = [start,half,...up] }
    }
    return kept
  }

  return {
    parade:{
      first:0, every:300, keen:5, far:7, hold:5,
      after:{rainbow:0},
      // Only when they have been left by themselves, and he is close by as it is.
      find() {
        const troop = ducks()?.troop, way = troop?.ready && since('parade') > 300 && since('rainbow') > 120 && course()
        return way && {at:troop.left[0].at, with:troop, way}
      },
      *act({with:troop, way:list}) {
        const {family:{mother}} = ducks(), [first] = troop.left
        keptAt = -9
        intent.gaze = first.at
        intent.eye = 1.3
        // Their mother is off somewhere with her head under water.
        const near = () => troop.left.some(b => flat(player,b.at) < 2.2)
        yield* during(travel(list[0],3,.15,near),() => troop.wait())
        if (!troop.begin()) return
        const late = troop.tail
        intent.height = -.2
        yield* travel(list[0],1.3,.1)
        const frame = intent.frame = {at:new THREE.Vector3(), close:1.9, share:.5}
        // A little over their heads, or all that would show of him is his roof.
        const them = troop.middle.clone()
        // Both him and all of them, however long the line gets.
        const watch = dt => { frame.at.lerp(troop.middle,1-Math.exp(-3*dt)).setY(troop.middle.y+.3); them.copy(troop.middle).y += 1.75 }
        frame.at.copy(troop.middle)
        const act = run => during(run,watch)
        intent.gaze = late.at
        intent.face = Math.atan2(player.x-late.at.x,player.z-late.at.z)
        intent.height = -.36
        intent.roll = either(.2)
        yield* act(rest(.6))
        intent.roll = 0
        say?.('happy')
        now.wiggle = .7
        yield* act(rest(1.1))
        // That was nice. On with the day.
        intent.gaze = null
        intent.face = null
        intent.height = 0
        intent.eye = 1.1
        yield* act(travel(list[1],1.6,.4))
        yield* act(travel(list[2],2,.3))
        // Out of the grass, onto the path.
        frame.close = 1.6
        yield* act(travel(list[3],1.2,.1))
        // Something is pattering.
        intent.goal = null
        intent.neck = .1
        intent.eye = 1.5
        yield* act(rest(.35))
        now.wild.world?.say?.tiny?.('beg',troop.middle,1)
        intent.gaze = them
        intent.height = .04
        blink()
        yield* act(rest(.95))
        // It is probably nothing. He goes on a little way, and stops dead.
        intent.gaze = null
        intent.neck = 0
        intent.yaw = null
        // By now somebody has counted, and is on her way.
        troop.call()
        yield* act(travel(list[4],1.7,.1))
        intent.shift = -.12
        intent.eye = 1.7
        intent.gaze = them
        perk(1.2)
        yield* act(rest(.6))
        // It is not nothing.
        intent.gaze = null
        intent.yaw = viewYaw
        intent.pitch = .08
        intent.shift = 0
        yield* act(rest(.6))
        // Perhaps if he hurries.
        intent.yaw = null
        intent.pitch = null
        intent.height = -.06
        yield* act(travel(list[5],2.3,.3))
        intent.height = 0
        yield* act(travel(list[6],2.7,.15))
        // Round he turns. Round they stand.
        intent.face = Math.atan2(player.x-troop.middle.x,player.z-troop.middle.z)
        intent.gaze = them
        intent.eye = 1.6
        perk(1.8)
        yield* act(rest(.4))
        troop.gather()
        yield* act(rest(.9))
        intent.height = -.34
        intent.roll = .24
        yield* act(rest(.55))
        // Up he hops. Up they all hop. Higher?
        for (const [low,force] of [[-.3,3],[-.4,5.2]]) {
          if (!troop.on || troop.mood === 'scold') break
          intent.height = low
          intent.roll = 0
          yield* act(rest(.35))
          intent.height = .14
          body.height.velocity += force
          yield* act(rest(.16))
          troop.copy('flap',.75)
          say?.('happy')
          for (let t = 0; t < 1.1 && troop.mood !== 'scold';) { const dt = yield; t += dt; watch(dt) }
        }
        // Is anybody seeing this?
        if (troop.on && troop.mood !== 'scold') {
          intent.gaze = null
          intent.yaw = viewYaw
          intent.pitch = .1
          now.wiggle = .9
          yield* act(rest(.9))
          intent.yaw = intent.pitch = null
          intent.gaze = them
        }
        for (let t = 0; t < 4 && troop.on && troop.mood !== 'scold';) { const dt = yield; t += dt; watch(dt) }
        if (!troop.on) return
        // Their mother. She has a few things to say, and he gets smaller.
        intent.gaze = mother.at
        // Half towards her, so that his face shows.
        const hers = Math.atan2(player.x-mother.at.x,player.z-mother.at.z)
        intent.face = viewYaw+.45*wrap(hers-viewYaw)
        intent.nod = -.04
        intent.height = -.44
        intent.shift = -.26
        intent.eye = 1.5
        jolt.x.velocity += either(.8)
        blink(true)
        yield* act(rest(.9))
        // He did not start it. You saw.
        intent.gaze = null
        intent.yaw = viewYaw
        intent.lid = .7
        yield* act(rest(.8))
        intent.gaze = mother.at
        intent.yaw = null
        intent.lid = .6
        yield* act(rest(.4))
        say?.('sorry')
        for (let t = 0; t < 3 && troop.mood === 'scold';) { const dt = yield; t += dt; watch(dt) }
        // Off they go. All but one.
        intent.lid = 1
        intent.nod = null
        intent.shift = 0
        intent.eye = 1.3
        intent.gaze = late.at
        intent.height = -.3
        yield* act(rest(.8))
        intent.roll = .28
        yield* act(rest(.7))
        intent.roll = 0
        say?.('happy')
        yield* act(rest(.9))
        // He watches it catch up, and finds he has picked something up from them.
        intent.height = .02
        intent.gaze = them
        yield* act(rest(.9))
        intent.gaze = null
        const side = Math.sign(wrap(Math.atan2(player.x-troop.middle.x,player.z-troop.middle.z)-viewYaw)) || 1
        intent.yaw = intent.face = viewYaw-.3*side
        intent.pitch = .06
        for (const roll of [1,-1,1,-1,1,-1]) {
          intent.roll = .32*roll
          intent.height = -.2
          yield* act(rest(.15))
          intent.height = -.04
          yield* act(rest(.11))
        }
        intent.roll = 0
        now.wiggle = .8
        say?.('happy')
        perk(2)
        yield* rest(.8)
      }
    }
  }
}
