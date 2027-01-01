import { InterpolationSamplingMode, InterpolationSamplingType, MeshStandardNodeMaterial, Node, PhysicalLightingModel, PropertyNode, ReferenceAttributeNode } from 'three/webgpu'
import { property } from 'three/tsl'

/*
 * What three has no nodes for.
 */
// An attribute the mesh has, and not its geometry. The renderer looks for these two by name.
class Held extends Node {
  constructor(name, type, at = name) { super(type); this.name = name; this.own = new ReferenceAttributeNode(at,type) }
  setup() { return this.own }
  generate(builder) { return this.own.build(builder,this.nodeType) }
}
/* Where this one of many is put. Only in the vertex shader. */
export const instanceMatrix = new Held('instanceMatrix','mat4')
export const instanceDye = new Held('instanceColor','vec3')
/* The same for one that the geometry has: WebGPU has no attributes that large. */
export const matrixOf = name => new Held(name,'mat4',`geometry.attributes.${name}`)
// Where there is no such thing, webgpu.js reads it from here.
export const wide = property('float','dotWide')
/* gl_PointSize, for a vertex shader to assign. */
class PointSize extends Node {
  constructor() { super('float') }
  setup() { return wide }
  generate(builder) { return wide.build(builder) }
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
   anything about corners. The answer is then always all of it. */
class Light extends PhysicalLightingModel {
  ambientOcclusion(builder) { if (builder.material.aoNode || builder.material.aoMap) super.ambientOcclusion(builder) }
}
MeshStandardNodeMaterial.prototype.setupLightingModel = () => new Light()
