import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { gathered } from '../plants/flora.js'

const {clamp, smoothstep:smooth} = THREE.MathUtils
const between = (a, b) => a+Math.random()*(b-a)
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a))
// They live in the ground, in the long grass under the big rock.
const nest = new THREE.Vector3(-9.6,0,.35)

function shapes() {
  const furry = new THREE.LatheGeometry([[0,-.05],[.034,-.044],[.045,-.015],[.045,.02],[.036,.05],[.018,.068],[0,.074]].map(([r,y]) => new THREE.Vector2(r,y)),6).rotateX(Math.PI/2)
  const chest = new THREE.IcosahedronGeometry(.04,0).scale(1,.92,1).translate(0,.004,-.07)
  const face = new THREE.OctahedronGeometry(.023,0).translate(0,-.01,-.112)
  // Head toward -z: a yellow collar, black, a yellow band, black, a white tail.
  const body = gathered([
    {geometry:furry,color:(x,y,z) => z > .044 ? '#f3ecdc' : z > .005 ? '#2a2226' : z > -.03 ? '#e9b13b' : '#2a2226'},
    {geometry:chest,color:(x,y,z) => z < -.085 || y > .035 ? '#e9b13b' : '#2f262a'}, {geometry:face,color:'#231c20'},
    ...[-1,1].map(s => ({geometry:new THREE.ConeGeometry(.004,.035,3).rotateX(-1.1).translate(s*.012,.004,-.135),color:'#231c20'}))])
  const blade = new THREE.BufferGeometry()
  const wing = [[0,0,0],[.078,0,.008],[.074,0,.036],[.03,0,.042]]
  blade.setAttribute('position',new THREE.Float32BufferAttribute([0,2,1,0,3,2,0,1,2,0,2,3].flatMap(i => wing[i]),3))
  const load = new THREE.OctahedronGeometry(.017,0).scale(.8,1.2,1.3)
  const legs = gathered([[-.05,.05],[-.03,.055],[0,.06]].flatMap(([z,w]) => [-1,1].map(s => ({geometry:new THREE.ConeGeometry(.0055,.05,3).rotateZ(s*2.2).translate(s*(w-.012),-.034,z),color:'#241c1f'}))))
  return {body,blade,load,legs}
}

/*
 * Bumblebees. Each has a load to fill before it goes home, a temper, and a
 * memory of where it has just been. They work the hibiscus first, then whatever
 * else is in flower: a spire of fireweed, or the meadow.
 */
