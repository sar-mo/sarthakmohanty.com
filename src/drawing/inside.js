import * as THREE from 'three'
import { within } from './ready.js'

/*
 * All that is only drawn for whoever looks out of his own eyes. What a shader does for that stands
 * in `#ifdef INSIDE`, and is not in the program at all while somebody looks on from above. Things
 * that are only there for him join the world the first time he is asked for. His lids stay shut
 * until the graphics card has built all of it; see eyes.js.
 */
const worn = new Set(), waiting = [], brought = new Set()
// A layer for drawing one thing by itself.
const alone = 9
let on = false, joined = false, built = null
const dress = (material, much) => {
  if (material.dress) return material.dress(much)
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
    if (always || on) dress(material,true)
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
      const jobs = new Map(), programs = () => renderer.info.programs ?? [], known = new Set(programs())
      const passes = post.materials.filter(material => worn.has(material)).map(material => new THREE.Mesh(new THREE.PlaneGeometry(2,2),material))
      scene.traverse(thing => { if (thing.material && (worn.has(thing.material) || late.has(thing))) jobs.set([thing.material.uuid,!!thing.isInstancedMesh,!!thing.instanceColor,thing.receiveShadow].join(),thing) })
      // What is done to the whole picture has no light on it and no fog.
      const bare = new THREE.Scene()
      for (const thing of [...jobs.values(),...passes]) {
        const {material} = thing, change = worn.has(material) && !on
        if (change) dress(material,true)
        renderer.setRenderTarget(post.frame)
        // WebGPU has no list of them, and is done when it says so.
        const done = renderer[renderer.info.programs ? 'compile' : 'compileAsync'](thing,camera,passes.includes(thing) ? bare : scene)
        renderer.setRenderTarget(null)
        if (!renderer.info.programs) await done
        if (change) dress(material,false)
        await new Promise(requestAnimationFrame)
      }
      const fresh = programs().filter(program => !known.has(program))
      await within((async () => { while (!fresh.every(program => program.isReady())) await new Promise(done => setTimeout(done,20)) })(),20)
      // A shader is only really finished the first time something is drawn with it, and what it
      // draws has to be sent over first. So that is done too, one a frame, and painted over at once.
      const lit = []
      scene.traverse(thing => { if (thing.isLight) lit.push(thing) })
      for (const thing of jobs.values()) {
        const {material, visible, frustumCulled} = thing, change = worn.has(material) && !on
        const {autoUpdate} = renderer.shadowMap, layers = camera.layers.mask, parents = []
        for (let up = thing.parent; up; up = up.parent) { parents.push([up,up.visible]); up.visible = true }
        if (change) dress(material,true)
        for (const one of [thing,...lit]) one.layers.enable(alone)
        camera.layers.set(alone)
        thing.visible = true
        thing.frustumCulled = renderer.shadowMap.autoUpdate = false
        renderer.setRenderTarget(post.frame)
        renderer.render(scene,camera)
        renderer.setRenderTarget(null)
        renderer.shadowMap.autoUpdate = autoUpdate
        for (const one of [thing,...lit]) one.layers.disable(alone)
        camera.layers.mask = layers
        for (const [up,was] of parents) up.visible = was
        Object.assign(thing,{visible,frustumCulled})
        if (change) dress(material,false)
        await new Promise(requestAnimationFrame)
      }
    })()
  }
}
