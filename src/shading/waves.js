import { Continue, Fn, If, Loop, abs, add, clamp, exp, float, floor, fract, max, min, mul, pow, select, sin, smoothstep, sub, vec2, vec3, vec4 } from 'three/tsl'
import { shoreline, offshore } from './land.js'
import { kept, live, map, see } from './read.js'
import { long, many } from '../world/combers.js'
import { ahead, comes, goes, period, reach } from '../world/shore.js'
import { box, north, west } from '../world/surge.js'

/* The waves at the shore. shore.js has the numbers, and the same sums for the page: change both. */
const lasts = ({least,more}, a) => add(least,mul(more,a))
export const waves = kept(['flood','combers','surgeMap','surging'],slots => {
  const flood = live(slots.flood,'float'), combers = map(slots.combers), surgeMap = map(slots.surgeMap), surging = live(slots.surging,'float')
  const seaward = Fn(([p]) => {
    return offshore(p).add(flood.mul(11))
  },{p: 'vec2',return: 'float'})
  const disturbed = p => see(surgeMap,clamp(p.sub(vec2(west,north)).div(vec2(...box)),0,1))
  // Of one wave, at one place along the beach. x: how big it is, y: how much sooner it comes.
  const comber = (n, z) => see(combers,vec2(z.div(long).add(.5),fract(n.add(.5).div(many)))).xy
  // x: how far up the sand the water has got, y: how fast that changes. A wave may still run up under what the
  // last one left, so z and w say the same of the one that is coming, from a little way out on.
  const washAt = Fn(([z,t]) => {
    const first = floor(t.div(period)).sub(1).toVar()
    const run = vec4(0).toVar()
    Loop(3,({ i }) => {
      const n = first.add(float(i)).toVar()
      const one = comber(n,z).toVar(), a = one.x
      const since = t.add(one.y).sub(n.mul(period)).add(ahead).toVar(), coming = lasts(comes,a).toVar(), going = lasts(goes,a).toVar()
      const up = since.div(coming).toVar(), down = since.sub(coming).div(going).toVar()
      If(since.lessThanEqual(-.9).or(down.greaterThanEqual(1)),() => {
        Continue()
      })
      const uneven = reach.tongues.reduce((sum, {long,close,on}) => sum.add(mul(long,sin(z.mul(close).add(n.mul(on))))),float(1))
      const far = mul(reach.far,sub(1,mul(reach.flooded,max(0,flood)))).mul(a).mul(uneven).toVar()
      const now = vec2(0).toVar()
      If(up.lessThan(1),() => {
        const yet = max(0,up).toVar()
        now.assign(far.mul(vec2(yet.mul(sub(2,yet)).add(min(0,up).mul(2)),mul(2,sub(1,yet)).div(coming).mul(smoothstep(-.9,-.1,since)))))
        If(now.y.greaterThan(run.w),() => { run.zw.assign(now) })
      }).Else(() => { now.assign(far.mul(vec2(sub(1,pow(down,1.7)),pow(down,.7).mul(-1.7).div(going)))) })
      If(now.x.greaterThan(run.x),() => { run.xy.assign(now) })
    })
    return run
  },{z: 'float',t: 'float',return: 'vec4'})
  // x: height, y: seconds since the last crest went by, z: how big it was.
  const breakerAt = Fn(([s,z,t]) => {
    const o = max(0,s).toVar()
    const at = t.add(mul(.7,o)).add(mul(2.5,sub(1,exp(o.negate().div(5))))).add(o.div(o.add(2.5)).mul(mul(.4,sin(z.mul(.13).add(o.mul(.09)).add(.5))).add(mul(.2,sin(z.mul(.33).sub(o.mul(.13)).add(2)))).sub(mul(.7,shoreline(z).add(20.6))))).toVar()
    const first = floor(at.div(period)).sub(1).toVar()
    const near = sub(1,smoothstep(2.6,10,s)).toVar()
    const gone = sub(1,smoothstep(.6,3,s)).toVar()
    const back = add(1.3,mul(.35,near)).add(mul(.5,gone)).toVar()
    const front = sub(1.2,mul(.66,near)).toVar()
    const wave = vec3(0,99,0).toVar()
    Loop(3,({ i }) => {
      const n = first.add(float(i)).toVar()
      const one = comber(n,z).toVar(), a = one.x
      const f = at.add(one.y).sub(n.mul(period)).toVar()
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
    return disturbed(p).xyz
  },{p: 'vec2',return: 'vec3'})
  // The sea's own waves, less whatever a shot has knocked out of them.
  const wavesAt = Fn(([s,p,t]) => {
    const wave = breakerAt(s,p.y,t).toVar()
    If(surging.greaterThan(.5),() => {
      wave.xz.mulAssign(sub(1,disturbed(p).w))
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
  return {flood, seaward, washAt, surgeAt, wavesAt, surgeSlope}
})