export function bumblebees(world, {at, radius, sites, dawn, dusk}) {
  const {zoo, life, robot, coarse, wind, flowers = []} = world
  const bees = []
  nest.y = height(nest.x,nest.z)+.12
  const goal = new THREE.Vector3(), axis = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3(), step = new THREE.Vector3()
  const basis = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(0,0,0,'YXZ')
  const dusty = new THREE.Color(), brown = new THREE.Color('#5a4020'), pollen = new THREE.Color('#ffc53a')
  // Flowers of the meadow, dressed up to be visited like the rest.
  const patch = flowers.filter(flower => Math.hypot(flower.x-at.x,flower.z-at.z) < 9)
    .map(flower => ({at:flower, meadow:true, seat:(h,into) => flower.top(into), good:() => flower.health > .85}))
  let hour = life.now.hour, gale = 0, busy = false

  const parts = zoo ? shapes() : null
  for (let i = 0; parts && i < (coarse ? 2 : 3); i++) {
    const root = new THREE.Group(), body = zoo.part(parts.body)
    root.add(body,zoo.part(parts.legs))
    const wings = [1,-1].map(s => { const wing = zoo.part(parts.blade,'#c9c3cc'); wing.position.set(.014*s,.038,-.066); wing.scale.x = s; root.add(wing); return wing })
    const loads = [1,-1].map(s => { const load = zoo.part(parts.load,'#5a4020'); load.position.set(.046*s,-.026,.012); root.add(load); return load })
    root.scale.setScalar(between(1.25,1.45))
    root.visible = false
    zoo.add(root)
    const bee = {kind:'bee', at:root.position, size:.1, root, body, wings, loads, speed:new THREE.Vector3(), state:'nest', timer:between(1,6)+i*between(6,14),
      goal:null, been:[], load:0, dusted:-1, weight:0, tired:Math.random()*.4, bold:Math.random(), haste:between(.8,1.25), way:new THREE.Quaternion(), yaw:0, beat:i*2, seed:i*7.3,
      h:0, nose:-1, plan:[], fooled:0, effort:0, dozy:false, asleep:false, doing:'home',
      startled(from, force) {
        if (bee.state !== 'nest' && force > (bee.asleep ? .5 : .35+.5*bee.bold)) flee(bee,from)
      }}
    life.add(bee)
    bees.push(bee)
  }

  const openTo = goal => goal.good ? goal.good() : goal.open > .72 && goal.health >= 1
  const facing = (goal, into) => goal.turn ? into.set(0,1,0).applyQuaternion(goal.turn) : into.set(0,1,0)
  function release(bee) {
    if (bee.goal?.bee === bee) bee.goal.bee = null
    bee.goal = null; bee.weight = 0; bee.asleep = bee.dozy = false
  }
  function head(bee, goal) {
    release(bee)
    Object.assign(bee,{goal,state:'fly',doing:'fly',effort:0})
    goal.bee = bee
  }
  function flee(bee, from) {
    release(bee)
    Object.assign(bee,{state:'flee',doing:'fly',timer:between(1.6,3)})
    bee.speed.set(bee.at.x-from.x,.8,bee.at.z-from.z).normalize().multiplyScalar(3)
  }
  function choose(bee) {
    let best = null, most = 0
    const consider = (goal, worth) => {
      if (goal.bee || bee.been.includes(goal)) return
      // None too near the robot while it is moving about.
      if (robot.pace > .5 && Math.hypot(goal.at.x-robot.at.x,goal.at.z-robot.at.z) < 1.8) return
      const score = worth+Math.random()*.6-.09*Math.hypot(goal.at.x-bee.at.x,goal.at.z-bee.at.z)
      if (score > most || !best) { most = score; best = goal }
    }
    for (const site of sites) {
      if (openTo(site)) consider(site,1.3)
      // A fat bud looks promising. It is not.
      else if (site.show > .55 && site.open < .1 && site.wilt < .1 && site.health >= 1 && !bee.fooled) consider(site,.35)
    }
    for (const spire of world.fireweed?.spires ?? []) if (openTo(spire) && Math.hypot(spire.at.x-at.x,spire.at.z-at.z) < 22) consider(spire,2)
    if (!best || Math.random() < .12) for (let i = 0; i < 4 && patch.length; i++) {
      const flower = patch[Math.floor(Math.random()*patch.length)]
      if (flower.good()) consider(flower,.7)
    }
    return best
  }
  function next(bee) {
    if (bee.goal) { bee.been.push(bee.goal); if (bee.been.length > 4) bee.been.shift() }
    const goal = busy && bee.load < 1 ? choose(bee) : null
    if (goal) head(bee,goal)
    else { release(bee); bee.state = 'home'; bee.doing = 'fly' }
  }

  const aim = (bee, dt, quick) => bee.way.slerp(turn,1-Math.exp(-quick*dt))
  // Lie along a direction with the back toward another.
  function along(way, back) {
    axis.copy(way).negate()
    side.crossVectors(back,axis).normalize()
    up.crossVectors(axis,side)
    turn.setFromRotationMatrix(basis.makeBasis(side,up,axis))
  }
  function fly(bee, dt, time, pace, still) {
    const {speed} = bee, far = goal.distanceTo(bee.at)
    step.subVectors(goal,bee.at).normalize().multiplyScalar(pace)
    // The bumbling: swings to either side that die down as it lands.
    const loose = clamp(far*.8,0,1)*.6*(still ? .3 : 1), t = time*bee.haste
    step.x += loose*(Math.sin(t*5.1+bee.seed)+.6*Math.sin(t*8.3+bee.seed*2))
    step.z += loose*Math.cos(t*4.4+bee.seed*3)
    step.y += loose*.7*Math.sin(t*6.7+bee.seed)
    speed.lerp(step,1-Math.exp(-6*dt))
    if (gale > .1) speed.addScaledVector(wind.direction,gale*5*dt)
    bee.at.addScaledVector(speed,dt)
    bee.at.y = Math.max(bee.at.y,height(bee.at.x,bee.at.z)+.1)
    if (Math.hypot(speed.x,speed.z) > .12 && !still) bee.yaw += wrap(Math.atan2(-speed.x,-speed.z)-bee.yaw)*(1-Math.exp(-7*dt))
    turn.setFromEuler(euler.set(-.18+clamp(speed.y*.12,-.3,.3),bee.yaw,-.12*Math.sin(t*5.1+bee.seed)))
    aim(bee,dt,12)
    bee.beat += dt*83
    const flap = .3+.8*Math.sin(bee.beat)
    bee.wings[0].rotation.set(0,0,flap); bee.wings[1].rotation.set(0,0,-flap)
    return far
  }
  // Folded back over the body, with a flick now and then.
  function fold(bee, time) {
    const flick = Math.max(0,Math.sin(time*1.3+bee.seed)-.96)*20
    bee.wings[0].rotation.set(0,-1.05+flick*.5,.1+flick*.3); bee.wings[1].rotation.set(0,1.05-flick*.5,-.1-flick*.3)
  }

  const states = {
    nest(bee) {
      if (bee.timer > 0 || !busy) return
      bee.load = 0; bee.been.length = 0
      bee.at.copy(nest)
      const goal = choose(bee)
      if (!goal) { bee.timer = between(8,20); return }
      bee.speed.set(0,1.2,0); bee.root.visible = true
      head(bee,goal)
    },
    flee(bee, dt, time) {
      goal.copy(bee.at).add(bee.speed); goal.y = Math.min(goal.y,height(bee.at.x,bee.at.z)+2.6)
      fly(bee,dt,time,3.4)
      if (bee.timer < 0) next(bee)
    },
    home(bee, dt, time) {
      goal.copy(nest)
      if (bee.at.distanceTo(nest) > 1.5) goal.y += .8
      if (fly(bee,dt,time,2*bee.haste) > .14) return
      Object.assign(bee,{state:'nest',doing:'home',timer:between(20,60)*(1+bee.tired)})
      bee.root.visible = false
    },
    fly(bee, dt, time) {
      const place = bee.goal, shut = !openTo(place)
      if (shut && (place.meadow || place.climb || place.open > .1) || !busy && !bee.dozy) { next(bee); return }
      place.seat(place.climb ? 0 : .78,goal)
      facing(place,axis)
      const far = goal.distanceTo(bee.at)
      if (shut) {
        // Goes round and round a bud, bumps it, and thinks better of it.
        bee.doing = 'puzzle'
        goal.addScaledVector(axis,.1+.07*Math.sin(time*2.7+bee.seed)); goal.x += .13*Math.cos(time*3.1); goal.z += .13*Math.sin(time*3.1)
        if (far < .6) {
          bee.effort += dt
          bee.yaw += wrap(Math.atan2(bee.at.x-place.at.x,bee.at.z-place.at.z)-bee.yaw)*(1-Math.exp(-8*dt))
          bee.weight = Math.sin(time*4.1) > .75 ? .7 : 0
          if (bee.effort > 4+3*bee.bold) { bee.fooled = 60; next(bee); return }
        }
        fly(bee,dt,time,clamp(far*2,.3,2.2*bee.haste),far < .6)
        return
      }
      if (far < .07) {
        // Down the column for the nectar, then back out through the pollen.
        // A spire is worked from the bottom up.
        const plan = bee.dozy ? [[.72,1]] : place.climb ? [[.35,between(1,3)],[.7,between(1,3)],[1,between(1,2)]] : place.meadow ? [[1,between(2,6)]]
          : [[.1,between(3,7)],[.5,between(1,2)],[.85,between(1,3)]]
        Object.assign(bee,{state:'feed',doing:'feed',plan,timer:0,weight:place.climb ? .5 : 1,h:place.climb ? 0 : .78})
        return
      }
      // Comes at it from in front, and round the bush rather than through it.
      goal.addScaledVector(axis,clamp((far-.12)*.45,0,.45))
      const dx = bee.at.x-at.x, dz = bee.at.z-at.z, d = Math.hypot(dx,dz) || 1
      if (far > .8 && d < radius+.7) { goal.x += dx/d*.9; goal.z += dz/d*.9; goal.y += .3 }
      fly(bee,dt,time,clamp(far*2.2,.26,2.3*bee.haste),far < .25)
    },
    feed(bee, dt, time) {
      const place = bee.goal
      if (!bee.dozy && (!openTo(place) || !busy)) { bee.speed.set(0,.8,0); next(bee); return }
      const [want,pause] = bee.plan[0], off = want-bee.h, walking = Math.abs(off) > .015
      if (walking) {
        bee.h += Math.sign(off)*Math.min(Math.abs(off),dt*(.16+.1*Math.sin(time*7+bee.seed)))
        bee.nose = off > 0 ? 1 : -1
        bee.timer = pause
      } else if (bee.timer < 0 && !bee.asleep) {
        // Too far gone to fly home: it stays, and the flower shuts on it.
        if (bee.dozy) { bee.asleep = true; bee.weight = .8 }
        else {
          bee.plan.shift()
          bee.timer = bee.plan[0]?.[1] ?? 0
          if (!bee.plan.length) { facing(place,bee.speed).multiplyScalar(.6).setY(.6); bee.tired += .04; next(bee); return }
        }
      }
      // Every trip through the anthers leaves it yellower.
      if (bee.h > .4 && !bee.asleep) bee.load = Math.min(1,bee.load+dt*.035*bee.haste)
      place.seat(bee.h,bee.at)
      if (place.climb) along(step.set(.12*Math.cos(bee.seed),1,.12*Math.sin(bee.seed)).normalize(),up.set(.35,0,.94))
      else if (place.meadow) along(step.set(Math.cos(bee.seed),.1,Math.sin(bee.seed)).normalize(),up.set(0,1,0))
      // Head first down the throat, and round again to come out.
      else along(facing(place,step).multiplyScalar(bee.dozy ? -1 : bee.nose),up.set(0,0,1).applyQuaternion(place.turn))
      aim(bee,dt,walking ? 5 : 8)
      fold(bee,bee.asleep ? 0 : time)
      if (!bee.asleep) return
      bee.doing = 'sleep'
      // Up a little after the light.
      if (busy && hour > dawn+.6+bee.bold*.7 && hour < dusk-1) { bee.tired = 0; bee.speed.set(0,.5,0); next(bee) }
    }
  }

  // Arriving at night, one is already in bed.
  const bed = bees.length && (hour > dusk+.4 || hour < dawn+.4) && sites.filter(site => site.wilt > .5).sort((a,b) => b.at.z-a.at.z)[0]
  if (bed) {
    const [bee] = bees
    head(bee,bed)
    Object.assign(bee,{dozy:true,asleep:true,state:'feed',doing:'sleep',plan:[[.72,1]],h:.72,weight:.8})
    bee.root.visible = true
    bed.guest = 1
    along(facing(bed,step).negate(),up.set(0,0,1).applyQuaternion(bed.turn)); bee.way.copy(turn)
  }
  return {
    all:bees,
    update(dt, time, now, gust) {
      hour = now; gale = gust
      busy = hour > dawn+.5 && hour < dusk-.3 && (life.weather?.rain.value ?? 0) < .1 && gust < .45
      for (const bee of bees) {
        bee.timer -= dt
        bee.fooled = Math.max(0,bee.fooled-dt)
        bee.tired = clamp(bee.tired+dt*(bee.state === 'nest' || bee.asleep ? -.01 : .0025),0,1)
        // Late in the day a tired one looks for a flower to sleep in.
        if (!bee.dozy && bee.state === 'fly' && hour > dusk-1 && hour < dusk && bee.goal.fresh && openTo(bee.goal) && bee.tired > .25 && !bees.some(other => other.dozy)) bee.dozy = true
        states[bee.state](bee,dt,time)
        if (!bee.root.visible) continue
        bee.root.quaternion.copy(bee.way)
        // The back end works while it drinks, and rises and falls in its sleep.
        bee.body.scale.z = bee.asleep ? 1+.03*Math.sin(time*1.1) : bee.state === 'feed' ? 1+.05*Math.sin(time*9) : 1
        if (Math.abs(bee.dusted-bee.load) < .04) continue
        bee.dusted = bee.load
        for (const basket of bee.loads) { basket.scale.setScalar(.25+.95*bee.load); basket.tint(dusty.copy(brown).lerp(pollen,smooth(bee.load,0,.4))) }
      }
    }
  }
}
