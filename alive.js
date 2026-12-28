import * as THREE from 'three'
import { solid } from './stencil.js'
import { clearing, height, path, pools, run, seaward, steps, waterline } from './terrain.js'
import { inPlot, within } from './plot.js'

const flat = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
const clamp = THREE.MathUtils.clamp
// Its own patch. Whatever lies past here is no concern of its.
const home = 14
// And the beach, down to where its feet get wet.
// The stretch of beach with nothing on it to trip over.
const open = [-9.5,4.6]
// The stream and what is just across it, and the old garden, are worth the walk.
const roams = ({x,z}) => Math.hypot(x,z) < home || x < -9 && Math.abs(z) < 13 && seaward(x,z) < 1.1 ||
  Math.abs(x+3) < 11 && z > 0 && z < 19.4 || Math.hypot(x-17,z-6) < 6.5
// Who it likes to watch, and how close it dares to come.
const shy = {rabbit:3.5, bird:3.6, gull:4, crab:3.5, duck:4.1, duckling:4, snail:2}
const kinds = Object.keys(shy)
// What they are up to, or the mood they are in, when they will not play.
const busy = new Set(['flying','flee','defend','under','peek','dive','bound','alarm','lure','lead','rush','chase','travelling','resting','sleeping','gather','recover',
  // A bird with something in its beak, or in the bath, or at the nest.
  'bathe','shake','give','tug','weave','mould','brood','guard','fly','call'])

// A damped spring. Damping below one leaves a little overshoot.
function spring(value, frequency, damping) {
  const omega = 2*Math.PI*frequency
  return {
    value, velocity:0,
    step(dt, target, rate = 1) {
      const steps = Math.ceil(dt*120)
      const h = dt/steps
      const w = omega*rate
      for (let i = 0; i < steps; i++) {
        this.velocity += (w*w*(target-this.value) - 2*damping*w*this.velocity)*h
        this.value += this.velocity*h
      }
      return this.value
    }
  }
}

/*
 * The robot's life between keypresses. Each behavior is a generator that sets
 * an intent (where to go, what to look at, how to hold itself) and yields once
 * per frame. Springs turn the intent into motion, so any behavior can be
 * interrupted at any moment without a visible cut.
 */
