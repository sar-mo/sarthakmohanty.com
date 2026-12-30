import { DoubleSide, InstancedBufferGeometry, LinearSRGBColorSpace, Mesh } from 'three'
import { NodeMaterial, WebGPURenderer } from 'three/webgpu'
import { Fn, pointUV, positionLocal, screenSize, shadow, varyingProperty, vec2, vertexIndex } from 'three/tsl'
import { tabled as listed, wide } from './nodes.js'
import { casting } from '../shading/read.js'
import { byHand, shadowType } from './shadows.js'
import { quicken } from './quick.js'

/*
 * Trial: the same world drawn by WebGPU, with `?webgpu`, or by the same renderer over WebGL, with
 * `?webgpu=gl`. It only knows shaders made of nodes. What has none yet is left out, and says so in
 * `window.left`. The rest of this is for what WebGPU does not have, or does another way.
 */
const corner = varyingProperty('vec2','dotCorner')

// It has no points with a size. So each is a square, with whatever the point had, once for all four corners.
const squares = new WeakMap(), widened = new WeakMap()
function widen(old) {
  // One for each way of being seen, see inside.js.
  const looks = widened.get(old) ?? new Map(), {vertexNode, fragmentNode} = old
  if (looks.has(fragmentNode)) return looks.get(fragmentNode)
  if (!looks.size) old.addEventListener('dispose',() => { for (const one of looks.values()) one.dispose(); widened.delete(old) })
  const material = new NodeMaterial()
  material.copy(old)
  Object.assign(material,{fragmentNode,fog:false,side:DoubleSide,forceSinglePass:true,vertexNode:Fn(() => {
    const at = vertexNode.toVar(), here = vec2(vertexIndex.mod(2),vertexIndex.div(2)).toVar()
    corner.assign(here)
    at.xy.addAssign(here.mul(2).sub(1).mul(wide).div(screenSize).mul(at.w))
    return at
  })()})
  widened.set(old,looks.set(fragmentNode,material))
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

// Three writes a table of numbers out wherever it is looked at, on every round of a loop. See nodes.js.
const table = /array< ((?:vec[234]<)?[fiu]32>?), (\d+) >\( ((?:vec[234]<[fiu]32>\( [-\d., eu]+ \)|[-\d.eu]+)(?:, (?:vec[234]<[fiu]32>\( [-\d., eu]+ \)|[-\d.eu]+))*) \)/g
function tabled(shader) {
  const known = new Map()
  const text = shader.replace(table,all => { if (!known.has(all)) known.set(all,`table${known.size}`); return known.get(all) })
  return text+[...known].map(([numbers,name]) => `\nconst ${name} = ${numbers};`).join('')
}

/* A shader for WebGL, or a change to one of three's. */
const foreign = material => material.isShaderMaterial || !material.isNodeMaterial && Object.hasOwn(material,'onBeforeCompile')

export async function webgpu(over) {
  const renderer = new WebGPURenderer({antialias:false,depth:false,forceWebGL:over})
  // Our own last pass turns the colors into what a screen wants.
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = shadowType
  // The first few say it all.
  const wrong = window.wrong = []
  await renderer.init()
  over = !renderer.backend.isWebGPUBackend
  // The graphics card can be taken away, run full, or not take a shader of ours. The page then starts
  // over with WebGL, and stays with it for this visit.
  let leaving = false
  const leave = () => {
    if (leaving) return
    leaving = true
    try { sessionStorage.setItem('lost','1') } catch {}
    const there = new URL(location.href)
    for (const name of ['webgpu','tsl']) there.searchParams.delete(name)
    history.replaceState(null,'',there)
    location.reload()
  }
  const lost = renderer.onDeviceLost
  renderer.onDeviceLost = info => { lost.call(renderer,info); leave() }
  if (renderer.backend.device) renderer.backend.device.onuncapturederror = ({error}) => { if (error instanceof GPUOutOfMemoryError) leave(); if (wrong.length < 20) { wrong.push(error.message); console.error(error.message) } }

  // Like the other renderer: into `given`, from the bottom row up.
  const read = renderer.readRenderTargetPixelsAsync
  Object.assign(renderer,{async readRenderTargetPixelsAsync(target, x, y, w, h, given) {
    const rows = await read.call(renderer,target,x,over ? y : target.height-y-h,w,h), row = rows.length/h
    for (let i = 0; i < h; i++) given.set(rows.subarray(i*row,(i+1)*row),(over ? i : h-1-i)*row)
    return given
  }})

  // It would draw solid things by how near they are and nothing else. Over WebGL that costs a quarter more
  // than what the other renderer does, which is by material first. The ground still goes last.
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

  const left = window.left = new Map(), draw = renderer.renderObject
  renderer.renderObject = function (object, scene, camera, geometry, material, group, lights, clipping, pass) {
    const before = casting.on
    casting.on = !!scene.overrideMaterial?.isShadowPassMaterial
    show.call(this,object,scene,camera,geometry,material,group,lights,clipping,pass)
    casting.on = before
  }
  function show(object, scene, camera, geometry, material, group, lights, clipping, pass) {
    if (object.unseen === camera) return
    if (foreign(material)) { if (!left.has(material)) left.set(material,object); return }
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
    builder.generateTextureCompare = (_, name, at, depth) => over ? `textureLod( ${name}, vec3( ${at}, ${depth} ), 0. )` : `textureSampleCompareLevel( ${name}, ${name}_sampler, ${at}, ${depth} )`
    const build = builder.build
    builder.build = function (...how) {
      const built = build.apply(this,how)
      if (!this.vertexShader) return built
      for (const stage of ['vertexShader','fragmentShader']) this[stage] = over ? listed(this[stage]) : this[stage].replace(reserved,'$&_')
      if (!over) for (const stage of ['vertexShader','fragmentShader']) this[stage] = tabled(this[stage])
      const matrix = this.vertexShader.match(/\w+\.cameraProjectionMatrix/)?.[0] ?? 'cameraProjectionMatrix'
      this.vertexShader = this.vertexShader.replace(/(v_positionViewDirection = )([^;]+);/,(_, to, sum) => over ? `${to}${matrix}[ 2 ][ 3 ] == 0. ? vec3( 0., 0., 1. ) : ${sum};` : `${to}select( ${sum}, vec3<f32>( 0., 0., 1. ), ${matrix}[ 2 ][ 3 ] == 0. );`)
      if (import.meta.env.DEV) for (const stage of ['vertexShader','fragmentShader']) {
        const text = this[stage]
        // What is put right above goes by how three writes it. When that changes nothing would say so.
        if (/v_positionViewDirection = /.test(text) && !/\[ 2 \]\[ 3 \] == 0/.test(text)) console.error('webgpu.js: the way to the eye is written in some other way now')
        if (!over && /array< (vec[234]<)?[fiu]32>?, \d+ >\( (vec[234]<[fiu]32>\( )?[-\d.]+/.test(text.replace(/\nconst table\d+ = .*/g,''))) console.error('webgpu.js: a table of numbers is still written out where it is read')
      }
      return built
    }
    return builder
  }
  const begins = over ? () => nowhere : further(backend)
  quicken(renderer,begins)

  // Whatever `draw` draws with is asked for all at once and built beside each other, and the page goes
  // on meanwhile. What is not there yet is left out of the picture. `compileAsync` would only see to
  // what is in the picture, and not to its shadows or to what is done to it afterwards.
  const pipelines = renderer._pipelines, get = pipelines.getForRender
  // Three throws away what nothing uses just then, and going into his eyes and out again would build it anew
  // each time. There are only so many: they go by their text.
  pipelines._releasePipeline = pipelines._releaseProgram = () => {}
  let coming = null
  pipelines.getForRender = function (thing, promises = coming) { return get.call(this,thing,promises) }
  renderer.ahead = draw => {
    const waiting = coming = []
    try { draw() } finally { coming = null }
    return Promise.all(waiting).then(() => { for (const one of pipelines.caches.values()) if (renderer.backend.get(one).error) leave() })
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
  for (const {prototype} of [GPURenderPassEncoder,GPURenderBundleEncoder]) {
    const {drawIndexed} = prototype
    prototype.drawIndexed = function (count, instances, first, base = 0, from = 0) { drawIndexed.call(this,count,instances,first,base+vertex,from+instance) }
  }
  return beginOf
}
