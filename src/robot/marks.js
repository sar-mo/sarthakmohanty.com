import * as THREE from 'three'
import { height } from '../world/terrain.js'

/* What he does to the grass and flowers by being there. */
export const petalTones = ['#fbf0cf','#f4b94e','#e98e6c','#9dbb55'].map(tone => new THREE.Color(tone))
// Only what touches the ground marks it: four feet, and the belly when it lies
// down. The body rides well clear of the grass.
const belly = .23

export function marks({flowers, trail, sparks, dust}) {
  return {
    /* A sneeze. Flowers bow away from it and some of their petals go with it. */
    burst(at, way) {
      for (const flower of flowers) {
        const dx = flower.x-at.x, dz = flower.z-at.z, d = Math.hypot(dx,dz)
        if (d < 2.4) flower.nudge((way.x*3+dx/(d || 1))*2.6*(1-d/2.4),(way.z*3+dz/(d || 1))*2.6*(1-d/2.4))
      }
      for (let s = 0; s < 1.8; s += .3) trail.stamp(at.x+way.x*s,at.z+way.z*s,.5+s*.35,.85-s*.3,way.x*2,way.z*2)
      for (let i = 0; i < 64; i++) {
        // Most of it straight out, some of it up and over.
        const speed = 1.5+Math.random()*6, side = (Math.random()-.5)*3.4
        sparks.petal(at.x,at.y+Math.random()*.3,at.z,way.x*speed-way.z*side,.8+Math.random()*3,way.z*speed+way.x*side,petalTones[i%7 === 0 ? 3 : i%3],.13+Math.random()*.13)
      }
      dust.puff(at)
    },
    tread(dt, feet, body) {
      for (const foot of feet) {
        const up = foot.y-height(foot.x,foot.z)-.185
        if (up < .24) trail.stamp(foot.x,foot.z,.4,1-up/.24)
        // Flowers in the way of a leg bend around it.
        if (up < .5) for (const flower of flowers) {
          // Nearly all of them are nowhere near.
          const dx = flower.x-foot.x
          if (dx > .34 || dx < -.34) continue
          const dz = flower.z-foot.z, d = Math.hypot(dx,dz)
          if (d < .34) flower.nudge(dx/(d || 1)*(1-d/.34)*95*dt,dz/(d || 1)*(1-d/.34)*95*dt)
        }
      }
      if (body) {
        const {x,y,z} = body.list[0].position
        const clear = y-belly-height(x,z)
        if (clear < .42) trail.stamp(x,z,.8,Math.min(.9,(.42-clear)*3.2))
      }
      trail.update(dt)
    }
  }
}
