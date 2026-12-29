import * as THREE from 'three'
import { within } from './ready.js'

/*
 * All that is only drawn for whoever looks out of his own eyes. What a shader does for that stands
 * in `#ifdef INSIDE`, and is not in the program at all while somebody looks on from above. Things
 * that are only there for him join the world the first time he is asked for. His lids stay shut
 * until the graphics card has built all of it; see eyes.js.
 */
const worn = new Set(), waiting = [], brought = new Set()
let on = false, joined = false, built = null
const dress = (material, much) => {
  if (much) material.defines.INSIDE = ''
  else delete material.defines.INSIDE
  material.needsUpdate = true
}
const join = () => {
  joined = true
  for (const [parent,things] of waiting.splice(0)) parent.add(...things)
}
export const inside = {
  /* For a material that has an INSIDE to it. `always` is for one that is never seen from above. */
  wears(material, always = false) {
    material.defines = {...material.defines}
    if (always || on) material.defines.INSIDE = ''
    if (!always) worn.add(material)
    return material
  },
  brings(parent, ...things) { for (const thing of things) brought.add(thing); if (joined) parent.add(...things); else waiting.push([parent,things]) },
  /* Whether it is only there for him. */
  has:thing => brought.has(thing),
  get on() { return on },
  set on(value) {
    if (value === on) return
    on = value
    if (on) join()
    for (const material of worn) dress(material,on)
  },
  /* Builds it all a little at a time, while everything goes on as it was. */
  build({renderer, scene, camera, post}) {
    return built ??= (async () => {
      const late = new Set(waiting.flatMap(([,things]) => things))
      join()
      const jobs = new Map(), known = new Set(renderer.info.programs)
      const passes = post.materials.filter(material => worn.has(material)).map(material => new THREE.Mesh(new THREE.PlaneGeometry(2,2),material))
      scene.traverse(thing => { if (thing.material && (worn.has(thing.material) || late.has(thing))) jobs.set([thing.material.uuid,!!thing.isInstancedMesh,!!thing.instanceColor,thing.receiveShadow].join(),thing) })
      // What is done to the whole picture has no light on it and no fog.
      const bare = new THREE.Scene()
      for (const thing of [...jobs.values(),...passes]) {
        const {material} = thing, change = worn.has(material) && !on
        if (change) dress(material,true)
        renderer.setRenderTarget(post.frame)
        renderer.compile(thing,camera,passes.includes(thing) ? bare : scene)
        renderer.setRenderTarget(null)
        if (change) dress(material,false)
        await new Promise(requestAnimationFrame)
      }
      const fresh = renderer.info.programs.filter(program => !known.has(program))
      await within((async () => { while (!fresh.every(program => program.isReady())) await new Promise(done => setTimeout(done,20)) })(),6)
    })()
  }
}
