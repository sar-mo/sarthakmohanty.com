import { MeshStandardNodeMaterial } from 'three/webgpu'
import { Discard, Fn, If, attribute, cameraViewMatrix, dot, floor, fract, instanceColor, materialColor, mix, normalView, normalize, positionLocal, positionView, varying, vec2, vec3, vec4, vertexColor } from 'three/tsl'
import { instanceMatrix } from '../drawing/nodes.js'
import { nearness } from './near.js'
import { pixel, upright } from './read.js'
import { skyLight } from './sky.js'

/* What is done to things that grow. Whatever way they face they are lit as if open to the sky, like the
   grass, for the light goes through them. Otherwise they stand there like burnt sticks. From his eyes
   the fine ones take over from the others a pixel at a time, close to him. */
/* A throw of the dice for every pixel, and what is right at the lens left out by it. The first
   thing in a colorNode. */
export const dithered = () => fract(fract(dot(floor(pixel),vec2(.06711056,.00583715))).mul(52.9829189)).toVar()
export const clearOf = dice => If(positionView.z.negate().lessThan(dice.mul(.22).add(.3)),() => { Discard() })
/* And one of a pair gives way to the other. */
export const givesWay = (dice, tier, fine) => { clearOf(dice); If(fine ? tier.lessThanEqual(dice) : tier.greaterThan(dice),() => { Discard() }) }

/* A material for many of one thing, lit as if open to the sky. `glow` is how much of its color it keeps at night. */
export function skyward(options, much, slots, {fine = false, glow = 0} = {}) {
  const {direct, toSun, night, shadowAt} = skyLight(slots), {closeTo, aside, against} = nearness(slots)
  const material = new MeshStandardNodeMaterial(options)
  const root = instanceMatrix.element(3).xyz, tier = varying(closeTo(root,4,5.4)), lit = varying(against(root).mul(shadowAt(root.add(toSun.mul(.2)))))
  const tone = vertexColor().rgb.mul(instanceColor)
  material.normalNode = normalize(mix(normalView,cameraViewMatrix.mul(vec4(0,1,0,0)).xyz,much))
  material.receivedShadowPositionNode = upright()
  const still = glow ? tone.mul(night).mul(glow) : null, through = tone.mul(direct).mul(lit).mul(.75)
  const leaning = Fn(() => {
    if (fine) instanceColor.assign(mix(instanceColor,vec3(1),attribute('plain','float')))
    return positionLocal.add(aside(root.xz,positionLocal,2.4))
  })()
  const parting = Fn(() => { givesWay(dithered(),tier,fine); return materialColor })()
  const shining = still ? still.add(through) : through
  material.dress = eyes => {
    material.positionNode = eyes ? leaning : null
    material.colorNode = eyes ? parting : null
    material.emissiveNode = eyes ? shining : still
    material.needsUpdate = true
  }
  material.dress(false)
  return material
}
