import { DoubleSide, InstancedBufferGeometry, LinearSRGBColorSpace, Mesh } from 'three'
import { NodeMaterial, WebGPURenderer } from 'three/webgpu'
import { Fn, pointUV, screenSize, varyingProperty, vec2, vertexIndex } from 'three/tsl'
import { wide } from './nodes.js'
import { shadowType } from './shadows.js'

/*
 * Trial: the same world drawn by WebGPU, with `?webgpu`, or by the same renderer over WebGL, with
 * `?webgpu=gl`. It only knows shaders made of nodes. What has none yet is left out, and says so in
 * `window.left`. The rest of this is for what WebGPU does not have, or does another way.
 */
const corner = varyingProperty('vec2','dotCorner')

// It has no points with a size. So each is a square, with whatever the point had, once for all four corners.
const squares = new WeakMap(), widened = new WeakMap()
function widen(old) {
  if (widened.has(old)) return widened.get(old)
  const material = new NodeMaterial()
  material.copy(old)
  Object.assign(material,{fragmentNode:old.fragmentNode,fog:false,side:DoubleSide,forceSinglePass:true,vertexNode:Fn(() => {
    const at = old.vertexNode.toVar(), here = vec2(vertexIndex.mod(2),vertexIndex.div(2)).toVar()
    corner.assign(here)
    at.xy.addAssign(here.mul(2).sub(1).mul(wide).div(screenSize).mul(at.w))
    return at
  })()})
  widened.set(old,material)
  // Its two ways of being seen, see inside.js.
  old.addEventListener('dispose',() => widened.delete(old))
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
const reserved = /\b(abstract|active|as|async|attribute|auto|await|become|cast|catch|centroid|class|common|compile|demote|do|enum|explicit|export|extends|extern|external|filter|final|finally|friend|from|get|goto|half|handle|impl|implements|import|inline|instanceof|interface|layout|lowp|macro|match|meta|mod|module|move|mut|namespace|new|nil|noexcept|null|of|operator|package|partition|pass|patch|precise|precision|protected|pub|public|ref|register|resource|self|set|shared|sizeof|smooth|static|super|target|template|this|throw|trait|try|type|typedef|typeof|union|unsafe|use|using|varying|virtual|volatile|where|with|writeonly|yield)\b/g

/* A shader for WebGL, or a change to one of three's. */
const foreign = material => material.isShaderMaterial || !material.isNodeMaterial && Object.hasOwn(material,'onBeforeCompile')

export async function webgpu(over) {
  const renderer = new WebGPURenderer({antialias:false,forceWebGL:over})
  // Our own last pass turns the colors into what a screen wants.
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = shadowType
  const wrong = window.wrong = []
  await renderer.init()
  over = !renderer.backend.isWebGPUBackend
  if (renderer.backend.device) renderer.backend.device.onuncapturederror = ({error}) => { wrong.push(error.message); console.error(error.message) }

  // Like the other renderer: into `given`, from the bottom row up.
  const read = renderer.readRenderTargetPixelsAsync
  Object.assign(renderer,{async readRenderTargetPixelsAsync(target, x, y, w, h, given) {
    const rows = await read.call(renderer,target,x,over ? y : target.height-y-h,w,h), row = rows.length/h
    for (let i = 0; i < h; i++) given.set(rows.subarray(i*row,(i+1)*row),(over ? i : h-1-i)*row)
    return given
  }})

  // Here every light has its own say in whether its shadows are drawn again.
  const shades = renderer.shades = []
  let always = true
  Object.defineProperty(renderer.shadowMap,'autoUpdate',{get:() => always,set(value) { always = value; for (const shade of shades) shade.autoUpdate = value }})

  const left = window.left = new Map(), draw = renderer.renderObject
  renderer.renderObject = function (object, scene, camera, geometry, material, group, ...more) {
    if (foreign(material)) { if (!left.has(material)) left.set(material,object); return }
    if (!object.isPoints) return draw.call(this,object,scene,camera,geometry,material,group,...more)
    const stand = square(object)
    object.onBeforeRender(this,scene,camera,geometry,material,group)
    if (stand.geometry.instanceCount) draw.call(this,stand,scene,camera,stand.geometry,widen(material),group,...more)
  }

  // Three settles by the camera of that moment which way one looks at things. The same shader is for both ways.
  const {backend} = renderer, make = backend.createNodeBuilder
  backend.createNodeBuilder = function (...all) {
    const builder = make.apply(this,all)
    let camera = null
    Object.defineProperty(builder,'camera',{get:() => camera,set(value) { camera = value && Object.create(value,{isOrthographicCamera:{value:false}}) }})
    // Ours are also compared inside branches, and in vertex shaders, where only the plain way is allowed.
    if (!over) builder.generateTextureCompare = (_, name, at, depth) => `textureSampleCompareLevel( ${name}, ${name}_sampler, ${at}, ${depth} )`
    const build = builder.build
    builder.build = function (...how) {
      const built = build.apply(this,how)
      if (!this.vertexShader) return built
      if (!over) for (const stage of ['vertexShader','fragmentShader']) this[stage] = this[stage].replace(reserved,'$&_')
      const matrix = this.vertexShader.match(/\w+\.cameraProjectionMatrix/)?.[0] ?? 'cameraProjectionMatrix'
      this.vertexShader = this.vertexShader.replace(/(v_positionViewDirection = )([^;]+);/,(_, to, sum) => over ? `${to}${matrix}[ 2 ][ 3 ] == 0. ? vec3( 0., 0., 1. ) : ${sum};` : `${to}select( ${sum}, vec3<f32>( 0., 0., 1. ), ${matrix}[ 2 ][ 3 ] == 0. );`)
      return built
    }
    return builder
  }
  return renderer
}
