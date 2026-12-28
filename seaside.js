import { crabs } from './crabs.js'
import * as THREE from 'three'

/* Crabs and gulls. */
export function seaside(world) {
  const {robot, sky} = world, tone = new THREE.Color()
  const beach = {
    gulls:[], crabs:[], most:2,
    // A mussel that a gull has found.
    shell:{on:false, x:0, z:0, meat:0, by:null},
    out() { let n = 0; for (const crab of beach.crabs) if (crab.out) n++; return n },
    /* A colour as it looks in the light there is, for what gives no shade. */
    lit:color => tone.copy(sky.direct.value).multiplyScalar(.34).add(sky.ambient.value).multiply(color).clone()
  }
  beach.crabs = crabs(world,beach)
  let late = 0
  return {
    beach,
    update(dt, time) {
      // From up in the meadow none of it can be seen, and it need not hurry.
      const far = robot.at.x > 0
      late += dt
      if (far && late < .1) return
      const step = Math.min(.1,late)
      late = 0
      for (const crab of beach.crabs) crab.update(step,!far && Math.abs(crab.at.z-robot.at.z) < 24)
    }
  }
}
