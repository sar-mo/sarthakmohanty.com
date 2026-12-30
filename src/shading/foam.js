import { Fn, If, Loop, exp, float, floor, length, log, max, min, mix, mod, select, sin, smoothstep, sqrt, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from './dice.js'

/*
 * White water, wherever it is: on the sea, on the sand, or down the steps of the stream.
 *
 * It is laid on thick where a wave goes over. Then round holes open in it, large ones and small
 * ones, and grow until only threads are left between them, thickest where three meet. The threads
 * tear, and the knots go last. It gets smaller and never fainter. world/strand.js keeps how thick
 * it lies, how much air is still under it, and how far the water has carried it, so a hole that
 * has opened is the same hole until it is gone, and is drawn out as the water runs back.
 *
 * What these give is x: whether there is any here, y: how light it is, and z: how much it shades the water.
 */
const tones = Fn(([v]) => select(v.greaterThan(.62),1,select(v.greaterThan(.34),.62,.22)),{v:'float',return:'float'})
// How light it is wherever nobody works it out.
const plain = float(.8)

// How near the seam between two holes this is: nought in the middle of one, .7 on a seam
// and more in a knot.
const seam = Fn(([p, blunt]) => {
  const home = floor(p).toVar(), near = float(9).toVar(), sum = float(0).toVar()
  Loop(9,({i}) => {
    const spot = home.add(vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1))).toVar(), luck = vec2(dice(spot),dice(spot.add(17))).toVar()
    const d = length(p.sub(spot).sub(.5).sub(luck.sub(.5).mul(.85))).mul(luck.x.mul(.6).add(.72)).toVar()
    near.assign(min(near,d))
    sum.addAssign(exp(blunt.negate().mul(d)))
  })
  return blunt.mul(near).add(log(sum))
},{p:'vec2',blunt:'float',return:'float'})
const threads = Fn(([at, amount, air, form]) => {
  If(amount.lessThan(.03),() => { return vec3(0) })
  const p = at.add(vec2(soft(at.mul(1.4)),soft(at.mul(1.4).add(31))).sub(.5).mul(.55)).toVar()
  // Fresh it is a sheet with hardly a hole in it, and at the last it is thin as string.
  const worn = smoothstep(.02,.8,amount).oneMinus().add(soft(p.mul(.55).add(4)).sub(.5).mul(.6)).toVar()
  const web = seam(p,5.5).sub(mix(-.12,1.12,worn)).toVar()
  If(worn.lessThan(.7),() => { web.assign(max(web,seam(p.mul(2).add(9),5.5).sub(mix(-.2,1.3,worn.div(.7))))) })
  // Some threads tear long before others.
  web.subAssign(smoothstep(.4,.85,worn).mul(smoothstep(.35,.7,soft(p.mul(1.3).add(40)))).mul(.35))
  If(web.lessThan(0),() => { return vec3(0,0,select(web.greaterThan(-.16),worn.mul(.6).oneMinus().mul(.2),0)) })
  // Where it is thick the holes have sides to them, and it is painted along the wave in long strokes,
  // lighter the fresher it is.
  const side = select(web.lessThan(.1).and(worn.lessThan(.55)),.4,0), stroke = soft(at.mul(vec2(3.4,.8)).add(20)).mul(.65).add(soft(at.mul(vec2(8,2.1)).add(50)).mul(.35)).sub(.5)
  return vec3(1,tones(form.sub(.26).sub(side).add(stroke.mul(.75)).add(air.mul(.16))),0)
},{at:'vec2',amount:'float',air:'float',form:'float',return:'vec3'})

