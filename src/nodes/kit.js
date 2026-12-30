import { DoubleSide, MeshStandardMaterial } from 'three'
import { MeshStandardNodeMaterial, NodeMaterial } from 'three/webgpu'
import { cameraProjectionMatrix, vec4 } from 'three/tsl'
import { upright } from '../shading/read.js'

/* An empty one that is blended, sided and marked like this. The numbers it draws by, its `uniforms`,
   are for whoever asked for it. */
export function bare({uniforms, ...how}) {
  const material = new NodeMaterial()
  material.setValues(how)
  // It would take the fog of the scene by itself.
  material.fog = false
  // Both of its sides go in one draw.
  material.forceSinglePass = true
  return material
}
/* One lit by three, with all that a `plain` one says about itself. */
export function lit(plain) {
  const material = new MeshStandardNodeMaterial()
  MeshStandardMaterial.prototype.copy.call(material,plain)
  material.receivedShadowPositionNode = upright()
  return material
}
/* isOrthographic: seen from above, without perspective. */
export const level = cameraProjectionMatrix.element(2).w.greaterThan(-.5)
/* What a thing throws its shadow with that is not where it stands still, for the WebGL renderer. */
export const shade = place => Object.assign(bare({side:DoubleSide}),{positionNode:place,fragmentNode:vec4(1)})
