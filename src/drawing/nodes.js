import { WebGLNodesHandler } from 'three/addons/tsl/WebGLNodesHandler.js'
import { ShaderChunk } from 'three'
import { GLSLNodeBuilder, InterpolationSamplingMode, InterpolationSamplingType, MeshStandardNodeMaterial, Node, PhysicalLightingModel, PropertyNode, ReferenceAttributeNode } from 'three/webgpu'
import { instanceColor, mat3, modelWorldMatrix, normalLocal, positionLocal, property, transformNormal } from 'three/tsl'

/*
 * What lets the WebGL renderer draw materials made of nodes, by three, with five things put right:
 * batches can be drawn, instanced meshes may share their geometry and their material, points have
 * a size, numbers are sent the way they are for GLSL instead of all of them again for every
 * thing there is, and shaders can be built ahead of time.
 */
// An attribute the mesh has, and not its geometry. The renderer looks for these two by name.
class Held extends Node {
  constructor(name, type, at = name) { super(type); this.name = name; this.own = new ReferenceAttributeNode(at,type) }
  // The other renderer, see webgpu.js, has a word of its own for them.
  setup(builder) { return builder instanceof Builder ? null : this.own }
  generate(builder) { return builder instanceof Builder ? builder.getAttribute(this.name,this.nodeType).name : this.own.build(builder,this.nodeType) }
}
const placing = new Held('instanceMatrix','mat4'), dyeing = new Held('instanceColor','vec3')
/* Where this one of many is put. Only in the vertex shader. */
export const instanceMatrix = placing
/* The same for one that the geometry has: WebGPU has no attributes that large. */
export const matrixOf = name => new Held(name,'mat4',`geometry.attributes.${name}`)
// For a batch the renderer has the places and colors in textures, and three's own GLSL to read them.
class Said extends Node {
  constructor(code, type) { super(type); this.code = code }
  generate() { return this.code }
}
const batched = new Said('getBatchingMatrix( getIndirectIndex( gl_DrawID ) )','mat4'), batchDye = new Said('getBatchingColor( getIndirectIndex( gl_DrawID ) ).rgb','vec3')
// Where there is no such thing, webgpu.js reads it from here.
export const wide = property('float','dotWide')
/* gl_PointSize, for a vertex shader to assign. */
class PointSize extends Node {
  constructor() { super('float') }
  setup(builder) { return builder instanceof Builder ? null : wide }
  generate(builder) { return builder instanceof Builder ? 'gl_PointSize' : wide.build(builder) }
}
export const pointSize = new PointSize()
/* `centroid varying`: read where the thing really is, and not in the middle of a pixel that it only touches. */
class Centroid extends PropertyNode {
  constructor(type, name) { super(type,name,true) }
  generate(builder) {
    builder.getVaryingFromNode(this,this.name,this.nodeType,InterpolationSamplingType.PERSPECTIVE,InterpolationSamplingMode.CENTROID)
    return super.generate(builder)
  }
}
export const centroid = (type, name) => new Centroid(type,name)

/* Three works out at every pixel how much light the corners of a thing keep out, even if nothing says
   anything about corners. The answer is then always all of it. Its GLSL does not ask either. */
class Light extends PhysicalLightingModel {
  ambientOcclusion(builder) { if (builder.material.aoNode || builder.material.aoMap) super.ambientOcclusion(builder) }
}
MeshStandardNodeMaterial.prototype.setupLightingModel = () => new Light()

const number = ({type}) => !/texture/i.test(type)
// Under these names the renderer sends them by itself.
const sentAnyway = node => node === modelWorldMatrix.uniformNode ? 'modelMatrix' : {cameraProjectionMatrix:'projectionMatrix',cameraViewMatrix:'viewMatrix',cameraPosition:'cameraPosition'}[node.name]

