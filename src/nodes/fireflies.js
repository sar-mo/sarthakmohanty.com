import { Fn, abs, attribute, cameraProjectionMatrix, diffuseColor, exp, instanceColor, length, max, mix, modelViewMatrix, pointUV, positionGeometry, select, sin, smoothstep, varyingProperty, vec3, vec4 } from 'three/tsl'
import { instanceMatrix, pointSize } from '../drawing/nodes.js'
import { live } from '../shading/read.js'
import { bare, lit } from './kit.js'

/* The light round them, and the threads. */
export function haloNodes(how) {
  const scale = live(how.uniforms.scale,'float')
  const material = bare(how), kind = varyingProperty('vec4','kind'), tight = varyingProperty('float','tight')
  material.vertexNode = Fn(() => {
    const look = attribute('look','vec4')
    const at = cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionGeometry,1)).toVar()
    // From above w is 1.
    const metre = scale.div(at.w).toVar()
    kind.assign(look)
    pointSize.assign(max(1.5,look.y.mul(metre)))
    // From afar the lamp is a pixel or two wide, however small it really is.
    tight.assign(max(.034,metre.reciprocal().mul(1.5)).mul(2).div(look.y))
    return at
  })()
  material.fragmentNode = Fn(() => {
    const r = length(pointUV.sub(.5)).mul(2).toVar(), color = mix(vec3(1,.62,.16),vec3(.66,.92,.2),kind.z).toVar()
    // Bright close round it and soon hardly there, as light in damp air is.
    const halo = exp(r.mul(-6.5)).mul(.75).add(exp(r.mul(-2.6)).mul(.2)).mul(smoothstep(.55,1,r).oneMinus())
    const core = smoothstep(tight.mul(.3),tight,r).oneMinus(), thread = smoothstep(.3,1,r).oneMinus()
    const shine = select(kind.w.lessThan(0),color.mul(thread),color.mul(halo).mul(.8).add(mix(color,vec3(1,.95,.7),.6).mul(core).mul(kind.w)))
    return vec4(shine.mul(kind.x),1)
  })()
  return material
}
export function flyNodes(plain, beating) {
  const material = lit(plain), warm = varyingProperty('float','warm'), beat = live(beating,'float')
  material.positionNode = Fn(() => {
    const p = positionGeometry.toVar()
    // Its wings are a blur to anybody but a camera.
    p.y.addAssign(max(0,abs(p.x).sub(.055)).mul(1.1).mul(sin(beat.add(instanceMatrix.element(3).x.mul(40)))))
    // The lamp lights up its own belly and legs, and colors nothing else.
    warm.assign(instanceColor.r.mul(smoothstep(-.075,.03,positionGeometry.z)).mul(smoothstep(-.012,.03,positionGeometry.y).oneMinus()))
    instanceColor.assign(vec3(1))
    return instanceMatrix.mul(vec4(p,1)).xyz
  })()
  material.emissiveNode = vec3(1,.62,.16).mul(warm).mul(diffuseColor.rgb.add(.12)).mul(.9)
  return material
}
