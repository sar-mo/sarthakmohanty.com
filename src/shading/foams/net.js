import { Fn, If, Loop, exp, float, floor, length, log, max, min, mix, mod, select, sin, smoothstep, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../dice.js'
import { asked, hearty, lip, plain, spilt, tones } from './hearty.js'

/*
 * A net. Round holes open in it, large ones and small ones, and grow until only threads are
 * left between them, thickest where three meet. Then the threads tear, and the knots go last.
 */
export { hearty }
// How near the seam between two holes this is: nought in the middle of one, .7 on a seam
// and more in a knot.
export const seam = Fn(([p, blunt]) => {
  const home = floor(p).toVar(), near = float(9).toVar(), sum = float(0).toVar()
  Loop(9,({i}) => {
    const spot = home.add(vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1))).toVar(), luck = vec2(dice(spot),dice(spot.add(17))).toVar()
    const d = length(p.sub(spot).sub(.5).sub(luck.sub(.5).mul(.85))).mul(luck.x.mul(.4).add(.85)).toVar()
    near.assign(min(near,d))
    sum.addAssign(exp(blunt.negate().mul(d)))
  })
  return blunt.mul(near).add(log(sum))
},{p:'vec2',blunt:'float',return:'float'})
export const threads = Fn(([at, amount, form]) => {
  If(amount.lessThan(.03),() => { return vec3(0) })
  const p = at.add(vec2(sin(at.y.mul(2.3).add(at.x)),sin(at.x.mul(1.9).sub(at.y.mul(.7)))).mul(.2)).toVar()
  // Fresh it is a sheet with hardly a hole in it, and at the last it is thin as string.
  const worn = smoothstep(.02,.8,amount).oneMinus().add(soft(p.mul(.7).add(4)).sub(.5).mul(.4)).toVar()
  const web = seam(p,7).sub(mix(-.12,1.02,worn)).toVar()
  If(worn.lessThan(.7),() => { web.assign(max(web,seam(p.mul(2.4).add(9),6).sub(mix(-.2,1.25,worn.div(.7))))) })
  If(web.lessThan(0),() => { return vec3(0,0,select(web.greaterThan(-.16),worn.mul(.6).oneMinus().mul(.2),0)) })
  // Where it is thick the holes have sides to them.
  return vec3(1,tones(form.sub(select(web.lessThan(.11).and(worn.lessThan(.5)),.35,0)).add(soft(p.mul(1.3).add(20)).sub(.5).mul(.3))),0)
},{at:'vec2',amount:'float',form:'float',return:'vec3'})
export const foamOnSea = Fn(([p, s, edge, amount, wave, time, sunny, ride, form, brink]) => {
  const front = lip(p,s,edge,amount,.07).toVar()
  If(front.z.greaterThan(0),() => { return vec4(0) })
  If(front.x.greaterThan(0),() => { return vec4(front,0) })
  const laid = spilt(p,s,amount,wave,time,form,brink).toVar()
  return vec4(threads(ride.mul(vec2(1.7,1.4)),laid,form),laid)
},asked)
export const foamOnBrook = Fn(([way, amount, time, sunny]) => threads(vec2(way.x.add(time.mul(.4)),way.y).mul(vec2(2.4,3.4)),amount,plain),{way:'vec2',amount:'float',time:'float',sunny:'vec2',return:'vec3'})
// A torn sheet, with long holes in it that open as they fall.
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  const web = seam(vec2(way.y.mul(4.4).add(drop.mul(31)),past.mul(3.4).add(time.mul(1.7))),7).sub(mix(.98,.22,held.mul(drop.mul(.45).add(.55)))).sub(max(0,past).mul(.5)).toVar()
  return select(web.greaterThan(0),vec2(1,select(web.lessThan(.14),.35,1)),vec2(0))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
export const foamOnSand = Fn(([p, amount, ride]) => threads(ride.mul(vec2(1.7,1.4)),amount,plain).xy.mul(vec2(.55,1)),{p:'vec2',amount:'float',ride:'vec2',return:'vec2'})
