import { WebGLNodesHandler } from 'three/addons/tsl/WebGLNodesHandler.js'
import { GLSLNodeBuilder, Node } from 'three/webgpu'
import { instanceColor, mat3, normalLocal, positionLocal, transformNormal } from 'three/tsl'

/*
 * What lets the WebGL renderer draw materials made of nodes, by three, with three things put right:
 * instanced meshes may share their geometry and their material, points have a size, and what is the
 * same for a whole picture is sent once for it instead of once for every thing in it.
 */
// An attribute the mesh has, and not its geometry. The renderer looks for these two by name.
class Held extends Node {
  constructor(name, type) { super(type); this.name = name }
  generate(builder) { return builder.getAttribute(this.name,this.nodeType).name }
}
const placing = new Held('instanceMatrix','mat4'), dyeing = new Held('instanceColor','vec3')
/* Where this one of many is put. Only in the vertex shader. */
export const instanceMatrix = placing
/* gl_PointSize, for a vertex shader to assign. */
class PointSize extends Node {
  constructor() { super('float') }
  generate() { return 'gl_PointSize' }
}
export const pointSize = new PointSize()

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

export class Nodes extends WebGLNodesHandler {
  picture = 1
  seen = null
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
    const {nodeFrame, renderer} = this, {camera, sceneContext} = this.renderStack.at(-1), many = object.isInstancedMesh
    Object.assign(nodeFrame,{material,object})
    // Three would tie it to the matrices of this one mesh, so it is not to know.
    const builder = new Builder(many ? Object.create(object,{isInstancedMesh:{value:false}}) : object,renderer)
    const {scene, fogNode, environmentNode, lightsNode} = sceneContext
    Object.assign(builder,{scene,camera,material,fogNode,environmentNode,lightsNode})
    builder.context.getOutput = node => this.getOutputCallback(node,parameters)
    if (many) material.setupPosition = function (builder) {
      positionLocal.assign(placing.mul(positionLocal).xyz)
      if (builder.hasGeometryAttribute('normal')) normalLocal.assign(transformNormal(normalLocal,mat3(placing)))
      if (object.instanceColor) instanceColor.assign(dyeing)
      return Object.getPrototypeOf(this).setupPosition.call(this,builder)
    }
    builder.build()
    if (many) delete material.setupPosition
    // Three makes every point one pixel wide at the end, after whatever was said before.
    if (builder.vertexShader.split('gl_PointSize').length > 2) builder.vertexShader = builder.vertexShader.replace('gl_PointSize = 1.0;','')
    this.updateShaderParameters(builder,parameters)
    if (builder.bufferAttributes.length) this.updateGeometryAttributes(builder,object.geometry)
    Object.assign(nodeFrame,{material,object})
    material._latestBuilder = builder
    material.addEventListener('dispose',this.onDisposeMaterialCallback)
    this.updateNodes(builder.updateNodes)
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
