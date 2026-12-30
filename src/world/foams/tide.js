import * as THREE from 'three'
import { flood, run } from '../terrain.js'
import { surge } from '../surge.js'
import { course, strip } from './measures.js'
import { spray } from './spray.js'
import { growing } from './growing.js'

/*
 * A strip of the beach on which foam lives. Every frame it is worked out from what it was a
 * moment ago: the water carries it, and whichever foam was chosen says how it is born and
 * how it grows old. It is measured from the water's edge out, and along the coast.
 */
const rows = 320




/* Two pictures that take turns, each drawn from the other. Only the part in use is drawn. */
export function tank(wide, tall, material, uniforms) {
  const page = () => {
    const target = new THREE.WebGLRenderTarget(wide,tall,{type:THREE.HalfFloatType,depthBuffer:false})
    target.texture.minFilter = target.texture.magFilter = THREE.LinearFilter
    target.scissorTest = true
    return target
  }
  let old = page(), fresh = page(), empty = true
  const scene = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  quad.frustumCulled = false
  scene.add(quad)
  return {
    get map() { return old.texture },
    clear() { for (const thing of [old,fresh,material,quad.geometry]) thing.dispose() },
    // The part to draw, in pixels.
    step(renderer, x, y, w, h) {
      const target = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate
      renderer.shadowMap.autoUpdate = false
      if (empty) for (const page of [old,fresh]) { page.scissor.set(0,0,wide,tall); renderer.setRenderTarget(page); renderer.clear() }
      empty = false
      // The other renderer counts from the top.
      for (const page of [old,fresh]) page.scissor.set(x,renderer.isWebGPURenderer ? tall-y-h : y,w,h)
      uniforms.was.value = old.texture
      renderer.setRenderTarget(fresh)
      renderer.render(scene,flat)
      renderer.setRenderTarget(target)
      renderer.shadowMap.autoUpdate = shadows
      ;[old,fresh] = [fresh,old]
    }
  }
}

/* The strip itself, and the stream. `grow` says what becomes of each spot. */
export function tide({renderer, sea, shore, brook, clock, sky, sparks, coarse}, grow, cell = coarse ? .06 : .042) {
  const wide = Math.round((strip.to-strip.from)/cell), tall = Math.round(strip.along*2/cell)
  const data = new Uint16Array(rows*4), edges = new THREE.DataTexture(data,1,rows,THREE.RGBAFormat,THREE.HalfFloatType)
  edges.minFilter = edges.magFilter = THREE.LinearFilter
  const uniforms = {seaTime:{value:0}, flood, ...surge.uniforms, was:{value:null}, edges:{value:edges}, dt:{value:0}, pop:{value:0}, stands:{value:shore.stands}}
  const make = (kind, uniforms, wide, tall, span, cell, fine) => tank(wide,tall,growing(kind,grow,uniforms,{wide,tall,span,cell,fine}),uniforms)
  const pool = make('sea',uniforms,wide,tall,[strip.to-strip.from,strip.along*2],cell,1)

  const small = coarse ? .045 : .032, long = Math.round((course.to-course.from)/small), across = Math.round(course.wide*2/small)
  const {wakeMap, bores} = brook.uniforms
  const runs = {clock:{value:0}, wakeMap, bores, cloudMap:sky.cloudMap, brim:sky.brim, was:{value:null}, dt:{value:0}, pop:{value:0}}
  const bed = make('stream',runs,long,across,[course.to-course.from,course.wide*2],small,.5)

  const throws = spray({sparks,sky}), before = new Float32Array(rows).fill(NaN), half = THREE.DataUtils.toHalfFloat
  let far = 0, last = -99, seen = -99
  // Bubbles go a few at a time, so many times a second however fast it is drawn.
  const popping = (uniform, time) => {
    const next = Math.floor(time*5)
    uniform.value = next === uniform.last ? 0 : 1+next%977
    uniform.last = next
  }
  // Just chosen, or long out of sight: then it is as if it had been there all along.
  const catchUp = (gone, dt, step) => { if (gone > 1.5) for (let k = 40; k > 0; k--) step(.2,-dt-.2*(k-1)) }
  function wash(renderer, dt, middle, reach, later) {
    const from = Math.max(0,middle-reach+strip.along), to = Math.min(strip.along*2,middle+reach+strip.along)
    if (to <= from) return
    const a = Math.max(0,Math.floor(from/strip.along/2*rows)-1), b = Math.min(rows,Math.ceil(to/strip.along/2*rows)+1)
    for (let j = 0; j < rows; j++) {
      if (j < a || j >= b) { before[j] = NaN; continue }
      const edge = sea.wash(((j+.5)/rows*2-1)*strip.along,later), was = before[j]
      data[j*4] = half(edge)
      data[j*4+1] = half(was === was ? THREE.MathUtils.clamp((edge-was)/dt,-4,4) : 0)
      before[j] = edge
    }
    edges.needsUpdate = true
    uniforms.dt.value = dt
    uniforms.seaTime.value = sea.time+later
    popping(uniforms.pop,sea.time+later)
    // Further out there is only foam where a shot has been, and for a while after.
    far = surge.awake ? 12 : far-dt
    const y = Math.floor(from/cell), out = far > 0 ? wide : Math.round((4.8-strip.from)/cell)
    pool.step(renderer,0,y,out,Math.max(1,Math.min(tall,Math.ceil(to/cell))-y))
  }
  return {
    get map() { return pool.map },
    get runs() { return bed.map },
    clear() { pool.clear(); bed.clear(); edges.dispose() },
    render(renderer, dt, {z:middle}, reach) {
      const gone = sea.time-last
      last = sea.time
      if (gone > 1.5) before.fill(NaN)
      catchUp(gone,dt,(dt, later) => wash(renderer,dt,middle,reach,later))
      wash(renderer,dt,middle,reach,0)
      throws(dt,middle-reach,middle+reach,sea.time)
    },
    brook(renderer, dt, {x, z}, reach) {
      // Up on the hill nobody sees it.
      if (Math.abs(z-run(x)) > 16) return
      const from = Math.max(0,x-reach-course.from), to = Math.min(course.to-course.from,x+reach-course.from)
      if (to <= from) return
      const at = Math.floor(from/small), gone = clock.value-seen
      const go = (dt, later) => {
        runs.dt.value = dt
        runs.clock.value = clock.value+later
        popping(runs.pop,runs.clock.value)
        bed.step(renderer,at,0,Math.max(1,Math.min(long,Math.ceil(to/small))-at),across)
      }
      seen = clock.value
      catchUp(gone,dt,go)
      go(dt,0)
    }
  }
}
