import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'
import { clearing, height, path, waterline } from '../world/terrain.js'
import { company } from './company.js'
import { fits } from './fits.js'
import { moves } from './moves.js'
import { clamp, flat, home, open, roams, wrap } from './range.js'
import { butterflies } from './scenes/butterflies.js'
import { fire } from './scenes/fire.js'
import { idling } from './scenes/idling.js'
import { meadow } from './scenes/meadow.js'
import { nest } from './scenes/nest.js'
import { oak } from './scenes/oak.js'
import { parade } from './scenes/parade.js'
import { rainbowEnd } from './scenes/rainbow.js'
import { rain } from './scenes/rain.js'
import { stones } from './scenes/stones.js'
import { water } from './scenes/water.js'
import { spring } from './spring.js'

/*
 * The robot's life between keypresses. Each behavior is a generator that sets
 * an intent (where to go, what to look at, how to hold itself) and yields once
 * per frame. Springs turn the intent into motion, so any behavior can be
 * interrupted at any moment without a visible cut.
 */
export function alive({blaze, robot, head, flock, flowers, pollen, obstacles, view, yaw, pebbles, tree, swing, clocks,
  puddles, sea, weather, soak, drips, bow, finds = [], say, dab, burst, jaw, wind, sky, random = Math.random,
  player, cursor}) {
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
  const pose = {calm:1, fuss:false, long:false, height:0, twist:0, tilt:new THREE.Vector3(), shift:new THREE.Vector3(), paw:null}
  const velocity = new THREE.Vector3()
  const desired = new THREE.Vector3()
  const pivot = new THREE.Vector3()
  // On top of his head, or right in front of whoever is looking out of it.
  let sill = null
  const atop = (target, x, y, z) => sill ? sill(target) : head.localToWorld(target.set(x,y,z))
  const perch = target => atop(target,-.1,.95,-.25)
  const fixation = {yaw, pitch:0}
  const attention = {on:false, near:0, away:0, called:0, patience:4, familiarity:0, travel:0, limit:3, bored:0}
  const last = {}
  let regret = null
  // Flames it has tried for and cannot get at, by the fire they were then.
  const beyond = new Map()
  const ablaze = () => (blaze?.burning ?? []).filter(flame => beyond.get(flame) !== flame.seed)
    .sort((a,b) => flat(a,player)-flat(b,player))
  let breath = 0
  // Shoved from outside, in whatever direction that was.
  const jolt = {x:spring(0,1.7,.42), z:spring(0,1.7,.42)}
  const smelled = [], found = []
  // What the scenes and the rest of him tell each other as things change.
  const now = {
    clock:0,
    // The other animals and the hibiscus, once they have arrived, and who he is with.
    wild:null, watched:null,
    // One thing leads to another: what it is on its way to do next, and what it saw last.
    next:null, seen:null,
    // Seconds of wagging left, how dizzy it is from 0 to 1, and when it was last shoved.
    wiggle:0, daze:0, knocked:-9,
    dreaming:false,
    // Which shower he has already been surprised by.
    felt:0,
    // How often he has been to see the chick.
    calls:0,
    // Butterflies are welcome to land until then.
    hosting:-9
  }
  // How many more things it has in it before it wants a moment to itself.
  let spell = 3
  let lately = null
  let rests = 0

  const intent = {}
  let current = null
  let glare = 0
  let droop = 1
  let floorLevel = -.52
  const stretch = {height:0, shift:0}
  let hush = 0
  let glance = {yaw:0, pitch:-.08, timer:0}
  let controlled = false
  // Whoever has the controls is looking out from inside, and nods his head for him.
  let inside = false

  const relax = () => {
    Object.assign(intent,{goal:null, speed:2, reach:.2, gaze:null, yaw:null, pitch:null, face:null,
      height:0, lean:0, neck:0, roll:0, shift:0, eye:1, fuss:false, still:false, slow:false, squint:false, lid:1,
      paw:null, frame:null, grip:null, nod:null, low:false, past:null})
  }
  relax()
  const perk = amount => { body.height.velocity += amount }

  // Eyelid: closes and opens in a sixth of a second.
  const eyelid = {age:9, next:2, again:false}
  const blink = (again = false) => { eyelid.age = 0; eyelid.again = again }

  // Everything a scene may need. What is worked out from the rest goes on top, and
  // each of these can use the ones before it.
  const self = {
    // The world.
    weather, soak, drips, bow, head,
    blaze, burst, clocks, dab, flock, flowers, obstacles, pebbles, pollen, puddles, random, say, sea, swing, tree, view, wind,
    // The two in it.
    player, cursor,
    // Him: what he means to do, and how he is held.
    now, intent, last, attention, look, body, pose, velocity, jolt, jaw, pivot, perch, atop, smelled, beyond,
    // Small things to say.
    between, either, viewYaw, elsewhere, ablaze, perk, blink
  }
  Object.assign(self,moves(self))
  Object.assign(self,fits(self))
  const others = company(self), grass = meadow(self), wet = rain(self), up = nest(self), march = parade(self)
  const {route} = self, {inSight, nearby} = others, {blooming, reflecting} = grass
  const behaviors = {
    ...idling(self), ...butterflies(self), ...fire(self), ...stones(self), ...oak(self), ...water(self),
    ...grass.scenes, ...others.scenes, ...wet.scenes, ...up.scenes, ...march.scenes, ...rainbowEnd(self)
  }

  // These do not count as having done something.
  const quietly = ['drop','stroll','scan','pause','follow','watch','shrug','bored','settle','brace','home','greet']

  // Nothing short of a fire gets him away from these.
  const engrossed = ['hatch','chick','parade','rainbow']

  function start(name, ...details) {
    current?.run.return()
    relax()
    if (name !== 'follow') now.next = null
    if (!quietly.includes(name)) lately = name
    last[name] = now.clock
    const run = behaviors[name](...details)
    current = {name,run}
    if (run.next().done) current = null
  }

  function choose() {
    if (Math.hypot(player.x,player.z) > home+.6 && !roams(player)) return start('home')
    const since = name => now.clock-(last[name] ?? -99)
    // Wants to again, more and more, some time after the last time. The first
    // number is for a visitor who has only just arrived.
    const wants = (name, first, gap) => last[name] === undefined ? Number(now.clock > first)
      : THREE.MathUtils.smoothstep(since(name),gap*.34,gap*.72)
    const stone = now.clock > 12 && pebbles?.next(player)
    const water = reflecting(), falling = weather?.rain.value ?? 0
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
    if (now.wild) {
      const friend = nearby(), flower = blooming()
      // Coming out of the garden he is on top of the rabbits before they can get used to him.
      if (friend && !(lately === 'twin' && friend.kind === 'rabbit')) things.company = {at:friend.at, want:2.2*wants('company',6,86), with:friend, far:10}
      const young = now.wild.songbirds?.young, nest = now.wild.songbirds?.nest
      if (young && (sky?.night.value ?? 0) < .5 && falling < .1) {
        // Once, when he has been about for a while. After that he keeps coming back.
        if (young.phase === 'egg') things.hatch = {at:nest.at, want:1.5*wants('hatch',70,40), far:12}
        else if (young.idle) things.chick = {at:nest.at, want:1.2*wants('chick',0,190)*THREE.MathUtils.smoothstep(since('hatch'),50,90), far:9}
      }
      const troop = now.wild.ducks?.troop
      // Only when they have been left by themselves, and he is close by as it is.
      if (troop?.ready && (last.parade === undefined || since('parade') > 300) && (last.rainbow === undefined || since('rainbow') > 120) && march.course()) things.parade = {at:troop.left[0].at, want:5, far:7}
      if (flower) things.blossom = {at:flower.at, want:.7*wants('blossom',0,200), far:7, with:flower}
    }
    // Only from the side the gate is on. Round the back there is a fence.
    const him = now.wild?.garden?.scarecrow
    if (him && player.z < 6.5 && player.x > -4) things.twin = {at:him.at, want:wants('twin',34,320), far:11}
    if (sea) {
      const z = clamp(player.z,...open), shore = new THREE.Vector3(waterline(z)+3.6,0,z)
      // Not from the far side of the meadow: that is all walk and no sea.
      things.dare = player.x < 3 && {at:shore, want:wants('dare',16,135), far:9}
      const find = finds.filter(find => !found.includes(find) && sea.water(find.at.x,find.at.z) < .05).sort((a,b) => flat(a.at,player)-flat(b.at,player))[0]
      if (find && player.x < -8) things.comb = {at:find.at, want:.8*wants('comb',0,80), with:find}
    }
    // Rain changes what is worth doing. Nobody else is out, and there is so much water.
    const standing = weather?.brim.value ?? 0
    if (falling > .1 || standing > .35) {
      const pool = wet.wade()
      if (pool) things.stomp = {at:pool.at, want:(falling > .1 ? 3 : .8)*wants('stomp',0,150), far:14}
    }
    if (falling > .1) {
      if (weather.pouring && weather.age < 24 && wet.roof()) things.shelter = {at:tree.base, want:4*wants('shelter',0,200), far:14}
      for (const name of ['nap','chase','stack','romp','twin','mirror']) things[name] = false
    }
    // It will not be there for long.
    if (bow?.ready) things.rainbow = {at:bow.ends[1], want:9*wants('rainbow',0,300), far:16}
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
    const guide = name !== 'chase' && name !== 'stack' && name !== 'nap' && !['comb','company','ford','blossom','twin','parade','rainbow'].includes(name) && away > 2.8 && away < 13 && since('follow') > 30 && since('chase') > 8 &&
      flies.find(fly => flat(fly.position,player) < 5.8 && flat(fly.position,player) > .9)
    if (guide && random() < .85) {
      start('follow',guide,guided(name,thing))
      if (current) now.next = {name,with:thing.with ?? (name === 'sniff' ? thing.at : undefined)}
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
    ford:{company:1.6, mirror:.5, stomp:.3},
    stomp:{romp:1.8, dare:.4, ford:.4, mirror:.2},
    rainbow:{romp:1.8, mirror:2, parade:0, hatch:0},
    parade:{company:0, mirror:.4, ford:.3},
    hatch:{bump:0, play:.4, romp:1.5},
    chick:{bump:0, play:.8},
    shelter:{stomp:3, bump:.2},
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
  let quiet = 0

  return {
    pose, velocity, attention, play:start, reflecting,
    /* A place to land, once it has been standing still for a moment. */
    get seat() { return !controlled && now.clock < now.hosting ? perch : quiet > 1.2 && (current?.name === 'guest' || now.clock-(last.guest ?? -99) > 45) ? perch : null },
    heading:yaw,
    lantern:1,
    /* Where that can be seen from in here, or null while nobody is. */
    set sill(place) { sill = place },
    /* How far his eye is open. */
    lid:1,
    /* Bent over the water, looking at himself. */
    get peering() { return !controlled && current?.name === 'mirror' && !!intent.gaze && intent.face !== null },
    get asleep() { return now.dreaming && !controlled && current?.name === 'nap' },
    /* Whoever it is with, so that both can be kept in the picture. */
    get beside() { return !controlled && current?.name === 'company' && now.watched && inSight(now.watched) ? now.watched.at : null },
    /* How near the viewer should be to follow what it is doing. */
    get close() {
      if (!controlled && intent.frame) return intent.frame.close
      // From under the tree there is more to see: all the rain he is not in.
      if (!controlled && current?.name === 'shelter') return .85
      return controlled || !current || intent.goal && intent.speed > 1.8 ? 1 : {sniff:1.3, blossom:1.24, mirror:1.24, comb:1.24, company:1.32, stack:1.2, guest:1.35, twin:1.2, drop:1.24, stomp:1.2}[current.name] ?? 1
    },
    /* What must not be missed: `at` a spot, `share` of the way there from him, and how `close`. */
    get frame() { return controlled ? null : intent.frame },
    /* He has been put somewhere else. Nothing on him should notice. */
    settle() { placed = false },
    get activity() { return controlled ? 'controlled' : current?.name ?? 'idle' },

    /* Advance the mind and body. Returns nothing; read velocity, heading, pose. */
    update(dt, taken, charge = 0) {
      now.clock += dt
      if (placed) head.localToWorld(pivot.set(0,.39,0))
      else pivot.copy(player).setY(1.8)

      if (taken !== controlled || now.clock === dt) {
        controlled = taken
        current?.run.return()
        current = null
        relax()
        now.wiggle = 0
        attention.on = false
        attention.familiarity = attention.bored = 0
        if (taken) {
          // Someone has the controls.
          perk(1.2)
          body.eye.velocity += 26
        } else {
          if (now.clock > 1) last.greet ??= now.clock
          start('settle')
        }
      }

      if (controlled) {
        velocity.set(0,0,0)
        pose.calm = 0
        pose.fuss = false
        pose.long = inside
        // Driven into the end of the rainbow, he cannot help showing that he likes it.
        if (bow?.entered) { perk(2.2); body.eye.velocity += 22; now.wiggle = .7; say?.('happy') }
      } else {
        // Too ashamed, or too windswept, to be distracted by a cursor.
        const busy = current?.name === 'guilt' || engrossed.includes(current?.name) || current?.name === 'brace' && !attention.called
        if (busy) attention.on = false
        else notice(dt)
        // Nothing is more important than being on fire: whatever it is doing,
        // and however often it is interrupted, it goes back until all are out.
        if (current?.name !== 'guilt' && ablaze().length) {
          attention.on = false
          start('guilt',!!regret)
          regret = null
        } else if (wind?.at(player) > .5 && !['brace','guilt',...engrossed].includes(current?.name)) {
          attention.on = false
          // Blown off something it had barely begun: it will want to try again.
          if (current && now.clock-last[current.name] < 8) delete last[current.name]
          start('brace')
        } else if (weather?.phase === 'gathering' && weather.age > (['scan','stroll','pause',undefined].includes(current?.name) ? 9 : 11) && now.felt !== weather.count && !attention.on && !['guilt','brace','watch',...engrossed].includes(current?.name)) {
          now.felt = weather.count
          start('drop')
        } else if (attention.on && current?.name !== 'watch') start('watch')
        else if (!['guest','nap','stack','brace',...engrossed].includes(current?.name) && !attention.on && now.clock-(last.guest ?? -99) > 45 && visitor()) start('guest',visitor())
        else if (!current) {
          // The first thing it does is notice the visitor.
          if (last.greet === undefined) start('greet')
          else if ((breath -= dt) < 0) choose()
        } else if (current.run.next(dt).done) {
          // A moment to itself before the next thing.
          const on = now.next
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
        pose.long = false
      }

      // The chassis shares part of the head's pitch, so the neck never folds.
      const nod = controlled && !inside ? 0 : clamp(intent.lean - look.pitch.value*.38,-.28,.34)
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
      body.neck.step(dt,intent.neck + (controlled && !inside ? 0 : .5*fold + .25*Math.abs(look.roll.value)))
      hush += ((intent.still || controlled ? 0 : 1)-hush)*(1-Math.exp(-5*dt))
      now.wiggle = Math.max(0,now.wiggle-dt)
      floorLevel += ((intent.low && !controlled ? -.8 : -.52)-floorLevel)*(1-Math.exp(-5*dt))
      pose.height = clamp(body.height.value,floorLevel,.26) + .02*hush*Math.sin(now.clock*2.1)
      glare = charge
      pose.twist = Math.sin(now.clock*25)*.085*Math.min(1,now.wiggle*5)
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
      now.daze = 1
      body.shift.velocity -= 4.6
      body.lean.velocity -= 2.4
      body.height.velocity -= 1.2
      blink(true)
    },

    /* Something swung into it. */
    shove(way, force) {
      if (now.clock-now.knocked < .5) return
      now.knocked = now.clock
      const power = Math.min(force,2.6)
      jolt.x.velocity -= way.x*power*1.5
      jolt.z.velocity -= way.z*power*1.5
      now.daze = Math.max(now.daze,Math.min(.7,power*.35))
      blink()
    },

    /* The others have moved in. */
    meet(world, solid = []) {
      now.wild = world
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

    /* Direct mouse aim while someone is driving. From inside, `up` is how far up he looks. */
    aim(dt, target, quick = 36, up = null) {
      inside = up !== null
      look.yaw.velocity = look.pitch.velocity = look.roll.velocity = 0
      const from = look.yaw.value
      if (target !== null) look.yaw.value += wrap(target-look.yaw.value)*(1-Math.exp(-quick*dt))
      const settle = Math.exp(-22*dt)
      look.pitch.value = inside ? up+(look.pitch.value-up)*settle : look.pitch.value*settle
      // Tips into a turn.
      const swing = clamp(wrap(look.yaw.value-from)/dt*.035,-.16,.16)
      look.roll.value += (swing-look.roll.value)*(1-Math.exp(-10*dt))
      fixation.yaw = look.yaw.value
      fixation.pitch = up ?? 0
    },

    /* Pose the head and its parts once the chassis has moved. */
    apply(dt, locked) {
      const raise = clamp(body.neck.value,-.015,.34)
      // Restores the seat every frame, since the laser adds recoil to it.
      head.position.copy(seat).y += raise
      if (!locked) {
        // Rattled, for a second.
        now.daze = Math.max(0,now.daze-dt*.95)
        aim.setFromEuler(euler.set(look.pitch.value+.06*now.daze*Math.sin(now.clock*31),look.yaw.value,look.roll.value+.2*now.daze*now.daze*Math.sin(now.clock*19),'YXZ'))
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
      eye.scale.y = this.lid = lid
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
      start('watch')
    }
  }
}
