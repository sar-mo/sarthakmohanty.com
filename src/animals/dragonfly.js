import * as THREE from 'three'
import { between, flat, wrap } from '../sums.js'
import { nearing } from '../plants/near.js'
import { depthAt, height, pond, surface } from '../world/terrain.js'
import { picture } from '../drawing/picture.js'
import { dragonflyShapes } from './tinyshapes.js'

const {clamp, lerp} = THREE.MathUtils

/*
 * Dragonflies, one to a stretch of water. Each has a reed it likes to look out from, and goes
 * after gnats over its own water: a dart, a stop in the air, another dart. Somebody by the
 * water is looked at as well. In the wet and the dark it holds on lower down and waits.
 */
export function dragonflies({zoo, gauze, life, robot, banks, wind, puddles}) {
  const perches = banks?.perches ?? []
  const parts = dragonflyShapes()
  const goal = new THREE.Vector3(), push = new THREE.Vector3(), way = new THREE.Quaternion(), euler = new THREE.Euler(0,0,0,'YXZ')
  const all = [pond.x,6.3].map((x, n) => {
    const own = perches.filter(({at}) => Math.abs(at.x-x) < 4)
    if (!own.length) return null
    const root = new THREE.Group(), head = zoo.part(parts.head)
    head.position.set(...parts.neck)
    root.add(zoo.part(parts.body),head)
    const wings = [parts.fore,parts.hind].flatMap(({frame, clear}, back) => [0,1].map(i => {
      const joint = zoo.part(frame[i])
      joint.position.set(i ? -.014 : .014,.058,back ? -.034 : -.066)
      return {joint, clear:clear[i], s:i ? -1 : 1, back}
    }))
    root.add(...wings.map(wing => wing.joint))
    root.scale.setScalar(1.25)
    zoo.add(root)
    for (const {joint,clear} of wings) gauze.hang(root,joint,clear,n ? '#ffe9c4' : '#d9f0f4')
    const fly = {
      root, head, wings, own, at:root.position,
      velocity:new THREE.Vector3(), slip:new THREE.Vector3(), aim:new THREE.Vector3(),
      state:'perch', perch:null, timer:between(3,8), darts:0,
      yaw:between(-3,3), turn:0, low:0, flutter:0, dip:false, seed:n*4+1
    }
    rest(fly)
    if (fly.perch) { fly.at.copy(fly.perch.at); fly.state = 'perch' }
    else { fly.at.copy(own[0].at); fly.aim.copy(fly.at); fly.aim.y += .3 }
    life.add({kind:'dragonfly', at:root.position, size:.45, get doing() { return fly.state },
      get shown() { return root.visible && fly.low < .5 },
      // Up off the reed and round to face him, and it stays there in the air for a moment.
      reply() {
        if (!root.visible || poor()) return 0
        up(fly)
        fly.state = 'look'
        fly.timer = 1.8
        fly.aim.copy(fly.at)
        fly.aim.y += .3
        return 1.8
      },
      startled(from, force) {
        if (force < .3 || fly.low > .5) return
        up(fly)
        Object.assign(fly,{state:'dart',darts:3})
        fly.aim.set(fly.at.x-from.x,0,fly.at.z-from.z).setLength(1.6).add(fly.at)
        fly.aim.y = surface(fly.aim.x,fly.aim.z)+between(1,1.6)
      }})
    return fly
  }).filter(Boolean)
  function poor() { return life.weather.rain.value > .08 || life.now.night > .5 }
  function up(fly) { if (fly.perch) life.leave(fly.perch,fly); fly.perch = null }
  /* Back to a reed, the nearest that nobody is on. */
  function rest(fly) {
    const free = fly.own.filter(perch => perch.free && !life.holder(perch)).sort((a,b) => flat(a.at,fly.at)-flat(b.at,fly.at))
    fly.perch = free[Math.floor(Math.random()*Math.min(3,free.length))] ?? null
    if (fly.perch) life.claim(fly.perch,fly)
    fly.state = fly.perch ? 'land' : 'hover'
    fly.timer = 1
  }
  /* A gnat, somewhere over the water near by; or whoever has come to the edge of it. */
  function hunt(fly) {
    fly.state = 'dart'
    fly.dip = false
    const home = fly.own[0].at
    if (flat(robot.at,home) < 5 && Math.random() < .3) {
      const a = Math.atan2(fly.at.x-robot.at.x,fly.at.z-robot.at.z)
      fly.aim.set(robot.at.x+Math.sin(a)*1.7,height(robot.at.x,robot.at.z)+between(.9,1.4),robot.at.z+Math.cos(a)*1.7)
      return
    }
    for (let i = 0; i < 12; i++) {
      const a = between(-3.14,3.14), r = between(.5,2.6)
      fly.aim.set(home.x+Math.sin(a)*r,0,home.z+Math.cos(a)*r)
      if (depthAt(fly.aim.x,fly.aim.z) > .04 && flat(fly.aim,fly.at) > .6) break
    }
    // Now and then it touches the water with its tail.
    fly.dip = Math.random() < .25 && depthAt(fly.aim.x,fly.aim.z) > .04
    fly.aim.y = surface(fly.aim.x,fly.aim.z)+(fly.dip ? .1 : between(.5,1.25))
  }
  function perched(fly, dt, time) {
    const {perch,at} = fly, bad = poor()
    fly.low += ((bad ? 1 : 0)-fly.low)*(1-Math.exp(-1.2*dt))
    if (!perch.free) { up(fly); fly.darts = 4; hunt(fly); return }
    perch.sit(.25)
    at.copy(perch.at)
    at.y += .045-.3*fly.low
    at.add(fly.slip.multiplyScalar(Math.exp(-14*dt)))
    // Quick looks about, each held for a while.
    const glance = Math.sin(Math.floor(time*.9+fly.seed)*12.99)*.7
    fly.turn += (glance-fly.turn)*(1-Math.exp(-14*dt))
    way.setFromEuler(euler.set(.08+.9*fly.low,fly.yaw,0))
    if (bad) { fly.timer = Math.max(fly.timer,between(2,9)); return }
    if ((fly.timer -= dt) > 0) return
    up(fly)
    fly.darts = Math.round(between(4,9))
    hunt(fly)
  }
  function flying(fly, dt, time) {
    const {at,velocity,state} = fly
    if (state === 'land') {
      if (!fly.perch.free) { up(fly); rest(fly); return }
      goal.copy(fly.perch.at).y += .045
    }
    else goal.copy(fly.aim)
    const far = push.subVectors(goal,at).length(), still = state === 'hover' || state === 'look'
    if (still) goal.y += .03*Math.sin(time*5+fly.seed)
    // Straight at it, and stops dead.
    push.setLength(Math.min(far*(still ? 5 : 7),state === 'land' ? Math.max(.4,far*2.4) : 5))
    velocity.lerp(push,1-Math.exp(-(still ? 8 : 11)*dt)).addScaledVector(wind.direction,wind.at(at)*2*dt)
    nearing.round(at,velocity,dt)
    at.addScaledVector(velocity,dt)
    at.y = Math.max(at.y,surface(at.x,at.z)+.08)
    const fast = Math.hypot(velocity.x,velocity.z)
    const want = state === 'look' ? Math.atan2(at.x-robot.at.x,at.z-robot.at.z)
      : fast > .5 ? Math.atan2(-velocity.x,-velocity.z)
      : fly.yaw
    const off = wrap(want-fly.yaw)
    fly.yaw += off*(1-Math.exp(-13*dt))
    fly.turn = clamp(off,-.6,.6)
    fly.low = 0
    way.setFromEuler(euler.set(clamp(-fast*.07,-.35,0),fly.yaw,clamp(off*.5,-.5,.5)))
    if (state === 'land') {
      if (far < .04) {
        fly.state = 'perch'
        fly.timer = between(5,12)
        velocity.set(0,0,0)
        fly.slip.subVectors(at,goal)
        fly.perch.sit(1)
      }
    } else if (still) {
      if ((fly.timer -= dt) > 0) return
      if (state === 'look' || fly.darts-- <= 0 || poor()) rest(fly)
      else hunt(fly)
    } else if (far < .1) {
      if (fly.dip) puddles.push(at.x,at.z,.07,.6)
      fly.state = 'hover'
      fly.timer = fly.dip ? .15 : between(.5,1.7)
      if (fly.dip) fly.aim.y += .5
    }
  }
  return {
    all,
    update(dt, time) {
      for (const fly of all) {
        const {root} = fly
        root.visible = picture.sees(fly.at)
        if (!root.visible) continue
        if (fly.state === 'perch') perched(fly,dt,time)
        else flying(fly,dt,time)
        root.quaternion.slerp(way,1-Math.exp(-14*dt))
        fly.head.rotation.set(0,fly.turn,fly.turn*.3)
        const busy = fly.state === 'perch' ? 0 : 1
        fly.flutter += (busy-fly.flutter)*(1-Math.exp(-(busy ? 20 : 7)*dt))
        // The two pairs beat by turns. At rest they lie flat, drooping a little forward.
        for (const {joint,s,back} of fly.wings) joint.rotation.set(0,s*(back ? -.06 : .1)*(1-fly.flutter*.6),s*lerp(-.1,.12+.55*Math.sin(time*71+back*2.4+fly.seed),fly.flutter))
      }
    }
  }
}
