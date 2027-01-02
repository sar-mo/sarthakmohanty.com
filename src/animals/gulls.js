import * as THREE from 'three'
import { between } from '../sums.js'
import { bank, flood, height, shoreline, surface, tide, waterline } from '../world/terrain.js'
import { picture } from '../drawing/picture.js'
import { wash } from '../world/shore.js'
import { gull, tall } from './gull.js'
import { ease, foothold, pick, tread, turned } from './shellwork.js'

const {clamp, lerp, smoothstep} = THREE.MathUtils
const away = (a, x, z) => Math.hypot(a.x-x,a.z-z)
// Where the head goes, from the middle of the body: x, y, z, turned, tipped down.
const heads = {
  rest:[0,.16,.17,0,.04], tall:[0,.24,.15,0,-.03], fly:[0,.05,.28,0,.06], peck:[0,-.215,.31,0,1.15], look:[0,.02,.3,0,.75],
  threat:[0,.09,.33,0,.12], bow:[0,-.06,.26,0,1], call:[0,.27,.19,0,-.85], toss:[0,.25,.18,0,-.55], sleep:[.035,.1,0,2.85,.3], doze:[0,.115,.14,0,.12]
}

export function gulls(world, beach) {
  const {zoo, life, sea, robot, coarse, wind, sparks} = world, {shell, things, free, gulls:list} = beach
  const {perches} = world.buried
  // The breeze comes in off the sea, and everybody faces it.
  const down = wind.direction, into = Math.atan2(-down.x,-down.z)
  const water = (x, z) => sea.water(x,z)
  const top = (x, z) => height(x,z)+water(x,z)
  const crown = new THREE.Vector3()
  const spray = new THREE.Color('#dfe9e6')
  const watched = () => robot.at.x < -7
  const along = reach => clamp((watched() ? robot.at.z : 2)+between(-reach,reach),-19,21)
  const crowd = (x, z, room) => list.some(g => g.here && away(g.at,x,z) < room)

  // The robot must not be standing where it would come in, which is downwind.
  const open = (x, z, clear) => {
    const dx = robot.at.x-x, dz = robot.at.z-z, s = clamp(dx*down.x+dz*down.z,0,5.5)
    return Math.hypot(dx,dz) > clear && Math.hypot(dx-down.x*s,dz-down.z*s) > 2.1
  }

  /* ---- Places to come down ---- */
  const spots = {
    sand(clear = 3.4) {
      for (let i = 0; i < 16; i++) {
        const z = along(7), x = waterline(z)+between(.5,2.6)
        if (x < shoreline(z)+5 && free(x,z,.6) && bank(x,z) > .8 && open(x,z,clear) && !crowd(x,z,1.1)) return {x,z,y:height(x,z),kind:'sand'}
      }
    },
    perch(taken = false) {
      const good = perches.filter(p => open(p.at.x,p.at.z,3) && p.at.y > top(p.at.x,p.at.z)+.2 && !!life.holder(p) === taken)
      const p = good[Math.floor(Math.random()*good.length)]
      return p && {x:p.at.x,y:p.at.y,z:p.at.z,kind:'perch',perch:p}
    },
    water() {
      const z = along(7), x = waterline(z)-between(4.6,7)
      return open(x,z,4) && !crowd(x,z,1.4) ? {x,z,y:top(x,z),kind:'water'} : null
    }
  }

  function live(n) {
    const size = between(1.26,1.4), bold = between(.75,1.3), upright = tall*size
    const figure = gull(zoo,size), {root,torso,legs,jaw,tail,head} = figure, at = root.position
    const feet = [0,1].map(i => Object.assign(foothold(i),{leg:legs[i]}))
    const gait = {span:.2,last:-1}
    const me = {
      kind:'gull', at, size:.75, pace:0, doing:'away', asleep:false, might:bold*size,
      here:false, flying:false, chasing:null, spot:null, hunger:between(.3,.9), tired:between(0,.4), fear:0, calm:0,
      get shown() { return me.here },
      noticed(from) { if (me.here && !me.flying) heed(from) },
      startled(from, force, by) {
        if (!me.here) return
        me.fear = Math.min(2,me.fear+force*(by === 'shot' ? 1.4 : .55)/bold)
        if (me.flying) shy ||= me.fear > .6
        else if (by === 'shot' || me.fear > .75) flush(from)
        else heed(from)
      },
      // Up, and to that side, whichever way it was facing.
      dodge(way) {
        if (!me.here || me.veering > 0) return
        me.fear = Math.min(2,me.fear+.8)
        me.veering = 1
        start(escape(null,way))
      },
      /* A crab has it by the bill. */
      pinched(crab) { if (!me.flying) start(smart(crab)) },
      /* Somebody wants this perch. */
      crowded(other) { if (me.doing !== 'argue' && !me.flying) start(argue(other)) },
      get game() { return me.here && !me.flying && !me.asleep && me.fear <= .5 && ['stand','rest','preen','stretch','call','forage','paddle','float'].includes(me.doing) },
      get free() { return me.game && me.doing !== 'call' },
      bears:pace => (1.7+1.15*Math.min(2.4,pace))/bold*(1-.4*me.calm),
      visited(near) {
        guest = 1
        if (near && (me.doing === 'forage' || me.doing === 'paddle')) start(stand())
      },
      reply() {
        if (!me.game) return 0
        // Or it might pick the very same thing to do next.
        last = Math.random() < .6 ? 'call' : 'stretch'
        start(acts[last]())
        return 1.9
      },
      /* The tip of its bill. */
      bill:out => head.localToWorld(out.set(0,-.02,.15)),
      settled, update
    }
    let dt = 0, clock = between(0,99), think = between(0,.2), plan = null, last = '', shown = false, shy = false, guest = 0
    let yaw = into, roll = 0, pitch = 0, vx = 0, vz = 0, vy = 0, speed = 0, floor = 0
    let aimYaw = 0, aimY = 0, cruise = 4, bout = 0, glide = between(2,5), aloftness = 0, flap = 0, glance = 0
    let goal = null, face = null, ahead = 0, thrust = false, dance = false, beat = 0, tap = 0, held = null
    // How it is going to be held, and how it is now.
    const want = {head:heads.rest, yaw:0, lean:-.1, crouch:0, fold:1, lift:.12, bend:-.2, sweep:.15, jaw:0, leg:0, shake:0, quick:9}
    const is = {x:0, y:.16, z:.17, yaw:0, tip:0, lean:-.1, crouch:0, fold:1, lift:.12, bend:-.2, sweep:.15, jaw:0, leg:0, flap:0, beat:0}

    const start = next => {
      plan = next
      goal = face = held = me.chasing = null
      dance = me.asleep = false
      if (shell.by === me) shell.by = null
      Object.assign(want,{lean:-.1,crouch:0,jaw:0,leg:0,shake:0,yaw:0,quick:9,lift:.12})
      if (!me.flying) { want.fold = 1; flap = 0 }
    }
    const look = (head, angle = 0) => { want.head = head; want.yaw = angle }
    const heed = from => { if (!me.asleep) held = {x:from.x,z:from.z,t:between(1,2.2)} }
    function* wait(s) { for (let t = 0; t < s; t += dt) yield }

    /* ---- In the air ---- */
    const steer = (x, y, z) => { aimYaw = Math.atan2(x-at.x,z-at.z); aimY = y }
    function fly() {
      const off = turned(aimYaw-yaw), gust = wind.at(at)
      // It leans into a turn, and the lean is what turns it.
      roll += (clamp(off*1.15,-.62,.62)-roll)*ease(2.4,dt)
      yaw += 9.8*Math.tan(roll)/Math.max(2.5,speed)*dt
      let low = surface(at.x,at.z)
      for (const thing of things) if (thing.gap(at.x,at.z) < 1.4) low = Math.max(low,height(at.x,at.z)+1.1)
      if (away(robot.at,at.x,at.z) < 2.6) low = Math.max(low,height(robot.at.x,robot.at.z)+2.3)
      const climb = clamp((Math.max(aimY,low+.55)-at.y)*.75,-1.3,1.5)
      vy += (climb+gust*1.6-vy)*ease(2.2,dt)
      speed += (cruise-vy*.35-speed)*ease(1.4,dt)
      vx = Math.sin(yaw)*speed; vz = Math.cos(yaw)*speed
      at.x += vx*dt; at.y += vy*dt; at.z += vz*dt
      // A few beats now and then, and more when it has to climb.
      if (climb > .55 || speed < cruise-.7) bout = Math.max(bout,.35)
      else if ((glide -= dt) < 0 && bout <= 0) { bout = between(.7,1.9); glide = between(3.5,8) }
      bout -= dt
      flap = bout > 0 && gust < .3 ? .75 : 0
      pitch += (-vy*.16-.04-pitch)*ease(4,dt)
      Object.assign(want,{fold:0,lift:.2+gust*.12,bend:-.26,sweep:.2+Math.max(0,-vy)*.12+gust*.2,lean:0,quick:5,crouch:0,leg:0})
      if (Math.random() < dt*.4) glance = between(-.7,.7)
      look(heads.fly,clamp(off*.5,-.5,.5)+glance)
      aloftness = 1
    }
    /* From its feet to the wing: down, up, and into the wind if it can. */
    function* rise(from, way) {
      const wet = me.spot?.kind === 'water'
      const out = way ? Math.atan2(way.x,way.z)
        : from ? into+clamp(turned(Math.atan2(at.x-from.x,at.z-from.z)-into),-1.9,1.9)*.75
        : into
      me.doing = 'rise'
      if (!from && !way) { look(heads.tall); face = out; yield* wait(between(.4,.8)) }
      look(heads.fly)
      Object.assign(want,{crouch:.55,fold:.25,quick:20,lift:.9})
      if (!me.flying) yield* wait(way ? .03 : from ? .1 : .2)
      if (me.spot?.perch) life.leave(me.spot.perch,me)
      me.spot = null
      me.flying = true
      goal = face = null
      figure.wet = false
      if (wet) splash(6)
      life.startle(at,2.6,me,.35)
      const before = aloftness
      speed = way ? 2.6 : 1.3; vy = way ? 2.3 : 1.7; roll = 0
      for (let t = 0; t < 1; t += dt) {
        yaw += clamp(turned(out-yaw),-2.6*dt,2.6*dt)
        speed += 2.6*dt; vy += (1.35-vy)*ease(3,dt)
        // In a hurry it is blown sideways first, and turns to face that way in the air.
        vx = Math.sin(way ? out : yaw)*speed; vz = Math.cos(way ? out : yaw)*speed
        at.x += vx*dt; at.y += vy*dt; at.z += vz*dt
        pitch += (-.42*(1-t)-pitch)*ease(9,dt)
        flap = 1.15
        aloftness = Math.max(before,smoothstep(t,.05,way ? .3 : .6))
        Object.assign(want,{fold:0,lift:.15,bend:-.12,sweep:.05,lean:0,quick:16,crouch:0})
        yield
      }
      glide = between(1.5,4)
    }
    /* Rounds, on set wings, about a point that drifts along the shore. */
    function* soar(turns = between(.8,1.8)) {
      me.doing = 'soar'
      const way = Math.random() < .5 ? 1 : -1, r = between(3.4,4.8), high = between(.7,1.8)
      let cx = watched() ? clamp(robot.at.x-between(2,4),-24,-15) : -20, cz = along(3), swung = 0, a = Math.atan2(at.x-cx,at.z-cz)
      cruise = between(3.7,4.4)
      for (let t = 0; t < 30 && swung < turns*2*Math.PI && !shy; t += dt) {
        const now = Math.atan2(at.x-cx,at.z-cz), d = away(at,cx,cz)
        if (d < r*1.8) swung += Math.max(0,turned(now-a)*way)
        a = now
        aimYaw = now+way*(Math.PI/2+clamp((d-r)*.42,-1,1.25))
        aimY = high+.35*Math.sin(clock*.4)
        cz += dt*.12*way
        fly()
        yield
      }
    }
    /* Low along the line where the waves stand up, riding the air they push. */
    function* skim() {
      me.doing = 'skim'
      const way = at.z > (watched() ? robot.at.z : 0) ? -1 : 1
      cruise = 4.6
      for (let t = 0; t < 9 && !shy && Math.abs(at.z) < 24 && (t < 3 || picture.sees(at)); t += dt) {
        const z = at.z+way*3
        steer(waterline(z)-2.9-.7*Math.sin(clock*.7),tide+flood.value+.75+.25*Math.sin(clock*1.1),z)
        fly()
        yield
      }
    }
    // Out over the sea, until nobody can see it any more.
    function* depart() {
      me.doing = 'leave'
      cruise = 4.5
      const a = into+between(-.7,.7)
      for (let t = 0; t < 40 && (t < 2 || picture.sees(at) || at.x > -24); t += dt) {
        aimYaw = a+.25*Math.sin(clock*.3); aimY = 1.6
        fly()
        yield
      }
      me.here = me.flying = false
      start(gone(between(6,22)))
    }
    function* gone(long) {
      me.doing = 'away'
      yield* wait(long)
      while (life.weather.rain.value > .6 || beach.here() >= (life.now.night > .45 ? 3 : 2)) yield* wait(between(3,8))
      // In from the sea, from somewhere out of the picture.
      at.set(-31,between(.4,1.4),along(8))
      for (let i = 0; i < 26 && picture.sees(at); i++) at.x -= 1.5
      yaw = Math.PI/2+between(-.3,.3); speed = 4; roll = vy = pitch = 0
      me.here = me.flying = true
      figure.wet = false
      is.fold = 0
    }

    /* ---- Down again: one long curve that ends into the wind. ---- */
    const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), p3 = new THREE.Vector3()
    // True once it is down, false if something put it off.
    function* land(spot = spots.sand()) {
      if (!spot) return false
      me.doing = 'land'
      me.spot = spot
      const off = () => { me.spot = null; speed = Math.max(speed,2.2); return false }
      // First round to the side the wind is blowing to.
      for (let t = 0; t < 14; t += dt) {
        const x = spot.x+down.x*4.5, z = spot.z+down.z*4.5
        steer(x,spot.y+1.6,z)
        fly()
        if (away(at,x,z) < 2.1 || t > .5 && (at.x-spot.x)*down.x+(at.z-spot.z)*down.z > 2 && away(at,spot.x,spot.z) < 6.5) break
        if (shy) return off()
        yield
      }
      const long = away(at,spot.x,spot.z), sink = spot.kind === 'water' ? -.02 : upright, fast = Math.max(speed,2.5)
      p0.copy(at); p1.set(at.x+Math.sin(yaw)*long*.42,at.y+vy*.4,at.z+Math.cos(yaw)*long*.42)
      for (let u = 0, t = 0; u < 1 && t < 9; t += dt) {
        if (spot.kind === 'robot') { onHead(); spot.x = crown.x; spot.y = crown.y; spot.z = crown.z }
        p3.set(spot.x,spot.y+sink,spot.z)
        p2.set(spot.x+down.x*long*.36,p3.y+.42,spot.z+down.z*long*.36)
        const left = at.distanceTo(p3), v = 1-u, i = 3*v*v, j = 6*v*u, k = 3*u*u, was = yaw
        const dx = i*(p1.x-p0.x)+j*(p2.x-p1.x)+k*(p3.x-p2.x)
        const dy = i*(p1.y-p0.y)+j*(p2.y-p1.y)+k*(p3.y-p2.y)
        const dz = i*(p1.z-p0.z)+j*(p2.z-p1.z)+k*(p3.z-p2.z)
        speed = Math.min(fast,Math.sqrt(.42+2.1*left))
        u = Math.min(1,u+speed*dt/Math.max(.4,Math.hypot(dx,dy,dz)))
        const w = 1-u, a = w*w*w, b = 3*w*w*u, c = 3*w*u*u, d = u*u*u
        at.set(p0.x*a+p1.x*b+p2.x*c+p3.x*d,p0.y*a+p1.y*b+p2.y*c+p3.y*d,p0.z*a+p1.z*b+p2.z*c+p3.z*d)
        if (Math.hypot(dx,dz) > .3) yaw = Math.atan2(dx,dz)
        roll += (clamp(turned(yaw-was)/Math.max(dt,.001)*speed*.14,-.7,.7)-roll)*ease(6,dt)
        vx = Math.sin(yaw)*speed; vz = Math.cos(yaw)*speed; vy = dy/Math.max(.3,Math.hypot(dx,dz))*speed
        // It sits back on the air: tail spread, legs down, and a few deep beats.
        const flare = 1-smoothstep(left,.35,2.1)
        pitch += (-.08-.62*flare-pitch)*ease(8,dt)
        flap = left < 1.7 ? .7 : 0
        aloftness = 1-flare
        Object.assign(want,{fold:0,lift:.24+.3*flare,bend:-.24+.2*flare,sweep:.24-.1*flare,quick:7,lean:0})
        look(flare > .4 ? heads.look : heads.fly)
        const owner = spot.perch && life.holder(spot.perch)
        if (owner && owner !== me) {
          if (left < 2.6) owner.crowded?.(me)
          // It would not move.
          if (left < .75) return off()
        }
        if (left > .5 && (shy || spot.kind !== 'robot' && away(robot.at,at.x,at.z) < 1.9 && at.y < height(robot.at.x,robot.at.z)+2.4)) return off()
        yield
      }
      if (spot.perch && !life.claim(spot.perch,me)) return off()
      me.flying = false
      flap = aloftness = vy = 0
      floor = spot.y
      if (spot.kind === 'water') { figure.wet = true; splash(7) }
      else {
        for (const foot of feet) { place(foot,foot); foot.t = 1; foot.up = 0; mark(foot) }
        // Its weight goes on forward a step or two.
        if (spot.kind === 'sand') goal = {x:at.x+vx*.35,z:at.z+vz*.35,pace:.8}
        else vx = vz = 0
      }
      Object.assign(want,{crouch:.5,quick:14,fold:0,lift:.75})
      yield* wait(.16)
      Object.assign(want,{crouch:0,lean:-.1,fold:.7})
      yield* wait(.2)
      want.fold = 1; want.quick = 8
      look(heads.tall)
      yield* wait(between(.4,.8))
      goal = null
      // One wing never lies right the first time.
      if (Math.random() < .6) { want.fold = .8; yield* wait(.14); want.fold = 1 }
      return true
    }
    function splash(drops) {
      if (!shown) return
      sea.push(at.x,at.z,.22,1.6)
      const y = top(at.x,at.z)+.03, tone = beach.lit(spray)
      for (let i = 0; i < drops; i++) sparks.droplet(at.x+between(-.12,.12),y,at.z+between(-.12,.12),vx*.25+between(-.5,.5),between(.6,1.5),vz*.25+between(-.5,.5),tone,.8,between(.03,.05))
    }
    const onHead = () => crown.set(0,.9,-.1).applyMatrix4(robot.head.matrixWorld)

    function flush(from) {
      me.calm *= .5
      start(escape({x:from.x,z:from.z}))
    }
    function* escape(from, way) {
      yield* rise(from,way)
      me.veering = 0
      shy = false
      yield* soar(between(.5,1))
      if (me.fear < 1.2 && Math.random() > .3/bold && (yield* land(spots.sand(5) ?? spots.water()))) return
      yield* depart()
    }

    /* ---- At rest ---- */
    function* stand(long = between(1.5,3.5)) {
      me.doing = 'stand'
      face = into+between(-.22,.22)
      for (let t = 0; t < long;) {
        // Its head turns all at once, and then keeps quite still.
        look(Math.random() < .3 ? heads.tall : heads.rest,Math.random() < .8 ? between(-1.4,1.4) : 0)
        want.quick = 14
        const s = between(.5,1.5)
        yield* wait(s)
        t += s
      }
    }
    function* rest(long = between(5,9)) {
      me.doing = 'rest'
      face = into
      yield* wait(.4)
      want.leg = 1; want.lean = -.04
      for (let t = 0; t < long;) {
        look(Math.random() < .7 ? heads.doze : heads.tall,between(-1,1))
        want.quick = Math.random() < .5 ? 3 : 10
        const s = between(1,2.4)
        yield* wait(s)
        t += s
        me.tired = Math.max(0,me.tired-.1)
      }
      want.leg = 0
      yield* wait(.5)
    }
    function* preen(long = between(4,7)) {
      me.doing = 'preen'
      face = into
      const side = Math.random() < .5 ? 1 : -1
      for (let t = 0; t < long;) {
        // Under the wing, along the back, or down the breast.
        const where = Math.random(), s = between(.9,1.8)
        look(where < .4 ? [side*.1,.05,.06,side*2.25,.55]
          : where < .7 ? [side*.05,.13,0,side*2.75,.45]
          : [0,.03,.24,side*.25,1.9])
        want.quick = 7
        want.fold = where < .4 ? .9 : 1
        for (let u = 0; u < s; u += dt) {
          want.shake = u > .35 ? 1 : 0
          want.jaw = want.shake*(.12+.12*Math.sin(clock*24))
          yield
        }
        t += s
        want.jaw = want.shake = 0
        if (Math.random() < .3) { look(heads.tall,between(-.8,.8)); yield* wait(between(.4,.9)) }
      }
      // And shakes everything back into place.
      look(heads.rest)
      want.quick = 16; want.lean = -.2
      for (let t = 0; t < .7; t += dt) { want.fold = .86+.1*Math.sin(t*36); want.yaw = .35*Math.sin(t*30); yield }
      Object.assign(want,{fold:1,yaw:0,lean:-.1})
      yield* wait(.3)
    }
    /* Both wings straight up and then down again. */
    function* stretch() {
      me.doing = 'stretch'
      face = into
      look(heads.threat)
      Object.assign(want,{quick:5,lean:.16,lift:1.15,bend:-.05,sweep:.1,fold:0})
      yield* wait(between(.8,1.2))
      want.fold = 1; want.lean = -.1
      yield* wait(.7)
    }
    /* The long call: down, then up with its head thrown back. */
    function* call() {
      me.doing = 'call'
      look(heads.bow); want.lean = .1
      yield* wait(.4)
      look(heads.call); want.lean = -.28
      for (let i = 0; i < 4; i++) { want.jaw = .6; yield* wait(.16); want.jaw = .15; yield* wait(.12) }
      want.jaw = 0; want.lean = -.1
      look(heads.rest)
      for (const other of list) if (other !== me) other.startled(at,.2,me)
    }
    function* sleep() {
      yield* stand(between(1,4))
      me.doing = 'sleep'
      if (me.spot?.kind !== 'water') want.leg = 1
      want.quick = 3
      look(heads.doze)
      yield* wait(between(1.5,3))
      // Bill away under the feathers of its back.
      want.quick = 2.5
      look(heads.sleep)
      me.asleep = true
      for (let t = between(20,60); t > 0 && life.now.night > .3; t -= dt) yield
      me.asleep = false
      me.tired = 0
      want.quick = 6
      look(heads.tall,between(-1,1))
      yield* wait(between(1,2))
      want.leg = 0
    }
    /* Sits on the water beyond the waves and goes up and down with them. */
    function* float(long = between(9,20)) {
      me.doing = 'float'
      for (let t = 0; t < long;) {
        const s = between(1,2.5), what = Math.random()
        face = into+between(-.5,.5)
        look(what < .4 ? heads.tall : heads.rest,between(-1.1,1.1))
        want.lean = -.02; want.quick = 10
        yield* wait(s)
        t += s
        if (what < .2) { look(heads.peck); want.lean = .2; yield* wait(.4); yield* swallow() }
        else if (what > .9) yield* preen(3)
        me.tired = Math.max(0,me.tired-.04)
      }
    }

    /* ---- Food ---- */
    function* walk(x, z, pace, close = .06, limit = 8) {
      goal = {x,z,pace}
      look(pace > .8 ? heads.threat : heads.rest)
      for (let t = 0; t < limit && away(at,x,z) > close; t += dt) yield
      goal = null
    }
    function* peck(times = 1) {
      for (let i = 0; i < times; i++) {
        look(heads.look,between(-.2,.2)); want.quick = 13
        yield* wait(between(.25,.5))
        look(heads.peck)
        Object.assign(want,{quick:24,lean:.34,jaw:.35})
        yield* wait(.17)
        want.jaw = 0
        yield* wait(.08)
        want.lean = -.05; want.quick = 12
        if (Math.random() < .55) yield* swallow()
      }
      want.lean = -.1
      look(heads.rest)
    }
    function* swallow() {
      look(heads.toss); want.quick = 16; want.jaw = .4
      yield* wait(.13)
      want.jaw = 0
      yield* wait(.25)
      look(heads.rest)
      me.hunger = Math.max(0,me.hunger-.05)
    }
    /* Up and down the wet sand with the waves. It knows how far the next one
       will come, and does not let it. */
    function* edge(long = between(9,18)) {
      me.doing = 'forage'
      const way = Math.random() < .5 ? 1 : -1
      let bite = between(.6,2)
      for (let t = 0; t < long; t += dt) {
        const {time} = sea, z = clamp(at.z+way*.5,-19,21)
        const line = waterline(z)+Math.max(wash(at.z,time),wash(at.z,time+.5),wash(at.z,time+1))+.38, off = line-at.x
        // Up ahead of it at a run, and down after it at a walk.
        const pace = off > .1 ? clamp(off*3,.5,1.9) : off < -.35 ? clamp(-off*.7,.25,.75) : .22
        if (!free(line,z,.35) || bank(line,z) < .7) break
        goal ??= {x:0,z:0,pace}
        goal.x = off > .1 || off < -.35 ? line : at.x; goal.z = z; goal.pace = pace
        look(pace > .9 ? heads.threat : off < -.2 ? heads.look : heads.rest)
        want.fold = pace > 1.4 ? .82 : 1
        if ((bite -= dt) < 0 && off > -.5 && off < .2) {
          goal = null
          yield* peck(Math.random() < .3 ? 2 : 1)
          want.quick = 9
          bite = between(1.2,3)
        }
        yield
      }
      want.fold = 1
      goal = null
    }
    /* Marks time on the wet sand until something comes up to see. */
    function* paddle() {
      me.doing = 'paddle'
      const z = clamp(at.z+between(-.8,.8),-19,21), x = waterline(z)+between(.1,.9)
      if (!free(x,z,.4)) return
      yield* walk(x,z,.45,.08,5)
      face = into+between(-.5,.5)
      yield* wait(.3)
      for (let n = between(1,3); n > 0; n--) {
        dance = true
        look(heads.look); want.lean = .02; want.quick = 9
        for (let t = between(1.6,2.8); t > 0; t -= dt) {
          if (Math.random() < dt*3) {
            want.yaw = between(-.35,.35)
            if (water(at.x,at.z) > .005) sea.push(at.x+between(-.08,.08),at.z+.05,.1,.5)
          }
          yield
        }
        dance = false
        yield* wait(.12)
        yield* peck(Math.random() < .5 ? 2 : 1)
      }
    }
    const prey = () => beach.crabs.find(c => c.out && c.doing !== 'defend' && away(c.at,at.x,at.z) < 4.5 && !list.some(g => g.chasing === c))
    function* hunt() {
      const crab = prey()
      if (!crab) return
      me.doing = 'hunt'
      // Watches it first, with its head low.
      look(heads.threat); want.lean = .06
      face = Math.atan2(crab.at.x-at.x,crab.at.z-at.z)
      yield* wait(between(.6,1.2))
      me.chasing = crab
      crab.hunted(me)
      goal = {x:0,z:0,pace:1.45}
      Object.assign(want,{fold:.8,jaw:.2,lean:.12})
      for (let t = 0; t < 4.5 && crab.out && away(at,crab.at.x,crab.at.z) > .5 && free(crab.at.x,crab.at.z,.3); t += dt) {
        goal.x = crab.at.x; goal.z = crab.at.z
        look(away(at,goal.x,goal.z) < .7 ? heads.look : heads.threat)
        yield
      }
      goal = null
      want.fold = 1; want.jaw = 0
      // Either it is caught out here, or there is only a hole to look down.
      if (crab.out) yield* wait(1.1)
      else { yield* peck(2); look(heads.look); yield* wait(between(.6,1.2)) }
      me.chasing = null
      me.hunger = Math.max(0,me.hunger-.1)
    }
    function* smart(crab) {
      me.doing = 'pinched'
      face = Math.atan2(crab.at.x-at.x,crab.at.z-at.z)
      look(heads.peck); want.lean = .25; want.quick = 22
      yield* wait(.14)
      // It pulls, flapping, and comes away backward.
      Object.assign(want,{fold:.35,lift:.7,jaw:.5})
      flap = .5
      for (let t = 0; t < .5; t += dt) { look(heads.threat,.5*Math.sin(t*42)); yield }
      flap = 0
      goal = {x:at.x-Math.sin(face)*.8,z:at.z-Math.cos(face)*.8,pace:1.1}
      yield* wait(.6)
      goal = null
      want.fold = 1; want.jaw = 0
      for (let t = 0; t < .8; t += dt) { look(heads.rest,.45*Math.sin(t*30)); yield }
      look(heads.tall)
      yield* wait(1)
    }
    /* Somebody has come for its place. Bill open, neck out; then one gives way. */
    function* argue(other) {
      me.doing = 'argue'
      const stays = me.might+between(-.35,.35) > other.might
      face = Math.atan2(other.at.x-at.x,other.at.z-at.z)
      look(heads.threat)
      Object.assign(want,{quick:14,jaw:.55,fold:.72,lift:.9,lean:.1})
      yield* wait(stays ? 1.1 : .35)
      if (!stays) return flush(other.at)
      want.fold = 1
      yield* call()
    }
    /* A mussel, and something hard to drop it on. */
    const anvil = () => perches.find(p => p.kind === 'rock' && away(robot.at,p.at.x,p.at.z) > 3.5 &&
      Math.abs(p.at.z-at.z) < 15 && water(p.at.x+down.x*1.2,p.at.z+down.z*1.2) < .12)
    function* mussel() {
      const rock = anvil()
      if (!rock || shell.on) return
      me.doing = 'forage'
      yield* peck(2)
      if (shell.on) return
      shell.take(me)
      look(heads.tall)
      yield* wait(.5)
      for (let tries = 0; tries < 3 && !shy; tries++) {
        yield* rise(null)
        me.doing = 'drop'
        // Up to one side of it, over it into the wind, and let go.
        const {x,z} = rock.at, y = rock.at.y+2.7
        cruise = 3.8
        for (let t = 0; t < 14 && !shy && (away(at,x+down.x*3.6,z+down.z*3.6) > 1.6 || at.y < y-.7); t += dt) {
          steer(x+down.x*3.6,y,z+down.z*3.6)
          fly()
          yield
        }
        cruise = 2.9
        for (let t = 0; t < 4 && !shy && (at.x-x)*down.x+(at.z-z)*down.z > .35; t += dt) {
          steer(x-down.x*2,y,z-down.z*2)
          fly()
          yield
        }
        if (shell.by !== me) return
        want.jaw = .85
        shell.drop(rock.at,down,shy || tries > 0 || Math.random() < .55)
        cruise = 3.6
        const a = yaw
        for (let t = 0; t < 1.6; t += dt) {
          if (t > .18) want.jaw = 0
          aimYaw = a+.8*t; aimY = rock.at.y+1.6
          fly(); look(heads.fly,-.7); yield
        }
        const px = shell.x+down.x*.3, pz = shell.z+down.z*.3
        if (shy || !shell.on || !(yield* land({x:px,z:pz,y:height(px,pz),kind:'sand'}))) return
        if (shell.meat > 0) { yield* feast(); return }
        // Not a crack in it. Up again.
        yield* walk(shell.x,shell.z,.5,.3,2)
        yield* peck(1)
        if (!shell.on || shell.by || shell.meat > 0) return
        shell.take(me)
        yield* wait(.3)
      }
    }
    function* feast() {
      me.doing = 'eat'
      yield* walk(shell.x,shell.z,.9,.3,6)
      if (shell.by || !shell.on) return
      shell.by = me
      while (shell.on && shell.meat > .3 && me.hunger > .02) {
        face = Math.atan2(shell.x-at.x,shell.z-at.z)
        yield* peck(1)
        shell.meat -= .12
        // Somebody else would like some.
        const other = list.find(g => g !== me && g.here && !g.flying && away(g.at,at.x,at.z) < 1)
        if (!other) continue
        face = Math.atan2(other.at.x-at.x,other.at.z-at.z)
        look(heads.threat); want.jaw = .5; want.fold = .75
        yield* wait(.6)
        want.jaw = 0; want.fold = 1
        other.startled(at,1.3,me)
      }
      shell.by = null
      me.hunger = Math.max(0,me.hunger-.4)
      yield* call()
    }
    // The ducklings interest it more than they ought to.
    function* prowl(small) {
      const x = small.at.x-1.9, z = small.at.z-1.6
      if (bank(x,z) < .4 || !(yield* land({x,z,y:height(x,z),kind:'grass'}))) return
      me.doing = 'prowl'
      want.lean = .08
      goal = {x:0,z:0,pace:0}
      for (let t = 0; t < 12; t += dt) {
        const mother = life.near(at,1.7,['duck'])
        if (mother) return flush(mother.at)
        look(heads.threat,.2*Math.sin(clock*2))
        goal.x = small.at.x; goal.z = small.at.z
        goal.pace = away(at,small.at.x,small.at.z) > 1 && bank(at.x,at.z) > .25 ? .22+.2*Math.max(0,Math.sin(clock*1.4)) : 0
        yield
      }
      yield* rise(null)
    }
    /* A gust: it opens its wings and is simply lifted off, hangs there facing
       it, and then either goes with it or is put back down. */
    function* blown() {
      if (me.spot?.kind === 'water') return yield* rise(null)
      me.doing = 'blown'
      face = into
      look(heads.fly)
      Object.assign(want,{fold:0,lift:.3,bend:-.3})
      yield* wait(.35)
      const {x,y,z} = at, long = between(1.6,2.8), high = between(.5,1.1)
      me.flying = true
      vx = vz = 0
      for (let t = 0; t < long; t += dt) {
        const k = Math.sin(Math.PI*t/long)
        at.set(x+(down.x*.4+.05*Math.sin(clock*2.1))*k,y+(high*k+.05*Math.sin(clock*3))*k,z+(down.z*.4+.08*Math.sin(clock*1.7))*k)
        yaw += turned(into-yaw)*ease(5,dt)
        roll = .12*Math.sin(clock*2.6)*k; pitch = -.1*k
        aloftness = k*.7
        want.sweep = .35+.12*Math.sin(clock*3.1); want.lift = .3+.08*Math.sin(clock*2.2)
        yield
      }
      if (Math.random() < .5) return yield* rise(null)
      me.flying = false
      aloftness = 0
      want.fold = 1; want.crouch = .3
      yield* wait(.2)
      want.crouch = 0
    }

    /* ---- What next ---- */
    const acts = {stand,rest,preen,stretch,call,edge,paddle,mussel,soar,skim,depart}
    // They go to roost one after another.
    const late = () => life.now.night > .3+.2*n
    function* aloft() {
      shy = false
      if (late()) {
        for (let i = 0; i < 4; i++) { if (yield* land(spots.perch() ?? spots.water())) return; yield* soar(.4) }
        return yield* depart()
      }
      const small = watched() && Math.random() < .35 ? life.near({x:-11,z:15.5},4,['duckling']) : null
      if (small && Math.abs(robot.at.z-15) < 12) return yield* prowl(small)
      last = pick({
        soar:.7, skim:.6, land:1.6+me.tired+me.hunger, depart:.22,
        robot:robot.asleep && robot.at.x < -8 && !crowd(robot.at.x,robot.at.z,1.5) ? 3 : 0
      },last)
      if (last === 'robot') { onHead(); yield* land({x:crown.x,y:crown.y,z:crown.z,kind:'robot'}) }
      else if (last !== 'land') yield* acts[last]()
      else {
        const what = pick({sand:.5+.6*me.hunger, perch:.45+.3*me.tired, steal:.16*bold, water:.18+.2*me.tired})
        let spot = null
        if (what === 'steal') spot = spots.perch(true)
        else if (what !== 'sand') spot = spots[what]()
        yield* land(spot ?? spots.sand())
      }
    }
    function* grounded() {
      const kind = me.spot?.kind, on = kind === 'perch'
      want.fold = 1
      if (kind === 'robot') { yield* stand(); yield* preen(3); return }
      if (late()) {
        if (on && me.spot.perch.kind === 'rock' || kind === 'water') yield* sleep()
        else { yield* stand(between(2,6)*(1+n)); yield* rise(null) }
        return
      }
      if (guest > 0) return yield* Math.random() < .7 ? stand(between(1,2)) : preen(2)
      if (kind === 'water') { yield* float(); yield* rise(null); return }
      if (kind === 'grass') return yield* rise(null)
      if (!on && last !== 'hunt' && me.hunger > .2 && prey() && Math.random() < .5*bold) { last = 'hunt'; return yield* hunt() }
      if (!on && shell.on && !shell.by && shell.meat > .3 && away(at,shell.x,shell.z) < 5) return yield* feast()
      last = pick({
        stand:.5,
        rest:on ? .5+me.tired : .2+.5*me.tired,
        preen:.45, stretch:.16, call:.1,
        rise:on ? .3+.5*me.hunger : .16,
        edge:on ? 0 : .7+1.2*me.hunger,
        paddle:on ? 0 : .4+.6*me.hunger,
        mussel:on || shell.on || !anvil() ? 0 : .25+.4*me.hunger,
        amble:on ? 0 : .3
      },last)
      if (last === 'rise') return yield* rise(null)
      if (last !== 'amble') return yield* acts[last]()
      const z = clamp(at.z+between(-2,2),-19,21), x = clamp(at.x+between(-.8,.8),waterline(z)+.7,shoreline(z)+4.5)
      if (free(x,z,.5) && free((x+at.x)/2,(z+at.z)/2,.5) && bank(x,z) > .7) yield* walk(x,z,between(.28,.42))
    }
    function mind(dt) {
      me.hunger = Math.min(1,me.hunger+dt*.006)
      me.tired = clamp(me.tired+dt*(me.flying ? .02 : -.004),0,1)
      if (!me.here) return
      const d = away(robot.at,at.x,at.z), {pace} = robot, kind = me.spot?.kind
      if (d < 7) me.calm = clamp(me.calm+dt*(pace < .3 ? 1/40 : -pace/14),0,1)
      if (me.flying) return
      if (kind === 'robot') { if (!robot.asleep) flush(robot.at); return }
      const care = me.bears(pace)
      if (d < care) return flush(robot.at)
      // Not yet worth flying for. It walks off, with an eye on him.
      if (d < care+1.1 && pace > .2 && guest <= 0 && kind === 'sand' && !goal && me.doing !== 'pinched') {
        const z = clamp(at.z+(at.z-robot.at.z)/d*1.4,-19,21), x = clamp(at.x+(at.x-robot.at.x)/d*.8,waterline(z)+.4,shoreline(z)+4.6)
        if (free(x,z,.5)) { start(walk(x,z,.75,.1,3)); heed(robot.at) }
      } else if (d < 6 && Math.random() < .08) heed(robot.at)
      if (wind.at(at) > .55 && !me.asleep && me.doing !== 'rise' && Math.random() < .3) start(blown())
    }

    /* ---- Every frame ---- */
    const raised = () => me.spot?.kind === 'perch' || me.spot?.kind === 'robot'
    const under = (x, z) => raised() ? floor : height(x,z)
    const place = (foot, out) => {
      const side = foot.leg.side*.05*size, c = Math.cos(yaw), s = Math.sin(yaw)
      out.x = at.x+side*c+.012*s; out.z = at.z-side*s+.012*c
    }
    // Its tracks last until the next wave.
    const mark = foot => {
      if (!shown || me.spot?.kind !== 'sand') return
      if (water(foot.x,foot.z) < .01) sea.web(foot.x+Math.sin(yaw)*.04,foot.z+Math.cos(yaw)*.04,yaw,.15)
      else if (me.pace > .7) sea.push(foot.x,foot.z,.1,.7)
    }
    function update(step, visible) {
      dt = step; clock += dt
      me.fear = Math.max(0,me.fear-dt*.12)
      guest -= dt
      if ((think += dt) > .2) { mind(think); think = 0 }
      const was = plan
      if (was.next().done && plan === was) start(me.flying ? aloft() : grounded())
      root.visible = me.here
      if (!me.here) return
      if (!me.flying) move()
      me.pace = Math.hypot(vx,vz)
      if (visible) pose()
      shown = visible
    }
    function move() {
      const wet = me.spot?.kind === 'water', turn = (wet ? .5 : goal ? 5 : 3)*dt
      const dx = goal ? goal.x-at.x : 0, dz = goal ? goal.z-at.z : 0, d = Math.hypot(dx,dz), k = ease(wet ? 1.2 : 9,dt)
      let pace = d > .02 ? Math.min(goal.pace,d*5+.05) : 0, way = d > .02 ? Math.atan2(dx,dz) : yaw
      if (goal && d > .05 && me.doing !== 'pinched') {
        // It goes the way it is facing, once it has come round.
        const off = turned(way-yaw)
        yaw += clamp(off,-turn,turn)
        pace *= Math.max(0,Math.cos(off))
        way = yaw
      } else if (face !== null) yaw += clamp(turned(face-yaw),-turn,turn)
      vx += (Math.sin(way)*pace-vx)*k; vz += (Math.cos(way)*pace-vz)*k
      at.x += vx*dt; at.z += vz*dt
      if (wet) {
        // Never carried in to where they break.
        at.x += clamp(waterline(at.z)-3.6-at.x,-1,0)*dt*.6
        const s = Math.sin(yaw)*.22, c = Math.cos(yaw)*.22
        at.y += (top(at.x,at.z)-.02-at.y)*ease(9,dt)
        pitch += (-Math.atan((top(at.x+s,at.z+c)-top(at.x-s,at.z-c))/.44)*.7-pitch)*ease(5,dt)
        roll += (.05*Math.sin(clock*1.3)-roll)*ease(4,dt)
        return
      }
      if (me.spot?.kind === 'robot') {
        onHead()
        at.x = crown.x; at.z = crown.z
        floor = crown.y
        for (const foot of feet) place(foot,foot)
      }
      at.y += (under(at.x,at.z)+upright*(1-.26*is.crouch)-at.y)*ease(20,dt)
      pitch -= pitch*ease(9,dt); roll -= roll*ease(9,dt)
    }
    function pose() {
      const k = ease(want.quick,dt), wet = me.spot?.kind === 'water' && !me.flying
      if (held && (held.t -= dt) < 0) held = null
      // Something over there. It turns one eye on it.
      const alert = held && !me.flying && ['stand','rest','preen','forage','float'].includes(me.doing)
      const to = alert ? heads.tall : want.head
      const turn = alert ? clamp(turned(Math.atan2(held.x-at.x,held.z-at.z)-yaw),-1.6,1.6) : want.yaw
      const q = alert ? ease(15,dt) : k
      is.x += (to[0]-is.x)*q; is.y += (to[1]-is.y)*q; is.z += (to[2]-is.z)*q
      is.yaw += (to[3]+turn-is.yaw)*q
      is.tip += (to[4]-is.tip)*q
      is.lean += (want.lean-is.lean)*k
      is.lift += (want.lift-is.lift)*k
      is.bend += (want.bend-is.bend)*k
      is.sweep += (want.sweep-is.sweep)*k
      is.crouch += (want.crouch-is.crouch)*ease(18,dt); is.fold += (want.fold-is.fold)*k
      is.jaw += (want.jaw-is.jaw)*ease(26,dt)
      is.leg += (want.leg-is.leg)*ease(5,dt)
      is.flap += (flap-is.flap)*ease(flap > is.flap ? 9 : 4.5,dt)
      // The wing comes down spread and goes up half closed, the hand late.
      if (is.flap > .03) is.beat += dt*(is.flap > 1 ? 21 : 17)
      const b = is.beat, a = is.flap, rising = Math.max(0,Math.cos(b))
      figure.spread(clamp(is.fold,0,1),is.lift*(1-.35*a)+a*(.1+.68*Math.sin(b)),is.bend*(1-.4*a)+a*(.42*Math.sin(b-1.1)-.3*rising),is.sweep+a*.42*rising,-a*.22*Math.cos(b))
      root.rotation.set(pitch,yaw,-roll)
      torso.rotation.x = is.lean
      torso.position.y = -.035*a*Math.sin(b-.4)*aloftness
      tail.scale.x = me.flying ? 1.15+.9*smoothstep(-pitch,.2,.6) : 1
      tail.rotation.x = me.flying ? -.4*pitch : .06
      tail.rotation.z = me.flying ? .35*roll : 0
      jaw.rotation.x = is.jaw*.55
      // Walking, its head stays where it is while its body goes by under it.
      if (!me.flying && !wet && me.pace > .06 && me.pace < .9) {
        if (thrust) { ahead += dt*(.9+me.pace*2); if (ahead > .045) thrust = false }
        else ahead -= me.pace*dt/size
        ahead = clamp(ahead,-.075,.06)
      } else ahead -= ahead*ease(8,dt)
      const level = me.flying ? .55 : 0
      figure.face(is.x+want.shake*.008*Math.sin(clock*31),is.y,is.z+ahead,clamp(is.yaw,-3,3),is.tip-pitch*level,roll*level)
      if (wet) return
      if (me.flying) for (const leg of legs) {
        // Drawn up under the tail, or let down for landing.
        leg.x = leg.side*.045
        leg.y = lerp(-tall*.93,-.025,aloftness)
        leg.z = lerp(.07,-.28,aloftness)
        leg.droop = lerp(-.35,2.8,aloftness)
      } else stride()
      figure.stand()
    }
    function stride() {
      if (dance) {
        // One foot and then the other, quick and light.
        beat += dt*21
        feet.forEach((foot,i) => { place(foot,foot); foot.up = Math.max(0,Math.sin(beat+i*Math.PI))*.035; foot.t = 1 })
        const now = Math.floor(beat/Math.PI)
        if (now !== tap) { tap = now; if (tap%3 === 0) mark(feet[tap%2]) }
      } else {
        const run = me.pace > .7
        if (tread(gait,feet,place,vx,vz,dt,run ? .13 : .075,run ? .17 : .3,run ? .06 : .035)) thrust = true
        for (const foot of feet) if (foot.landed) mark(foot)
      }
      const c = Math.cos(yaw), s = Math.sin(yaw)
      for (let i = 0; i < 2; i++) {
        const foot = feet[i], {leg} = foot, dx = foot.x-at.x, dz = foot.z-at.z, up = i ? 0 : is.leg
        leg.x = lerp((dx*c-dz*s)/size,.03,up); leg.z = lerp((dx*s+dz*c)/size,.05,up)
        leg.y = lerp((under(foot.x,foot.z)+foot.up-at.y)/size,-.12,up)
        leg.droop = foot.t < 1 ? 1.1*Math.sin(Math.PI*foot.t) : up*1.4
      }
    }
    // Already there when somebody comes.
    function settled(spot) {
      if (!spot || spot.perch && !life.claim(spot.perch,me)) return
      at.set(spot.x,spot.y+upright,spot.z)
      floor = spot.y
      me.spot = spot
      me.here = true
      me.flying = false
      figure.wet = spot.kind === 'water'
      for (const foot of feet) { place(foot,foot); foot.t = 1 }
      start(stand())
    }

    root.visible = false
    plan = gone(n*12+between(1,6))
    list.push(life.add(me))
  }
  for (let i = 0; i < (coarse ? 2 : 3); i++) live(i)
  list[0].settled(spots.perch() ?? spots.sand())
}
