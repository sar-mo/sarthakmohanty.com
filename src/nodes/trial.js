import { Material } from 'three'
import { NodeMaterial } from 'three/webgpu'
import { cameraProjectionMatrix } from 'three/tsl'

/*
 * Trial: the same shaders made of nodes, with `?tsl`. `?tsl=ab` only makes them, to compare.
 * Each file in here is named after the one that has the GLSL. Change both.
 */
const trial = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('tsl')
/* `old`, or what `make` makes in its place. */
export function either(name, old, make) {
  if (trial === null) return old
  const pair = [old,make(old)];
  (window.ported ??= {})[name] = pair
  return pair[trial ? 0 : 1]
}
/* An empty one that is blended, sided and marked like `old`. */
export function bare(old) {
  const material = new NodeMaterial()
  Material.prototype.copy.call(material,old)
  // Unlike a ShaderMaterial it would take the fog of the scene by itself.
  material.fog = false
  return material
}
/* isOrthographic: seen from above, without perspective. */
export const level = cameraProjectionMatrix.element(2).w.greaterThan(-.5)
