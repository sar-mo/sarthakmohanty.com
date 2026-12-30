import { Fn, If, Loop, dot, float, floor, fract, length, max, min, mix, mod, select, smoothstep, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../foam.js'
import { asked, hearty, plain, spilt, tones, tongues } from './hearty.js'

/*
 * Sheets of cut paper with scalloped edges, and a bluer sheet of the same shape under each, a
 * little to one side. They shrink and come apart, and only small rounds of it are left behind.
 */
export { hearty }
// How far outside all of the rounds of one size this is, how far outside their shadows, and
// whether it is on the shaded rim of the topmost.
export const pile = Fn(([p, amount, least, most, sunny, shade]) => {
  const home = floor(p).toVar(), sum = vec3(9,9,0).toVar(), top = float(-1).toVar()
  Loop(9,({i}) => {
    const spot = home.add(vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1))).toVar(), luck = vec2(dice(spot),dice(spot.add(17))).toVar()
    // Neighbours last about as long as each other, so it comes apart in islands.
    const due = mix(least,most,mix(luck.y,soft(spot.mul(.6).add(3)),.7)).toVar(), grown = smoothstep(due,due.add(.25),amount).toVar()
    If(grown.greaterThan(0),() => {
      const d = p.sub(spot).sub(.5).sub(luck.sub(.5).mul(.6)).toVar()
      const r = luck.x.mul(.52).mul(luck.x).add(.32).mul(grown.mul(.65).add(.35)).toVar(), far = length(d).sub(r).toVar()
      sum.x.assign(min(sum.x,far))
      sum.y.assign(min(sum.y,length(d.add(sunny.mul(shade))).sub(r)))
      If(far.lessThan(0).and(luck.y.greaterThan(top)),() => {
        top.assign(luck.y)
        sum.z.assign(select(far.greaterThan(shade.mul(-.45)).and(dot(d,sunny).lessThan(r.mul(-.4))),1,0))
      })
    })
  })
  return sum
},{p:'vec2',amount:'float',least:'float',most:'float',sunny:'vec2',shade:'float',return:'vec3'})
export const rounds = Fn(([at, amount, front, sunny, fine, form]) => {
  If(amount.lessThan(.02),() => { return vec3(0) })
  const p = at.mul(fine).toVar(), one = vec3(9,9,0).toVar()
  If(amount.greaterThan(.16),() => { one.assign(pile(p.mul(1.6),amount,.16,.6,sunny,.13).mul(vec3(.62,.62,1))) })
  // A few small ones at the end, in the wake of the large.
  const few = min(amount,float(.55).sub(amount).mul(1.4)).sub(soft(p.mul(.9).add(40)).mul(.3)).toVar()
  If(one.x.greaterThan(0).and(few.greaterThan(0)),() => {
    const two = pile(p.mul(3.4).add(7),few,0,.3,sunny,.2).mul(vec3(.29,.29,0)).toVar()
    one.assign(vec3(min(one.xy,two.xy),select(two.x.lessThan(0),0,one.z)))
  })
  const near = max(one.x,front.negate()).toVar(), below = max(one.y,front.negate()).toVar()
  If(near.greaterThan(0).and(below.greaterThan(0)),() => { return vec3(0,0,select(below.lessThan(.05),.16,0)) })
  return vec3(1,select(near.greaterThan(0),0,tones(form.sub(one.z.mul(.3)))),0)
},{at:'vec2',amount:'float',front:'float',sunny:'vec2',fine:'float',form:'float',return:'vec3'})
export const foamOnSea = Fn(([p, s, edge, amount, wave, time, sunny, ride, form, brink]) => {
  const front = select(s.lessThan(1),s.add(edge).sub(.02).sub(tongues(p.y.mul(1.5)).mul(.22)),1).toVar()
  // Under the front of it, too, the lower sheet looks out.
  If(s.lessThan(.7).and(edge.greaterThan(.1)).and(front.lessThan(0)).and(front.greaterThan(-.06)).and(amount.greaterThan(.5)),() => { return vec4(1,.05,0,0) })
  const laid = spilt(p,s,amount,wave,time,form,brink).toVar()
  return vec4(rounds(ride,laid,front,sunny,1,form),laid)
},asked)
export const foamOnBrook = Fn(([way, amount, time, sunny]) => rounds(vec2(way.x.add(time.mul(.4)),way.y),amount,1,sunny,1.9,plain),{way:'vec2',amount:'float',time:'float',sunny:'vec2',return:'vec3'})
// Row upon row of round scales, slipping down over each other.
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  If(held.mul(drop.mul(.5).add(.6)).lessThan(.3),() => { return vec2(0) })
  const go = past.mul(7).add(time.mul(3)).toVar(), row = floor(go).toVar(), u = way.y.div(.24).add(drop.mul(31)).add(mod(row,2).mul(.5)).toVar(), d = fract(u).sub(.5).toVar(), hang = d.mul(1.9).mul(d).sub(fract(go)).toVar()
  If(dice(vec2(floor(u),row)).greaterThan(held.mul(drop.mul(.4).add(.4)).add(.45)),() => { return vec2(0) })
  return vec2(1,select(hang.greaterThan(0),.1,select(hang.greaterThan(-.25),1,.75)))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
export const foamOnSand = Fn(([p, amount, ride]) => rounds(ride,amount,1,vec2(.6,.8),1,plain).xy.mul(vec2(.55,1)),{p:'vec2',amount:'float',ride:'vec2',return:'vec2'})
