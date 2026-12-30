import { Fn, If, Loop, abs, add, array, atan, clamp, cos, dot, exp, float, length, max, min, mix, mul, select, sin, smoothstep, sqrt, sub, vec2, vec4 } from 'three/tsl'

/* The lie of the land. terrain.js and plot.js have the same sums for the page: change both. */
export const pools = array([vec4(.851,7.3,1.85,1.22),vec4(-.939,10.9,2.1,1.4),vec4(-.783,5.3,.8,.54),vec4(.991,-11.6,2,1.32),vec4(-.569,27,1.7,1.1),vec4(26.2,-8.6,1.5,1.1)])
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
export const streamLevel = Fn(([x]) => {
  const high = float(-.56).sub(mul(.008,max(0,sub(20,max(x,-8))))).toVar()
  If(x.greaterThan(-7),() => {
    high.addAssign(mul(.26,smoothstep(-6.2,-6,x)).add(mul(.3,smoothstep(25.5,25.7,x))).add(mul(.92,smoothstep(26.9,27.1,x))).add(mul(.34,smoothstep(28.9,29.1,x))))
  })
  return mix(high,float(-1.15).add(mul(.08,x.add(19.6))).sub(.04),sub(1,smoothstep(-16.5,-13.5,x)))
},{x: 'float',return: 'float'})
export const streamDepth = Fn(([x]) => {
  return add(.24,mul(.4,bell(x,-11,2.4))).add(mul(.24,bell(x,26,.9))).sub(mul(.15,sub(1,smoothstep(-17,-14,x))))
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
export const streamLevelAt = Fn(([p]) => {
  If(p.x.lessThan(-9).or(p.x.greaterThan(-3).and(p.x.lessThan(23))),() => {
    return streamLevel(p.x)
  })
  const h = streamTurn(p.x).toVar()
  return streamLevel(p.x.add(p.y.sub(runAt(p.x)).mul(h).div(add(1,h.mul(h)))))
},{p: 'vec2',return: 'float'})
export const bankAt = Fn(([p]) => {
  const far = abs(p.y.sub(runAt(p.x))).toVar()
  return select(far.greaterThan(9),9,far.div(length(vec2(1,streamTurn(p.x)))).sub(breadthAt(p.x)))
},{p: 'vec2',return: 'float'})
export const carved = Fn(([p,y]) => {
  const e = bankAt(p).toVar()
  If(e.greaterThan(4),() => {
    return y
  })
  const top = streamLevelAt(p).toVar()
  If(e.lessThan(0),() => {
    const d = add(1,e.div(breadthAt(p.x))).toVar()
    return top.sub(streamDepth(p.x).mul(sub(1,d.mul(d))))
  })
  const wide = add(2.3,mul(.7,sin(p.x.mul(.7).add(select(p.y.greaterThan(runAt(p.x)),2,0))))).sub(mul(1.1,sub(1,smoothstep(-17,-14,p.x)))).toVar()
  return mix(top.add(mul(.3,e)),y,smoothstep(0,wide,e))
},{p: 'vec2',y: 'float',return: 'float'})
export const hillAt = Fn(([p]) => {
  const rise = clamp(sub(4,p.y).add(mul(.6,sin(p.x.mul(.6)))).div(13),0,1).toVar()
  const y = mul(4.5,rise).mul(rise).mul(sub(3,mul(2,rise))).mul(smoothstep(-14,-2.5,p.x)).add(mul(.24,sin(p.x.mul(.8))).mul(cos(p.y.mul(.55)))).toVar()
  const knolls = array([vec4(7.3,-.6,27,.72),vec4(20.5,.6,24,.95),vec4(12.5,21,30,.8),vec4(-4.5,21.5,34,.95),vec4(31,12,78,1.75),vec4(-13.5,-4,26,.55),vec4(15,-6,34,.7),vec4(30.5,-3,40,.85),vec4(23,-20,46,1.1),vec4(-7,-27,40,.8),vec4(16,28.5,44,1),vec4(-12,29,36,.8)])
  Loop(12,({ i }) => {
    const d = p.sub(knolls.element(i).xy).toVar()
    const k = max(0,sub(1,dot(d,d).div(knolls.element(i).z))).toVar()
    y.addAssign(knolls.element(i).w.mul(k).mul(k).mul(sub(3,mul(2,k))))
  })
  const back = sub(1.76,mul(.13,p.x.sub(19.4))).add(mul(.1,sin(p.x.mul(2.1)))).sub(p.y).toVar()
  If(back.greaterThan(0).and(back.lessThan(6)),() => {
    y.addAssign(mul(.92,smoothstep(0,.75,back)).mul(sub(1,smoothstep(1,6,back))).mul(sub(1,smoothstep(2.3,3.9,abs(p.x.sub(21.3))))))
  })
  return carved(p,mix(y,-1.15,smoothstep(-9.5,-4.2,offshore(p))))
},{p: 'vec2',return: 'float'})
export const poolAt = Fn(([p]) => {
  const q = float(81).toVar()
  Loop(6,({ i }) => {
    const delta = p.sub(pools.element(i).xy).div(pools.element(i).zw).toVar()
    q.assign(min(q,dot(delta,delta)))
  })
  return sqrt(q)
},{p: 'vec2',return: 'float'})
// The ground dips to meet each of them.
export const dipped = Fn(([p,y_immutable]) => {
  const y = y_immutable.toVar()
  const levels = array([-.147,-.207,.087,4.62,.019,4.441])
  Loop(6,({ i }) => {
    const q = length(p.sub(pools.element(i).xy).div(pools.element(i).zw)).toVar()
    If(q.lessThan(1),() => {
      y.assign(levels.element(i))
    })
  })
  return y
},{p: 'vec2',y: 'float',return: 'float'})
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
  const o = p.sub(vec2(17,7.4)).toVar()
  If(abs(o.x).greaterThan(4.6).or(abs(o.y).greaterThan(3.6)),() => {
    return 0
  })
  const u = o.x.mul(.995).sub(o.y.mul(-.09983)).toVar()
  const v = o.x.mul(-.09983).add(o.y.mul(.995)).toVar()
  const row = vec4(0,1,2,3).toVar()
  const d = abs(v.sub(vec4(-1.5,-.5,.55,1.5).add(mul(.12,sin(u.mul(1.05).add(row.mul(2.1))))).add(mul(.05,sin(u.mul(2.6).add(row)))))).toVar()
  d.w.addAssign(max(0,u.sub(.95)))
  return sub(1,smoothstep(.26,.5,min(min(d.x,d.y),min(d.z,d.w)))).mul(sub(1,smoothstep(2.9,3.4,abs(u))))
},{p: 'vec2',return: 'float'})
