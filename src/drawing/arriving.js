import * as THREE from 'three'
import { inside } from './inside.js'

/* Fetches something. If the connection is gone it asks again, less and less often, and past what the browser
   has kept: that may be that there is no such file. */
export async function persist(fetch, pause = 4) {
  try { return await fetch() } catch {
    await new Promise(done => setTimeout(done,pause*1000))
    await self.freshen?.().catch(() => {})
    return persist(fetch,Math.min(60,pause*2))
  }
}

/*
 * What only gets here when somebody is looking already. All that is added to the scene from now on
 * is kept just under the ground, and the animals too small to see, until each has had its turn (turns.js).
 * Then what grows comes up, and `size` says how big the animals are by now: a nest in a tree cannot
 * come out of the earth.
 */
export function arriving(scene, turns) {
  const deep = 3.4, slow = 3.5, bed = new THREE.Group(), late = []
  bed.position.y = -deep
  scene.add(bed)
  const {add} = scene
  scene.add = (...things) => {
    for (const thing of things) {
      // More may be hung on it before all of it is made.
      thing.traverse(part => { late.push([part,part.layers.mask]); part.layers.mask = 0 })
      add.call(thing.isBatchedMesh ? scene : bed,thing)
    }
    return scene
  }
  let begun = false, age = 0
  return {
    size:.001,
    /* All of it is made. */
    async begin() {
      delete scene.add
      inside.dress(scene)
      for (const [part,layers] of late) part.layers.mask = layers
      const held = []
      const roots = new Set(late.map(([part]) => part))
      for (const root of roots) root.traverse(part => {
        if (part.material && part.layers.mask) held.push(turns.hold(part))
      })
      turns.go()
      await Promise.all(held)
      begun = true
    },
    /* True once it is all up. */
    rise(dt) {
      if (!begun) return false
      age += dt
      this.size = Math.max(.001,THREE.MathUtils.smootherstep(age/slow,.25,.8))
      bed.position.y = -deep*(1-THREE.MathUtils.smootherstep(age/slow,0,1))
      if (age < slow) return false
      scene.add(...bed.children)
      scene.remove(bed)
      return true
    }
  }
}
