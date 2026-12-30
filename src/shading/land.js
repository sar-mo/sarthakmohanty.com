import { Fn, If, Loop, abs, add, array, atan, clamp, cos, dot, exp, float, length, max, min, mix, mul, select, sin, smoothstep, sqrt, sub, vec2, vec4 } from 'three/tsl'
import { dugTo, plot } from '../plants/plot.js'
import { pools } from '../world/terrain.js'
import { map, see } from './read.js'

/* Where the land is what. terrain.js and plot.js have the same sums for the page: change both. */
const puddles = array(pools.map(({x,z,rx,rz}) => vec4(x,z,rx,rz)))
export const inlet = Fn(([z]) => {
  const d = z.sub(17.1).div(2.3).toVar()
  return exp(d.negate().mul(d))
},{z: 'float',return: 'float'})
export const shoreline = Fn(([z]) => {
  return float(-20.6).add(mul(1.15,sin(z.mul(.17).add(.6)))).add(mul(.5,sin(z.mul(.43).add(2.1)))).add(mul(1.35,inlet(z)))
},{z: 'float',return: 'float'})
export const offshore = Fn(([p]) => {
  return shoreline(p.y).sub(p.x)
},{p: 'vec2',return: 'float'})
export const sandAt = Fn(([p]) => {
  const s = offshore(p).toVar()
  return sub(1,smoothstep(-.7,.6,s.negate().sub(5.1).sub(mul(.9,inlet(p.y))).sub(mul(.75,sin(p.y.mul(.83).add(p.x.mul(.4))))).sub(mul(.4,sin(p.y.mul(2.1).sub(p.x.mul(.7))))).sub(mul(.2,sin(p.y.mul(4.7).add(p.x.mul(1.9)))))))
},{p: 'vec2',return: 'float'})
export const bell = Fn(([x,m,w]) => {
  const d = x.sub(m).div(w).toVar()
  return exp(d.negate().mul(d))
},{x: 'float',m: 'float',w: 'float',return: 'float'})
export const runAt = Fn(([x]) => {
  return add(15.8,mul(1.3,sin(x.mul(.28)))).add(mul(.5,sin(x.mul(.61)))).sub(mul(5.2,smoothstep(23.5,31,x)))
},{x: 'float',return: 'float'})
export const breadthAt = Fn(([x]) => {
  return add(.88,mul(.17,sin(x.mul(1.1)))).add(mul(.07,sin(x.mul(2.7).add(1)))).add(mul(1.65,bell(x,-11,2.1))).add(mul(.52,bell(x,-.2,1.6))).add(mul(.5,bell(x,26.1,.8))).add(mul(.4,bell(x,-6.9,.9))).add(mul(1.3,sub(1,smoothstep(-20.5,-15.8,x))))
},{x: 'float',return: 'float'})
// How much of the water here is the sea's, from 0 to 1. Where they mix it goes in drifts.
export const saltAt = Fn(([p,t]) => {
  return select(p.x.greaterThan(-12),0,sub(1,smoothstep(-18.6,-13.2,p.x.add(mul(.5,sin(p.y.mul(1.7).add(p.x.mul(.9)).add(t.mul(.21))))).add(mul(.3,sin(p.y.mul(3.1).sub(p.x.mul(1.6)).sub(t.mul(.33))))))))
},{p: 'vec2',t: 'float',return: 'float'})
// Which way it runs here, as a slope of z over x.
export const streamTurn = Fn(([x]) => {
  const t = clamp(x.sub(23.5).div(7.5),0,1).toVar()
  return mul(.364,cos(x.mul(.28))).add(mul(.305,cos(x.mul(.61)))).sub(mul(4.16,t).mul(sub(1,t)))
},{x: 'float',return: 'float'})
export const bankAt = Fn(([p]) => {
  const far = abs(p.y.sub(runAt(p.x))).toVar()
  return select(far.greaterThan(9),9,far.div(length(vec2(1,streamTurn(p.x)))).sub(breadthAt(p.x)))
},{p: 'vec2',return: 'float'})
export const poolAt = Fn(([p]) => {
  const q = float(81).toVar()
  Loop(pools.length,({ i }) => {
    const delta = p.sub(puddles.element(i).xy).div(puddles.element(i).zw).toVar()
    q.assign(min(q,dot(delta,delta)))
  })
  return sqrt(q)
},{p: 'vec2',return: 'float'})
export const shadeOf = Fn(([p]) => {
  const q = p.sub(vec2(7.3,-.6)).toVar()
  const a = atan(q.y,q.x).toVar()
  return smoothstep(0,2.3,mul(4.2,add(1,mul(.1,sin(a.mul(3).add(1)))).add(mul(.07,sin(a.mul(5))))).sub(length(q)))
},{p: 'vec2',return: 'float'})
export const vergeAt = Fn(([p]) => {
  const middle = mul(.85,sin(p.y.mul(.36))).add(mul(.3,sin(p.y.mul(.83)))).toVar()
  const side = select(p.x.greaterThan(middle),1,-1).toVar()
  return abs(p.x.sub(middle)).sub(1.22).sub(mul(.34,sin(p.y.mul(.83).add(side.mul(1.9))))).sub(mul(.24,sin(p.y.mul(2.17).add(side.mul(4.1))))).sub(mul(.1,sin(p.y.mul(5.3).add(p.x.mul(2)))))
},{p: 'vec2',return: 'float'})
export const reclaimedAt = Fn(([p]) => {
  const n = sin(p.x.mul(1.9).add(p.y.mul(.7)).add(.6)).add(sin(p.y.mul(1.45).sub(p.x.mul(1.1)).add(2.2))).add(mul(.6,sin(p.x.mul(3.7).add(p.y.mul(3.1))))).toVar()
  return clamp(n.sub(.55).div(1.1),0,1)
},{p: 'vec2',return: 'float'})
export const tilledAt = Fn(([p]) => {
  const o = p.sub(vec2(plot.x,plot.z)).toVar()
  If(abs(o.x).greaterThan(4.6).or(abs(o.y).greaterThan(3.6)),() => {
    return 0
  })
  const c = Math.cos(plot.turn), s = Math.sin(plot.turn)
  const u = o.x.mul(c).sub(o.y.mul(s)).toVar()
  const v = o.x.mul(s).add(o.y.mul(c)).toVar()
  const row = vec4(0,1,2,3).toVar()
  const d = abs(v.sub(vec4(-1.5,-.5,.55,1.5).add(mul(.12,sin(u.mul(1.05).add(row.mul(2.1))))).add(mul(.05,sin(u.mul(2.6).add(row)))))).toVar()
  d.w.addAssign(max(0,u.sub(dugTo)))
  return sub(1,smoothstep(.26,.5,min(min(d.x,d.y),min(d.z,d.w)))).mul(sub(1,smoothstep(2.9,3.4,abs(u))))
},{p: 'vec2',return: 'float'})
// How high it is: ground.js works that out for every spot, once, and writes it down here.
export const landMap = {value:null}
const lie = map(landMap)
export const cells = 561, apart = .2, edge = 56
/* The ground here, and the top of the fresh water on it, or the ground again. */
export const landAt = Fn(([p]) => {
  return see(lie,p.add(edge).div(apart).add(.5).div(cells)).xy
},{p: 'vec2',return: 'vec2'})
