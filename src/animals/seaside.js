import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { roomAt } from '../world/solids.js'
import { crabs } from './crabs.js'
import { gulls } from './gulls.js'
import { between, hoop, skin } from './shellwork.js'

/* A mussel that a gull has found. It is carried, dropped, broken and eaten, and
   the crabs get what is left until the sea has it back. */
function mussel({zoo, sea}) {
  const half = side => skin([[-.055,.004],[-.03,.026],[.01,.034],[.045,.022],[.062,.004]].map(([z,w]) => hoop(6,z,0,w*1.1,side > 0 ? w*.62 : .003,side > 0 ? .003 : w*.62)),
    (i, j, m, n) => n.y*side > .1 ? (i%2 ? '#464d70' : '#272842') : '#f1dcca')
  const root = new THREE.Group(), halves = [zoo.part(half(1)),zoo.part(half(-1))]
  const flesh = zoo.part(skin([hoop(5,-.042,0,.005,.004),hoop(5,0,0,.029,.021),hoop(5,.044,0,.012,.007)],() => '#efa05d'))
  flesh.position.set(-.041,.014,0)
  flesh.visible = false
  root.add(...halves,flesh)
  root.visible = false
  zoo.add(root)
  const at = root.position
  let vx = 0, vy = 0, vz = 0, open = 0, target = null, breaks = false, state = '', age = 0, bounces = 0, land = null
  return {
    on:false, by:null, meat:0,
    get x() { return at.x }, get y() { return at.y }, get z() { return at.z },
    take(gull) { this.on = root.visible = true; this.by = gull; this.meat = 0; open = age = 0; breaks = false; state = 'held'; root.scale.setScalar(2.05) },
    drop(rock, wind, cracks) {
      const fall = Math.sqrt(2*Math.max(.1,at.y-rock.y-.046)/9.8)
      target = rock; land = wind; breaks = cracks; state = 'fall'; bounces = 0; vy = 0
      vx = (rock.x-at.x)/fall; vz = (rock.z-at.z)/fall
      this.by = null
    },
    update(dt) {
      if (!this.on) return
      if (state === 'held') { if (!this.by) state = 'loose'; else { this.by.bill(at); root.rotation.set(0,this.by.at.x,0) } }
      if (state === 'loose') { state = 'fall'; vx = vy = vz = 0; bounces = 1 }
      if (state === 'fall') {
        at.x += vx*dt; at.y += (vy-4.9*dt)*dt; at.z += vz*dt
        vy -= 9.8*dt
        root.rotation.x += 9*dt; root.rotation.z += 6*dt
        const ground = (bounces ? height(at.x,at.z) : target.y)+.046
        if (at.y < ground && vy < 0) {
          at.y = ground
          // Off the rock and down onto the sand beside it.
          if (!bounces++) {
            at.x = target.x; at.z = target.z
            vy = 1.65
            // Bias the ricochet up the beach, clear of the wet foot of the rock.
            vx = 1.65+.52*land.x; vz = land.z*1.4+between(-.3,.3)
            if (breaks) this.meat = 1
          }
          else if (bounces < 4) { vy = .7; vx *= .4; vz *= .4 }
          else { state = 'lies'; root.rotation.set(0,root.rotation.y,0) }
        }
      }
      if (this.meat > 0 || breaks && state === 'lies') open = Math.min(1,open+dt*5)
      halves[0].position.x = .045*open; halves[1].position.x = -.045*open
      halves[0].rotation.z = -2.6*open; halves[1].rotation.z = .25*open
      flesh.visible = open > .4 && this.meat > 0
      if (flesh.visible) flesh.scale.setScalar(open*Math.sqrt(this.meat))
      if (state !== 'lies') return
      age += dt
      // The wash works it down into the sand.
      if ((sea?.water(at.x,at.z) ?? 0) > .01 && age > 12 || age > 90) root.scale.multiplyScalar(Math.exp(-dt*(this.by ? 0 : .5)))
      if (root.scale.x < .15) { this.on = root.visible = false; this.by = null; this.meat = 0 }
    }
  }
}

/* Crabs and gulls. */
export function seaside(world) {
  const {robot, sky} = world, tone = new THREE.Color()
  const count = (list, key) => { let n = 0; for (const one of list) if (one[key]) n++; return n }
  const things = (world.obstacles ?? []).filter(thing => (thing.center?.x ?? 0) < -12)
  // Small things in the sand, which are no trouble to the robot.
  const litter = (world.buried?.things ?? []).filter(({name}) => name !== 'boat' && name !== 'rocks').map(({look}) => look)
  const beach = {
    things, free:(x, z, size) => roomAt(things,x,z,size) && litter.every(at => Math.hypot(at.x-x,at.z-z) > .55+size*.5),
    gulls:[], crabs:[], most:2, shell:mussel(world),
    out:() => count(beach.crabs,'out'), here:() => count(beach.gulls,'here'),
    /* A colour as it looks in the light there is, for what gives no shade. */
    lit:color => tone.copy(sky.direct.value).multiplyScalar(.34).add(sky.ambient.value).multiply(color).clone()
  }
  beach.crabs = crabs(world,beach)
  beach.spots = gulls(world,beach)
  let late = 0
  return {
    beach,
    update(dt) {
      // From up in the meadow none of it can be seen, and it need not hurry.
      const {far:sight} = world.life.now, far = robot.at.x > 0 && !sight
      late += dt
      if (far && late < .1) return
      const step = Math.min(.1,late), seen = one => !far && Math.abs(one.at.z-robot.at.z) < Math.max(24,sight)
      late = 0
      for (const gull of beach.gulls) gull.update(step,seen(gull))
      for (const crab of beach.crabs) crab.update(step,seen(crab))
      beach.shell.update(step)
    }
  }
}
