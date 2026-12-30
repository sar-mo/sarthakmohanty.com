import { Fn, If, abs, float, floor, max, select, smoothstep, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../dice.js'
import { shoreline } from '../land.js'
import { asked, hearty, lip, plain, spilt, tones } from './hearty.js'

/*
 * Laid on with a broad brush, in a few long strokes along the wave with the water left dark
 * between them. As it ages each stroke is shorter and drier.
 */
export { hearty }
// x is whether there is a stroke here, y its luck, and z how near its lower side.
export const coat = Fn(([q, amount, seed]) => {
  const row = floor(q.x).toVar(), u = q.y.add(dice(vec2(row,seed)).mul(7)).toVar(), cell = floor(u).toVar(), luck = dice(vec2(cell,row).add(seed)).toVar()
  const full = smoothstep(luck.mul(.55),luck.mul(.55).add(.45),amount).toVar()
  const along = u.sub(cell).sub(.5).div(max(full.mul(.49),.001)).toVar(), across = q.x.sub(row).sub(.5).mul(2).toVar()
  // It starts blunt, and the hairs of the brush part toward the end of it.
  const hair = dice(vec2(floor(q.x.mul(5)),cell.mul(7).add(row))), thick = full.mul(.38).add(.5).mul(smoothstep(0,1,along).mul(.45).oneMinus()).toVar()
  return select(full.greaterThan(.12).and(along.greaterThan(across.mul(.12).mul(across).sub(1))).and(along.lessThan(hair.mul(.7).oneMinus())).and(abs(across).lessThan(thick)),vec3(1,luck,across.div(thick)),vec3(0))
},{q:'vec2',amount:'float',seed:'float',return:'vec3'})
export const painted = Fn(([at, amount, form]) => {
  If(amount.lessThan(.04),() => { return vec3(0) })
  const q = vec2(at.x.add(soft(at.mul(vec2(.14,.9))).sub(.5).mul(.9)),at.y).toVar(), top = vec3(0).toVar()
  If(amount.greaterThan(.5),() => { top.assign(coat(q.mul(vec2(.8,.9)).add(.4),amount.mul(1.9).sub(.95),40)) })
  If(top.x.greaterThan(0),() => { return vec3(1,tones(form.add(.1).sub(select(top.z.lessThan(-.55),.4,0))),0) })
  const under = coat(q,amount.mul(1.25),0).toVar()
  If(under.x.greaterThan(0),() => { return vec3(1,tones(form.sub(under.y.mul(.25)).sub(select(under.z.lessThan(-.5),.3,0))),0) })
  return vec3(0,0,smoothstep(.25,.6,amount).mul(.22))
},{at:'vec2',amount:'float',form:'float',return:'vec3'})
export const lie = Fn(([ride]) => vec2(shoreline(ride.y).sub(ride.x).div(.19),ride.y.div(1.7)),{ride:'vec2',return:'vec2'})
export const foamOnSea = Fn(([p, s, edge, amount, wave, time, sunny, ride, form, brink]) => {
  // One bold stroke all along the front.
  const front = lip(p,s,edge,amount,dice(vec2(floor(p.y.mul(2)),floor(s.add(edge).mul(30)))).mul(.05).add(.17)).toVar()
  If(front.z.greaterThan(0),() => { return vec4(0) })
  If(front.x.greaterThan(0),() => { return vec4(front,0) })
  const laid = spilt(p,s,amount,wave,time,form,brink).toVar()
  return vec4(painted(lie(ride),laid,form),laid)
},asked)
export const foamOnBrook = Fn(([way, amount, time, sunny]) => painted(vec2(way.y.div(.12),way.x.add(time.mul(.4)).div(.8)),amount,plain),{way:'vec2',amount:'float',time:'float',sunny:'vec2',return:'vec3'})
// Long ones from the top down.
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  const one = coat(vec2(way.y.div(.17).add(drop.mul(31)),past.mul(1.3).add(time.mul(1.1))),held.mul(drop.mul(.6).add(.75)),float(3)).toVar()
  return vec2(one.x,select(one.z.lessThan(-.35),.3,select(one.y.greaterThan(.5),1,.75)))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
export const foamOnSand = Fn(([p, amount, ride]) => painted(lie(ride),amount,plain).xy.mul(vec2(.55,1)),{p:'vec2',amount:'float',ride:'vec2',return:'vec2'})
