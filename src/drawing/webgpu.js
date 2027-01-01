import { DoubleSide, InstancedBufferGeometry, LinearSRGBColorSpace, Mesh } from 'three'
import { CanvasTarget, NodeMaterial, WebGPURenderer } from 'three/webgpu'
import { Fn, pointUV, positionLocal, screenSize, shadow, varyingProperty, vec2, vertexIndex } from 'three/tsl'
import { wide } from './nodes.js'
import { casting } from '../shading/read.js'
import { byHand } from './shadows.js'
import { quicken } from './quick.js'
import { mend } from './mend.js'

/*
 * The world drawn by WebGPU. All of this is for what it does not have, or does another way than
 * the WebGL renderer that the rest was written for.
 */
const corner = varyingProperty('vec2','dotCorner')

// It has no points with a size. So each is a square, with whatever the point had, once for all four corners.
const squares = new WeakMap(), widened = new WeakMap()
function widen(old) {
  if (widened.has(old)) return widened.get(old)
  const {vertexNode, fragmentNode} = old
  const material = new NodeMaterial()
  material.copy(old)
  Object.assign(material,{fragmentNode,fog:false,side:DoubleSide,forceSinglePass:true,vertexNode:Fn(() => {
    const at = vertexNode.toVar(), here = vec2(vertexIndex.mod(2),vertexIndex.div(2)).toVar()
    corner.assign(here)
    at.xy.addAssign(here.mul(2).sub(1).mul(wide).div(screenSize).mul(at.w))
    return at
  })()})
  widened.set(old,material)
  old.addEventListener('dispose',() => { material.dispose(); widened.delete(old) })
  return material
}
function square(points) {
  let made = squares.get(points)
  if (made) return made
  const from = points.geometry, geometry = new InstancedBufferGeometry()
  for (const [name,attribute] of Object.entries(from.attributes)) geometry.setAttribute(name,Object.assign(attribute,{isInstancedBufferAttribute:true,meshPerAttribute:1}))
  geometry.setIndex([0,1,2,2,1,3])
  Object.defineProperty(geometry,'instanceCount',{get:() => Math.min(from.drawRange.count,from.attributes.position.count),set() {}})
  made = new Mesh(geometry)
  made.frustumCulled = false
  made.matrixWorld = points.matrixWorld
  squares.set(points,made)
  return made
}
pointUV.generate = builder => corner.build(builder)

// Names that things have in our shaders and may not have in WebGPU's.
const reserved = /\b(abstract|active|as|async|attribute|auto|await|become|cast|catch|class|common|compile|demote|do|enum|explicit|export|extends|extern|external|filter|final|finally|friend|from|get|goto|half|handle|impl|implements|import|inline|instanceof|interface|layout|lowp|macro|match|meta|mod|module|move|mut|namespace|new|nil|noexcept|null|of|operator|package|partition|pass|patch|precise|precision|protected|pub|public|ref|register|resource|self|set|shared|sizeof|smooth|static|super|target|template|this|throw|trait|try|type|typedef|typeof|union|unsafe|use|using|varying|virtual|volatile|where|with|writeonly|yield)\b/g

// Three writes a table of numbers out wherever it is looked at, on every round of a loop.
const table = /array< ((?:vec[234]<)?[fiu]32>?), (\d+) >\( ((?:vec[234]<[fiu]32>\( [-\d., eu]+ \)|[-\d.eu]+)(?:, (?:vec[234]<[fiu]32>\( [-\d., eu]+ \)|[-\d.eu]+))*) \)/g
function tabled(shader) {
  const known = new Map()
  const text = shader.replace(table,all => { if (!known.has(all)) known.set(all,`table${known.size}`); return known.get(all) })
  return text+[...known].map(([numbers,name]) => `\nconst ${name} = ${numbers};`).join('')
}

