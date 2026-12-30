import { Material, MeshStandardMaterial } from 'three'
import { MeshStandardNodeMaterial, NodeMaterial } from 'three/webgpu'
import { cameraProjectionMatrix } from 'three/tsl'
import { upright } from '../shading/read.js'

/* An empty one that is blended, sided and marked like `old`. */
export function bare(old) {
  const material = new NodeMaterial()
  Material.prototype.copy.call(material,old)
  // Unlike a ShaderMaterial it would take the fog of the scene by itself.
  material.fog = false
  return material
}
/* One lit by three, with all that `old` says about itself. */
export function lit(old) {
  const material = new MeshStandardNodeMaterial()
  MeshStandardMaterial.prototype.copy.call(material,old)
  material.receivedShadowPositionNode = upright()
  return material
}
/* isOrthographic: seen from above, without perspective. */
export const level = cameraProjectionMatrix.element(2).w.greaterThan(-.5)
