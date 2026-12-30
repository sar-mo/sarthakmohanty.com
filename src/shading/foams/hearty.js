import { Fn, If, Loop, exp, float, floor, max, min, select, smoothstep, sqrt, vec2, vec3 } from 'three/tsl'
import { dice, soft } from '../dice.js'

/*
 * What the ones below have in common. A `hearty` one has the beach remember which bit of water each
 * bit of foam was on, so that it is carried along whole, and has more of the waves go white.
 */
export const hearty = true
// What `form` is wherever nobody works it out.
export const plain = float(.8)
export const tones = Fn(([v]) => select(v.greaterThan(.62),1,select(v.greaterThan(.34),.62,.22)),{v:'float',return:'float'})
// Out where the sea is deep a tall crest spills a little and leaves it lying behind, and
// thin old rafts of it drift about. What it gives is what is called `laid` there.
export const spilt = Fn(([p, s, thick, wave, time, form, brink]) => {
  const patchy = soft(vec2(p.y.mul(.42),s.mul(.1).add(time.mul(.04)))).toVar()
  const amount = max(thick,brink.mul(patchy.mul(.75).add(.45)).mul(smoothstep(4,8,s).oneMinus())).toVar()
  // It comes down the front in tatters, with the dark of the wave between them.
  amount.mulAssign(smoothstep(.42,.74,form).oneMinus().mul(.85).mul(smoothstep(.3,.6,soft(vec2(p.y.mul(2.3),s.mul(.8).add(time.mul(.35)))).mul(.7).add(soft(vec2(p.y.mul(6.1),s.mul(1.6).add(time.mul(.5)))).mul(.3)))).oneMinus())
  If(s.lessThan(.8).or(s.greaterThan(14)),() => { return amount })
  const spill = smoothstep(0,.05,wave.y).mul(exp(wave.y.mul(-1.25))).mul(smoothstep(.42,.8,wave.z.mul(.6).add(patchy.mul(.55)))).mul(smoothstep(4,9,s).oneMinus()).mul(smoothstep(.8,2,s)).toVar()
  // The top of a breaker goes white all along, here and there, before it goes over.
  spill.assign(max(spill,smoothstep(.2,.33,wave.x.add(patchy.sub(.5).mul(.3))).mul(smoothstep(4.5,8,s).oneMinus())))
  const raft = smoothstep(.52,.8,soft(p.mul(vec2(.42,.2)).add(vec2(time.mul(.012),3))).mul(.62).add(soft(p.mul(vec2(1.1,.5)).add(9)).mul(.38))).mul(.4).mul(smoothstep(2,5,s)).mul(smoothstep(10,14,s).oneMinus())
  return max(amount,max(spill.mul(.9),raft))
},{p:'vec2',s:'float',thick:'float',wave:'vec3',time:'float',form:'float',brink:'float',return:'float'})
// The front of the wash is a row of round tongues. How far back from the furthest any of it
// can be the edge is here, from 0 to 1.
export const tongues = Fn(([u]) => {
  const home = floor(u).toVar(), back = float(1).toVar()
  Loop(3,({i}) => {
    const n = home.add(float(i).sub(1)).toVar()
    const d = u.sub(n).sub(.5).sub(dice(vec2(n,5)).sub(.5).mul(.5)).div(dice(vec2(n,8)).mul(.3).add(.62)).toVar()
    If(d.mul(d).lessThan(1),() => { back.assign(min(back,sqrt(d.mul(d).oneMinus()).mul(dice(vec2(n,2)).mul(.4).add(.6)).oneMinus())) })
  })
  return back
},{u:'float',return:'float'})
// While the wash runs up, its front stands a little out of the sand: a side in the shade and
// a bright top. x and y as ever, and z is one where the water has got ahead of its foam.
export const lip = Fn(([p, s, edge, amount, wide]) => {
  If(s.greaterThan(.7).or(edge.lessThan(.08)),() => { return vec3(0) })
  const up = smoothstep(.4,.75,amount).mul(min(1,edge.mul(1.6))).toVar(), back = s.add(edge).sub(tongues(p.y.mul(1.5)).mul(.12)).toVar()
  If(back.lessThan(0),() => { return vec3(0,0,1) })
  return select(up.lessThan(.1).or(back.greaterThan(wide.mul(up).add(.03))),vec3(0),vec3(1,select(back.lessThan(up.mul(.035).add(.01)),.1,1),0))
},{p:'vec2',s:'float',edge:'float',amount:'float',wide:'float',return:'vec3'})

// What every foamOnSea of these is asked. `ride` is the place in the water that is here now, which goes up
// the sand and back with it. `form` is how much light the side of the wave gets: little on the front of a
// breaker, and plenty on top. `brink` is how near this is to the top of a steep front, whatever its size.
// They give what `laid` says as w: how much there really is, for where it is too far off to draw.
export const asked = {p:'vec2',s:'float',edge:'float',amount:'float',wave:'vec3',time:'float',sunny:'vec2',ride:'vec2',form:'float',brink:'float',return:'vec4'}
