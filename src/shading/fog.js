import { cameraProjectionMatrix, mix, smoothstep, varyingProperty, vec4 } from 'three/tsl'
import { live } from './read.js'

/* Whether it is seen from above, by a camera without perspective, as isOrthographic says in GLSL. */
export const flat = cameraProjectionMatrix.element(3).w.greaterThan(.5)
/* The scene's fog, for a vertex shader that puts things in place itself. It tells `fogDepth` how far off they are. */
const slotted = new WeakMap()
export function fogging(scene) {
  if (!slotted.has(scene)) slotted.set(scene,Object.fromEntries(['color','near','far'].map(name => [name,{get value() { return scene.fog[name] }}])))
  const {color, near, far} = slotted.get(scene), fogColor = live(color,'vec3'), fogDepth = varyingProperty('float','fogDepth')
  return {fogColor, fogDepth, fogged:tone => vec4(mix(tone.rgb,fogColor,smoothstep(live(near,'float'),live(far,'float'),fogDepth)),tone.a)}
}
