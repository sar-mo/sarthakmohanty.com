import { diffuseColor } from 'three/tsl'
import { lit } from './kit.js'

/* Light comes through the wings, so they are never quite in shadow. */
export function wingNodes(plain) {
  const material = lit(plain)
  material.emissiveNode = diffuseColor.rgb.mul(.24)
  return material
}
