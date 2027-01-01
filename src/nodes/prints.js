import { Discard, Fn, If, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, cos, dot, mat2, max, mix, normalize, positionGeometry, select, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare } from './kit.js'

export function printNodes(how, lasts) {
  const {soaked, toSun, brim} = skyLight(how.uniforms), now = live(how.uniforms.now,'float')
  const material = bare(how), at = varyingProperty('vec2','at'), turned = varyingProperty('vec2','turned'), deep = varyingProperty('float','deep')
  material.vertexNode = Fn(() => {
    const where = attribute('where','vec4'), how = attribute('how','vec4'), s = sin(where.w).toVar(), c = cos(where.w).toVar()
    const off = mat2(vec2(c,s.negate()),vec2(s,c)).mul(positionGeometry.xz).mul(.19).toVar()
    const much = how.w.mul(smoothstep(lasts*.55,lasts,now.sub(how.z)).oneMinus()).mul(smoothstep(.04,.3,soaked)).toVar()
    deep.assign(much)
    at.assign(positionGeometry.xz)
    turned.assign(vec2(s,c))
    return select(much.lessThan(.01),vec4(2,2,2,1),cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(where.xyz.add(vec3(off.x,dot(off,how.xy),off.y)),1)))
  })()
  material.fragmentNode = Fn(() => {
    const edge = max(max(abs(at.x),abs(at.y)),abs(at.x).add(abs(at.y)).mul(.7)).toVar()
    If(edge.greaterThan(1),() => { Discard() })
    // Pushed up a little all round, and lit on the side that faces the sun.
    const way = at.add(.0001)
    const sun = vec2(turned.y.mul(toSun.x).sub(turned.x.mul(toSun.z)),turned.x.mul(toSun.x).add(turned.y.mul(toSun.z)))
    const rim = step(.74,edge), lit = dot(normalize(way),normalize(sun.add(.0001)))
    const tone = mix(mix(.36,.45,brim),lit.mul(.1).add(.5),rim)
    return vec4(vec3(mix(.5,tone,deep)),1)
  })()
  return material
}
