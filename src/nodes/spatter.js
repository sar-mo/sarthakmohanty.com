import { Discard, Fn, If, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, length, mix, positionGeometry, smoothstep, step, varyingProperty, vec4 } from 'three/tsl'
import { bare } from './trial.js'

export function spatterNodes(old) {
  const material = bare(old), color = varyingProperty('vec4','color'), q = varyingProperty('vec2','q')
  material.vertexNode = Fn(() => {
    const place = attribute('place','vec4')
    q.assign(positionGeometry.xz)
    color.assign(attribute('tint','vec4'))
    return cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(place.xyz.add(positionGeometry.mul(place.w)),1))
  })()
  material.fragmentNode = Fn(() => {
    // A negative alpha is a ring.
    const r = length(q).toVar(), ring = step(color.a,0)
    const there = mix(step(r,.95),smoothstep(.55,.8,r).mul(step(r,1)),ring).toVar()
    If(there.lessThan(.02),() => { Discard() })
    return vec4(color.rgb,abs(color.a).mul(there))
  })()
  return material
}
