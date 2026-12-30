import { Fn, If, add, cameraPosition, clamp, distance, dot, float, length, max, min, mix, mul, normalize, select, sin, smoothstep, sub, vec3 } from 'three/tsl'
import { skyLight } from './sky.js'
import { kept, live } from './read.js'

/* What is close to his eye: plants/near.js has the numbers. */
export const nearness = kept(['lensAt','lensTo','brush',...skyLight.needs],slots => {
  const lensAt = live(slots.lensAt,'vec4'), lensTo = live(slots.lensTo,'vec3'), brush = live(slots.brush,'vec2'),
    {toSun} = skyLight(slots)
  // 1 right in front of him, 0 from \`far\` metres on, and always 0 for anybody else.
  const closeTo = Fn(([p,from,far]) => {
    return select(lensTo.z.greaterThan(.5),sub(1,smoothstep(from,far,distance(p,lensAt.xyz))),0)
  },{p: 'vec3',from: 'float',far: 'float',return: 'float'})
  // How far something rooted here leans out of his way, at the height of p, if it is within
  // \`reach\`. It turns aside round a spot just behind his eye, so that it slides past and never
  // jumps from one side to the other, and shivers while he goes through.
  const aside = Fn(([root,p,reach]) => {
    const off = root.sub(lensAt.xz).add(lensTo.xy.mul(.3)).toVar()
    const d = length(off).toVar()
    If(d.greaterThan(reach).or(lensTo.z.lessThan(.5)),() => {
      return vec3(0)
    })
    const up = clamp(p.y.sub(lensAt.w).div(max(.4,lensAt.y.sub(lensAt.w))),0,1.3).toVar()
    const much = sub(1,smoothstep(.25,reach,d)).toVar()
    const shiver = add(1,brush.x.mul(.22).mul(sin(brush.y.mul(21).add(root.x.mul(37)).add(root.y.mul(23))))).toVar()
    much.mulAssign(mix(mul(.95,up),1.25,clamp(reach.sub(1.7).div(.7),0,1).mul(.6)).mul(up).mul(shiver))
    return vec3(off.x.div(max(d,.12)).mul(much),min(1,much.mul(much)).negate().mul(.34).mul(max(.4,up)),off.y.div(max(d,.12)).mul(much))
  },{root: 'vec2',p: 'vec3',reach: 'float',return: 'vec3'})
  // Light from behind it, for whoever looks toward the sun. The lower the sun, the more.
  const against = Fn(([p]) => {
    const to = normalize(p.xz.sub(cameraPosition.xz).add(.0001)).toVar()
    const facing = max(0,dot(to,normalize(toSun.xz.add(.0001)))).toVar()
    return lensTo.z.mul(facing).mul(facing).mul(sub(1.15,mul(.75,toSun.y)))
  },{p: 'vec3',return: 'float'})
  return {lensAt, lensTo, brush, closeTo, aside, against}
})
