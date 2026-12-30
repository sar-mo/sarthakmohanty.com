import { Fn, dot, exp, float, mat2, max, mix, sin, smoothstep, sub, vec2, vec3, vec4 } from 'three/tsl'
import { kept, live, map, see } from './read.js'

/* The open water that ocean.js or swell.js worked out. */
export const swelling = kept(['swellA','swellB','swellMix','steepA','steepB'],slots => {
  const swellA = map(slots.swellA), swellB = map(slots.swellB), swellMix = live(slots.swellMix,'float'), steepA = map(slots.steepA), steepB = map(slots.steepB)
  const swellIn = Fn(([p]) => {
    return mix(see(swellA,p),see(swellB,p),swellMix)
  },{p: 'vec2',return: 'vec4'})
  // How much of the chop there is, this far from the waterline.
  const chopAt = Fn(([s]) => {
    return sub(1,exp(max(0,s).negate().div(8)))
  },{s: 'float',return: 'float'})
  // x: height, yz: sideways push, w: foam.
  const swellAt = Fn(([p]) => {
    const one = swellIn(p.div(23)).toVar()
    const two = swellIn(mat2(vec2(.8,.6),vec2(-.6,.8)).mul(p).div(9.43).add(.37)).toVar()
    two.yz.assign(mat2(vec2(.8,-.6),vec2(.6,.8)).mul(two.yz))
    return one.add(two.mul(vec4(.34,.34,.34,.35)))
  },{p: 'vec2',return: 'vec4'})
  // The square of water, the clouds' shade and the breeze all come round again after some 23
  // units, and whoever looks along the sea would see it. So each place out there reads them
  // from a little to one side, never the same way twice. z: how ruffled it is there, -1 to 1.
  const strayAt = Fn(([p,s,time]) => {
    const way = vec2(sin(p.y.mul(.061).add(sin(p.x.mul(.023).add(p.y.mul(.017))).mul(1.9))),sin(p.x.mul(.047).add(p.y.mul(.021)).add(sin(p.y.mul(.027)).mul(1.7)).add(2))).toVar()
    const lull = sin(dot(p,vec2(.071,.039)).add(way.x.mul(2.6)).sub(time.mul(.05))).add(sin(dot(p,vec2(-.023,.094)).add(way.y.mul(2.1)).add(time.mul(.035))))
    return vec3(way.mul(smoothstep(2,22,s)),lull.mul(.5))
  },{p: 'vec2',s: 'float',time: 'float',return: 'vec3'})
  // xy: how steep, from one side of the square to the other, z: foam.
  const steepIn = Fn(([p]) => {
    return mix(see(steepA,p),see(steepB,p),swellMix).xyz.mul(vec3(64,64,1))
  },{p: 'vec2',return: 'vec3'})
  // The slope and the foam of the same two seas.
  const steepAt = Fn(([p]) => {
    const one = steepIn(p.div(23)).toVar()
    const two = steepIn(mat2(vec2(.8,.6),vec2(-.6,.8)).mul(p).div(9.43).add(.37)).toVar()
    return vec3(one.xy.div(23).add(mat2(vec2(.8,-.6),vec2(.6,.8)).mul(two.xy).mul(.03606)),one.z.add(two.z.mul(.35)))
  },{p: 'vec2',return: 'vec3'})
  return {swellA, swellB, swellMix, steepA, steepB, swellIn, chopAt, swellAt, strayAt, steepIn, steepAt}
})
