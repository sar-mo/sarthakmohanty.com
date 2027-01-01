import { Fn, If, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, cos, float, fract, length, max, mix, mod, pointUV, positionGeometry, pow, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { pointSize } from '../drawing/nodes.js'
import { bankAt, landAt, poolAt, sandAt, vergeAt } from '../shading/land.js'
import { trails } from '../shading/marks.js'
import { live, see } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare } from './kit.js'

export function dewNodes(how, box) {
  const {uniforms} = how
  const {dawn, soaked, rain, cover, cloudMap, shadowAt, cloudLight} = skyLight(uniforms)
  const {shakenAt} = trails(uniforms)
  const scale = live(uniforms.scale,'float'), time = live(uniforms.time,'float'), middle = live(uniforms.middle,'vec3')
  const material = bare(how), shine = varyingProperty('vec4','shine')
  material.vertexNode = Fn(() => {
    const luck = attribute('luck','vec2'), out = vec4(2,2,2,1).toVar(), size = float(1).toVar()
    shine.assign(vec4(0))
    // The same drops go round and round with the viewer, out of sight.
    const corner = middle.xz.sub(box/2).toVar(), p = corner.add(mod(positionGeometry.xz.sub(corner),box)).toVar()
    If(vergeAt(p).lessThan(.25).or(sandAt(p).greaterThan(.3)).or(poolAt(p).lessThan(1.25)).or(bankAt(p).lessThan(.1)).not(),() => {
      const stir = see(cloudMap,p.mul(.05).sub(vec2(time.mul(.045),time.mul(-.016)))).r
      const swing = time.mul(luck.x.mul(.7).add(.5)).add(luck.y.mul(44)).add(stir.mul(16)).toVar()
      const bright = smoothstep(.84,1,sin(swing))
        .mul(max(dawn,soaked.mul(.9).mul(rain.mul(.7).oneMinus()).mul(cover.mul(.6).oneMinus())))
        .mul(shakenAt(p).oneMinus()).toVar()
      const edge = abs(p.sub(middle.xz)).toVar()
      bright.mulAssign(smoothstep(box/2-3,box/2,max(edge.x,edge.y)).oneMinus())
      If(bright.greaterThanEqual(.02),() => {
        const at = vec3(p.x,landAt(p).x.add(positionGeometry.y),p.y).toVar()
        bright.mulAssign(mix(.12,1,shadowAt(at).mul(cloudLight(at))))
        // Low sun goes through some of them, and they turn from red to blue as they swing.
        const through = cos(cos(swing).mul(.7).add(vec3(.5,.17,.83)).mul(6.2832)).mul(.5).add(.5)
        shine.assign(vec4(mix(mix(vec3(1,.8,.68),vec3(.8,.93,1),luck.x.mul(luck.x)),through,step(.72,fract(luck.y.mul(7))).mul(.95).mul(dawn)),bright))
        const seen = cameraViewMatrix.mul(vec4(at,1)).toVar()
        seen.z.addAssign(.25)
        out.assign(cameraProjectionMatrix.mul(seen))
        // From above w is 1.
        size.assign(max(3,float(.036).add(luck.y.mul(.07).mul(luck.y).mul(luck.y).mul(luck.y)).mul(scale).mul(2).div(out.w)))
      })
    })
    // Only once: said twice, it is lost.
    pointSize.assign(size)
    return out
  })()
  material.fragmentNode = Fn(() => {
    const r = length(pointUV.sub(.5)).mul(2).toVar()
    const drop = smoothstep(.3,.45,r).oneMinus(), halo = pow(max(0,r.oneMinus()),2).mul(.22)
    return vec4(shine.rgb.mul(drop.mul(1.15).add(halo)).mul(shine.w),1)
  })()
  return material
}
