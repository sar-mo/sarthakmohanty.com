import { diffuseColor } from 'three/tsl'
import { lit } from './trial.js'

/* Light comes through the wings, so they are never quite in shadow. */
export function wingNodes(old) {
  const material = lit(old)
  material.emissiveNode = diffuseColor.rgb.mul(.24)
  return material
}