export async function webgpu() {
  const renderer = new WebGPURenderer({antialias:false,depth:false})
  // Our own last pass turns the colors into what a screen wants.
  renderer.outputColorSpace = LinearSRGBColorSpace
  // The first few say it all.
  const wrong = window.wrong = []
  await renderer.init()
  // Three would go on with WebGL by itself. We have a better one for that, see renderer.js.
  if (!renderer.backend.isWebGPUBackend) { renderer.dispose(); throw new Error('no WebGPU after all') }
  // The graphics card can be taken away, run full, or not take a shader of ours. The page then starts
  // over with WebGL, and stays with it for this visit.
  let leaving = false
  const leave = () => {
    if (leaving) return
    leaving = true
    try { sessionStorage.setItem('lost','1') } catch {}
    location.reload()
  }
  const lost = renderer.onDeviceLost
  renderer.onDeviceLost = info => { lost.call(renderer,info); leave() }
  renderer.backend.device.onuncapturederror = ({error}) => { if (error instanceof GPUOutOfMemoryError) leave(); if (wrong.length < 20) { wrong.push(error.message); console.error(error.message) } }

  // Like the other renderer: into `given`, from the bottom row up.
  const read = renderer.readRenderTargetPixelsAsync
  Object.assign(renderer,{async readRenderTargetPixelsAsync(target, x, y, w, h, given) {
    const rows = await read.call(renderer,target,x,target.height-y-h,w,h), row = rows.length/h
    for (let i = 0; i < h; i++) given.set(rows.subarray(i*row,(i+1)*row),(h-1-i)*row)
    return given
  }})

  // It would draw solid things by how near they are and nothing else. By material first is
  // cheaper, and what the other renderer does. The ground still goes last.
  renderer.setOpaqueSort((a, b) => a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder || a.material.id-b.material.id || a.z-b.z || a.id-b.id)

  // Here every light has its own say in whether its shadows are drawn again. And they would be drawn
  // when the first thing asks for them, in the middle of the picture, which a phone then has to put away
  // and fetch again. So it is asked for them before.
  let sun = null, shade = null
  Object.defineProperty(renderer.shadowMap,'autoUpdate',{get:() => sun?.shadow.autoUpdate ?? true,set(value) { if (sun) sun.shadow.autoUpdate = value }})
  // For whoever draws several pictures in one go: shadows are only drawn once in each.
  renderer.next = () => renderer._animation.updateFrame()
  renderer.shine = (scene, light) => {
    sun = light
    sun.shadow.shadowNode = shade = shadow(sun)
    // Somewhere to leave them out, as with the other renderer.
    const cast = shade.updateShadow
    renderer.shadowMap.render = frame => cast.call(shade,frame)
    shade.updateShadow = frame => renderer.shadowMap.render(frame)
    // Three wants the card to compare. Where we do that ourselves, see shadows.js, WebGL then draws nothing at all.
    const make = shade.setupRenderTarget
    if (byHand) shade.setupRenderTarget = function (...all) {
      const made = make.apply(this,all)
      made.depthTexture.compareFunction = null
      return made
    }
    // Ground and grass see first to what of them is in the picture. To them the shadows are one as well.
    const before = scene.onBeforeRender
    scene.onBeforeRender = (_, __, camera, target) => {
      if (camera === sun.shadow.camera) return
      before(renderer,scene,camera,target)
      if (shade.shadowMap) shade.updateBefore(Object.assign(renderer._nodes.nodeFrame,{renderer,scene,camera}))
    }
  }

  const draw = renderer.renderObject
  renderer.renderObject = function (object, scene, camera, geometry, material, group, lights, clipping, pass) {
    const before = casting.on
    casting.on = !!scene.overrideMaterial?.isShadowPassMaterial
    show.call(this,object,scene,camera,geometry,material,group,lights,clipping,pass)
    casting.on = before
  }
  function show(object, scene, camera, geometry, material, group, lights, clipping, pass) {
    if (object.unseen === camera) return
    if (made && !another(object,material,group)) return
    // Shadows are cast from where a thing stands still, unless it has a material of its own for that.
    if (casting.on && !material.castShadowPositionNode && material.positionNode && !object.customDepthMaterial) material.castShadowPositionNode = positionLocal
    if (!object.isPoints) return draw.call(this,object,scene,camera,geometry,material,group,lights,clipping,pass)
    const stand = square(object)
    object.onBeforeRender(this,scene,camera,geometry,material,group)
    if (stand.geometry.instanceCount) draw.call(this,stand,scene,camera,stand.geometry,widen(material),group,lights,clipping,pass)
  }

  // Three settles by the camera of that moment which way one looks at things. The same shader is for both ways.
  const {backend} = renderer, make = backend.createNodeBuilder
  backend.createNodeBuilder = function (...all) {
    const builder = make.apply(this,all)
    let camera = null
    Object.defineProperty(builder,'camera',{get:() => camera,set(value) { camera = value && Object.create(value,{isOrthographicCamera:{value:false}}) }})
    // Ours are also compared inside branches, and in vertex shaders, where only the plain way is allowed.
    builder.generateTextureCompare = (_, name, at, depth) => `textureSampleCompareLevel( ${name}, ${name}_sampler, ${at}, ${depth} )`
    const build = builder.build
    builder.build = function (...how) {
      const built = build.apply(this,how)
      if (!this.vertexShader) return built
      for (const stage of ['vertexShader','fragmentShader']) this[stage] = tabled(this[stage].replace(reserved,'$&_'))
      const matrix = this.vertexShader.match(/\w+\.cameraProjectionMatrix/)?.[0] ?? 'cameraProjectionMatrix'
      if (this.vertexShader.includes('v_positionViewDirection = ')) this.vertexShader = mend(this.vertexShader,/(v_positionViewDirection = )([^;]+);/,(_, to, sum) => `${to}select( ${sum}, vec3<f32>( 0., 0., 1. ), ${matrix}[ 2 ][ 3 ] == 0. );`)
      if (import.meta.env.DEV) for (const stage of ['vertexShader','fragmentShader']) {
        const text = this[stage]
        // It often has none, so this can only be asked of what comes out.
        if (/array< (vec[234]<)?[fiu]32>?, \d+ >\( (vec[234]<[fiu]32>\( )?[-\d.]+/.test(text.replace(/\nconst table\d+ = .*/g,''))) console.error('webgpu.js: a table of numbers is still written out where it is read')
      }
      return built
    }
    return builder
  }
  const begins = further(backend)
  quicken(renderer,begins)

  // Whatever `draw` draws with is asked for all at once and built beside each other, and the page goes
  // on meanwhile. What is not there yet is left out of the picture. `compileAsync` would only see to
  // what is in the picture, and not to its shadows or to what is done to it afterwards.
  const pipelines = renderer._pipelines, get = pipelines.getForRender
  // Which things of a picture have had their turn already, if it is made in pieces, and whether any have not.
  const spell = 50
  let made = null, until = 0, left = false
  function another(object, material, group) {
    const what = [object.id,material.id,renderer._currentRenderContext.id,group?.materialIndex].join()
    if (made.has(what)) return false
    // The time runs from the first new one on, or a slow phone might never get to any.
    until ||= performance.now()+spell
    if (performance.now() > until) return !(left = true)
    return !!made.add(what)
  }
  // Three throws away what nothing uses just then, and going into his eyes and out again would build it anew
  // each time. There are only so many: they go by their text.
  pipelines._releasePipeline = pipelines._releaseProgram = () => {}
  let coming = null
  pipelines.getForRender = function (thing, promises = coming) { return get.call(this,thing,promises) }
  const whole = () => { for (const one of pipelines.caches.values()) if (backend.get(one).error) leave() }
  renderer.ahead = (draw, told) => {
    const waiting = coming = []
    try { draw() } finally { coming = null }
    let done = 0
    if (told) for (const one of waiting) one.then(() => told(++done/waiting.length))
    return Promise.all(waiting).then(whole)
  }
  /* The same in pieces of `spell` milliseconds, with the page getting its turn in between. Three writes the
     shaders in the page itself, and for a whole picture that is most of a second on a phone. So it is drawn
     again and again, each time only some of what was not in it yet. `told` hears how far it is, out of at
     least so `many`: at first there is little to wait for, and that would look like nearly done.
     None of it goes on the page itself, where nobody sees it yet: whenever something is drawn there, the
     page in Safari waits for the card, and that has all the shaders to build first. */
  renderer.piecemeal = async (draw, told, many) => {
    const had = new Set(), all = [], page = renderer.getCanvasTarget(), aside = new CanvasTarget(new OffscreenCanvas(1,1))
    const {width,height} = page.domElement
    aside.setSize(width,height,false)
    let asked = 0, done = 0, still = 0
    // Shadows are only in every other picture, so one with nothing new in it does not say much.
    for (; still < 2; still = left ? 0 : still+1) {
      await new Promise(done => setTimeout(done))
      renderer.next()
      const waiting = coming = []
      made = had
      until = 0
      left = false
      renderer.setCanvasTarget(aside)
      try { draw() } finally { coming = made = null; renderer.setCanvasTarget(page) }
      asked += waiting.length
      for (const one of waiting) one.then(() => { done++; told(done/(still < 2 ? Math.max(many,asked) : asked)) })
      all.push(...waiting)
    }
    await Promise.all(all)
    aside.dispose()
    whole()
  }
  return renderer
}

/* Beds of grass and tiles of ground lie one after the other in the same list. WebGPU does not allow a
   thing to begin that far into it. It wants to be told from which one on to draw, and then all of them
   share one pipeline. */
const nowhere = [0,0]
function further(backend) {
  const {attributeUtils, draw} = backend, layout = attributeUtils.getVertexBufferLayout, begins = new WeakMap()
  attributeUtils.getVertexBufferLayout = function (thing) {
    const buffers = layout.call(this,thing), begin = [0,0]
    for (const {attributes, arrayStride, stepMode} of buffers) for (const part of attributes) if (part.offset >= arrayStride) {
      begin[stepMode === 'instance' ? 1 : 0] = Math.floor(part.offset/arrayStride)
      part.offset %= arrayStride
    }
    begins.set(thing.geometry,begin)
    return buffers
  }
  let [vertex, instance] = nowhere
  const beginOf = thing => {
    if (!begins.has(thing.geometry)) attributeUtils.getVertexBufferLayout(thing)
    return begins.get(thing.geometry)
  }
  backend.draw = function (thing, info) {
    [vertex,instance] = beginOf(thing)
    draw.call(this,thing,info);
    [vertex,instance] = nowhere
  }
  const {prototype} = GPURenderPassEncoder, {drawIndexed} = prototype
  prototype.drawIndexed = function (count, instances, first, base = 0, from = 0) { drawIndexed.call(this,count,instances,first,base+vertex,from+instance) }
  return beginOf
}
