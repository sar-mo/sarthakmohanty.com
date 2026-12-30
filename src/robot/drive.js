import * as THREE from 'three'
import { depthAt, height } from '../world/terrain.js'
import { hull } from '../world/solids.js'
import { fleck, wallAt } from '../world/barrier.js'
import { wrap } from './range.js'

/*
 * Where he is and how he gets about: at a visitor's command, or by himself. He
 * runs into things, and leans on the edge of the world.
 */
const {clamp, smoothstep} = THREE.MathUtils
// Seconds since the last command. Past the grace period the robot is on its own.
const grace = 1.2
// From inside he waits a little longer: whoever stands still in there may be looking at something.
const patience = 3.5
// How far his lens is ahead of him, and how much room it needs round it.
const nose = .95, slim = .25

export function driving({player, facing, move, obstacles, overhead = [], ignore, edge, sparks, watcher, onCollide, onEdge}) {
  // Speed and direction, and how far he got in the last frame, per second.
  const drive = new THREE.Vector3(), going = new THREE.Vector3()
  const way = new THREE.Vector3(), sample = new THREE.Vector3(), rebound = new THREE.Vector3(), previous = player.clone()
  let heading = facing
  let idle = Infinity
  let pacing = 0
  // Running into a rock or the tree. Once each time, not for as long as it leans.
  let against = null, touched = -9
  // What his head has run into, and how fast he goes for whoever is looking along.
  let butted = null
  const tip = new THREE.Vector3(), away = new THREE.Vector3(), side = new THREE.Vector3(), here = new THREE.Vector3()
  // Whether something kept him from going where he wanted, a moment ago.
  let blocked = false
  const about = [obstacles,overhead], standing = [obstacles], hanging = [overhead]
  let stun = 0, pressing = 0, ripple = 0, struckAt = -9

  // It has a speed and a course, and the keys change both. Corners are curves
  // taken a little slower, and going back the way it came means braking first.
  function steer(dt, direction, limit, heavy = 1) {
    let run = drive.length()
    if (!direction) return drive.setLength(Math.max(0,run*Math.exp(-6*heavy*dt)-3*heavy*dt))
    // Up against something there are no curves, or they would carry him round and round it.
    if (blocked) return drive.lerp(sample.copy(direction).multiplyScalar(limit),1-Math.exp(-9*dt))
    const want = Math.atan2(direction.x,direction.z)
    let course = run > .6 ? Math.atan2(drive.x,drive.z) : want
    const off = Math.atan2(Math.sin(want-course),Math.cos(want-course))
    if (Math.abs(off) > 2.3) run = Math.max(.59,run-34*dt)
    else {
      course += clamp(off*12,-9.5,9.5)*dt
      const goal = limit*direction.length()*(1-.38*smoothstep(Math.abs(off),.25,1.5))
      run += (goal-run)*(1-Math.exp(-(goal > run ? 5.5*heavy : 9)*dt))
      run = Math.max(run,Math.min(goal,heavy < 1 ? .4 : 1.3))
    }
    drive.set(Math.sin(course)*run,0,Math.cos(course)*run)
  }
  /* Seen from inside, everything goes by twice as fast. Sideways and backwards he picks his way,
     and hills and water are felt. */
  function pace(direction, facing, running) {
    const l = direction.length() || 1, x = direction.x/l, z = direction.z/l
    const ahead = -(x*Math.sin(facing)+z*Math.cos(facing))
    const climb = (height(player.x+x*.7,player.z+z*.7)-height(player.x-x*.3,player.z-z*.3))
    return (running ? 6.6 : 3.7)*(ahead > 0 ? .82+.18*ahead : .82+.22*ahead)
      *(1-clamp(climb*.75,-.1,.42))*(1-.6*smoothstep(depthAt(player.x,player.z),.03,.6))
  }
  /* How much room there is round a spot this high up. Below nothing, something is in the way. */
  function room(x, z, y, normal, lists = about) {
    let least = Infinity
    butted = null
    for (const list of lists) for (const thing of list) {
      // What is lower than his chin goes by underneath.
      if (thing.crest < y-.4) continue
      const gap = thing.gap(x,z,side,y)-(thing.berth ?? slim)
      if (gap < least) { least = gap; butted = thing; normal?.copy(side) }
    }
    return least
  }
  /* His head is as solid as the rest of him, and a long way out in front. What it meets pushes all
     of him back, so next to a tree he steps aside as he turns. Returns what it was. */
  function butt(facing, up, dt) {
    let met = null, beyond = 0
    const raised = Math.max(0,up), reach = nose*Math.cos(raised)
    here.copy(player)
    for (let pass = 0; pass < 6; pass++) {
      tip.set(player.x-Math.sin(facing)*nose,0,player.z-Math.cos(facing)*nose)
      const out = Math.hypot(tip.x,tip.z), past = out-wallAt(tip.x,tip.z)+.5
      if (past > 0) { beyond = Math.max(beyond,past); player.addScaledVector(tip,-past/out) }
      const gap = room(tip.x,tip.z,height(player.x,player.z)+1.5,away,standing)
      if (gap < 0) { met = butted; player.addScaledVector(away,-gap) }
      // Looking up, it is higher and not so far out: under a bough.
      const bough = room(player.x-Math.sin(facing)*reach,player.z-Math.cos(facing)*reach,height(player.x,player.z)+1.8+.7*Math.sin(raised),away,hanging)
      if (bough < 0) { met = butted; player.addScaledVector(away,-bough) }
      if (gap > -.001 && bough > -.001 && past < .001) break
      move(player,away.set(0,0,0),0)
    }
    // Out of a tight corner in a step or two, and never all at once.
    here.subVectors(player,here)
    const far = here.length(), most = 5*dt
    if (far > most) player.addScaledVector(here,most/far-1)
    butted = met
    return beyond
  }
  function collide(speed, time) {
    const thing = butted ?? obstacles.find(thing => thing !== ignore && thing.gap(player.x,player.z) < hull+.08)
    if (!thing) return
    const again = thing === against && time-touched < .6
    against = thing
    touched = time
    if (!again) onCollide(thing,Math.min(1,speed/6))
  }
  // Running into the edge: thrown back the first time, then it leans on it.
  function lean(push, dt, time) {
    ripple -= dt
    if (push < 1.5) { pressing = Math.max(0,pressing-3*dt); return }
    const out = Math.hypot(player.x,player.z), wall = wallAt(player.x,player.z)
    const x = player.x/out*wall, z = player.z/out*wall
    if (time-struckAt > 3) {
      struckAt = time
      edge.hit(x,height(x,z)+1.15,z,1.5)
      rebound.set(-x/wall,0,-z/wall).multiplyScalar(6.5)
      stun = .42
      ripple = .5
      onEdge(sample.set(x,height(x,z)+1.1,z))
      watcher.jolt(.45,x/wall*.2,z/wall*.2)
      for (let i = 0; i < 14; i++) sparks.petal(x,height(x,z)+.6+Math.random()*1.3,z,-x/wall*(1+Math.random()*3)+Math.random()*2-1,Math.random()*2.5,-z/wall*(1+Math.random()*3)+Math.random()*2-1,fleck)
    } else if (ripple < 0) {
      ripple = .42
      edge.hit(x,height(x,z)+.5+Math.random()*.9,z,.55)
    }
    pressing = Math.min(1,pressing+3*dt)
  }

  return {
    drive, going, room,
    get heading() { return heading },
    /* Metres a second, over the last few frames. */
    get pacing() { return pacing },
    /* How hard he is leaning on the edge, from 0 to 1. */
    get pressing() { return pressing },
    /* Whether somebody has the controls. Firing alone does not take them. */
    taken(dt, steering, firing, inside) {
      const enough = inside ? patience : grace
      idle = steering || firing && idle < enough ? 0 : idle + dt
      return idle < enough
    },
    /* Hands the controls back at once. */
    release() { idle = Infinity },
    /* Puts him somewhere else, standing still. Only #debug asks. */
    place(x, z) {
      player.set(x,0,z)
      previous.copy(player)
      drive.set(0,0,0)
    },
    /* He goes where he likes. */
    roam(dt, mind) {
      const pace = mind.velocity.length()
      if (pace > .02) move(player,sample.copy(mind.velocity).divideScalar(pace),pace*dt)
      heading = mind.heading
    },
    /* Weight: quick off the mark, a short slide to a stop, curves for corners. */
    /* `facing` is where he is looking and `up` how far up, if somebody looks along. His body comes round to it, or
       they would be looking at his back. */
    update(dt, time, {driven, steering, direction, running, water, mind, facing = null, up = 0}) {
      stun = Math.max(0,stun-dt)
      if (driven) {
        // Gets up first if it was lying down.
        const upright = mind ? smoothstep(mind.pose.height,-.75,-.2) : 1
        const inside = facing !== null
        steer(dt,steering && direction,(inside ? pace(direction,facing,running) : running ? 9 : 6.2)*(1-Math.min(1,stun*5))*(1-.6*smoothstep(water,.03,.95))*upright,inside ? .72 : 1)
        const speed = drive.length()
        let pressed = 0
        butted = null
        if (speed > .03) {
          sample.copy(player)
          pressed = move(player,way.copy(drive).divideScalar(speed),speed*dt)
          if (inside) pressed = Math.max(pressed,butt(facing,up,dt))
          if (steering) butted?.shove?.(direction,dt)
          // Whatever it ran into takes that part of its speed.
          sample.subVectors(player,sample).divideScalar(dt)
          const left = sample.length()
          if (left < speed*.7 && speed > 1.4) collide(speed,time)
          blocked = left < speed*.96
          if (blocked) drive.lerp(sample.setY(0),1-Math.exp(-20*dt))
        } else {
          drive.set(0,0,0)
          blocked = false
          if (inside) butt(facing,up,dt)
        }
        const outward = (direction.x*player.x+direction.z*player.z)/Math.max(1,Math.hypot(player.x,player.z))
        lean(steering && pressed > 0 ? outward*7 : 0,dt,time)
        if (facing !== null) heading += wrap(facing-heading)*(1-Math.exp(-7*dt))
        else if (steering) heading = Math.atan2(-direction.x,-direction.z)
        // He goes on from how he stands now, not from how he stood before.
        if (mind) mind.heading = heading
      } else {
        // Take over from whatever it was doing, at the speed it was doing it.
        mind ? drive.copy(mind.velocity) : drive.set(0,0,0)
        lean(0,dt,time)
      }
      if (rebound.lengthSq() > .01) {
        move(player,sample.copy(rebound).normalize(),rebound.length()*dt)
        rebound.multiplyScalar(Math.exp(-8*dt))
      }
    },
    /* Takes the legs along to wherever he has got to. */
    walk(dt, legs, pose) {
      const steps = Math.ceil(dt * 120)
      if (legs) for (let i = 1; i <= steps; i++) legs(dt / steps, sample.lerpVectors(previous, player, i / steps), heading, pose)
      legs?.report(dt)
      going.subVectors(player,previous).divideScalar(dt)
      pacing += (player.distanceTo(previous)/dt-pacing)*(1-Math.exp(-10*dt))
      previous.copy(player)
    }
  }
}
