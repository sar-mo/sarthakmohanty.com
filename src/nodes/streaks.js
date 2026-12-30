import { Discard, Fn, If, abs, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, cross, float, length, max, mix, positionGeometry, pow, select, sin, smoothstep, varyingProperty, vec3, vec4 } from 'three/tsl'
import { flat } from '../shading/fog.js'
import { live } from '../shading/read.js'
import { bare } from './kit.js'

export function streakNodes(how) {
  const {uniforms} = how, clock = live(uniforms.clock,'float'), night = live(uniforms.night,'float'), view = live(uniforms.view,'vec3')
  const material = bare(how), across = varyingProperty('float','across'), body = varyingProperty('float','body')
  material.vertexNode = Fn(() => {
    const stroke = attribute('stroke','vec4'), birth = attribute('birth','vec2')
    // The stroke is a window that slides along its path.
    const head = clock.sub(birth.x).mul(birth.y), x = head.sub(stroke.x).div(stroke.w).toVar(), there = float(0).toVar()
    If(x.greaterThan(0).and(x.lessThan(1)),() => { there.assign(pow(max(0,sin(pow(x,.62).mul(3.14159))),.8)) })
    there.mulAssign(smoothstep(0,.1,stroke.x).mul(smoothstep(.86,1,stroke.x).oneMinus()))
    body.assign(there)
    across.assign(stroke.y)
    const side = cross(attribute('way','vec3'),select(flat,view,cameraPosition.sub(positionGeometry))).toVar()
    side.divAssign(max(length(side),.001))
    return cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(positionGeometry.add(side.mul(stroke.y).mul(stroke.z).mul(there.mul(.75).add(.25))),1))
  })()
  material.fragmentNode = Fn(() => {
    const a = body.mul(smoothstep(.25,1,abs(across)).oneMinus()).toVar()
    If(a.lessThan(.004),() => { Discard() })
    a.mulAssign(mix(.62,.3,night))
    return vec4(mix(vec3(1,.995,.96),vec3(.62,.75,1),night).mul(a),a.mul(.8))
  })()
  return material
}
