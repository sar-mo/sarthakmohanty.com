import * as THREE from 'three'
import { flat, wrap } from '../../sums.js'
import { bank, path, wet } from '../../world/terrain.js'

/*
 * Five ducklings take him for their mother. He would only like to go for a walk.
 */
export function parade({around, blink, body, during, either, free, intent, jolt, now, perk, player, random, rest, say, since, towards, travel, until, viewYaw, visible, wilt}) {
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
      const a = random()*2*Math.PI, r = 1.8+random()*1.9, start = around(at,a,r)
      const half = new THREE.Vector3().lerpVectors(start,up[0],.5).add(spot.set(random()-.5,0,random()-.5).multiplyScalar(3))
      const cost = flat(start,half)+flat(half,up[0])+.4*flat(start,player)+(visible(start) ? 0 : 3)
      if (cost < least && wet(half.x,half.z) > .8 && clear(start,start) && clear(start,half) && clear(half,up[0])) { least = cost; kept = [start,half,...up] }
    }
    return kept
  }

  return {
    parade:{
      first:0, every:300, keen:5, far:12, hold:5,
      after:{rainbow:0},
      // Only when they have been left by themselves, and he is not far off as it is. That does
      // not last, so whatever small thing he was at can wait, unless he is asleep.
      when() { return !intent.asleep && !intent.welcome && this.find() },
      find() {
        const troop = ducks()?.troop, way = troop?.ready && since('parade') > 300 && since('rainbow') > 120 && course()
        return way && {at:troop.left[0].at, with:troop, way}
      },
      *act({with:troop, way:list}) {
        const {mother} = ducks(), [first] = troop.left
        keptAt = -9
        intent.gaze = first.at
        intent.eye = 1.3
        perk(1)
        // Nobody with them?
        yield* during(rest(.7),() => troop.wait())
        // Their mother is off somewhere with her head under water.
        const near = () => troop.left.some(b => flat(player,b.at) < 2.2)
        yield* during(travel(list[0],3,.15,near),() => troop.wait())
        if (!troop.begin()) return
        const late = troop.tail
        intent.height = -.2
        yield* travel(list[0],1.3,.1)
        const frame = intent.frame = {at:troop.middle.clone(), close:1.9, share:.5}
        // A little over their heads, or all that would show of him is his roof.
        const them = troop.middle.clone()
        // Both him and all of them, however long the line gets.
        const watch = dt => { frame.at.lerp(troop.middle,1-Math.exp(-3*dt)).setY(troop.middle.y+.3); them.copy(troop.middle).y += 1.75 }
        // How it goes is up to the ducks. If something scatters them, that is the end of it. Otherwise
        // it goes on until their mother stands beside him or beside them, or has called them from afar.
        const scattered = () => troop.mood === 'rush' || troop.mood === 'gather'
        const there = () => troop.mood === 'scold' && [player,troop.middle].some(at => flat(mother.at,at) < 2)
        function* outing() {
          yield* rest(.6,{gaze:late.at, face:towards(late.at), height:-.36, roll:either(.2)})
          say('happy')
          now.wiggle = .7
          yield* rest(1.1,{roll:0})
          // That was nice. On with the day.
          Object.assign(intent,{gaze:null, face:null, height:0, eye:1.1})
          yield* travel(list[1],1.6,.4)
          yield* travel(list[2],2,.3)
          // Out of the grass, onto the path.
          frame.close = 1.6
          yield* travel(list[3],1.2,.1)
          // Something is pattering.
          yield* rest(.35,{neck:.1, eye:1.5})
          now.wild.say.tiny('beg',troop.middle,1)
          blink()
          yield* rest(.95,{gaze:them, height:.04})
          // It is probably nothing. He goes on a little way, and stops dead.
          intent.gaze = null
          intent.neck = 0
          // By now somebody has counted, and is on her way.
          troop.call()
          yield* travel(list[4],1.7,.1)
          perk(1.2)
          yield* rest(.6,{shift:-.12, eye:1.7, gaze:them})
          // It is not nothing.
          yield* rest(.6,{gaze:null, yaw:viewYaw, pitch:.08, shift:0})
          // Perhaps if he hurries.
          Object.assign(intent,{yaw:null, pitch:null, height:-.06})
          yield* travel(list[5],2.3,.3)
          intent.height = 0
          yield* travel(list[6],2.7,.15)
          // Round he turns. Round they stand.
          perk(1.8)
          yield* rest(.4,{face:towards(troop.middle), gaze:them, eye:1.6})
          troop.gather()
          yield* rest(.9)
          yield* rest(.55,{height:-.34, roll:.24})
          // And then they play, until she is there. She is seldom long.
          for (let round = 0; round < 5; round++) {
            // Up he hops. Up they all hop. Higher?
            for (const [low,force] of [[-.3,3],[-.4,5.2]]) {
              yield* rest(.35,{height:low, roll:0})
              body.height.velocity += force
              yield* rest(.16,{height:.14})
              troop.copy('flap',.75)
              say('happy')
              yield* rest(1.1)
            }
            // Is anybody seeing this?
            now.wiggle = .9
            yield* rest(.9,{gaze:null, yaw:viewYaw, pitch:.1})
            // Now the way they walk. That makes them wag.
            yield* rest(.5,{gaze:them, yaw:null, pitch:null})
            yield* waddle(4)
            troop.copy('wag',.9)
            yield* rest(.9,{roll:0})
          }
        }
        // Their mother. She has a few things to say, and he gets smaller.
        function* sorry() {
          // Half towards her, so that his face shows.
          const face = viewYaw+.45*wrap(towards(mother.at)-viewYaw)
          jolt.x.velocity += either(.8)
          blink(true)
          yield* rest(.9,{gaze:mother.at, face, pitch:null, roll:0, neck:0, nod:-.04, height:-.44, shift:-.26, eye:1.5})
          // He did not start it. You saw.
          yield* rest(.8,{gaze:null, yaw:viewYaw, lid:.7})
          yield* rest(.4,{gaze:mother.at, lid:.6})
          say('sorry')
          yield* until(() => troop.mood !== 'scold',9)
        }
        // Off they go. All but one.
        function* farewell() {
          yield* rest(.8,{lid:1, nod:null, shift:0, eye:1.3, gaze:late.at, height:-.3})
          yield* rest(.7,{roll:.28})
          say('happy')
          yield* rest(.9,{roll:0})
          // He watches it catch up, and finds he has picked something up from them.
          yield* rest(.9,{height:.02, gaze:them})
          const side = Math.sign(wrap(towards(troop.middle)-viewYaw)) || 1
          Object.assign(intent,{gaze:null, yaw:viewYaw-.3*side, face:viewYaw-.3*side, pitch:.06})
          yield* waddle(6)
          now.wiggle = .8
          say('happy')
          perk(2)
          yield* rest(.8,{roll:0})
        }
        function* waddle(steps) {
          for (let i = 0; i < steps; i++) {
            yield* rest(.15,{roll:i%2 ? -.32 : .32, height:-.2})
            yield* rest(.11,{height:-.04})
          }
        }
        function* together() {
          yield* during(outing(),() => there() || troop.mood === 'home')
          if (there()) yield* sorry()
          if (troop.mood === 'home') yield* farewell()
        }
        yield* during(together(),dt => { watch(dt); return scattered() })
        if (!scattered()) return
        intent.frame = null
        yield* wilt({at:them})
      }
    }
  }
}
