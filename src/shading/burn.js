import { Fn, If, abs, clamp, dot, float, ivec2, length, max, select, smoothstep, sub, vec2, vec3 } from 'three/tsl'
import { fetch, kept, live, map } from './read.js'

/* Fire and what it leaves. burn.js has the same sums for the page: change both. */
export const burning = kept(['scorch','clock','singed','blast','blastAge','blastLight','blastPush'],slots => {
  const scorch = map(slots.scorch), clock = live(slots.clock,'float'), singed = live(slots.singed,'float'), blast = live(slots.blast,'vec4'),
    blastAge = live(slots.blastAge,'float'), blastLight = live(slots.blastLight,'float'), blastPush = live(slots.blastPush,'float')
  // x: seconds since ignition, y: strength.
  const burnAt = Fn(([p]) => {
    If(singed.lessThan(.5).or(max(abs(p.x),abs(p.y)).greaterThan(48.8)),() => {
      return vec2(99,0)
    })
    const cell = fetch(scorch,ivec2(clamp(p.div(98).add(.5).mul(836),vec2(0),vec2(835)))).xy.toVar()
    return vec2(clock.sub(cell.x),select(clock.lessThan(cell.x),0,cell.y))
  },{p: 'vec2',return: 'vec2'})
  const charred = Fn(([age]) => {
    return smoothstep(0,.3,age).mul(sub(1,smoothstep(16.5,22.5,age)))
  },{age: 'float',return: 'float'})
  const fromBeam = Fn(([p]) => {
    const ab = blast.zw.sub(blast.xy).toVar()
    const d = p.sub(blast.xy).toVar()
    d.subAssign(ab.mul(clamp(dot(d,ab).div(max(dot(ab,ab),.001)),0,1)))
    const l = length(d).toVar()
    return vec3(d.div(max(l,.01)),l)
  },{p: 'vec2',return: 'vec3'})
  return {scorch, clock, singed, blast, blastAge, blastLight, blastPush, burnAt, charred, fromBeam}
})