// The front of anything that runs forward is a row of round tongues, some ahead of others. How far
// back from the furthest any of it can be the edge is here, from 0 to 1.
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
// a bright top. z is one where the water has got ahead of its foam.
const lip = Fn(([p, s, edge, amount]) => {
  If(s.greaterThan(.7).or(edge.lessThan(.08)),() => { return vec3(0) })
  const up = smoothstep(.4,.75,amount).mul(min(1,edge.mul(1.6))).toVar(), back = s.add(edge).sub(tongues(p.y.mul(1.5)).mul(.12)).toVar()
  If(back.lessThan(0),() => { return vec3(0,0,1) })
  return select(up.lessThan(.1).or(back.greaterThan(up.mul(.07).add(.03))),vec3(0),vec3(1,select(back.lessThan(up.mul(.035).add(.01)),.1,1),0))
},{p:'vec2',s:'float',edge:'float',amount:'float',return:'vec3'})
// Out where the sea is deep a tall crest spills a little and leaves it lying behind, and
// thin old rafts of it drift about.
const spilt = Fn(([p, s, thick, wave, time]) => {
  If(s.lessThan(.8).or(s.greaterThan(14)),() => { return thick })
  const patchy = soft(vec2(p.y.mul(.42),s.mul(.1).add(time.mul(.04)))).toVar()
  const spill = smoothstep(0,.05,wave.y).mul(exp(wave.y.mul(-1.25))).mul(smoothstep(.42,.8,wave.z.mul(.6).add(patchy.mul(.55)))).mul(smoothstep(4,9,s).oneMinus()).mul(smoothstep(.8,2,s)).toVar()
  const raft = smoothstep(.52,.8,soft(p.mul(vec2(.42,.2)).add(vec2(time.mul(.012),3))).mul(.62).add(soft(p.mul(vec2(1.1,.5)).add(9)).mul(.38))).mul(.4).mul(smoothstep(2,5,s)).mul(smoothstep(10,14,s).oneMinus())
  return max(thick,max(spill.mul(.9),raft))
},{p:'vec2',s:'float',thick:'float',wave:'vec3',time:'float',return:'float'})

/* On the sea. p is the place and s how far out that is, edge how far up the sand the water has got, amount how
   thick the foam lies, air how fresh it is, and wave the breaker here (see shore.js). `ride` is the place in the water that is here
   now, which goes up the sand and back with it. `form` is how much light the side of the wave gets: little on the
   front of a breaker, and plenty on top. w is how much there really is, for where it is too far off to draw. */
export const foamOnSea = Fn(([p, s, edge, amount, air, wave, time, ride, form]) => {
  const front = lip(p,s,edge,amount).toVar()
  If(front.z.greaterThan(0),() => { return vec4(0) })
  If(front.x.greaterThan(0),() => { return vec4(front,0) })
  const laid = spilt(p,s,amount,wave,time).toVar()
  return vec4(threads(ride.mul(vec2(1.35,1.1)),laid,air,form),laid)
},{p:'vec2',s:'float',edge:'float',amount:'float',air:'float',wave:'vec3',time:'float',ride:'vec2',form:'float',return:'vec4'})
/* In the stream, where way is along it and across it. */
export const foamOnBrook = Fn(([way, amount, time]) => threads(vec2(way.x.add(time.mul(.4)),way.y).mul(vec2(2.4,3.4)),amount,.3,plain),{way:'vec2',amount:'float',time:'float',return:'vec3'})
/* Down a step of it: a torn sheet, with long holes in it that open as they fall. past is how far below the lip,
   and held how much water comes over it. */
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  const web = seam(vec2(way.y.mul(4.4).add(drop.mul(31)),past.mul(3.4).add(time.mul(1.7))),7).sub(mix(.98,.22,held.mul(drop.mul(.45).add(.55)))).sub(max(0,past).mul(.5)).toVar()
  return select(web.greaterThan(0),vec2(1,select(web.lessThan(.14),.35,1)),vec2(0))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
/* What the last wave left lying on the sand. */
export const foamOnSand = Fn(([ride, amount]) => threads(ride.mul(vec2(1.35,1.1)),amount,0,plain).xy.mul(vec2(.55,1)),{ride:'vec2',amount:'float',return:'vec2'})
