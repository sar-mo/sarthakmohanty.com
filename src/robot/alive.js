import * as THREE from 'three'
import { flat, wrap } from '../sums.js'
import { solid } from '../drawing/stencil.js'
import { company } from './company.js'
import { fits } from './fits.js'
import { moves } from './moves.js'
import { clamp } from './range.js'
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
export function alive({blaze, robot, head, flock, flowers, pollen, obstacles:standing, room, view, motion, pebbles, tree, swing, clocks,
  puddles, sea, weather, soak, drips, bow, finds, say, dab, burst, jaw, wind, sky, random = Math.random,
  player}) {
  const between = (a,b) => a + random()*(b-a)
  const either = value => random() < .5 ? value : -value
  // By himself he walks round his pile and out of reach of the swing. A driver can plow through.
  const obstacles = {every:test => standing.every(test) && room.every(test)}
  const viewYaw = Math.atan2(-view.x,-view.z)
  // Somewhere off in the meadow. It looks at the visitor once, on arrival, and
  // when it has something to be sorry for; the rest of the time it is busy.
  const elsewhere = () => viewYaw+either(between(.9,2))

  // He looks up at whoever arrives from the start, as he does in the picture that is shown before (tests/sight.js).
  const look = {yaw:spring(motion.heading,3,.72), pitch:spring(.5,3,.7), roll:spring(0,2.1,.55)}
  const body = {
    height:spring(0,2,.5), lean:spring(0,2,.7), neck:spring(0,2.4,.55), shift:spring(0,2,.75), eye:spring(1,3,.7)
  }
  const pose = {calm:1, fuss:false, long:false, height:0, twist:0, tilt:new THREE.Vector3(), shift:new THREE.Vector3(), paw:null}
  // His own way of going about, while nobody else has the controls; see drive.js.
  const {velocity} = motion
  const desired = new THREE.Vector3()
  const pivot = new THREE.Vector3()
  // On top of his head, or right in front of whoever is looking out of it.
  let sill = null
  const atop = (target, x, y, z) => sill ? sill(target) : head.localToWorld(target.set(x,y,z))
  const perch = target => atop(target,-.1,.95,-.25)
  const fixation = {yaw:motion.heading, pitch:.5}
  // When he last did what, and how long ago that is.
  const last = {}
  const since = name => now.clock-(last[name] ?? -Infinity)
  const raining = () => weather.rain.value > .1
  // Flames it has tried for and cannot get at, by the fire they were then.
  const beyond = new Map()
  const ablaze = () => blaze.burning.filter(flame => beyond.get(flame) !== flame.seed)
    .sort((a,b) => flat(a,player)-flat(b,player))
  let breath = 0
  // Shoved from outside, in whatever direction that was.
  const jolt = {x:spring(0,1.7,.42), z:spring(0,1.7,.42)}
  // What the scenes and the rest of him tell each other as things change.
  const now = {
    clock:0,
    // The other animals and the hibiscus, once they have arrived.
    wild:null,
    // The last thing he did that is worth the name.
    lately:null,
    // Somebody has the controls.
    taken:false,
    // Somebody is on the way in to him and he looks 'up', or has just come and he looks 'out'. Or only has the mouse on him.
    called:false, glances:false,
    // He has set something on fire, and has not faced it yet.
    regret:false,
    // Seconds of wagging left, how dizzy it is from 0 to 1, and when it was last shoved.
    wiggle:0, daze:0, knocked:-9
  }
  // How many more things it has in it before it wants a moment to itself.
  let spell = 3
  let rests = 0

  const intent = {}
  let current = null
  let glare = 0
  let droop = 1
  let floorLevel = -.52
  const stretch = {height:0, shift:0}
  let hush = 0
  let glance = {yaw:0, pitch:-.08, timer:0}
  // Whoever has the controls is looking out from inside, and nods his head for him.
  let inside = false

  const relax = () => {
    Object.assign(intent,{goal:null, speed:2, reach:.2, gaze:null, yaw:null, pitch:null, face:null,
      height:0, lean:0, neck:0, roll:0, shift:0, eye:1, fuss:false, still:false, slow:false, squint:false, lid:1,
      paw:null, frame:null, grip:null, nod:null, low:false, past:null,
      asleep:false, beside:null, crane:0, welcome:false})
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
    weather, soak, drips, bow, head, raining, sky,
    burst, clocks, dab, finds, flock, flowers, obstacles, pebbles, pollen, puddles, random, say, sea, swing, tree, view, wind,
    // The two in it.
    player,
    // Him: what he means to do, and how he is held.
    now, intent, last, since, look, body, velocity, jolt, jaw, pivot, perch, atop, beyond,
    // Small things to say.
    between, either, viewYaw, elsewhere, ablaze, perk, blink
  }
  Object.assign(self,moves(self))
  Object.assign(self,fits(self))
  const {route} = self
  const activities = {
    ...idling(self), ...butterflies(self), ...fire(self), ...stones(self), ...oak(self), ...water(self),
    ...meadow(self), ...company(self), ...rain(self), ...nest(self), ...parade(self), ...rainbowEnd(self)
  }
  for (const [name,one] of Object.entries(activities)) one.name = name

  // What he goes and looks for, and what the world does to him, the most urgent first.
  const all = Object.values(activities)
  const firmly = one => one ? one.hold ?? 1 : 0
  const things = all.filter(one => one.find)
  const urges = all.filter(one => one.when).sort((a,b) => firmly(b)-firmly(a))

  // Torn away from something he had barely begun, he has not done it, and will want to again.
  // A butterfly on his head is not that sort of thing: he had been hoping for it.
  function leave(by) {
    if (current && firmly(by) > 2 && now.clock-current.since < 8) {
      last[current.one.name] = current.was.last
      now.lately = current.was.lately
    }
    current?.run.return()
  }

  /* Has him do it, if it is there to be done. What is not given he looks for himself. */
  function start(name, found) {
    const one = activities[name]
    found ??= one.find?.()
    if (one.find && !found) return
    leave(one)
    relax()
    const was = {last:last[name], lately:now.lately}
    if (one.find || one.counts) now.lately = name
    last[name] = now.clock
    const run = one.act(found)
    current = {one, found, run, was, since:now.clock}
    if (run.next().done) current = null
  }

  // Wants to again, more and more, some time after the last time. `first` is for
  // a visitor who has only just arrived.
  const longing = ({name, first, every}) => last[name] === undefined ? Number(now.clock > first)
    : THREE.MathUtils.smoothstep(since(name),every*.34,every*.72)

  function choose() {
    const open = []
    let sum = 0
    for (const one of things) {
      const found = !(one.dry && raining()) && one.find()
      if (!found) continue
      const want = (one.keen ?? 1)*(found.want ?? 1)*longing(one)
      // What is close by, and what the last thing left him in the mood for.
      let score = 0
      if (one.name !== now.lately) {
        const mood = one.after?.[now.lately] ?? 1
        const away = flat(found.at,player)/(one.far ?? 5.5)
        score = (want*mood/(1+away**2))**1.4
      }
      open.push({one,found,want,score})
      sum += score
    }
    // Enough for now, or nothing worth it. A moment to itself, and then off in
    // the direction of whatever it has gone longest without.
    if (rests < 1 && spell <= 0 || sum < (rests < 1 ? .03 : .0015)) {
      const far = open
        .filter(({one,found,want}) => one.name !== now.lately && want > .3 && flat(found.at,player) > 3)
        .map(({found:{at},want}) => ({at,want:want*(.6+random()*.4)}))
        .sort((a,b) => b.want-a.want)[0]
      const ways = ['scan','stroll'].filter(name => since(name) > 8)
      const quiet = sum < .05 && rests < 1 ? 'stroll' : ways[Math.floor(random()*ways.length)] ?? 'stroll'
      // Now and then it takes two of these before it finds something.
      rests++
      spell = 3+Math.floor(random()*3)
      return start(quiet,far?.at)
    }
    let pick = random()*sum
    const {one:{name,lure},found} = open.find(({score}) => score && (pick -= score) <= 0) ?? {one:{}}
    if (!name) return start('stroll')
    spell--
    rests = 0
    // With a butterfly about, that is how he finds it.
    const fly = lure && activities.follow.lead(found.at)
    if (fly && random() < .85) start('follow',{fly, place:lure(found), then:{name,found}})
    else start(name,found)
  }

  function gaze(dt) {
    let yaw = intent.yaw ?? fixation.yaw
    let pitch = intent.pitch ?? 0
    let slack = .05
    const point = intent.gaze
    if (point) {
      const dx = point.x-pivot.x
      const dz = point.z-pivot.z
      yaw = Math.atan2(-dx,-dz)
      pitch = Math.atan2(point.y-pivot.y,Math.max(.25,Math.hypot(dx,dz)))
      slack = .1
    } else if (intent.yaw === null && velocity.length() > .4) {
      // Watch where it is going, with the odd sideways glance.
      glance.timer -= dt
      if (glance.timer < 0) {
        const aside = random() < .4
        glance = aside
          ? {yaw:either(between(.4,.95)), pitch:between(-.15,.2), timer:between(.5,.9)}
          : {yaw:0, pitch:-.12, timer:between(.9,2)}
      }
      yaw = Math.atan2(-velocity.x,-velocity.z) + glance.yaw
      pitch = glance.pitch
    }
    if (intent.nod !== null) pitch = intent.nod
    // He is never too busy for a glance, unless he has something in his jaw.
    if (now.glances && !intent.grip && !intent.asleep) { yaw = viewYaw; pitch = .5 }
    pitch = clamp(pitch,-.55,.56)
    // Eyes move in jumps: hold a fixation until the target drifts off it.
    const jump = Math.hypot(wrap(yaw-fixation.yaw),pitch-fixation.pitch)
    if (jump > slack) {
      if (jump > 1 && eyelid.age > 1) blink()
      fixation.yaw = yaw
      fixation.pitch = pitch
    }
    const rate = intent.slow ? .28 : 1
    // All the way round takes him longer than a glance, or it would be over in four pictures.
    look.yaw.step(dt,look.yaw.value+clamp(wrap(fixation.yaw-look.yaw.value),-1.1,1.1),rate)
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
  collar.userData.neck = true
  robot.add(collar)
  const seat = head.position.clone()
  const aim = new THREE.Quaternion()
  const euler = new THREE.Euler(0,0,0,'YXZ')
  const previous = new THREE.Vector3()
  const tip = new THREE.Vector3()
  let placed = false
  let quiet = 0

  return {
    pose, play:start,
    /* All that he can be asked to do. */
    acts:all.filter(one => one.find || !one.act.length).map(one => one.name),
    /* A place to land, once it has been standing still for a moment. */
    get seat() {
      if (intent.welcome) return perch
      return quiet > 1.2 && (current?.one.name === 'guest' || since('guest') > 45) ? perch : null
    },
    lantern:1,
    /* Where that can be seen from in here, or null while nobody is. */
    set sill(place) { sill = place },
    get asleep() { return intent.asleep },
    set called(value) { now.called = value },
    set glances(value) { now.glances = value },
    /* How far down he has to look to see what he is bent over, or null. And how far up he stretches. */
    get down() { return intent.gaze && intent.face !== null ? current?.one.down ?? null : null },
    get crane() { return intent.crane },
    /* Who he is busy with, and where they are if both should be kept in the picture. */
    get with() { return current?.found?.with },
    get beside() { return intent.beside },
    /* How near the viewer should be to follow what it is doing. */
    get close() {
      const near = intent.frame?.close ?? current?.one.close ?? 1
      // No closer than usual until he has got there.
      return !intent.frame && intent.goal && intent.speed > 1.8 ? Math.min(1,near) : near
    },
    /* What must not be missed: `at` a spot, `share` of the way there from him, and how `close`. */
    get frame() { return intent.frame },
    /* He has been put somewhere else. Nothing on him should notice. */
    settle() { placed = false },
    get activity() { return current?.one.name ?? 'idle' },

    /* Advance the mind and body. Returns nothing; read `motion` and `pose`. */
    update(dt, taken, charge = 0) {
      now.clock += dt
      if (placed) head.localToWorld(pivot.set(0,.39,0))
      else pivot.copy(player).setY(1.8)

      now.taken = taken
      // Whatever has the firmer hold on him gets him. The visitor has the firmest.
      let found
      const urge = urges.find(one => firmly(one) > firmly(current?.one) && (found = one.when()))
      if (urge) start(urge.name,found)
      else if (!current) {
        breath -= dt
        if (breath < 0) choose()
      } else {
        const {done, value:next} = current.run.next(dt)
        if (done) {
          // A moment to itself before the next thing, unless this one leads straight on to it.
          breath = next ? .05 : spell > 0 ? between(.12,.45) : between(.6,1.4)
          current = null
          relax()
          if (next) start(next.name,next.found)
        }
      }

      if (taken) {
        pose.calm = 0
        pose.fuss = false
        pose.long = inside
      } else {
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
        if (velocity.length() > .3) motion.heading = Math.atan2(-velocity.x,-velocity.z)
        else if (intent.face !== null) motion.heading = intent.face
        const calm = 1 - .55*THREE.MathUtils.smoothstep(velocity.length(),2.2,3.6)
        pose.calm += (calm-pose.calm)*(1-Math.exp(-8*dt))
        pose.fuss = intent.fuss
        pose.long = false
      }

      // The chassis shares part of the head's pitch, so the neck never folds.
      const nod = taken && !inside ? 0 : clamp(intent.lean - look.pitch.value*.38,-.28,.34)
      const calmly = current?.one.calm
      quiet = calmly && velocity.length() < .05 ? quiet+dt : 0
      // Creep toward whatever the chin is meant to reach.
      if (intent.grip) {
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
      body.neck.step(dt,intent.neck + (taken && !inside ? 0 : .5*fold + .25*Math.abs(look.roll.value)))
      hush += ((intent.still ? 0 : 1)-hush)*(1-Math.exp(-5*dt))
      now.wiggle = Math.max(0,now.wiggle-dt)
      floorLevel += ((intent.low ? -.8 : -.52)-floorLevel)*(1-Math.exp(-5*dt))
      pose.height = clamp(body.height.value,floorLevel,.26) + .02*hush*Math.sin(now.clock*2.1)
      glare = charge
      pose.twist = Math.sin(now.clock*25)*.085*Math.min(1,now.wiggle*5)
      const x = -Math.sin(look.yaw.value)
      const z = -Math.cos(look.yaw.value)
      pose.tilt.set(z,0,-x).multiplyScalar(body.lean.value)
      pose.shift.set(x,0,z).multiplyScalar(body.shift.value)
      pose.shift.x += clamp(jolt.x.step(dt,0),-.34,.34)
      pose.shift.z += clamp(jolt.z.step(dt,0),-.34,.34)
      pose.paw = intent.paw
      // Lean off the foot that is about to leave the ground.
      if (pose.paw) {
        desired.set(pose.paw.x-player.x,0,pose.paw.z-player.z).normalize()
        pose.shift.addScaledVector(desired,-.1)
      }
    },

    /* Something got burned here. */
    regret() { now.regret = true; beyond.clear() },

    /* Ran into something that is not there. */
    bonk() {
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
    meet(world) {
      now.wild = world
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
      look.pitch.velocity = look.roll.velocity = 0
      const from = look.yaw.value
      // From inside he is where the visitor looks at once. From outside a turn has a beginning
      // and an end, and even after the pointer right round takes him more than two pictures.
      const way = target === null ? 0 : wrap(target-look.yaw.value)
      if (inside) look.yaw.velocity = way*(1-Math.exp(-quick*dt))/dt
      else look.yaw.velocity += (clamp(way*quick,-26,26)-look.yaw.velocity)*(1-Math.exp(-3.3*quick*dt))
      look.yaw.value += look.yaw.velocity*dt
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
      jaw.update(dt)

      if (eyelid.age > .17 && eyelid.again) blink()
      eyelid.age += dt
      eyelid.next -= dt
      if (eyelid.next < 0 && !intent.still) {
        blink(random() < .2)
        eyelid.next = between(2.2,6)
      }
      droop += ((intent.squint ? .42 : intent.lid)-droop)*(1-Math.exp(-(intent.lid < 1 ? 4 : 14)*dt))
      const lid = droop*(eyelid.age < .17 ? 1 - .92*Math.sin(Math.PI*eyelid.age/.17) : 1)
      const bright = Math.max(.4,body.eye.step(dt,intent.eye+1.5*glare))
      eye.scale.y = lid
      const dark = sky.night.value
      eye.material.emissiveIntensity = lamp.emissive*bright*(1+.5*dark)
      this.lantern = lid*bright
      glow.material.opacity = Math.min(1,lamp.glow*(.35+.65*lid)*(.55+.45*bright))
      glow.scale.setScalar(lamp.size*(.8+.2*bright))

      // The antenna trails the head and rings after it stops.
      head.updateWorldMatrix(true,false)
      head.localToWorld(tip.set(0,.8,0))
      if (!placed) previous.copy(tip)
      placed = true
      pivot.copy(tip)
      tip.sub(previous).divideScalar(dt)
      previous.copy(pivot)
      const s = Math.sin(look.yaw.value)
      const c = Math.cos(look.yaw.value)
      const forward = -tip.x*s - tip.z*c
      const side = tip.x*c - tip.z*s
      whip.rotation.x = whipX.step(dt,clamp(forward*.075 + tip.y*.05,-.6,.6))
      // Whoever drives him turns his head so fast that it would lie down flat.
      const turning = now.taken ? 0 : look.yaw.velocity
      whip.rotation.z = whipZ.step(dt,clamp(side*.075 - turning*.035,-.6,.6))
    },

    /* Whoever comes in is greeted, whatever he was doing. */
    poke() {
      if (now.taken) return
      // It heard you, but there is a fire.
      if (ablaze().length) { body.eye.velocity += 12; return }
      body.eye.velocity += 18
      perk(1)
      start('greet')
    }
  }
}
