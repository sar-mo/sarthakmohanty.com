import { Continue, Fn, If, Loop, add, any, dot, exp, float, greaterThan, length, lessThan, max, min, mul, smoothstep, sub, vec3, vec4 } from 'three/tsl'
import { kept, litIn, live, many, map, see, shadeMap } from './read.js'

/* What every shader knows of the light and the weather. The numbers are in world/sky.js. */
export const skyLight = kept(['night','dusk','dawn','shafts','mist','shadowReady','lamp','rain','soaked','brim','cover','ambient','direct','toSun','lampAt','lampTo','cloudMap','cloudDrift','shadeDrift','shadowMap','shadowMatrix','gust','flies','fires'],slots => {
  const night = live(slots.night,'float'), dusk = live(slots.dusk,'float'), dawn = live(slots.dawn,'float'), shafts = live(slots.shafts,'float'),
    mist = live(slots.mist,'float'), shadowReady = live(slots.shadowReady,'float'), lamp = live(slots.lamp,'float'), rain = live(slots.rain,'float'),
    soaked = live(slots.soaked,'float'), brim = live(slots.brim,'float'), cover = live(slots.cover,'float'), ambient = live(slots.ambient,'vec3'),
    direct = live(slots.direct,'vec3'), toSun = live(slots.toSun,'vec3'), lampAt = live(slots.lampAt,'vec3'), lampTo = live(slots.lampTo,'vec3'),
    cloudMap = map(slots.cloudMap), cloudDrift = live(slots.cloudDrift,'vec2'), shadeDrift = live(slots.shadeDrift,'vec4'),
    shadowMatrix = live(slots.shadowMatrix,'mat4'), gust = live(slots.gust,'vec4'), flies = many(slots.flies,'vec4'), fires = many(slots.fires,'vec4'),
    litBy = litIn(shadeMap(slots.shadowMap))
  // How much light gets through overhead, followed down the sun's slant.
  const skyGap = Fn(([p]) => {
    const q = p.xz.sub(toSun.xz.div(toSun.y).mul(p.y)).mul(.043).toVar()
    return see(cloudMap,q.add(shadeDrift.xy)).r.mul(.62).add(see(cloudMap,q.mul(2.3).add(shadeDrift.zw)).r.mul(.38))
  },{p: 'vec3',return: 'float'})
  const cloudLight = Fn(([p]) => {
    return smoothstep(add(.34,mul(.24,cover)),add(.6,mul(.26,cover)),skyGap(p))
  },{p: 'vec3',return: 'float'})
  const shadowAt = Fn(([p]) => {
    If(shadowReady.lessThan(.5),() => {
      return 1
    })
    const s = shadowMatrix.mul(vec4(p,1)).xyz.toVar()
    If(any(lessThan(s,vec3(0))).or(any(greaterThan(s,vec3(1)))),() => {
      return 1
    })
    return litBy(vec3(s.xy,s.z.sub(.0015)))
  },{p: 'vec3',return: 'float'})
  const lampLight = Fn(([p]) => {
    const v = p.sub(lampAt).toVar()
    const d = length(v).toVar()
    return lamp.mul(smoothstep(.8,.98,dot(v.div(max(d,.01)),lampTo))).div(add(1,d.mul(d).mul(.045)))
  },{p: 'vec3',return: 'float'})
  const flyLight = Fn(([p]) => {
    If(night.lessThan(.05),() => {
      return 0
    })
    const sum = float(0).toVar()
    Loop(8,({ i }) => {
      const v = p.sub(flies.element(i).xyz).toVar()
      sum.addAssign(flies.element(i).w.mul(exp(dot(v,v).negate().mul(1.1))))
    })
    return sum
  },{p: 'vec3',return: 'float'})
  const fireLight = Fn(([p]) => {
    const sum = float(0).toVar()
    Loop(6,({ i }) => {
      If(fires.element(i).w.lessThan(.01),() => {
        Continue()
      })
      const v = p.sub(fires.element(i).xyz).toVar()
      sum.addAssign(fires.element(i).w.div(add(1,dot(v,v).mul(2.6))))
    })
    return max(0,sum.sub(.07))
  },{p: 'vec3',return: 'float'})
  const gustAt = Fn(([p]) => {
    const s = dot(p,gust.xy).sub(gust.z).toVar()
    return gust.w.mul(sub(1,smoothstep(-1.2,1.8,s))).mul(exp(min(s,0).mul(.17)))
  },{p: 'vec2',return: 'float'})
  return {night, dusk, dawn, shafts, mist, shadowReady, lamp, rain, soaked, brim, cover, ambient, direct, toSun, lampAt, lampTo, cloudMap, cloudDrift, shadeDrift, shadowMatrix, gust, flies, fires, skyGap, cloudLight, shadowAt, lampLight, flyLight, fireLight, gustAt}
})