class Builder extends GLSLNodeBuilder {
  addNode(node) {
    // The renderer draws the shadows itself.
    if (node.isShadowNode) {
      node.setupRenderTarget = shadow => ({shadowMap:shadow.map,depthTexture:shadow.map.depthTexture})
      node.updateBefore = () => {}
    }
    super.addNode(node)
  }
  // For shade on something while it is still being put in place, three has no word for that.
  generateTextureCompare(map, name, at, depth, ...more) {
    return this.shaderStage === 'vertex' ? `textureLod( ${name}, vec3( ${at}, ${depth} ), 0. )` : super.generateTextureCompare(map,name,at,depth,...more)
  }
  // Numbers are plain uniforms, as in GLSL. Three would keep them in buffers, and write into those
  // between any two things it draws.
  getUniforms(stage) {
    const all = this.uniforms[stage]
    this.uniforms[stage] = all.filter(one => !number(one))
    const pictures = super.getUniforms(stage)
    this.uniforms[stage] = all
    return all.filter(number).map(({name, type, node}) => type === 'buffer' ? `uniform ${this.getType(node.bufferType)} ${name}[${node.bufferCount}];\n` : `uniform ${this.getVectorType(type)} ${name};\n`).join('')+pictures
  }
  getUniformFromNode(node, type, stage, name) { return super.getUniformFromNode(node,type,stage,sentAnyway(node) ?? name) }
  // A matrix takes up four places, and three counts one. The driver can count for itself.
  getAttributes(stage) { return super.getAttributes(stage).replace(/layout\( location = \d+ \) /g,'') }
}

/* Three writes a table of numbers out again wherever it is looked at, on every round of a loop. Here
   each is there once, as the constant it is. */
const table = /(\w+)\[ (\d+) \]\( ((?:[^()a-z]|[iu]?vec[234]\( [-\d., eu]+ \))+) \)/g
export function tabled(shader) {
  const known = new Map()
  const named = (all, type, many, numbers) => {
    if (!known.has(all)) known.set(all,`const ${type} table${known.size}[${many}] = ${type}[${many}]( ${numbers} );`)
    return `table${[...known.keys()].indexOf(all)}`
  }
  const parts = shader.replace(table,named).split('\n}\n').map(part => {
    // Then what only passes on the name of one can go.
    for (const [line,name,which] of [...part.matchAll(/\n[ \t]*\w+\[ \d+ \] (nodeConst\d+) = (table\d+);/g)]) part = part.replace(line,'').replace(new RegExp(`\\b${name}\\b`,'g'),which)
    return part
  })
  return parts.join('\n}\n').replace('\n// codes',() => `\n// tables\n${[...known.values()].join('\n')}\n// codes`)
}

/* What goes from corners to pixels costs for every blade of grass. Three sends the way one looks
   although it is there in the position, and all of the position where only the depth is asked for. */
const looking = 'v_positionViewDirection', standing = 'v_positionView'
function sparing(corner, pixel) {
  if (pixel.includes(`in vec3 ${looking};`) && pixel.includes(`in vec3 ${standing};`)) {
    corner = corner.replace(`out vec3 ${looking};`,`vec3 ${looking};`)
    pixel = pixel.replace(`in vec3 ${looking};`,/uniform mat4 projectionMatrix;/.test(pixel) ? '' : 'uniform mat4 projectionMatrix;')
      .replace(new RegExp(`\\b${looking}\\b`,'g'),`( projectionMatrix[2][3] == 0. ? vec3(0.,0.,1.) : - ${standing} )`)
  }
  const [, ...uses] = pixel.split(new RegExp(`\\b${standing}\\b`))
  if (uses.length > 1 && uses.slice(1).every(rest => /^\.z\b/.test(rest))) {
    corner = corner.replace(`out vec3 ${standing};`,`vec3 ${standing};\nout float v_far;`).replace('\tgl_Position =',`\tv_far = ${standing}.z;\n$&`)
    pixel = pixel.replace(`in vec3 ${standing};`,'in float v_far;').replaceAll(`${standing}.z`,'v_far')
  }
  return [corner,pixel]
}

