import { Fn, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, mix, positionGeometry, select, sin, smoothstep, varyingProperty, vec3, vec4 } from 'three/tsl'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare } from './kit.js'

export function slimeNodes(how, lasts) {
  const {ambient, direct} = skyLight(how.uniforms), now = live(how.uniforms.now,'float')
  const material = bare(how), old = varyingProperty('float','old'), at = varyingProperty('vec3','at'), off = varyingProperty('float','off')
  material.vertexNode = Fn(() => {
    const starting = attribute('starting','vec4'), ending = attribute('ending','vec4'), {x, y} = positionGeometry
    const age = now.sub(mix(starting.w,ending.w,y)).div(lasts).toVar(), p = mix(starting.xyz,ending.xyz,y).add(attribute('across','vec3').mul(x)).toVar()
    old.assign(age)
    at.assign(p)
    off.assign(x)
    return select(age.greaterThan(1),vec4(2,2,2,1),cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(p,1)))
  })()
  const painted = eyes => Fn(() => {
    // It dries in patches, and what is left of it glints in patches too.
    const patchy = sin(at.x.mul(23).add(sin(at.z.mul(19)).mul(2))).mul(.5).add(.5).toVar()
    const left = smoothstep(patchy.mul(.4).add(.3),patchy.mul(.45).add(.55),old).oneMinus()
    const thin = left.mul(.5).toVar()
    if (eyes) {
      // From close by it is a thin line that wavers, up a rock too, and here and there it is fainter.
      const way = at.x.mul(1.3).add(at.y.mul(1.7)).add(at.z).toVar(), waver = sin(way.mul(17)).mul(.3).add(sin(way.mul(41).add(2)).mul(.14))
      thin.mulAssign(smoothstep(.12,.56,abs(off.sub(waver))).oneMinus().mul(sin(way.mul(11).add(sin(way.mul(4.3)).mul(3))).mul(.28).add(.72)))
    }
    return vec4(ambient.mul(1.1).add(direct.mul(.6)).mul(vec3(.86,.95,1.05)).mul(patchy.mul(.3).add(.85)),thin)
  })()
  const above = painted(false), within = painted(true)
  material.dress = eyes => { material.fragmentNode = eyes ? within : above; material.needsUpdate = true }
  material.dress(false)
  return material
}
