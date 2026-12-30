import { Fn, exp, floor, max, mix, positionGeometry, sRGBTransferOETF, smoothstep, step, varyingProperty, vec3, vec4 } from 'three/tsl'
import { live } from '../shading/read.js'
import { bare } from './trial.js'

export function lidNodes(old) {
  const {uniforms} = old, shut = live(uniforms.shut,'float'), glow = live(uniforms.glow,'float'), size = live(uniforms.size,'vec2')
  const material = bare(old), at = varyingProperty('vec2','at')
  material.vertexNode = Fn(() => {
    at.assign(positionGeometry.xy)
    return vec4(positionGeometry.xy,0,1)
  })()
  material.fragmentNode = Fn(() => {
    const p = floor(at.mul(.5).add(.5).mul(size)).add(.5).div(size).mul(2).sub(1).toVar()
    // How far this spot is past the edge of the nearer lid. The upper one does most of it.
    const bow = p.x.mul(p.x).oneMinus().mul(.3).mul(shut.mul(.86).oneMinus()).toVar()
    const upper = p.y.sub(mix(1.02,-.22,shut)).sub(bow), lower = mix(-1.02,-.18,shut).sub(bow.mul(.7)).sub(p.y), past = max(upper,lower).toVar()
    const rim = smoothstep(0,.012,past).mul(smoothstep(.02,.055,past).oneMinus())
    const shade = smoothstep(-.34,0,past).mul(.4).mul(shut)
    const shell = mix(vec3(.011,.008,.017).add(vec3(.04,.03,.06).mul(glow).mul(exp(max(0,past).mul(-7)))),vec3(.2,.16,.28).mul(glow),rim)
    const solid = step(0,past).toVar()
    // Straight onto the screen, which wants its colors this way.
    return vec4(sRGBTransferOETF(mix(vec3(.03,.02,.05),shell,solid)),max(shade,solid))
  })()
  return material
}
