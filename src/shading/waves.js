import { Continue, Fn, If, Loop, abs, add, clamp, exp, float, floor, fract, max, min, mul, pow, select, sin, smoothstep, sub, vec2, vec3 } from 'three/tsl'
import { shoreline, offshore } from './land.js'
import { kept, live, map, see } from './read.js'

/* The waves at the shore. shore.js and surge.js have the same sums for the page: change both. */
export const waves = kept(['flood','surgeMap','surging'],slots => {
  const flood = live(slots.flood,'float'), surgeMap = map(slots.surgeMap), surging = live(slots.surging,'float')
  const seaward = Fn(([p]) => {
    return offshore(p).add(flood.mul(11))
  },{p: 'vec2',return: 'float'})
  const drawn = Fn(([n,k]) => {
    const a = fract(n.mul(k)).toVar()
    return fract(a.mul(a.add(17.3)).mul(5.7))
  },{n: 'float',k: 'float',return: 'float'})
  const dueAt = Fn(([n]) => {
    return n.mul(6.2).add(mul(2.6,drawn(n,.618034).sub(.5)))
  },{n: 'float',return: 'float'})
  const slant = Fn(([n,z]) => {
    return mul(.1,drawn(n,.7548777).sub(.45)).mul(z).add(mul(.6,sin(z.mul(.19).add(mul(6.28,drawn(n,.5698403)))))).add(mul(.3,sin(z.mul(.43).add(mul(6.28,drawn(n,.381966))))))
  },{n: 'float',z: 'float',return: 'float'})
  const strengthOf = Fn(([n,z]) => {
    return clamp(add(.55,mul(.27,sin(n.mul(.93).add(1)))).add(mul(.5,drawn(n,.8191725).sub(.5))).mul(add(1,mul(.3,sin(z.mul(.17).add(mul(6.28,drawn(n,.4142136)))))).add(mul(.24,sin(z.mul(.39).add(mul(6.28,drawn(n,.7320508))))))),.1,1.15)
  },{n: 'float',z: 'float',return: 'float'})
  const washAt = Fn(([z,t]) => {
    const first = floor(t.div(6.2)).sub(1).toVar()
    const edge = float(0).toVar()
    Loop(3,({ i }) => {
      const n = first.add(float(i)).toVar()
      const a = strengthOf(n,z).toVar()
      const p = t.add(slant(n,z)).sub(dueAt(n)).div(add(3.9,mul(1.7,a))).toVar()
      If(p.lessThanEqual(0).or(p.greaterThanEqual(1)),() => {
        Continue()
      })
      const far = mul(2.7,sub(1,mul(1.4,max(0,flood)))).mul(a).mul(add(1,mul(.2,sin(z.mul(.9).add(n.mul(2.1))))).add(mul(.12,sin(z.mul(2.3).add(n.mul(4.7))))).add(mul(.045,sin(z.mul(6.1).add(n.mul(1.3)))))).toVar()
      edge.assign(max(edge,far.mul(select(p.lessThan(.34),sub(1,sub(1,p.div(.34)).mul(sub(1,p.div(.34)))),sub(1,pow(p.sub(.34).div(.66),1.7))))))
    })
    return edge
  },{z: 'float',t: 'float',return: 'float'})
  // x: height, y: seconds since the last crest went by, z: how big it was.
  const breakerAt = Fn(([s,z,t]) => {
    const o = max(0,s).toVar()
    const at = t.add(mul(.7,o)).add(mul(2.5,sub(1,exp(o.negate().div(5))))).add(o.div(o.add(2.5)).mul(mul(.4,sin(z.mul(.13).add(o.mul(.09)).add(.5))).add(mul(.2,sin(z.mul(.33).sub(o.mul(.13)).add(2)))).sub(mul(.7,shoreline(z).add(20.6))))).toVar()
    const first = floor(at.div(6.2)).sub(1).toVar()
    const near = sub(1,smoothstep(2.6,10,s)).toVar()
    const gone = sub(1,smoothstep(.6,3,s)).toVar()
    const back = add(1.3,mul(.35,near)).add(mul(.5,gone)).toVar()
    const front = sub(1.2,mul(.66,near)).toVar()
    const wave = vec3(0,99,0).toVar()
    Loop(3,({ i }) => {
      const n = first.add(float(i)).toVar()
      const a = strengthOf(n,z).toVar()
      const f = at.add(slant(n,z)).sub(dueAt(n)).toVar()
      wave.x.addAssign(a.mul(exp(pow(abs(f).div(select(f.greaterThan(0),back,front)),1.5).negate())))
      If(f.greaterThan(0).and(f.lessThan(wave.y)),() => {
        wave.yz.assign(vec2(f,a))
      })
    })
    const tall = add(.32,mul(.3,sub(1,smoothstep(3.4,11,s)))).mul(add(.3,mul(.7,smoothstep(.2,3.1,s)))).mul(smoothstep(-.7,.4,s)).toVar()
    wave.x.assign(tall.mul(min(1.25,wave.x)).sub(mul(.09,smoothstep(2,10,s))))
    return wave
  },{s: 'float',z: 'float',t: 'float',return: 'vec3'})
  // x: how far the water is lifted, y: how much further it runs up the sand,
  // z: how fast that is changing.
  const surgeAt = Fn(([p]) => {
    If(surging.lessThan(.5),() => {
      return vec3(0)
    })
    return see(surgeMap,clamp(p.sub(vec2(-39,-30)).div(vec2(26,60)),0,1)).xyz
  },{p: 'vec2',return: 'vec3'})
  // The sea's own waves, less whatever a shot has knocked out of them.
  const wavesAt = Fn(([s,p,t]) => {
    const wave = breakerAt(s,p.y,t).toVar()
    If(surging.greaterThan(.5),() => {
      wave.xz.mulAssign(sub(1,see(surgeMap,clamp(p.sub(vec2(-39,-30)).div(vec2(26,60)),0,1)).w))
    })
    return wave
  },{s: 'float',p: 'vec2',t: 'float',return: 'vec3'})
  const surgeSlope = Fn(([p]) => {
    If(surging.lessThan(.5),() => {
      return vec2(0)
    })
    const e = float(.27).toVar()
    return vec2(surgeAt(p.add(vec2(e,0))).x.sub(surgeAt(p.sub(vec2(e,0))).x),surgeAt(p.add(vec2(0,e))).x.sub(surgeAt(p.sub(vec2(0,e))).x)).div(mul(2,e))
  },{p: 'vec2',return: 'vec2'})
  return {flood, surgeMap, surging, seaward, drawn, dueAt, slant, strengthOf, washAt, breakerAt, surgeAt, wavesAt, surgeSlope}
})
