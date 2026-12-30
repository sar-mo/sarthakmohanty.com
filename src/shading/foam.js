import { Fn, If, Loop, add, clamp, dot, float, floor, fract, max, min, mix, mod, mul, select, sin, smoothstep, sqrt, sub, vec2, vec3 } from 'three/tsl'

/* The usual foam. The others are in foams/. */
export const dice = Fn(([p]) => {
  return fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
},{p: 'vec2',return: 'float'})
export const soft = Fn(([p]) => {
  const a = floor(p).toVar()
  const f = fract(p).toVar()
  f.assign(f.mul(f).mul(sub(3,mul(2,f))))
  return mix(mix(dice(a),dice(a.add(vec2(1,0))),f.x),mix(dice(a.add(vec2(0,1))),dice(a.add(1)),f.x),f.y)
},{p: 'vec2',return: 'float'})
// A raft of clumps, each with an edge and a side in the light. Where it is thick they lie close.
// As it thins, holes open in the middle of them until only lace is left, and then that breaks.
// It is there or it is not: it never turns to mist.
export const suds = Fn(([p_immutable,amount,run,sunny]) => {
  const p = p_immutable.toVar()
  If(amount.lessThan(.03),() => {
    return vec2(0)
  })
  p.addAssign(mul(.3,vec2(sin(p.y.mul(1.1)),sin(p.x.mul(.9).add(p.y.mul(.4))))))
  // Rolled up along the crest, then drawn out down the beach.
  const worn = mix(soft(p.mul(vec2(2,1.1))),soft(p.mul(vec2(.95,2.4))),run).mul(.6).add(soft(p.mul(vec2(2.7,3.6)).add(7)).mul(.4)).toVar()
  const left = amount.mul(1.2).sub(worn.sub(.12).mul(1.25)).toVar()
  If(left.lessThan(-.08),() => {
    return vec2(0)
  })
  const q = p.mul(mix(vec2(1.75,1.35),vec2(1.5,1.8),run)).add(mul(.3,vec2(soft(p.mul(3)),soft(p.mul(3).add(31))))).toVar()
  const home = floor(q).toVar()
  const at = q.sub(home).toVar()
  const lean = vec2(0).toVar()
  const near = float(9).toVar()
  const next = float(9).toVar()
  const own = float(0).toVar()
  Loop(9,({ i }) => {
    const c = vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1)).toVar()
    const spot = home.add(c).toVar()
    const mark = dice(spot).toVar()
    const d = at.sub(c).sub(.5).sub(mul(.95,vec2(mark,dice(spot.add(17))).sub(.5))).toVar()
    const far = dot(d,d).toVar()
    If(far.lessThan(near),() => {
      next.assign(near)
      near.assign(far)
      own.assign(mark)
      lean.assign(d)
    }).Else(() => {
      next.assign(min(next,far))
    })
  })
  const seam = sqrt(next).sub(sqrt(near)).toVar()
  const there = sub(1,smoothstep(0,.05,seam.sub(mul(.95,smoothstep(-.12,.5,left))))).toVar()
  const tone = add(.56,mul(.3,own)).add(mul(.55,dot(lean,sunny))).sub(mul(.22,sub(1,smoothstep(0,.1,seam))).mul(smoothstep(.2,.6,left))).toVar()
  return vec2(there,floor(clamp(tone,0,.99).mul(4)).div(3))
},{p: 'vec2',amount: 'float',run: 'float',sunny: 'vec2',return: 'vec2'})
export const foamOnSea = Fn(([p,s,edge,amount,wave,time,sunny]) => {
  const ride = p.add(vec2(mul(.12,sin(p.y.mul(1.7).add(time.mul(.4)))),mul(.1,sin(p.x.mul(2.1).sub(time.mul(.3)))))).toVar()
  ride.x.subAssign(edge.mul(sub(1,smoothstep(-.4,6,s))))
  const raft = suds(ride,amount,sub(1,smoothstep(.2,2.6,s)),sunny).toVar()
  // Where the water ends it holds itself up in a bead, thicker in places.
  If(s.lessThan(.4).and(edge.greaterThan(.12)).and(s.add(edge).lessThan(add(.012,mul(.075,soft(vec2(p.y.mul(2.6),3)))))),() => {
    raft.assign(vec2(1,max(raft.y,.67)))
  })
  return vec3(raft,0)
},{p: 'vec2',s: 'float',edge: 'float',amount: 'float',wave: 'vec3',time: 'float',sunny: 'vec2',return: 'vec3'})
export const foamOnBrook = Fn(([way,amount,time,sunny]) => {
  // It is a small stream, and so are its clumps.
  return vec3(suds(vec2(way.x.add(time.mul(.4)),way.y).mul(2.1),amount,.8,sunny),0)
},{way: 'vec2',amount: 'float',time: 'float',sunny: 'vec2',return: 'vec3'})
export const foamOverStep = Fn(([way,past,held,drop,time]) => {
  const cord = floor(way.y.div(.075).add(drop.mul(31))).toVar()
  const luck = dice(vec2(cord,3)).toVar()
  const go = past.mul(3.2).add(time.mul(add(1.5,mul(.6,luck)))).add(luck.mul(7)).toVar()
  const bit = dice(vec2(cord,floor(go))).toVar()
  return select(held.mul(add(.55,drop)).greaterThan(add(.2,mul(.5,bit).mul(luck))),vec2(1,add(.15,mul(.85,bit))),vec2(0))
},{way: 'vec2',past: 'float',held: 'float',drop: 'float',time: 'float',return: 'vec2'})
export const foamOnSand = Fn(([p,amount]) => {
  const raft = suds(p,amount.mul(.7),.35,vec2(.6,.8)).toVar()
  return vec2(raft.x.mul(.6).mul(smoothstep(.1,.4,amount)),raft.y)
},{p: 'vec2',amount: 'float',return: 'vec2'})
