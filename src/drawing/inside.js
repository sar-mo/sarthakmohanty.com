import * as THREE from 'three'
import { within } from './ready.js'

/*
 * All that is only drawn for whoever looks out of his own eyes. What a shader does for that stands
 * in `#ifdef INSIDE`, and is not in the program at all while somebody looks on from above. Things
 * that are only there for him join the world once somebody may ask for him. Until the
 * graphics card has built all of it he only sees a blur; see eyes.js.
 */
const worn = new Set(), waiting = [], unmade = [], brought = new Set()
// A layer for drawing one thing by itself, and the one he is on, see twin.js.
const alone = 9, his = 1
let on = false, joined = false, built = null, hurried = false, ready = 0
const more = []
const dress = (material, much) => {
  if (material.dress) return material.dress(much)
  if (much) material.defines.INSIDE = ''
  else delete material.defines.INSIDE
  material.needsUpdate = true
}
const join = () => {
  while (unmade.length) unmade.shift()()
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
  /* Something that is not even made before that. */
  later(make) { unmade.push(make); if (joined) join() },
  /* Whether it is only there for him. */
  has:thing => brought.has(thing),
  get on() { return on },
  set on(value) {
    if (value === on) return
    on = value
    if (on) join()
    for (const material of worn) dress(material,on)
  },
  /* Something else that only he gets to see, and how to draw it `once`. It may be that a thing throws
     another `shade` when he is near. */
  also(job) { more.push(job) },
  /* How much of it is there, from 0 to 1. */
  get ready() { return ready },
  /* Builds it all, a little at a time and only while it is `quiet`, so that everything goes on as it
     was. Once somebody waits for it `now`, it hurries. `last` tries the whole picture once. */
  build({renderer, scene, camera, post, quiet, paint, last, now}) {
    hurried = now ?? hurried
    return built ??= (async () => {
      // Between two pieces the page gets its turn, and a longer one if they are `heavy` and nobody waits.
      const turn = async heavy => {
        const from = performance.now()
        do await new Promise(requestAnimationFrame); while (!hurried && (!quiet() || heavy && performance.now()-from < 250))
      }
      await turn()
      for (; unmade.length; await turn()) unmade.shift()()
      const late = new Set(waiting.flatMap(([,things]) => things))
      join()
      // One thing for each way the graphics card has to be set up, for the view and for what stands
      // about in the water: to WebGPU that is a picture of another kind, and takes others again.
      const views = new Map(), waters = new Map()
      scene.traverse(thing => {
        const {material, geometry} = thing
        if (!material || !geometry || Array.isArray(material)) return
        const key = [material.uuid,thing.type,!!thing.instanceColor,thing.receiveShadow,...Object.entries(geometry.attributes).map(([name,{itemSize,array,normalized,data}]) => [name,itemSize,array?.constructor.name,normalized,data?.stride])].join()
        if (worn.has(material) || late.has(thing)) views.set(key,thing)
        if (thing.isMesh && (!material.transparent || thing.layers.isEnabled(his)) && thing.renderOrder >= -9 && !brought.has(thing)) waters.set(key,thing)
      })
      const passes = post.materials.filter(material => worn.has(material))
      const small = new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:false})
      const lit = []
      scene.traverse(thing => { if (thing.isLight) lit.push(thing) })
      // Nothing may wait while a material looks the way it does to him: the page goes on drawing.
      const dressed = (material, act) => {
        const change = worn.has(material) && !on
        if (change) dress(material,true)
        act()
        if (change) dress(material,false)
      }
      // One thing by itself, the way it looks to him.
      const draw = (thing, into = post.frame) => dressed(thing.material,() => {
        const {visible, frustumCulled, count, geometry} = thing, {instanceCount} = geometry, {autoUpdate} = renderer.shadowMap, layers = camera.layers.mask, parents = []
        for (let up = thing.parent; up; up = up.parent) { parents.push([up,up.visible]); up.visible = true }
        for (const one of [thing,...lit]) one.layers.enable(alone)
        camera.layers.set(alone)
        thing.visible = true
        // There may be none of them near him just now.
        if (count === 0) thing.count = 1
        if (instanceCount === 0) geometry.instanceCount = 1
        thing.frustumCulled = renderer.shadowMap.autoUpdate = false
        renderer.setRenderTarget(into)
        renderer.render(scene,camera)
        renderer.setRenderTarget(null)
        renderer.shadowMap.autoUpdate = autoUpdate
        for (const one of [thing,...lit]) one.layers.disable(alone)
        camera.layers.mask = layers
        for (const [up,was] of parents) up.visible = was
        Object.assign(thing,{visible,frustumCulled})
        if (count === 0) thing.count = 0
        if (instanceCount === 0) geometry.instanceCount = 0
      })
      const pass = material => dressed(material,() => { post.parts.run(material,small); renderer.setRenderTarget(null) })
      // Those for the water are quick, for WebGL mostly knows them by then.
      const pieces = [...views.values()].map(thing => () => draw(thing)), rest = [...waters.values()].map(thing => () => draw(thing,post.own.around))
      pieces.push(...passes.map(material => () => pass(material)),...more.map(({once}) => () => once(renderer,paint,draw)))
      if (renderer.ahead) {
        const all = [], busy = new Set()
        for (const piece of [...pieces,...rest]) {
          const one = renderer.ahead(piece).then(() => { ready += .9/(pieces.length+rest.length); busy.delete(one) })
          all.push(one)
          busy.add(one)
          await turn()
          // With too many of them on its hands the card has no time left for the picture.
          while (busy.size > 3) await Promise.race(busy)
        }
        await within(Promise.all(all),20)
      } else {
        const {programs} = renderer.info, known = new Set(programs), bare = new THREE.Scene()
        const compile = (thing, camera, scene, into) => {
          renderer.setRenderTarget(into)
          renderer.compile(thing,camera,scene)
          renderer.setRenderTarget(null)
        }
        for (const thing of views.values()) {
          dressed(thing.material,() => compile(thing,camera,scene,post.frame))
          await turn()
        }
        // Mostly the same ones again for the water, but not all of them.
        for (const [i,thing] of [...waters.values()].entries()) {
          dressed(thing.material,() => compile(thing,camera,scene,post.own.around))
          if (i%4 === 3) await turn()
        }
        // What is done to the whole picture has no light on it and no fog.
        for (const material of passes) {
          dressed(material,() => compile(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material.now ?? material),camera,bare,post.frame))
          await turn()
        }
        for (const {shade} of more) if (shade) {
          // There is no fog in a shadow.
          compile(shade,camera,Object.create(scene,{fog:{value:null}}),post.frame)
          await turn()
        }
        const fresh = programs.filter(program => !known.has(program)), asked = performance.now()
        await within((async () => { for (;;) {
          const done = fresh.filter(program => program.isReady()).length
          ready = .3*done/Math.max(1,fresh.length)
          if (done === fresh.length) return
          await new Promise(done => setTimeout(done,20))
        } })(),20)
        ready = .3
        // The rest of it happens the first time something is drawn, and for each the card then stops for
        // two or three pictures, unless it had these before: then it was quick just now, and this is too.
        const heavy = performance.now()-asked > 120
        for (const piece of pieces) {
          piece()
          ready += .6/pieces.length
          await turn(heavy)
        }
        for (const [i,piece] of rest.entries()) {
          piece()
          if (i%4 === 3) await turn()
        }
      }
      last()
      await turn()
      small.dispose()
      ready = 1
    })()
  }
}