class Asked {
  constructor(ask) { this.ask = ask }
  get value() { return this.ask() }
}

export class Nodes extends WebGLNodesHandler {
  picture = 1
  seen = null
  built = new WeakMap()
  shared = new WeakMap()
  constructor() {
    super()
    const handler = this, {nodeFrame} = this
    this.onBeforeRenderCallback = function (renderer, scene, camera, geometry, object) {
      if (camera !== handler.seen) { handler.seen = camera; handler.picture++ }
      nodeFrame.camera = camera
      nodeFrame.material = this
      nodeFrame.object = object
      const one = handler.programCache.get(this)?.get(renderer.properties.get(this).currentProgram)
      if (one) {
        if (one.picture !== handler.picture) {
          one.picture = handler.picture
          for (const each of one.shared) if (each.picture !== handler.picture) { each.picture = handler.picture; each.node.update(nodeFrame) }
        }
        for (const node of one.each) node.update(nodeFrame)
      }
      if (this.shaded !== object.receiveShadow) { this.shaded = object.receiveShadow; this.needsUpdate = true }
    }
  }
  renderStart(...all) { this.picture++; super.renderStart(...all) }
  renderEnd() { this.picture++; super.renderEnd() }
  updateNodes(nodes) {
    this.nodeFrame.renderId = this.picture
    for (const node of nodes) this.nodeFrame.updateNode(node)
  }
  build(material, object, parameters) {
    const {nodeFrame, renderer} = this, {camera, sceneContext} = this.renderStack.at(-1), many = object.isInstancedMesh, batch = object.isBatchedMesh, colors = !!(object.instanceColor || object._colorsTexture)
    Object.assign(nodeFrame,{material,object})
    // Three would tie it to the matrices of this one mesh, so it is not to know.
    const builder = new Builder(many || batch ? Object.create(object,{isInstancedMesh:{value:false},isBatchedMesh:{value:false},instanceColor:{value:colors}}) : object,renderer)
    const {scene, fogNode, environmentNode, lightsNode} = sceneContext
    // Three would settle now, by this camera, which way one looks at it. But the same shader is for
    // looking from above and out of his eyes. So it is told of the second kind, and asks in the end.
    const either = Object.create(camera,{isOrthographicCamera:{value:false}})
    Object.assign(builder,{scene,camera:either,material,fogNode,environmentNode,lightsNode})
    builder.context.getOutput = node => this.getOutputCallback(node,parameters)
    if (many || batch) material.setupPosition = function (builder) {
      const place = many ? placing : batched.toVar()
      positionLocal.assign(place.mul(positionLocal).xyz)
      if (builder.hasGeometryAttribute('normal')) normalLocal.assign(transformNormal(normalLocal,mat3(place)))
      if (colors) instanceColor.assign(many ? dyeing : batchDye)
      return Object.getPrototypeOf(this).setupPosition.call(this,builder)
    }
    builder.build()
    if (many || batch) delete material.setupPosition
    if (batch) builder.vertexShader = builder.vertexShader.replace('#version 300 es',`#extension GL_ANGLE_multi_draw : enable\n#define USE_BATCHING\n${colors ? '#define USE_BATCHING_COLOR' : ''}`)
      .replace('void main() {',() => ShaderChunk.batching_pars_vertex+'\nvoid main() {')
    // Three makes every point one pixel wide at the end, after whatever was said before.
    if (builder.vertexShader.split('gl_PointSize').length > 2) builder.vertexShader = builder.vertexShader.replace('gl_PointSize = 1.0;','')
    builder.vertexShader = builder.vertexShader.replace(/(\tv_positionViewDirection = )([^;]+);/,'$1projectionMatrix[2][3] == 0. ? vec3(0.,0.,1.) : $2;')
    for (const part of ['vertexShader','fragmentShader']) builder[part] = tabled(builder[part]);
    [builder.vertexShader,builder.fragmentShader] = sparing(builder.vertexShader,builder.fragmentShader)
    this.updateShaderParameters(builder,parameters)
    for (const name of ['modelMatrix','projectionMatrix','viewMatrix','cameraPosition']) delete parameters.uniforms[name]
    if (builder.bufferAttributes.length) this.updateGeometryAttributes(builder,object.geometry)
    Object.assign(nodeFrame,{material,object})
    material._latestBuilder = builder
    const {programs} = renderer.properties.get(material)
    if (!this.built.has(programs)) this.built.set(programs,[])
    this.built.get(programs).push({builder,uniforms:parameters.uniforms})
    material.addEventListener('dispose',this.onDisposeMaterialCallback)
    this.updateNodes(builder.updateNodes)
  }
  // Three takes it that what is drawn first was also built last. What is only built, to have it ready,
  // would then be drawn with the numbers of another. Programs are kept in the order they were built in.
  onUpdateProgram(material, program, kept) {
    if (!this.programCache.get(material)?.has(program)) {
      const {builder, uniforms} = this.built.get(kept.programs)[[...kept.programs.values()].indexOf(program)]
      material._latestBuilder = builder
      kept.uniforms = uniforms
    }
    const known = this.programCache.get(material)?.has(program)
    super.onUpdateProgram(material,program,kept)
    if (!known) this.sort(material,program,this.programCache.get(material).get(program),kept)
  }
  /* What of it is the same for the whole picture, what for the material, and what for each thing. */
  sort(material, program, one, kept) {
    const {uniforms, updateNodes} = one, {map} = program.getUniforms(), {gl} = this.renderer.backend, {vertex, fragment} = material._latestBuilder.uniforms
    const numbers = [...vertex,...fragment].filter(number), used = numbers.filter(({name}) => map[name] && uniforms[name])
    const read = new Set(used.map(({node}) => node)), maps = updateNodes.concat([...vertex,...fragment].map(({node}) => node)).filter(node => node.isTextureNode)
    // Three also works out what the shader then never asks for.
    const wanted = updateNodes.filter(node => !node.isUniformGroup && !sentAnyway(node) && node !== modelWorldMatrix && (!node.isUniformNode || node.isTextureNode || read.has(node)))
    // Which way up a picture lies, and where it is put.
    const ofPicture = node => maps.some(map => map.getBase()._flipYUniform === node || map.value?.matrix === node.value)
    const ofMaterial = wanted.filter(from => from.isMaterialReferenceNode && !from.node.isTextureNode)
    // Not of anything that is drawn, but of the sun's shadow, say.
    const still = wanted.filter(node => node.updateType !== 'object' || node.object || ofPicture(node))
    one.shared = still.map(node => { if (!this.shared.has(node)) this.shared.set(node,{node,picture:0}); return this.shared.get(node) })
    one.each = wanted.filter(node => !ofMaterial.includes(node) && !still.includes(node))
    // To the renderer a node is a large thing to look into, so it gets something small that asks.
    // What `live` and `map` read is there already, the way it is for GLSL.
    for (const name in uniforms) {
      let node = uniforms[name]
      if (!node.isNode) continue
      while (node.referenceNode) node = node.referenceNode
      // All materials have the same node for their color, so each is asked itself.
      const from = ofMaterial.find(from => from.node === node)
      uniforms[name] = node.slot ?? new Asked(from ? () => from.getValueFromReference(material) : () => node.value)
    }
    const each = used.filter(({node}) => node.own || one.each.includes(node)).map(({name, node}) => [map[name],node])
    if (!each.length) return
    kept.uniformsList = one.uniformsList = one.uniformsList.filter(slot => !each.some(([own]) => own === slot))
    // Three asks how many buffers there are once the program is in use and just before it draws:
    // the one moment to send what is different for every single thing.
    material.uniformsGroups = one.uniformsGroups = {forEach() {},get length() {
      for (const [slot, node] of each) slot.setValue(gl,node.value)
      return 0
    }}
  }
  collectUniformsGroups() { return [] }
}
