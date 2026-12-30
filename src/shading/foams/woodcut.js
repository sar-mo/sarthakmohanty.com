import { Fn, If, abs, floor, fract, max, select, smoothstep, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../dice.js'
import { shoreline } from '../land.js'
import { asked, hearty, lip, plain, spilt, tones } from './hearty.js'

/*
 * Cut in wood: a few lines along the wave that swell and narrow. Where it breaks they close up
 * into one white shape, and as it ages each draws out to a point.
 */
export { hearty }
// The narrowest a line may be before it would break up into dots.
export const cut = Fn(([at, amount, least, form]) => {
  If(amount.lessThan(.04),() => { return vec3(0) })
  const q = vec2(at.x.add(soft(at.mul(vec2(.16,.45))).sub(.5).mul(1.1)),at.y).toVar(), line = floor(q.x).toVar(), luck = dice(vec2(line,3))
  const wide = smoothstep(.1,.95,amount).mul(1.5).add(soft(vec2(q.y.mul(.5).add(luck.mul(50)),line.mul(.7))).sub(.55).mul(.75)).toVar()
  const off = q.x.sub(line).sub(.5).mul(2).toVar()
  If(wide.lessThan(least).or(abs(off).greaterThan(wide)),() => { return vec3(0,0,select(wide.greaterThan(.3).and(off.lessThan(0)),.16,0)) })
  return vec3(1,tones(form),0)
},{at:'vec2',amount:'float',least:'float',form:'float',return:'vec3'})
export const grainOf = Fn(([ride]) => vec2(shoreline(ride.y).sub(ride.x).div(.4),ride.y),{ride:'vec2',return:'vec2'})
export const foamOnSea = Fn(([p, s, edge, amount, wave, time, sunny, ride, form, brink]) => {
  const front = lip(p,s,edge,amount,.11).toVar()
  If(front.z.greaterThan(0),() => { return vec4(0) })
  If(front.x.greaterThan(0),() => { return vec4(front,0) })
  const laid = spilt(p,s,amount,wave,time,form,brink).toVar()
  return vec4(cut(grainOf(ride),laid,.15,form),laid)
},asked)
export const foamOnBrook = Fn(([way, amount, time, sunny]) => cut(vec2(way.y.div(.36),way.x.add(time.mul(.4)).mul(1.3)),amount.mul(1.1),.17,plain),{way:'vec2',amount:'float',time:'float',sunny:'vec2',return:'vec3'})
// Tapering tongues, a few to each step.
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  const u = way.y.div(.25).add(drop.mul(31)).toVar(), line = floor(u).toVar(), luck = dice(vec2(line,3)).toVar(), off = abs(fract(u).sub(.5)).mul(2).toVar()
  const wide = held.mul(drop.mul(.4).add(.75)).mul(max(0,past).mul(1.3).mul(luck.add(.6)).negate().add(1.05)).sub(soft(vec2(past.mul(2.2).add(time.mul(luck.mul(.4).add(1.3))).add(luck.mul(40)),line)).mul(.35)).toVar()
  return select(off.lessThan(wide),vec2(1,select(off.greaterThan(wide.sub(.16)),.5,1)),vec2(0))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
export const foamOnSand = Fn(([p, amount, ride]) => cut(grainOf(ride),amount,.15,plain).xy.mul(vec2(.55,1)),{p:'vec2',amount:'float',ride:'vec2',return:'vec2'})