export function alive({blaze, robot, head, flock, flowers, pollen, obstacles, view, yaw, pebbles, tree, swing, clocks, puddles, sea, finds = [], say, dab, burst, jaw, wind, sky, random = Math.random}) {
  const between = (a,b) => a + random()*(b-a)
  const either = value => random() < .5 ? value : -value
  const viewYaw = Math.atan2(-view.x,-view.z)
  // Somewhere off in the meadow. It looks at the visitor once, on arrival, and
  // when it has something to be sorry for; the rest of the time it is busy.
  const elsewhere = () => viewYaw+either(between(.9,2))

  const look = {yaw:spring(yaw,3,.72), pitch:spring(0,3,.7), roll:spring(0,2.1,.55)}
  const body = {
    height:spring(0,2,.5), lean:spring(0,2,.7), neck:spring(0,2.4,.55), shift:spring(0,2,.75), eye:spring(1,3,.7)
  }
  const pose = {calm:1, fuss:false, height:0, twist:0, tilt:new THREE.Vector3(), shift:new THREE.Vector3(), paw:null}
  const velocity = new THREE.Vector3()
  const desired = new THREE.Vector3()
  const pivot = new THREE.Vector3()
  const fixation = {yaw, pitch:0}
  const attention = {on:false, near:0, away:0, called:0, patience:4, familiarity:0, travel:0, limit:3, bored:0}
  const last = {}
  let regret = null
  // Flames it has tried for and cannot get at, by the fire they were then.
  const beyond = new Map()
  const ablaze = () => (blaze?.burning ?? []).filter(flame => beyond.get(flame) !== flame.seed)
    .sort((a,b) => flat(a,player)-flat(b,player))
  let breath = 0
  let dreaming = false
  let daze = 0
  // Shoved from outside, in whatever direction that was.
  const jolt = {x:spring(0,1.7,.42), z:spring(0,1.7,.42)}
  let knocked = -9
  const smelled = [], found = []
  // The other animals and the hibiscus, once they have arrived.
  let wild = null, watched = null
  let seen = null
  // One thing leads to another: what it is on its way to do next, and how many
  // more things it has in it before it wants a moment to itself.
  let next = null
  let spell = 3
  let lately = null
  let rests = 0

  let intent
  let current = null
  let clock = 0
  let wiggle = 0
  let glare = 0
  let droop = 1
  let floorLevel = -.52
  const stretch = {height:0, shift:0}
  let hush = 0
  let glance = {yaw:0, pitch:-.08, timer:0}
  let steering = 0
  let player
  let cursor
  let controlled = false

  const relax = () => {
    intent = {goal:null, speed:2, reach:.2, gaze:null, yaw:null, pitch:null, face:null,
      height:0, lean:0, neck:0, roll:0, shift:0, eye:1, fuss:false, still:false, slow:false, squint:false, lid:1,
      paw:null, grip:null, nod:null, low:false, past:null}
  }
  relax()
  const perk = amount => { body.height.velocity += amount }

  // Eyelid: closes and opens in a sixth of a second.
  const eyelid = {age:9, next:2, again:false}
  const blink = (again = false) => { eyelid.age = 0; eyelid.again = again }

  const free = (point, margin = 0) => roams(point) &&
    obstacles.every(rock => rock === intent.past || rock.gap(point.x,point.z) > margin) && !tree?.covers(point,.9)

  // Nothing tall between this spot and the camera.
  const visible = point => obstacles.every(({center,radius}) => {
    const along = (center.x-point.x)*view.x + (center.z-point.z)*view.z
    const across = (center.x-point.x)*view.z - (center.z-point.z)*view.x
    return along < 0 || along > 3.2 || Math.abs(across) > radius - .9
  }) && !shaded(point)
  // The hibiscus is wider than the part of it he can bump into.
  const shaded = point => {
    const bush = wild?.hibiscus
    if (!bush?.at) return false
    const far = Math.hypot(view.x,view.z), dx = bush.at.x-point.x, dz = bush.at.z-point.z
    const along = (dx*view.x+dz*view.z)/far, across = (dx*view.z-dz*view.x)/far
    return along > 0 && along < 3.4 && Math.abs(across) < 1.9
  }

  // Fan out from the direct route and take the smallest detour that is open.
  function route(goal) {
    const direct = Math.atan2(goal.x-player.x,goal.z-player.z)
    const reach = Math.min(3,flat(goal,player))
    let best = direct
    let cost = Infinity
    for (let i = 0; i < 19; i++) {
      const offset = Math.ceil(i/2)*.3*(i%2 ? 1 : -1)
      const angle = direct + offset
      const price = Math.abs(offset) + .3*Math.abs(wrap(angle-steering))
      if (price >= cost) continue
      const dx = Math.sin(angle)
      const dz = Math.cos(angle)
      const open = obstacles.every(rock => {
        if (rock === intent.past) return true
        // Already brushing past something: only refuse to go further in.
        const now = rock.gap(player.x,player.z)
        for (let along = .25; along <= reach; along += .25) {
          const gap = rock.gap(player.x+dx*along,player.z+dz*along)
          if (gap > 3) return true
          if (gap < Math.min(.04,now-.002)) return false
        }
        return true
      })
      if (open) { best = angle; cost = price }
    }
    return steering = best
  }

  // Move into something over a while: calls back with 0 to 1.
  function* ease(seconds, act) {
    for (let t = 0; t < seconds;) {
      t += yield
      act(THREE.MathUtils.smoothstep(t/seconds,0,1))
    }
  }
  function* rest(seconds) {
    while (seconds > 0) seconds -= yield
  }
  function* travel(point, speed, reach = .2, enough = () => false, patience = 3) {
    intent.goal = point
    intent.speed = speed
    intent.reach = reach
    let closest = Infinity
    let stalled = 0
    while (stalled < patience && !enough()) {
      const distance = flat(player,point)
      if (distance <= reach + .05) break
      if (distance < closest - .05) { closest = distance; stalled = 0 }
      stalled += yield
    }
    intent.goal = null
    return flat(player,point) <= reach + .3
  }

  // A spot out in front, off to one side, and this far up.
  const before = (out, side, rise, target = new THREE.Vector3()) => {
    const s = Math.sin(look.yaw.value), c = Math.cos(look.yaw.value)
    target.set(player.x-s*out+c*side,0,player.z-c*out-s*side)
    target.y = height(target.x,target.z)+rise
    return target
  }
  // A front foot held up, on one side.
  const before_ = (toe,side) => before(1.25,.3*side,.42,toe)
  // Run one action while doing something else every frame.
  function* during(run, act) {
    let step = run.next()
    while (!step.done) {
      const dt = yield
      act(dt)
      step = run.next(dt)
    }
    return step.value
  }
  // Bring the chin to where intent.grip says, and hold it there.
  function* reach(close, patience = 3.4) {
    let calm = 0
    for (let t = 0; t < patience && calm < .12;) {
      const dt = yield
      t += dt
      calm = jaw.point.distanceTo(intent.grip) < close ? calm+dt : 0
    }
    return calm >= .12
  }

  // Like a wet dog.
  function* shake() {
    const yaw = look.yaw.value
    intent.still = false
    intent.height = -.1
    intent.pitch = 0
    wiggle = .9
    for (let t = 0; t < .85;) {
      intent.yaw = yaw+.42*Math.sin(t*27)
      intent.roll = .34*Math.sin(t*27+1)
      const before = t
      t += yield
      if (before < .3 && t >= .3) tree?.shed()
    }
    intent.yaw = yaw
    intent.roll = 0
    intent.height = 0
    intent.eye = 1.3
    perk(1.3)
    yield* rest(.35)
  }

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

  // Up, up, and out: whatever is in front of it goes flying.
  function* sneeze(way, then) {
    intent.gaze = null
    intent.yaw = Math.atan2(-way.x,-way.z)
    intent.squint = true
    for (const [pitch,shift,wait] of [[.28,-.1,.26],[.55,-.26,.36]]) {
      intent.pitch = pitch
      intent.shift = shift
      intent.height = .06
      yield* rest(wait)
    }
    intent.pitch = -.5
    intent.shift = .5
    intent.height = -.26
    body.lean.velocity += 3.4
    yield* rest(.09)
    const spot = new THREE.Vector3(player.x+way.x*1.55,0,player.z+way.z*1.55)
    spot.y = height(spot.x,spot.z)+.55
    burst?.(spot,way)
    then?.()
    for (const fly of flock.flock) if (flat(fly.position,spot) < 3.5) flock.shoo(fly,player)
    jolt.x.velocity -= way.x*4
    jolt.z.velocity -= way.z*4
    yield* rest(.28)
    intent.squint = false
    intent.shift = -.08
    intent.height = .04
    intent.pitch = .12
    intent.eye = 1.6
    blink(true)
    yield* rest(.45)
    yield* shake()
  }

  // What a noseful of flower does to it. Mostly it is simply lovely; sometimes it
  // blows on them to see them move; and once in a while it gets up its nose.
  let whiff = 0
  // Until when it is keeping its head still for somebody.
  let hosting = -9
  function invite(range) {
    if (clock-(last.guest ?? -99) < 80) return null
    let best = null
    for (const fly of flock.flock) if (fly.state !== 'dance' && !fly.fear && !fly.guide && flat(fly.position,player) < range && (!best || flat(fly.position,player) < flat(best.position,player))) best = fly
    if (!best) return null
    hosting = clock+9
    flock.visit(best,perch)
    return best
  }
  function* inhale(way, then) {
    if (clock-(last.sneeze ?? -60) > 200 && random() < .45) { last.sneeze = clock; return yield* sneeze(way,then) }
    const yaw = Math.atan2(-way.x,-way.z)
    intent.gaze = null
    intent.yaw = yaw
    if (whiff++%2) {
      intent.shift = -.14
      intent.height = .04
      intent.eye = 1.25
      yield* rest(.42)
      intent.height = -.2
      intent.pitch = -.12
      const spot = new THREE.Vector3(player.x+way.x*1.7,0,player.z+way.z*1.7)
      spot.y = height(spot.x,spot.z)+.75
      pollen?.puff(spot)
      for (let t = 0, stir = 0; t < .85;) {
        intent.shift = .34
        intent.squint = true
        const dt = yield
        t += dt; stir -= dt
        if (stir > 0) continue
        stir = .1
        for (const one of flowers) { const d = flat(one,spot); if (d < 1.9) one.nudge(way.x*2.4*(1-d/1.9)+between(-.5,.5),way.z*2.4*(1-d/1.9)+between(-.5,.5)) }
      }
      intent.squint = false
      then?.()
      for (const fly of flock.flock) if (flat(fly.position,spot) < 2.4) flock.shoo(fly,player)
      intent.shift = .1
      intent.pitch = .1
      intent.eye = 1.45
      intent.roll = either(.2)
      yield* rest(.45)
      // Look at that.
      intent.roll = 0
      intent.yaw = yaw+wrap(viewYaw-yaw)*.6
      say?.('happy')
      perk(1.6)
      wiggle = .5
      yield* rest(.5)
    } else {
      // Up, eyes shut, face to the sun, and then it sways a little to nobody's
      // tune. That close to the flowers, still and smelling of them, it may well
      // be taken for one.
      const fly = invite(3.2)
      const turned = yaw+wrap(viewYaw-yaw)*.6
      intent.shift = -.04
      intent.squint = true
      yield* ease(.5,k => { intent.height = -.2+.28*k; intent.pitch = .3*k; intent.yaw = yaw+(turned-yaw)*k })
      say?.('happy')
      for (let t = 0; t < 1.25 || fly?.seat && t < 4;) {
        const k = Math.min(1,t/.3)
        intent.roll = .32*k*Math.sin(t*5.2)
        intent.height = .05-.07*k*Math.abs(Math.sin(t*5.2))
        t += yield
      }
      intent.squint = false
      intent.pitch = .1
      intent.roll = 0
      intent.height = -.06
      blink(true)
      yield* rest(.3)
    }
    intent.roll = intent.shift = 0
    intent.height = 0
  }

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
      intent.lean = .2; intent.height = -.3; intent.pitch = -.3
      yield* rest(.35)
      intent.lean = -.12; intent.height = .1; intent.pitch = .5
      say?.('happy')
      for (let i = 0; i < 3; i++) { perk(.9); yield* rest(.17) }
      intent.pitch = null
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
    last.company = clock-20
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
    wiggle = .5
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
    wiggle = .9
    perk(2.6)
    yield* rest(.45)
    // It was heard. Up comes a head, and now somebody is looking back.
    wild.life.startle(player,8,'hello',.3)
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
      wiggle = .7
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

  const behaviors = {
    // Look around, at things rather than at nothing.
    *scan() {
      const sights = [
        ...flock.flock.filter(fly => fly.state !== 'perch' && flat(fly.position,player) < 7).slice(0,2).map(fly => fly.position),
        ...tree && flat(tree.crown,player) < 11 && flat(tree.crown,player) > 4.5 ? [tree.crown] : [],
        ...pebbles?.placed() > 1 && flat(pebbles.pile,player) < 6 ? [pebbles.seat(pebbles.placed()-1,new THREE.Vector3())] : []
      ].filter(point => point !== seen).sort(() => random()-.5).slice(0,2)
      for (const point of sights) {
        seen = point
        intent.gaze = point
        intent.fuss = true
        intent.neck = .08
        intent.face = Math.atan2(player.x-point.x,player.z-point.z)
        intent.roll = random() < .5 ? either(.14) : 0
        yield* rest(between(.5,.8))
      }
      // And out over the field.
      intent.gaze = null
      intent.yaw = intent.face = elsewhere()
      intent.pitch = .05
      intent.roll = 0
      yield* rest(between(.6,1))
    },

    // Nowhere in particular, but roughly toward something, taking its time.
    *stroll(toward) {
      const point = new THREE.Vector3()
      const way = toward ? Math.atan2(toward.x-player.x,toward.z-player.z) : random()*2*Math.PI
      const far = toward ? clamp(flat(toward,player)-2.4,2,7) : 3.5
      for (let i = 0; i < 40; i++) {
        const angle = way+between(-.35,.35)*(1+i*.2)
        const radius = far*between(.75,1)
        point.set(player.x+Math.sin(angle)*radius,0,player.z+Math.cos(angle)*radius)
        if (free(point,.15)) break
      }
      if (!free(point)) return
      intent.yaw = Math.atan2(player.x-point.x,player.z-point.z)
      yield* rest(.35)
      intent.yaw = null
      yield* travel(point,between(2.2,3))
      yield* rest(between(.1,.3))
    },

    // Nothing at all. Weight on one side, eye half shut, listening to the field.
    *pause() {
      intent.yaw = intent.face = elsewhere()
      intent.pitch = .1
      intent.slow = true
      yield* rest(.7)
      const side = either(.07)
      const lasts = between(1.2,2.2)
      for (let t = 0; t < lasts;) {
        intent.height = -.06+.03*Math.sin(t*1.5)
        intent.roll = side
        intent.lid = .72
        t += yield
      }
      intent.lid = 1
      blink()
      yield* rest(.3)
    },

    // A butterfly going the same way. It trots along behind, and by the time it
    // has lost it, it is standing in front of something else.
    *follow(fly, place) {
      if (!fly || !place || !flock.lead(fly,place.over,13)) return
      intent.gaze = fly.position
      intent.neck = .12
      intent.eye = 1.35
      intent.roll = either(.18)
      perk(1.1)
      yield* rest(.45)
      intent.roll = 0
      intent.neck = .06
      let hop = between(.8,1.6)
      let there = false
      for (let left = 12; left > 0;) {
        const ahead = flat(fly.position,player)
        there = flat(place.at,player) < place.near
        if (there || !fly.guide && ahead > 5 || fly.fear || ahead > 7) break
        // Once it has crossed over, finish the walk.
        intent.goal = fly.guide ? fly.position : place.at
        intent.reach = fly.guide ? 1.2 : place.near-.3
        intent.speed = ahead > 2.6 ? 3 : 2.2
        const dt = yield
        left -= dt
        if ((hop -= dt) < 0 && velocity.length() > 1.4) { perk(1.7); hop = between(.9,2) }
      }
      intent.goal = null
      // Up and away it goes.
      yield* rest(there ? .5 : .8)
      if (!there) { next = null; return }
      // And what is this?
      intent.gaze = place.look
      intent.neck = 0
      yield* rest(.3)
    },

    *chase(fly) {
      if (!fly) return
      // Where the two of them can run: open ground with nothing in the way, and
      // never off behind something or straight away from us.
      const front = Math.atan2(view.x,view.z)
      const legs = []
      const clear = (from, to) => {
        for (let k = .25; k <= 1; k += .25) {
          const x = from.x+(to.x-from.x)*k, z = from.z+(to.z-from.z)*k
          for (const rock of obstacles) if (rock.gap(x,z) < .35) return false
        }
        return true
      }
      let from = fly.position, side = either(1)
      for (const turn of [1.35,.55]) {
        const to = new THREE.Vector3()
        let found = false
        for (let i = 0; i < 14 && !found; i++) {
          const angle = front+side*(turn+between(-.3,.3)), far = between(3,4.2)
          to.set(from.x+Math.sin(angle)*far,0,from.z+Math.cos(angle)*far)
          found = Math.hypot(to.x,to.z) < home-1 && to.z < 13 && free(to,.5) && visible(to) && clear(from,to)
          if (!found && i%2) side = -side
        }
        if (!found) break
        to.y = height(to.x,to.z)+1.25
        legs.push(from = to)
        side = -side
      }
      if (!legs.length) return
      intent.gaze = fly.position
      intent.neck = .12
      intent.roll = either(.2)
      intent.eye = 1.45
      perk(1.3)
      yield* rest(.3)
      // Wind up like a cat, then go.
      intent.roll = 0
      intent.neck = 0
      intent.height = -.24
      intent.lean = .08
      intent.fuss = true
      wiggle = .5
      yield* rest(.35)
      intent.height = intent.lean = 0
      intent.fuss = false
      intent.neck = .08
      perk(1.7)
      let hop = .35
      for (const spot of legs) {
        // It is up and off the moment it sees what is coming.
        if (fly.fear || !flock.lead(fly,spot,5)) break
        fly.timer = 0
        for (let left = 3.4; left > 0 && (fly.guide || fly.state === 'perch') && !fly.fear;) {
          const away = flat(fly.position,player)
          if (away > 8) return
          intent.goal = fly.position
          intent.reach = 1.35
          intent.speed = away > 2.4 ? 3.7 : 3
          const dt = yield
          left -= dt
          if ((hop -= dt) < 0 && away < 3) { perk(2.4); hop = between(.5,.9) }
        }
      }
      intent.goal = null
      if (fly.guide) fly.guide = null
      // Now. Down, and up at it with a foot out, and it is not there any more.
      const near = flat(fly.position,player) < 3.4
      intent.neck = 0
      intent.height = -.36
      intent.lean = .1
      yield* rest(.24)
      intent.lean = 0
      intent.height = .16
      perk(3.4)
      body.shift.velocity += 2.6
      if (near) flock.shoo(fly,player)
      const swipe = new THREE.Vector3()
      for (let t = 0; t < .6;) {
        before(1.25,.34*Math.cos(t*10),1.15+.34*Math.sin(t*10),swipe)
        intent.paw = swipe
        t += yield
      }
      intent.paw = null
      // Up there it goes. Oh well.
      intent.height = 0
      intent.neck = .12
      yield* rest(.5)
      intent.gaze = null
      intent.yaw = viewYaw+clamp(wrap(look.yaw.value-viewYaw),-.5,.5)
      intent.pitch = -.12
      intent.neck = 0
      intent.height = -.16
      intent.roll = either(.14)
      intent.eye = 1
      blink()
      yield* rest(.65)
    },

    // A butterfly has decided its head is as good a place as any.
    *guest(fly) {
      hosting = clock+9
      intent.goal = null
      intent.gaze = fly.position
      intent.height = -.05
      for (let wait = 6; fly.seat && fly.state !== 'perch' && wait > 0;) {
        // Hold still for the final approach.
        if (fly.position.distanceTo(pivot) < 1.3) { intent.gaze = null; intent.still = true }
        wait -= yield
      }
      if (fly.state !== 'perch' || !fly.seat) { hosting = -9; return }
      // Nobody move. Round to us, very slowly, to show what it has there.
      intent.gaze = null
      intent.still = intent.slow = true
      intent.yaw = look.yaw.value+clamp(wrap(viewYaw-look.yaw.value),-1.2,1.2)
      intent.pitch = .26
      intent.eye = 1.6
      yield* rest(.9)
      say?.('happy')
      // One way and then the other: it stays on.
      for (const tip of [.15,-.15]) {
        intent.roll = tip
        intent.pitch = .14
        for (let t = 0; t < .8 && fly.seat && fly.state === 'perch';) t += yield
      }
      intent.roll = 0
      hosting = -9
      // And it is off again, out in front where both can be seen.
      if (fly.seat) {
        const way = viewYaw+either(.5)
        flock.lead(fly,new THREE.Vector3(player.x-Math.sin(way)*4,height(player.x,player.z)+2.2,player.z-Math.cos(way)*4),4)
        fly.timer = 0
      }
      intent.slow = intent.still = false
      intent.gaze = fly.position
      intent.neck = .14
      perk(1.4)
      yield* rest(1)
      intent.neck = 0
      wiggle = .5
      yield* rest(.45)
    },

    // Walk up, and get its nose right in.
    *sniff(led) {
      const stand = new THREE.Vector3()
      const facing = new THREE.Vector3()
      // Tall ones only, so there is something to see it lean into.
      const nearby = flowers.filter(option => option.length > .66 && option.health === 1 && smelled.every(old => flat(old,option) > 3) && flat(option,player) > 1 && flat(option,player) < 7.5 && flat(option,clearing) > clearing.radius+1.6)
        .sort((a,b) => flat(a,player)-flat(b,player))
      let flower
      for (let i = 0; i < 80 && !flower && nearby.length; i++) {
        const option = led && i < 8 ? led : nearby[Math.floor(random()*Math.min(nearby.length,8+i))]
        // Approach side-on to the camera so the inspection reads clearly.
        const angle = Math.atan2(view.x,view.z) + either(between(.45,1.05))
        facing.set(Math.sin(angle),0,Math.cos(angle))
        stand.set(option.x,0,option.z).addScaledVector(facing,-1.5)
        if (free(stand,.1) && visible(stand) && visible(option)) flower = option
      }
      if (!flower) return
      smelled.push(flower)
      if (smelled.length > 4) smelled.shift()
      intent.gaze = flower.top(new THREE.Vector3())
      intent.roll = either(.12)
      yield* rest(.2)
      intent.roll = 0
      if (!(yield* travel(stand,2.9,.08))) return
      intent.face = Math.atan2(-facing.x,-facing.z)
      intent.fuss = true
      yield* rest(.25)
      // In with its nose.
      intent.low = true
      yield* ease(.35,k => { intent.height = -.42*k; intent.shift = .38*k })
      for (let i = 0; i < 2; i++) {
        flower.nudge(-facing.x*1.5,-facing.z*1.5)
        if (i) pollen?.puff(intent.gaze)
        intent.shift = .46
        yield* rest(.16)
        intent.shift = .36
        yield* rest(.14)
      }
      intent.low = false
      yield* inhale(facing)
    },

    *greet() {
      intent.yaw = viewYaw
      intent.pitch = .5
      intent.face = viewYaw
      intent.fuss = true
      intent.neck = .1
      yield* rest(.55)
      const side = either(.24)
      intent.roll = side
      intent.eye = 1.3
      yield* rest(.5)
      blink(true)
      yield* rest(.3)
      intent.roll = -side*.8
      // A wave, near enough.
      const hand = new THREE.Vector3()
      // Well out to the side, where it can be seen for what it is.
      const which = Math.sign(side)*1.2
      for (let t = 0; t < 1.35;) {
        intent.paw = before(.55,which+.2*Math.sin(t*11),1.3+.12*Math.cos(t*11),hand)
        t += yield
      }
      intent.paw = null
      yield* rest(.35)
      intent.roll = 0
      // A nod.
      intent.pitch = .16
      yield* rest(.17)
      intent.pitch = .5
      perk(1)
      yield* rest(.7)
    },

    // The cursor supplies the gaze; this is the posture that goes with it.
    *watch() {
      perk(1.2)
      intent.neck = .11
      intent.eye = 1.35
      let cock = .5
      while (attention.on) {
        const near = cursor.distance < .6
        intent.shift = near ? -.06 : .17
        intent.height = near ? -.1 : 0
        intent.fuss = true
        if (intent.face === null || Math.abs(wrap(look.yaw.value-intent.face)) > .5) intent.face = look.yaw.value
        const dt = yield
        cock -= dt
        if (cock < 0) {
          // Tip one way, then usually the other, craning a little each time.
          intent.roll = random() < .25 ? 0 : -Math.sign(intent.roll || random()-.5)*between(.2,.36)
          intent.neck = between(.06,.2)
          cock = between(.55,1.25)
        }
      }
      yield* rest(.25)
    },

    // The cursor stopped moving. Deflate, look elsewhere, shake it off.
    *shrug() {
      intent.yaw = look.yaw.value
      intent.pitch = -.3
      intent.height = -.12
      yield* rest(.45)
      blink()
      intent.yaw = look.yaw.value + either(between(.8,1.3))
      intent.pitch = 0
      yield* rest(.65)
      intent.height = 0
      wiggle = .4
      yield* rest(.5)
    },

    // Seen enough of it, however much it still moves. The lid comes down, a
    // sigh, one last look over its shoulder, and off to do something better.
    *bored() {
      const yaw = intent.yaw = look.yaw.value
      const side = either(1)
      intent.pitch = .05
      yield* ease(.25,k => { intent.lid = 1-.5*k })
      yield* rest(.2)
      yield* ease(.4,k => { intent.height = -.13*k; intent.pitch = .05-.25*k })
      blink()
      intent.yaw = yaw+side*1.5
      intent.face = intent.yaw
      intent.fuss = true
      intent.pitch = 0
      yield* rest(.4)
      intent.yaw = yaw+side*.7
      yield* rest(.3)
      intent.yaw = yaw+side*1.7
      intent.lid = 1
      intent.height = 0
      yield* rest(.15)
    },

    // It set the field on fire. A jump, a look at you, a run, and then it
    // stamps on every flame until there are none, checks, and breathes out.
    // Called back to it after an interruption, it goes straight to the stamping.
    *guilt(caught = true) {
      if (!ablaze().length) return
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
        wiggle = .4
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
          if (cost < best && obstacles.every(rock => rock.gap(stand.x,stand.z) > .03)) { best = cost; near.copy(stand) }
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
      // Lighter, now. Looks up at the rest of the day.
      intent.yaw = elsewhere()
      yield* ease(.55,k => { intent.height = -.36+.36*k; intent.pitch = -.32+.4*k; intent.lid = .28+.72*k; intent.shift = .02*(1-k) })
      blink(true)
      perk(1.5)
      yield* rest(.8)
      intent.pitch = 0
    },

    // Carry stones home in its jaw, one at a time, and balance them. It has no
    // hands, so all the care is in how it lowers its head.
    *stack(stone) {
      if (!stone) return
      const {pile} = pebbles
      // Every pause in here, well under half as long as it was first written.
      const beat = seconds => rest(seconds*.42)
      const stand = new THREE.Vector3()
      const goal = new THREE.Vector3()
      const front = Math.atan2(view.x,view.z)
      const away = 1.36, close = .76
      const heap = obstacles.find(rock => flat(rock.center,pile) < .01)
      // Somewhere to stand that shows its face, without going far for it.
      const beside = point => {
        let best = Infinity
        for (let i = 0; i < 24; i++) {
          const angle = i*Math.PI/12
          goal.set(point.x+Math.sin(angle)*away,0,point.z+Math.cos(angle)*away)
          const cost = 1.7*Math.max(0,Math.cos(angle-front)+.25)+.3*flat(goal,player)
          if (cost < best && free(goal,.03)) { best = cost; stand.copy(goal) }
        }
        return best < Infinity
      }
      // How far above its own feet something is: 0 on the ground, 1 at eye level.
      const high = y => clamp((y-height(player.x,player.z)-.1)/1.05,0,1)
      // The last little way, straight in, with the stone between its feet.
      function* creep(point) {
        intent.past = heap
        const line = stand.clone().sub(point).setY(0).normalize()
        intent.fuss = true
        yield* travel(goal.copy(point).addScaledVector(line,close),1.5,.05)
      }
      function* retreat() {
        yield* travel(goal.copy(stand),1.8,.1)
        intent.past = null
      }
      const toward = point => Math.atan2(player.x-point.x,player.z-point.z)
      const up = new THREE.Vector3()
      try {
        intent.gaze = stone.position
        intent.roll = either(.22)
        intent.eye = 1.3
        yield* beat(.8)
        intent.roll = 0
        let drops = 0
        for (let carried = 0; carried < 1 && stone; carried++) {
          if (!beside(stone.position)) return
          intent.gaze = stone.position
          intent.eye = 1.15
          if (!(yield* travel(stand,3.4,.05))) return
          intent.face = toward(stone.position)
          intent.fuss = true
          intent.neck = .08
          intent.roll = either(.14)
          yield* beat(.6)
          yield* creep(stone.position)
          intent.face = toward(stone.position)
          // Down on its elbows, fingers out.
          intent.roll = intent.neck = 0
          intent.squint = true
          const lift = high(stone.position.y)
          intent.nod = THREE.MathUtils.lerp(-.5,-.14,lift)
          intent.low = true
          intent.height = THREE.MathUtils.lerp(-.42,.05,lift)
          jaw.out = THREE.MathUtils.lerp(.95,.4,lift)
          jaw.gap = .36
          yield* beat(.35)
          intent.grip = stone.position
          if (!(yield* reach(.06))) return
          jaw.hold(stone)
          intent.grip = null
          yield* beat(.3)
          // It is heavier than it looks.
          intent.shift = -.1
          intent.height = -.34
          yield* beat(.22)
          intent.squint = false
          intent.shift = 0
          intent.nod = .1
          intent.height = 0
          intent.low = false
          jaw.out = .3
          perk(.8)
          yield* beat(.6)
          intent.past = null

          if (!beside(pile)) return
          intent.gaze = null
          intent.nod = .02
          const slip = !drops && random() < .22 ? between(.6,1.6) : Infinity
          let gone = 0
          const trip = travel(stand,3,.04)
          let step = trip.next()
          while (!step.done && gone < slip) {
            const dt = yield
            gone += dt
            // Head up and a bit proud, swaying with the weight.
            intent.roll = .05*Math.sin(clock*7)
            step = trip.next(dt)
          }
          intent.roll = 0
          if (!step.done) {
            // Something went past. It turned to look, and opened its mouth.
            const fly = flock.flock.filter(fly => flat(fly.position,player) < 6)[0]
            intent.goal = null
            intent.nod = null
            intent.gaze = fly?.position ?? null
            if (!fly) intent.yaw = look.yaw.value+either(1)
            intent.eye = 1.5
            intent.neck = .1
            yield* beat(.55)
            jaw.gap = .38
            jaw.drop()
            pebbles.release(stone)
            yield* beat(.6)
            intent.neck = 0
            intent.gaze = stone.position
            intent.height = -.2
            intent.eye = .7
            jaw.rest()
            yield* beat(1)
            blink(true)
            intent.height = 0
            drops++
            carried--
            continue
          }
          if (!step.value) return

          // Over the top of the tower, stop, then down by its own weight.
          const slot = pebbles.placed()
          const seat = pebbles.seat(slot,new THREE.Vector3())
          intent.face = toward(pile)
          intent.yaw = null
          intent.gaze = seat
          yield* creep(pile)
          intent.face = toward(pile)
          intent.fuss = true
          intent.low = slot < 3
          const rise = high(seat.y)
          intent.nod = THREE.MathUtils.lerp(-.46,-.1,rise)
          intent.height = THREE.MathUtils.lerp(-.3,.1,rise)
          intent.neck = .06*slot
          intent.eye = .9
          jaw.out = THREE.MathUtils.lerp(.85,.36,rise)
          up.copy(seat)
          up.y += .2
          intent.grip = up
          yield* beat(.2)
          if (!(yield* reach(.07,3))) return
          intent.squint = intent.still = true
          yield* beat(.2)
          for (let t = 0; t < .55;) {
            const dt = yield
            t += dt
            up.y = seat.y+.2*(1-THREE.MathUtils.smoothstep(t,0,.5))
          }
          yield* reach(.035,1.2)
          // Let go, and hardly dare to move.
          jaw.gap = .37
          jaw.drop()
          pebbles.place(stone)
          yield* beat(.35)
          up.y += .42
          yield* beat(.4)
          intent.grip = null
          intent.squint = intent.still = intent.low = false
          intent.nod = null
          intent.height = 0
          intent.shift = -.16
          intent.neck = 0
          jaw.rest()
          intent.gaze = seat
          intent.eye = 1.15
          intent.shift = 0
          yield* retreat()
          intent.face = toward(pile)
          yield* beat(.3)
          if (slot > 2 && random() < .16) {
            // So close.
            pebbles.topple()
            intent.eye = 1.6
            intent.shift = -.25
            perk(1.8)
            yield* beat(.9)
            intent.shift = 0
            intent.height = -.36
            intent.eye = .55
            intent.gaze = null
            intent.pitch = -.42
            yield* beat(1.7)
            blink(true)
            yield* beat(.6)
            return
          }
          intent.shift = 0
          stone = pebbles.next(player)
        }
        // Look it over from one side, then the other, then at you.
        const top = pebbles.seat(Math.max(0,pebbles.placed()-1),new THREE.Vector3())
        intent.gaze = top
        intent.neck = .12
        intent.roll = .24
        intent.height = -.08
        yield* beat(.9)
        intent.roll = -.22
        intent.height = .03
        yield* beat(.8)
        intent.roll = intent.height = 0
        intent.gaze = null
        intent.yaw = intent.face = viewYaw
        intent.pitch = .2
        intent.eye = 1.4
        yield* beat(.7)
        say?.('happy')
        wiggle = .6
        perk(1.8)
        yield* beat(1.3)
      } finally {
        jaw.drop()
        jaw.rest()
        pebbles.release(stone)
      }
    },

    // Someone left it a long way out. Head back to where things happen.
    *home() {
      const out = Math.atan2(player.x,player.z)
      const point = new THREE.Vector3()
      for (let i = 0; i < 30; i++) {
        const angle = out+between(-.5,.5)*(1+i*.1), away = between(7,11.5)
        point.set(Math.sin(angle)*away,0,Math.cos(angle)*away)
        if (free(point,.2)) break
      }
      yield* rest(.4)
      yield* travel(point,2.6,.4)
      yield* rest(.4)
    },

    // Straight through the dandelions, several times, for no reason at all.
    *romp() {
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
      wiggle = .6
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
      wiggle = .6
      perk(1.6)
      yield* rest(.5)
    },

    // The sea keeps coming at it and then thinking better of it.
    *dare() {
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
          wiggle = .6
          perk(1.8)
          yield* rest(.5)
        }
        before_(toe,side)
        intent.paw = toe
        intent.roll = .2*side
        intent.pitch = -.14
        intent.height = -.04
        yield* rest(i ? .15 : .32)
        yield* ease(.13,t => { toe.y -= .045*t })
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
    },

    // Something is sticking out of the sand.
    *comb(find) {
      if (!find) return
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
        if (cost < best && obstacles.every(rock => rock.gap(spot.x,spot.z) > .05) && seaward(spot.x,spot.z) < .3) { best = cost; stand.copy(spot) }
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
        dab?.(toe)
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
      wiggle = .7
      perk(1.8)
      yield* rest(.65)
      intent.pitch = 0
    },

    // Someone lives in the puddle, and does everything it does.
    *mirror(pool) {
      if (!pool) return
      const {stand,toward,water} = pool
      // Something moved down there, as it was going by.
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
      wiggle = .7
      perk(1.6)
      yield* rest(.7)
    },

    // Shake something loose.
    *bump() {
      const {base,crown} = tree
      const reach = tree.obstacle.radius+.06
      const facing = new THREE.Vector3()
      const stand = new THREE.Vector3()
      let best = Infinity
      const front = Math.atan2(view.x,view.z)
      for (const side of [-1,1]) for (const turn of [1.35,1.55,1.75]) {
        const angle = front+side*turn
        const goal = new THREE.Vector3(base.x-Math.sin(angle)*reach,0,base.z-Math.cos(angle)*reach)
        // On the right the low branches hang between him and us.
        const right = (goal.x-base.x)*view.z-(goal.z-base.z)*view.x
        const cost = flat(goal,player)+(right > 0 ? 20 : 0)
        if (cost < best && free(goal,.05)) { best = cost; stand.copy(goal); facing.set(Math.sin(angle),0,Math.cos(angle)) }
      }
      if (best === Infinity) return
      intent.gaze = crown
      intent.roll = either(.16)
      yield* rest(.25)
      intent.roll = 0
      if (!(yield* travel(stand,2.9,.06))) return
      intent.face = Math.atan2(-facing.x,-facing.z)
      intent.neck = .1
      yield* rest(.35)
      intent.gaze = null
      intent.neck = 0
      intent.yaw = intent.face
      intent.fuss = true
      const knocks = 2
      for (let i = 0; i < knocks; i++) {
        intent.pitch = -.22
        intent.height = -.16
        intent.shift = -.3
        yield* rest(.42)
        intent.shift = .72
        body.shift.velocity += 4.4
        yield* rest(.15)
        tree.bump(facing.x,facing.z,i ? 1.5 : 1)
        // Bounce off.
        body.shift.velocity = -3.4
        intent.shift = 0
        intent.squint = true
        yield* rest(.3)
        intent.squint = false
      }
      // Uh oh. It steps out in front, and looks up as the whole lot comes down.
      intent.height = 0
      intent.eye = 1.5
      const side = facing.x*Math.cos(front)-facing.z*Math.sin(front) > 0 ? -1 : 1
      const out = new THREE.Vector3()
      const clear = [.35,.6,.1,.85].some(turn => free(out.set(base.x+Math.sin(front+side*turn)*2.1,0,base.z+Math.cos(front+side*turn)*2.1),.03))
      if (clear) yield* travel(out,3.4,.15)
      intent.face = intent.yaw = viewYaw-side*.25
      intent.pitch = .34
      for (let i = 0; i < 40; i++) {
        tree.over(pivot,1.3+random()*1.1,i%3 ? .75 : .2,-2.2)
        if (i%2) yield* rest(.05)
      }
      // Buried.
      intent.pitch = -.12
      intent.eye = .7
      intent.height = -.22
      yield* rest(.55)
      blink(true)
      yield* rest(.2)
      yield* shake()
    },

    // Out of the sun, or just out of the way.
    *nap() {
      dreaming = false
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
      for (let i = 0; i < 2; i++) {
        intent.face = intent.yaw = facing+way*(i+1)*Math.PI
        intent.height = -.08-.08*i
        yield* rest(.6)
      }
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
      dreaming = true
      for (let t = 0; t < Math.min(woken,6);) {
        intent.height = -.75+.05*Math.sin(t*2.1)
        const before = t
        t += yield
        if (before < .4 && t >= .4) fly = invite(4.5)
        if (t >= 1.7 && leaves < 0 && !fly?.seat) { leaves = tree.riders; tree.over(pivot,1) }
        // A moment to feel it. A leaf that misses is still a leaf going by.
        if (woken === 9 && (fly?.seat && fly.state === 'perch' || leaves >= 0 && (tree.riders > leaves || t > 3.4))) woken = Math.max(2.4,t+.35)
      }
      dreaming = false
      intent.slow = false
      intent.roll = 0
      if (fly?.seat && fly.state === 'perch') {
        // One eye, then up, as gently as it can.
        last.guest = clock
        intent.lid = .5
        yield* rest(.45)
        intent.lid = 1
        intent.low = false
        yield* ease(.7,k => { intent.height = -.75+.7*k; intent.pitch = -.2+.4*k })
        yield* behaviors.guest(fly)
        return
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
    },

    // Pushes the swing with a front foot, harder each time, and then takes its
    // eye off it. The plank itself decides what happens.
    *play() {
      const {way,seat,rest:still} = swing
      const stand = new THREE.Vector3(), away = new THREE.Vector3(), hand = new THREE.Vector3()
      const at = (side,far) => stand.copy(still).setY(0).addScaledVector(way,side*far)
      const near = flat(player,at(1,2)) < flat(player,at(-1,2)) ? 1 : -1
      const side = [near,-near].find(side => free(at(side,1.42),.02))
      if (!side) return
      at(side,1.42)
      // Everything from here is measured along the way it pushes.
      away.copy(way).multiplyScalar(-side)
      const reachTo = far => { hand.copy(still).addScaledVector(away,far).y = seat.y+.04 }
      function* push(far, seconds) {
        const from = swing.along(away)-.5
        reachTo(from)
        intent.paw = hand
        for (let t = 0; t < seconds;) {
          const k = Math.min(1,t/seconds)
          reachTo(from+(far-from)*k*k*(3-2*k))
          intent.shift = -.1+.3*k
          const dt = yield
          t += dt
          // A foot is a poor thing to push with. All his weight goes in as well.
          const short = 3.4*far-swing.pace(away)
          if (k > .4 && short > 0) swing.nudge(-side*Math.min(short,14*dt))
        }
        yield* rest(.06)
        intent.paw = null
        intent.shift = -.12
      }
      intent.gaze = seat
      intent.roll = either(.16)
      yield* rest(.2)
      intent.roll = 0
      if (!(yield* travel(stand,2.9,.05))) return
      intent.face = Math.atan2(way.x*side,way.z*side)
      intent.fuss = true
      yield* rest(.3)
      intent.fuss = false
      intent.shift = -.12
      intent.eye = 1.45
      for (const far of [.45,.75]) {
        // Once it is moving, wait for it to come back and stop, just in front.
        for (let t = 0; t < 2.6 && Math.abs(swing.along(away))+Math.abs(swing.pace(away)) > .12;) {
          t += yield
          if (swing.along(away) < -.04 && swing.pace(away) > -.06) break
        }
        yield* push(far,.34)
        perk(.8)
      }
      // Did you see that? It steps in and turns its back on it, so to speak.
      const seenAt = clock
      intent.gaze = null
      intent.yaw = viewYaw
      intent.pitch = .06
      intent.eye = 1.3
      intent.shift = 0
      intent.height = -.12
      intent.past = swing.obstacle
      intent.goal = at(side,1.1)
      intent.speed = 1.4
      intent.reach = .03
      wiggle = .5
      let hit = false
      for (let t = 0, pace = 0; t < 2.6 && !hit;) {
        intent.roll = .14*Math.sin(t*5)
        t += yield
        // Coming back at him, and then all at once it is not.
        const now = swing.pace(away)
        hit = knocked >= seenAt || pace < -.9 && now > pace*.6
        pace = now
      }
      intent.goal = null
      intent.roll = 0
      if (hit) {
        intent.squint = true
        if (knocked < seenAt) {
          daze = .6
          jolt.x.velocity -= away.x*3.4
          jolt.z.velocity -= away.z*3.4
          perk(1.4)
        }
        yield* rest(.4)
        intent.squint = false
        intent.gaze = seat
        intent.eye = 1.6
        intent.height = .06
        intent.neck = .1
        yield* rest(.45)
        // Backs off to a respectful distance, and hopes nobody was looking.
        intent.face = null
        yield* travel(at(side,2.3),2.6,.1)
        intent.gaze = null
        intent.yaw = intent.face = viewYaw
        intent.neck = 0
        intent.height = -.1
        yield* rest(.35)
        blink(true)
        intent.height = 0
      }
      wiggle = .6
      perk(1.2)
      yield* rest(.35)
    },

    // Get low, lean into it, and watch it go over the grass.
    *brace() {
      const passing = new THREE.Vector3()
      intent.yaw = Math.atan2(wind.direction.x,wind.direction.z)
      intent.pitch = .02
      intent.height = -.3
      intent.lean = .16
      intent.shift = .14
      intent.fuss = true
      intent.eye = .75
      let held = 0
      while (wind.at(player) > .42 && held < 4) {
        intent.roll = .05*Math.sin(clock*23)
        held += yield
      }
      intent.roll = 0
      intent.lean = intent.shift = 0
      intent.height = -.06
      intent.eye = 1.3
      intent.gaze = passing
      for (let t = 0; t < 1.3;) {
        const away = 4+t*6
        passing.set(player.x+wind.direction.x*away,height(player.x,player.z)+2.2,player.z+wind.direction.z*away)
        t += yield
      }
      wiggle = .6
      perk(1.2)
      yield* rest(.7)
    },

    // Somebody else lives here. It gets down low and keeps very still, because
    // the last time it did not, they left.
    *company(friend = nearby()) {
      if (!friend) return
      watched = friend
      // Everybody can see him coming. They stay for it, if they were only pottering.
      let tell = 0
      yield* during(visit(friend),dt => {
        if ((tell -= dt) > 0 || !inSight(friend)) return
        tell = .25
        if (friend.visited) friend.visited(flat(friend.at,player) < (shy[friend.kind] ?? 3.5)+2.5)
        else friend.startled?.(player,0,'hello')
      })
    },

    // Over the stream, one stone at a time, with a look at the water halfway.
    *ford() {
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
        yield* ease(.16,k => { toe.y -= .13*k; intent.roll = -.42*side*k; intent.height = -.12-.2*k })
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
      wiggle = .5
      perk(1.4)
      yield* rest(.45)
    },

    // The hibiscus, or one of yesterday's flowers on the ground beneath it.
    *blossom(flower = blooming()) {
      if (!flower) return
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
      yield* inhale(new THREE.Vector3(at.x-player.x,0,at.z-player.z).normalize(),() => wild?.hibiscus?.tremble?.(player,1))
    },

    // Someone in the garden who looks a good deal like it, and has no manners.
    *twin() {
      const him = wild?.garden?.scarecrow
      if (!him) return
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
      daze = .9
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
    },

    *settle() {
      intent.height = -.13
      intent.fuss = true
      yield* rest(.4)
      blink()
      intent.height = 0
      yield* rest(.4)
    }
  }

  // These do not count as having done something.
  const quietly = ['stroll','scan','pause','follow','watch','shrug','bored','settle','brace','home','greet']

  function start(name, ...details) {
    current?.run.return()
    relax()
    if (name !== 'follow') next = null
    if (!quietly.includes(name)) lately = name
    last[name] = clock
    const run = behaviors[name](...details)
    current = {name,run}
    if (run.next().done) current = null
  }

  // The nearest puddle big enough to see itself in, from the side where the
  // visitor sees it too.
  function reflecting() {
    const toward = new THREE.Vector3(view.x,0,view.z).normalize()
    return pools.filter(pool => pool.rx > 1).map(pool => {
      const reach = 1/Math.hypot(toward.x/pool.rx,toward.z/pool.rz)
      const center = new THREE.Vector3(pool.x,0,pool.z)
      const stand = center.clone().addScaledVector(toward,-reach-1.12)
      const water = center.clone().addScaledVector(toward,-reach*.3)
      water.y = height(water.x,water.z)
      return {stand,toward,water}
    }).filter(({stand}) => flat(stand,player) < 9 && free(stand,.02)).sort((a,b) => flat(a.stand,player)-flat(b.stand,player))[0]
  }

  // Someone to watch, who is on the ground and was not the last one either.
  function inSight({at,hidden,out,here}) {
    return !hidden && out !== false && here !== false && at.y > -1.4 && at.y-height(at.x,at.z) < 1.4
  }
  // Worth walking up to: someone who is up, about, able to answer, and not
  // already leaving. A crab down its hole and a gull out at sea are on the list too.
  function willing(friend) {
    // The ducks answer together, and not while their mother has gone ahead.
    if (friend.kind.startsWith('duck') && wild.ducks?.family.mother.away) return false
    // A crab with a gull over it is about to be somewhere else.
    if (friend.kind === 'crab' && wild.life.near(friend.at,4.5,['gull'])) return false
    return friend.reply && !friend.asleep && !friend.flying && !friend.panic &&
      !(friend.mood > .5) && !busy.has(friend.mood) && !busy.has(friend.doing) && within(friend.at.x,friend.at.z) < -.6 && inSight(friend) &&
      friend.game !== false && (flat(friend.at,player) < 6 && !leafy(player.x,player.z,friend.at) || !!stance(friend))
  }
  function nearby() {
    return wild?.life.near(player,11,kinds,watched,willing)
  }
  function blooming() {
    const bush = wild?.hibiscus, down = bush?.fallen?.[0]
    if (!bush?.at) return null
    return down && random() < .6 ? {at:down.at,near:1.45}
      : {at:new THREE.Vector3(bush.at.x,bush.at.y+1.1,bush.at.z),near:(bush.radius ?? 1.3)+1.25}
  }

  function choose() {
    if (Math.hypot(player.x,player.z) > home+.6 && !roams(player)) return start('home')
    const since = name => clock-(last[name] ?? -99)
    // Wants to again, more and more, some time after the last time. The first
    // number is for a visitor who has only just arrived.
    const wants = (name, first, gap) => last[name] === undefined ? Number(clock > first)
      : THREE.MathUtils.smoothstep(since(name),gap*.34,gap*.72)
    const stone = clock > 12 && pebbles?.next(player)
    const water = reflecting()
    const flies = flock.flock
      .filter(fly => !['dance'].includes(fly.state) && !fly.fear && !fly.seat && !tree?.covers(fly.position,1.2) && flat(fly.position,player) < 6 && Math.hypot(fly.position.x,fly.position.z) < home-1)
      .sort((a,b) => flat(a.position,player)-flat(b.position,player))
    const fly = flies[0]
    const flower = flowers.filter(option => option.length > .66 && option.health === 1 && smelled.every(old => flat(old,option) > 3) && flat(option,player) > 1.5 && flat(option,player) < 7 &&
      flat(option,clearing) > clearing.radius+1.6 && Math.hypot(option.x,option.z) < home-1).sort((a,b) => flat(a,player)-flat(b,player))[0]
    const things = {
      romp:clocks?.ripeness > .55 && {at:clearing, want:wants('romp',5,115)},
      mirror:water && {at:water.stand, want:wants('mirror',10,120), with:water},
      bump:tree && {at:tree.base, want:wants('bump',14,120)},
      play:swing && {at:swing.rest, want:wants('play',22,130)},
      stack:stone && {at:stone.position, want:.8*wants('stack',14,105), with:stone},
      nap:tree && {at:tree.base, want:.45*wants('nap',110,260)},
      sniff:flower && {at:flower, want:.6*wants('sniff',4,110)},
      chase:fly && {at:fly.position, want:.7*wants('chase',3,62), with:fly}
    }
    things.ford = Math.abs(player.x) < 13 && player.z > 3 && {at:new THREE.Vector3(path(13),0,player.z < 15.7 ? 13 : 18.4), want:.8*wants('ford',26,170), far:8}
    if (wild) {
      const friend = nearby(), flower = blooming()
      // Coming out of the garden he is on top of the rabbits before they can get used to him.
      if (friend && !(lately === 'twin' && friend.kind === 'rabbit')) things.company = {at:friend.at, want:2.2*wants('company',6,86), with:friend, far:10}
      if (flower) things.blossom = {at:flower.at, want:.7*wants('blossom',0,200), far:7, with:flower}
    }
    // Only from the side the gate is on. Round the back there is a fence.
    const him = wild?.garden?.scarecrow
    if (him && player.z < 6.5 && player.x > -4) things.twin = {at:him.at, want:wants('twin',34,320), far:11}
    if (sea) {
      const z = clamp(player.z,...open), shore = new THREE.Vector3(waterline(z)+3.6,0,z)
      // Not from the far side of the meadow: that is all walk and no sea.
      things.dare = player.x < 3 && {at:shore, want:wants('dare',16,135), far:9}
      const find = finds.filter(find => !found.includes(find) && sea.water(find.at.x,find.at.z) < .05).sort((a,b) => flat(a.at,player)-flat(b.at,player))[0]
      if (find && player.x < -8) things.comb = {at:find.at, want:.8*wants('comb',0,80), with:find}
    }
    let sum = 0
    for (const [name,thing] of Object.entries(things)) {
      if (!thing) continue
      // What is close by, and what the last thing left it in the mood for.
      thing.score = thing.want*(leads[lately]?.[name] ?? 1)/(1+(flat(thing.at,player)/(thing.far ?? 5.5))**2)
      if (name === lately) thing.score = 0
      sum += thing.score**1.4
    }
    // Enough for now, or nothing worth it. A moment to itself, and then off in
    // the direction of whatever it has gone longest without.
    if (rests < 1 && spell <= 0 || sum < (rests < 1 ? .03 : .0015)) {
      const far = Object.entries(things).filter(([name,thing]) => thing && name !== 'chase' && name !== lately && thing.want > .3 && flat(thing.at,player) > 3)
        .sort((a,b) => b[1].want*(.6+random()*.4)-a[1].want*(.6+random()*.4))[0]
      const ways = ['scan','stroll'].filter(name => since(name) > 8 && !(name !== 'stroll' && since('bored') < 6))
      const quiet = sum < .05 && rests < 1 ? 'stroll' : ways[Math.floor(random()*ways.length)] ?? 'stroll'
      // Now and then it takes two of these before it finds something.
      rests++
      spell = 3+Math.floor(random()*3)
      return start(quiet,quiet === 'stroll' ? far?.[1].at : undefined)
    }
    let pick = random()*sum
    const [name,thing] = Object.entries(things).find(([,thing]) => thing?.score && (pick -= thing.score**1.4) <= 0) ?? []
    if (!name) return start('stroll')
    if (name === 'comb') { found.push(thing.with); if (found.length > finds.length-2) found.shift() }
    spell--
    rests = 0
    // A little way off, with a butterfly about: that is how it finds it.
    const away = flat(thing.at,player)
    const guide = name !== 'chase' && name !== 'stack' && name !== 'nap' && !['comb','company','ford','blossom','twin'].includes(name) && away > 2.8 && away < 13 && since('follow') > 30 && since('chase') > 8 &&
      flies.find(fly => flat(fly.position,player) < 5.8 && flat(fly.position,player) > .9)
    if (guide && random() < .85) {
      start('follow',guide,guided(name,thing))
      if (current) next = {name,with:thing.with ?? (name === 'sniff' ? thing.at : undefined)}
      return
    }
    start(name,thing.with ?? (name === 'sniff' ? thing.at : undefined))
  }

  // What each thing tends to turn into. Seeds and pollen stir up butterflies,
  // the swing hangs from the tree, wet feet want dry grass, and so on.
  const leads = {
    romp:{chase:2.4, mirror:1.8, dare:2, nap:.3},
    chase:{sniff:1.5, mirror:1.5, romp:1.5, nap:.4},
    sniff:{chase:2.4, romp:1.4},
    mirror:{romp:1.5, stack:1.6, chase:1.6, nap:.4},
    bump:{play:2.4, nap:1.6, chase:.8},
    play:{bump:1.6, nap:1.8, stack:1.3},
    stack:{sniff:1.4, mirror:1.5, chase:1.4, nap:1.5},
    dare:{comb:1.8, romp:1.6, nap:.3},
    comb:{dare:1.5, comb:1},
    nap:{play:1.5, mirror:1.6, sniff:1.4, bump:.3},
    guest:{chase:4, sniff:1.4},
    company:{mirror:1.5, chase:.8, bump:.4},
    ford:{company:1.6, mirror:.5},
    twin:{company:.3, chase:1.5},
    blossom:{dare:1.5, comb:1.5}
  }

  // Where a butterfly has to go for it to end up in front of something.
  function guided(name, {at, with:pool}) {
    const point = (x,z,up) => new THREE.Vector3(x,height(x,z)+up,z)
    const toward = new THREE.Vector3(view.x,0,view.z).normalize()
    if (name === 'mirror') return {at, near:1.5, over:pool.water.clone().setY(pool.water.y+.8), look:pool.water}
    if (name === 'sniff') return {at, near:2.3, over:point(at.x,at.z,1.3), look:point(at.x,at.z,.7)}
    if (name === 'romp') return {at, near:clearing.radius+1.2, over:point(at.x,at.z,1.3), look:point(at.x,at.z,.6)}
    if (name === 'play') return {at, near:2.7, over:point(at.x,at.z,1.8), look:swing.seat}
    if (name === 'dare') return {at, near:4, over:point(at.x+1,at.z,1.6), look:point(at.x-4,at.z,.4)}
    // The tree: round the front of it, and up into the leaves.
    return {at, near:3.1, over:point(at.x+toward.x*1.7,at.z+toward.z*1.7,2.3), look:tree.crown}
  }

  const visitor = () => flock.flock.find(fly => fly.seat && (fly.state === 'perch' || fly.position.distanceTo(pivot) < 1.8))

  function notice(dt) {
    attention.familiarity = Math.max(0,attention.familiarity + (attention.on ? dt : -dt*1.3))
    attention.travel += cursor.travel
    // Only something right beside its head is worth dropping everything for.
    attention.called = Math.max(0,attention.called-dt)
    const near = cursor.present && cursor.distance < (attention.on ? 2.5 : 1.7) || attention.called > 0
    if (attention.bored > 0) {
      // Not again. Forgotten sooner if the cursor leaves it alone.
      attention.bored -= near && cursor.still < 1 ? dt : dt*2.5
      if (attention.bored <= 0) attention.travel = 0
      return
    }
    if (!attention.on) {
      // Left in peace for a while, it is as curious as ever.
      attention.fresh = near ? 0 : (attention.fresh ?? 0)+dt
      if (attention.fresh > 6) attention.limit = 3
      // Once bored by it, it finishes what it is doing before looking again.
      const free = attention.limit === 3 || !current || ['scan','stroll','pause'].includes(current.name)
      if (near && free && cursor.still < .15 && attention.travel > .5) attention.near += dt
      else attention.near = 0
      if (attention.near > .07) {
        attention.on = true
        attention.away = 0
        attention.patience = between(2,3)
      }
      return
    }
    if (attention.familiarity > attention.limit && !attention.called) {
      attention.on = false
      attention.near = attention.familiarity = 0
      attention.bored = between(26,38)
      // The second time takes less.
      attention.limit = between(1.6,2.2)
      if (!current || current.name === 'watch') start('bored')
      return
    }
    attention.away = near ? 0 : attention.away + dt
    if (attention.away > .7) {
      attention.on = false
    } else if (cursor.still > attention.patience) {
      attention.on = false
      attention.travel = 0
      if (!current || current.name === 'watch') start('shrug')
    }
    if (!attention.on) attention.near = 0
  }

  function gaze(dt) {
    let yaw = intent.yaw ?? look.yaw.value
    let pitch = intent.pitch ?? 0
    let slack = .05
    const point = attention.on ? cursor.point : intent.gaze
    if (point) {
      const dx = point.x-pivot.x
      const dz = point.z-pivot.z
      yaw = Math.atan2(-dx,-dz)
      pitch = Math.atan2(point.y-pivot.y,Math.max(.25,Math.hypot(dx,dz)))
      slack = attention.on ? .025 : .1
    } else if (intent.yaw === null && velocity.length() > .4) {
      // Watch where it is going, with the odd sideways glance.
      glance.timer -= dt
      if (glance.timer < 0) {
        const aside = random() < .4
        glance = {yaw:aside ? either(between(.4,.95)) : 0, pitch:aside ? between(-.15,.2) : -.12, timer:aside ? between(.5,.9) : between(.9,2)}
      }
      yaw = Math.atan2(-velocity.x,-velocity.z) + glance.yaw
      pitch = glance.pitch
    } else if (intent.yaw === null) yaw = fixation.yaw
    if (intent.nod !== null && !attention.on) pitch = intent.nod
    pitch = clamp(pitch,-.55,.56)
    // Eyes move in jumps: hold a fixation until the target drifts off it.
    const jump = Math.hypot(wrap(yaw-fixation.yaw),pitch-fixation.pitch)
    if (jump > slack) {
      if (jump > 1 && eyelid.age > 1) blink()
      fixation.yaw = yaw
      fixation.pitch = pitch
    }
    const rate = intent.slow ? .28 : 1
    look.yaw.step(dt,look.yaw.value+wrap(fixation.yaw-look.yaw.value),rate)
    look.pitch.step(dt,fixation.pitch,rate)
    look.roll.step(dt,intent.roll)
  }

  // Parts of the model that move on their own.
  const eye = head.getObjectByName('Light')
  const glow = head.children.find(child => child.isSprite)
  const lamp = {emissive:eye.material.emissiveIntensity, glow:glow.material.opacity, size:glow.scale.x}
  const aerial = head.getObjectByName('Aerial')
  const whip = new THREE.Group()
  whip.position.copy(aerial.position).y -= .228
  aerial.position.set(0,.228,0)
  head.add(whip)
  whip.add(aerial)
  const whipX = spring(0,3.4,.13)
  const whipZ = spring(0,3.4,.13)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.17,.2,1,8),new THREE.MeshStandardMaterial({color:0x403754,roughness:.7,...solid}))
  collar.castShadow = true
  robot.add(collar)
  const seat = head.position.clone()
  const aim = new THREE.Quaternion()
  const euler = new THREE.Euler(0,0,0,'YXZ')
  const previous = new THREE.Vector3()
  const motion = new THREE.Vector3()
  let placed = false
  const perch = target => head.localToWorld(target.set(-.1,.95,-.25))
  let quiet = 0

  return {
    pose, velocity, attention, play:start, reflecting,
    /* A place to land, once it has been standing still for a moment. */
    get seat() { return !controlled && clock < hosting ? perch : quiet > 1.2 && (current?.name === 'guest' || clock-(last.guest ?? -99) > 45) ? perch : null },
    heading:yaw,
    lantern:1,
    get asleep() { return dreaming && !controlled && current?.name === 'nap' },
    /* Whoever it is with, so that both can be kept in the picture. */
    get beside() { return !controlled && current?.name === 'company' && watched && inSight(watched) ? watched.at : null },
    /* How near the viewer should be to follow what it is doing. */
    get close() { return controlled || !current || intent.goal && intent.speed > 1.8 ? 1 : {sniff:1.3, blossom:1.24, mirror:1.24, comb:1.24, company:1.32, stack:1.2, guest:1.35, twin:1.2}[current.name] ?? 1 },
    get activity() { return controlled ? 'controlled' : current?.name ?? 'idle' },

    /* Advance the mind and body. Returns nothing; read velocity, heading, pose. */
    update(dt, position, pointer, taken, charge = 0) {
      clock += dt
      player = position
      cursor = pointer
      if (placed) head.localToWorld(pivot.set(0,.39,0))
      else pivot.copy(player).setY(1.8)

      if (taken !== controlled || clock === dt) {
        controlled = taken
        current?.run.return()
        current = null
        relax()
        wiggle = 0
        attention.on = false
        attention.familiarity = attention.bored = 0
        if (taken) {
          // Someone has the controls.
          perk(1.2)
          body.eye.velocity += 26
        } else {
          if (clock > 1) last.greet ??= clock
          start('settle')
        }
      }

      if (controlled) {
        velocity.set(0,0,0)
        pose.calm = 0
        pose.fuss = false
      } else {
        // Too ashamed, or too windswept, to be distracted by a cursor.
        const busy = current?.name === 'guilt' || current?.name === 'brace' && !attention.called
        if (busy) attention.on = false
        else notice(dt)
        // Nothing is more important than being on fire: whatever it is doing,
        // and however often it is interrupted, it goes back until all are out.
        if (current?.name !== 'guilt' && ablaze().length) {
          attention.on = false
          start('guilt',!!regret)
          regret = null
        } else if (wind?.at(player) > .5 && !['brace','guilt'].includes(current?.name)) {
          attention.on = false
          // Blown off something it had barely begun: it will want to try again.
          if (current && clock-last[current.name] < 8) delete last[current.name]
          start('brace')
        } else if (attention.on && current?.name !== 'watch') start('watch')
        else if (!['guest','nap','stack','brace'].includes(current?.name) && !attention.on && clock-(last.guest ?? -99) > 45 && visitor()) start('guest',visitor())
        else if (!current) {
          // The first thing it does is notice the visitor.
          if (last.greet === undefined) start('greet')
          else if ((breath -= dt) < 0) choose()
        } else if (current.run.next(dt).done) {
          // A moment to itself before the next thing.
          const on = next
          // Straight on to the next thing while it is in the mood.
          breath = on || current.name === 'bored' ? .05 : spell > 0 ? between(.12,.45) : between(.6,1.4)
          current = null
          if (on) { relax(); start(on.name,on.with) }
          else
            relax()
        }
        gaze(dt)

        desired.set(0,0,0)
        if (intent.goal) {
          const distance = flat(intent.goal,player) - intent.reach
          if (distance > 0) {
            const angle = route(intent.goal)
            desired.set(Math.sin(angle),0,Math.cos(angle)).multiplyScalar(Math.max(.35,intent.speed*Math.min(1,distance/.8)))
          }
        }
        velocity.lerp(desired,1-Math.exp(-6*dt))
        if (velocity.length() > .3) this.heading = Math.atan2(-velocity.x,-velocity.z)
        else if (intent.face !== null) this.heading = intent.face
        const calm = 1 - .55*THREE.MathUtils.smoothstep(velocity.length(),2.2,3.6)
        pose.calm += (calm-pose.calm)*(1-Math.exp(-8*dt))
        pose.fuss = intent.fuss
      }

      // The chassis shares part of the head's pitch, so the neck never folds.
      const nod = controlled ? 0 : clamp(intent.lean - look.pitch.value*.38,-.28,.34)
      const calmly = !controlled && !attention.on && ['scan','pause','greet','guest','settle','nap'].includes(current?.name)
      quiet = calmly && velocity.length() < .05 ? quiet+dt : 0
      // Creep toward whatever the chin is meant to reach.
      if (intent.grip && !controlled) {
        const s = Math.sin(look.yaw.value), c = Math.cos(look.yaw.value)
        const dx = intent.grip.x-jaw.point.x, dz = intent.grip.z-jaw.point.z
        stretch.height = clamp(stretch.height+3.4*dt*(intent.grip.y-jaw.point.y),-.76-intent.height,.24-intent.height)
        // Out of travel: let the fingers make up the difference.
        const bow = intent.height+stretch.height, off = intent.grip.y-jaw.point.y
        if (off > .02 && bow > -.12 || off < -.02 && bow < -.7) jaw.out = clamp(jaw.out-off*4*dt,.12,1)
        stretch.shift = clamp(stretch.shift+3.4*dt*(-dx*s-dz*c),-.4,clamp(.75+.5*bow,.42,.7))
      } else {
        stretch.height *= Math.exp(-4*dt)
        stretch.shift *= Math.exp(-4*dt)
      }
      // Braces while a shot builds.
      body.height.step(dt,intent.height+stretch.height-.2*charge)
      body.lean.step(dt,nod)
      body.shift.step(dt,intent.shift+stretch.shift-.12*charge)
      const fold = Math.abs(look.pitch.value+body.lean.value)
      body.neck.step(dt,intent.neck + (controlled ? 0 : .5*fold + .25*Math.abs(look.roll.value)))
      hush += ((intent.still || controlled ? 0 : 1)-hush)*(1-Math.exp(-5*dt))
      wiggle = Math.max(0,wiggle-dt)
      floorLevel += ((intent.low && !controlled ? -.8 : -.52)-floorLevel)*(1-Math.exp(-5*dt))
      pose.height = clamp(body.height.value,floorLevel,.26) + .02*hush*Math.sin(clock*2.1)
      glare = charge
      pose.twist = Math.sin(clock*25)*.085*Math.min(1,wiggle*5)
      const x = -Math.sin(look.yaw.value)
      const z = -Math.cos(look.yaw.value)
      pose.tilt.set(z,0,-x).multiplyScalar(body.lean.value)
      pose.shift.set(x,0,z).multiplyScalar(body.shift.value)
      pose.shift.x += clamp(jolt.x.step(dt,0),-.34,.34)
      pose.shift.z += clamp(jolt.z.step(dt,0),-.34,.34)
      pose.paw = controlled || attention.on && current?.name !== 'watch' ? null : intent.paw
      // Lean off the foot that is about to leave the ground.
      if (pose.paw) {
        desired.set(pose.paw.x-player.x,0,pose.paw.z-player.z).normalize()
        pose.shift.addScaledVector(desired,-.1)
      }
    },

    /* Something got burned here. */
    regret() { regret = true; beyond.clear() },

    /* Ran into something that is not there. */
    bonk(point) {
      daze = 1
      body.shift.velocity -= 4.6
      body.lean.velocity -= 2.4
      body.height.velocity -= 1.2
      blink(true)
    },

    /* Something swung into it. */
    shove(way, force) {
      if (clock-knocked < .5) return
      knocked = clock
      const power = Math.min(force,2.6)
      jolt.x.velocity -= way.x*power*1.5
      jolt.z.velocity -= way.z*power*1.5
      daze = Math.max(daze,Math.min(.7,power*.35))
      blink()
    },

    /* The others have moved in. */
    meet(world, solid = []) {
      wild = world
      // Some, like the rocks over the burrows, were only put on the shared list,
      // and he has his own copy of that: without them he walks into the ledge.
      for (const thing of [...world.obstacles ?? [],...solid]) if (!obstacles.includes(thing)) obstacles.push(thing)
    },

    /* The kick from a shot: chassis thrown back over planted feet. */
    recoil() {
      body.shift.velocity -= 6.5
      body.lean.velocity -= 3.6
      body.height.velocity -= 1.6
    },

    /* Direct mouse aim while someone is driving. */
    aim(dt, target, quick = 36) {
      look.yaw.velocity = look.pitch.velocity = look.roll.velocity = 0
      const from = look.yaw.value
      if (target !== null) look.yaw.value += wrap(target-look.yaw.value)*(1-Math.exp(-quick*dt))
      const settle = Math.exp(-22*dt)
      look.pitch.value *= settle
      // Tips into a turn.
      const swing = clamp(wrap(look.yaw.value-from)/dt*.035,-.16,.16)
      look.roll.value += (swing-look.roll.value)*(1-Math.exp(-10*dt))
      fixation.yaw = look.yaw.value
      fixation.pitch = 0
    },

    /* Pose the head and its parts once the chassis has moved. */
    apply(dt, locked) {
      const raise = clamp(body.neck.value,-.015,.34)
      // Restores the seat every frame, since the laser adds recoil to it.
      head.position.copy(seat).y += raise
      if (!locked) {
        // Rattled, for a second.
        daze = Math.max(0,daze-dt*.95)
        aim.setFromEuler(euler.set(look.pitch.value+.06*daze*Math.sin(clock*31),look.yaw.value,look.roll.value+.2*daze*daze*Math.sin(clock*19),'YXZ'))
        head.quaternion.copy(robot.quaternion).invert().multiply(aim)
      }
      collar.scale.y = raise + .16
      collar.position.y = seat.y - .1 + collar.scale.y/2
      jaw?.update(dt)

      if (eyelid.age > .17 && eyelid.again) blink()
      eyelid.age += dt
      eyelid.next -= dt
      if (eyelid.next < 0 && !controlled && !intent.still) {
        blink(random() < .2)
        eyelid.next = between(2.2,6)
      }
      droop += ((controlled ? 1 : intent.squint ? .42 : intent.lid)-droop)*(1-Math.exp(-(intent.lid < 1 ? 4 : 14)*dt))
      const lid = droop*(eyelid.age < .17 ? 1 - .92*Math.sin(Math.PI*eyelid.age/.17) : 1)
      const bright = Math.max(.4,body.eye.step(dt,controlled ? 1.15+1.5*glare : intent.eye))
      eye.scale.y = lid
      const dark = sky?.night.value ?? 0
      eye.material.emissiveIntensity = lamp.emissive*bright*(1+.5*dark)
      this.lantern = lid*bright
      glow.material.opacity = Math.min(1,lamp.glow*(.35+.65*lid)*(.55+.45*bright))
      glow.scale.setScalar(lamp.size*(.8+.2*bright))

      // The antenna trails the head and rings after it stops.
      head.updateWorldMatrix(true,false)
      head.localToWorld(motion.set(0,.8,0))
      if (!placed) previous.copy(motion)
      placed = true
      pivot.copy(motion)
      motion.sub(previous).divideScalar(dt)
      previous.copy(pivot)
      const s = Math.sin(look.yaw.value)
      const c = Math.cos(look.yaw.value)
      const forward = -motion.x*s - motion.z*c
      const side = motion.x*c - motion.z*s
      whip.rotation.x = whipX.step(dt,clamp(forward*.075 + motion.y*.05,-.6,.6))
      whip.rotation.z = whipZ.step(dt,clamp(side*.075 - look.yaw.velocity*.035,-.6,.6))
    },

    /* Coming in gets its attention, whatever it was doing. */
    poke() {
      if (controlled) return
      // It heard you, but there is a fire.
      if (ablaze().length) { body.eye.velocity += 12; return }
      attention.on = true
      attention.away = 0
      attention.familiarity = attention.bored = 0
      attention.limit = 3
      attention.called = 2.2
      attention.patience = between(3,4.5)
      body.eye.velocity += 18
      perk(1)
      if (player) start('watch')
    }
  }
}
