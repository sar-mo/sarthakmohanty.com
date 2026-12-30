import * as THREE from 'three'
import { inside } from './inside.js'

/* Fetches something. If the connection is gone it asks again, less and less often. */
export async function persist(fetch, pause = 4) {
  try { return await fetch() } catch {
    await new Promise(done => setTimeout(done,pause*1000))
    return persist(fetch,Math.min(60,pause*2))
  }
}

/*
 * What only gets here when somebody is looking already. All that is added to the scene from now on
 * is kept just under the ground, and the animals too small to see. The graphics card gets to know them
 * a piece at a time, so that the picture never stops. Then what grows comes up, and `size` says how
 * big the animals are by now: a nest in a tree cannot come out of the earth.
 */
export function arriving(scene, renderer, compile) {
  const deep = 3.4, slow = 3.5, bed = new THREE.Group(), waiting = [], aloft = []
  bed.position.y = -deep
  scene.add(bed)
  const {add} = scene
  scene.add = (...things) => {
    for (const thing of things) thing.traverse(part => { waiting.push([part,part.layers.mask]); part.layers.mask = 0 })
    for (const thing of things) {
      if (thing.isBatchedMesh) aloft.push(thing)
      add.call(thing.isBatchedMesh ? scene : bed,thing)
    }
    return scene
  }
  let begun = false, building = 0, age = 0
  return {
    size:.001,
    /* All of it is made. */
    async begin() {
      delete scene.add
      inside.dress(scene)
      // The other renderer has a way of its own to build them beside the picture.
      if (!renderer.ahead) await compile(bed,...aloft)
      begun = true
    },
    draw(picture) {
      if (!renderer.ahead) return picture()
      building++
      renderer.ahead(picture).finally(() => { building-- })
    },
    /* True once it is all up. */
    rise(dt) {
      if (!begun) return false
      if (waiting.length) {
        const [part,layers] = waiting.shift()
        part.layers.mask = layers
        return false
      }
      if (building && !age) return false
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
