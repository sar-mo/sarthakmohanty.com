import { WebGLNodesHandler } from 'three/addons/tsl/WebGLNodesHandler.js'
import { ShaderChunk } from 'three'
import { GLSLNodeBuilder, InterpolationSamplingMode, InterpolationSamplingType, Node, PropertyNode, ReferenceAttributeNode } from 'three/webgpu'
import { instanceColor, mat3, normalLocal, positionLocal, property, transformNormal } from 'three/tsl'

/*
 * What lets the WebGL renderer draw materials made of nodes, by three, with five things put right:
 * batches can be drawn, instanced meshes may share their geometry and their material, points have
 * a size, what is the same for a whole picture is sent once for it instead of once for every
 * thing in it, and shaders can be built ahead of time.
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

export class Nodes extends WebGLNodesHandler {
  picture = 1
  seen = null
  built = new WeakMap()
  constructor() {
    super()
    const each = this.onBeforeRenderCallback, handler = this
    this.onBeforeRenderCallback = function (renderer, scene, camera, geometry, object) {
      if (camera !== handler.seen) { handler.seen = camera; handler.picture++ }
      each.call(this,renderer,scene,camera,geometry,object)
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
    if (!globalThis.untabled) for (const part of ['vertexShader','fragmentShader']) builder[part] = tabled(builder[part])
    this.updateShaderParameters(builder,parameters)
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
    super.onUpdateProgram(material,program,kept)
  }
  collectUniformsGroups(builder) {
    const groups = super.collectUniformsGroups(builder)
    for (const group of groups) {
      const all = group.uniforms
      if (group.name !== 'render' && !all.every(({groupNode}) => groupNode?.name === 'render')) continue
      let sent = 0
      // Whoever asks before it has a size is only measuring it.
      Object.defineProperty(group,'uniforms',{get:() => {
        if (group.__size === undefined) return all
        if (sent === this.picture) return []
        sent = this.picture
        return all
      }})
    }
    return groups
  }
}
