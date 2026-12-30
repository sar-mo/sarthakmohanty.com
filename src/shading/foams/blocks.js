import { Fn, If, dot, floor, select, smoothstep, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../foam.js'
import { flat } from '../fog.js'
import { asked, hearty, lip, plain, spilt, tones } from './hearty.js'

/*
 * Square blocks, twice the size of the picture's own. The tones go with the shape of the wave,
 * and it wears away in long drifts, from the edges.
 */
export { hearty }
// Turned to lie square to the usual view, and as deep as they look tall in it.
const right = vec2(.949,-.316), up = vec2(.316,.949)
// From down there they would be paving stones.
const block = () => vec2(.066,.129).mul(select(flat,1,.55))
export const blockAt = Fn(([p]) => floor(vec2(dot(p,right),dot(p,up)).div(vec2(.066,.129)).div(select(flat,1,.55))),{p:'vec2',return:'vec2'})
export const foamSpot = Fn(([p]) => {
  const c = blockAt(p).add(.5).mul(block()).toVar()
  return right.mul(c.x).add(up.mul(c.y))
},{p:'vec2',return:'vec2'})
export const crumbs = Fn(([ride, c, amount, form]) => {
  const luck = dice(c).toVar(), drift = soft(ride.mul(vec2(2.6,.9))).mul(.55).add(soft(ride.mul(vec2(6.5,2.6)).add(5)).mul(.33)).add(luck.mul(.12)), over = amount.mul(1.05).sub(.06).sub(drift.mul(.85)).toVar()
  If(over.lessThan(0).or(amount.lessThan(.03)),() => { return vec3(0,0,select(over.greaterThan(-.07).and(amount.greaterThan(.1)),.12,0)) })
  return vec3(1,tones(form.sub(smoothstep(0,.2,over).oneMinus().mul(.45)).add(soft(ride.mul(vec2(4.6,1.2)).add(30)).sub(.62).mul(.95)).add(luck.sub(.5).mul(.14))),0)
},{ride:'vec2',c:'vec2',amount:'float',form:'float',return:'vec3'})
export const foamOnSea = Fn(([p, s, edge, amount, wave, time, sunny, ride, form, brink]) => {
  const front = lip(p,s,edge,amount,.14).toVar()
  If(front.z.greaterThan(0),() => { return vec4(0) })
  If(front.x.greaterThan(0),() => { return vec4(front,0) })
  const laid = spilt(p,s,amount,wave,time,form,brink).toVar()
  return vec4(crumbs(ride,blockAt(p),laid,form),laid)
},asked)
export const foamOnBrook = Fn(([way, amount, time, sunny]) => {
  const c = floor(way.div(vec2(.07,.1))).toVar()
  return crumbs(c.mul(vec2(.07,.1)).add(vec2(time.mul(.4),0)).yx.mul(1.6),c,amount,plain)
},{way:'vec2',amount:'float',time:'float',sunny:'vec2',return:'vec3'})
// Columns of them, dropping a block at a time.
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  const column = floor(way.y.div(.13).add(drop.mul(31))).toVar(), luck = dice(vec2(column,3)), bit = dice(vec2(column,floor(floor(past.mul(11)).add(floor(time.mul(luck.mul(4).add(9)))).div(2)))).toVar()
  return select(held.mul(drop.add(.55)).greaterThan(bit.mul(.62).add(.3)),vec2(1,select(bit.greaterThan(.55),.1,select(bit.greaterThan(.3),.62,1))),vec2(0))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
export const foamOnSand = Fn(([p, amount, ride]) => crumbs(ride,blockAt(p),amount,plain).xy.mul(vec2(.55,1)),{p:'vec2',amount:'float',ride:'vec2',return:'vec2'})
