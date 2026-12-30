import { Fn, attribute, cameraProjectionMatrix, cameraViewMatrix, mix, positionGeometry, select, sin, smoothstep, varyingProperty, vec3, vec4 } from 'three/tsl'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare } from './trial.js'

export function slimeNodes(before, lasts) {
  const {ambient, direct} = skyLight(before.uniforms), now = live(before.uniforms.now,'float')
  const material = bare(before), old = varyingProperty('float','old'), at = varyingProperty('vec3','at')
  material.vertexNode = Fn(() => {
    const starting = attribute('starting','vec4'), ending = attribute('ending','vec4'), {x, y} = positionGeometry
    const age = now.sub(mix(starting.w,ending.w,y)).div(lasts).toVar(), p = mix(starting.xyz,ending.xyz,y).add(attribute('across','vec3').mul(x)).toVar()
    old.assign(age)
    at.assign(p)
    return select(age.greaterThan(1),vec4(2,2,2,1),cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(p,1)))
  })()
  material.fragmentNode = Fn(() => {
    // It dries in patches, and what is left of it glints in patches too.
    const patchy = sin(at.x.mul(23).add(sin(at.z.mul(19)).mul(2))).mul(.5).add(.5).toVar()
    const left = smoothstep(patchy.mul(.4).add(.3),patchy.mul(.45).add(.55),old).oneMinus()
    return vec4(ambient.mul(1.1).add(direct.mul(.6)).mul(vec3(.86,.95,1.05)).mul(patchy.mul(.3).add(.85)),left.mul(.5))
  })()
  return material
}
