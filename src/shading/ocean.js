import { Fn, dot, exp, float, mat2, max, mix, sin, smoothstep, sub, vec2, vec3, vec4 } from 'three/tsl'
import { kept, live, map, see } from './read.js'

/* The same as in ocean.js, in the language that WebGPU can read too. Change both. */
export const swelling = kept(['swellA','swellB','swellMix','steepA','steepB'],slots => {
  const swellA = map(slots.swellA), swellB = map(slots.swellB), swellMix = live(slots.swellMix,'float'), steepA = map(slots.steepA), steepB = map(slots.steepB)
  const swellIn = Fn(([p]) => {
    return mix(see(swellA,p),see(swellB,p),swellMix)
  },{p: 'vec2',return: 'vec4'})
  const chopAt = Fn(([s]) => {
    return sub(1,exp(max(0,s).negate().div(8)))
  },{s: 'float',return: 'float'})
  const swellAt = Fn(([p]) => {
    const one = swellIn(p.div(23)).toVar()
    const two = swellIn(mat2(vec2(.8,.6),vec2(-.6,.8)).mul(p).div(9.43).add(.37)).toVar()
    two.yz.assign(mat2(vec2(.8,-.6),vec2(.6,.8)).mul(two.yz))
    return one.add(two.mul(vec4(.34,.34,.34,.35)))
  },{p: 'vec2',return: 'vec4'})
  const strayAt = Fn(([p,s,time]) => {
    const way = vec2(sin(p.y.mul(.061).add(sin(p.x.mul(.023).add(p.y.mul(.017))).mul(1.9))),sin(p.x.mul(.047).add(p.y.mul(.021)).add(sin(p.y.mul(.027)).mul(1.7)).add(2))).toVar()
    const lull = sin(dot(p,vec2(.071,.039)).add(way.x.mul(2.6)).sub(time.mul(.05))).add(sin(dot(p,vec2(-.023,.094)).add(way.y.mul(2.1)).add(time.mul(.035))))
    return vec3(way.mul(smoothstep(2,22,s)),lull.mul(.5))
  },{p: 'vec2',s: 'float',time: 'float',return: 'vec3'})
  const steepIn = Fn(([p]) => {
    return mix(see(steepA,p),see(steepB,p),swellMix).xyz.mul(vec3(64,64,1))
  },{p: 'vec2',return: 'vec3'})
  const steepAt = Fn(([p]) => {
    const one = steepIn(p.div(23)).toVar()
    const two = steepIn(mat2(vec2(.8,.6),vec2(-.6,.8)).mul(p).div(9.43).add(.37)).toVar()
    return vec3(one.xy.div(23).add(mat2(vec2(.8,-.6),vec2(.6,.8)).mul(two.xy).mul(.03606)),one.z.add(two.z.mul(.35)))
  },{p: 'vec2',return: 'vec3'})
  return {swellA, swellB, swellMix, steepA, steepB, swellIn, chopAt, swellAt, strayAt, steepIn, steepAt}
})
