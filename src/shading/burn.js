import { Fn, If, abs, clamp, dot, exp, float, ivec2, length, max, mix, select, smoothstep, step, sub, vec2, vec3 } from 'three/tsl'
import { fetch, kept, live, map } from './read.js'
import { burnt, regrow } from '../world/burn.js'

/* Fire and what it leaves. burn.js has the same sums for the page: change both. */
export const burning = kept(['scorch','clock','singed','blast','blastAge','blastLight','blastPush'],slots => {
  const scorch = map(slots.scorch), clock = live(slots.clock,'float'), singed = live(slots.singed,'float'), blast = live(slots.blast,'vec4'),
    blastAge = live(slots.blastAge,'float'), blastLight = live(slots.blastLight,'float'), blastPush = live(slots.blastPush,'float')
  // x: seconds since ignition, y: strength.
  const burnAt = Fn(([p]) => {
    If(singed.lessThan(.5).or(max(abs(p.x),abs(p.y)).greaterThan(burnt.size/2-.2)),() => {
      return vec2(99,0)
    })
    const cell = fetch(scorch,ivec2(clamp(p.div(burnt.size).add(.5).mul(burnt.cells),vec2(0),vec2(burnt.cells-1)))).xy.toVar()
    return vec2(clock.sub(cell.x),select(clock.lessThan(cell.x),0,cell.y))
  },{p: 'vec2',return: 'vec2'})
  const charred = Fn(([age]) => {
    return smoothstep(0,.3,age).mul(sub(1,smoothstep(regrow.start,regrow.end,age)))
  },{age: 'float',return: 'float'})
  const fromBeam = Fn(([p]) => {
    const ab = blast.zw.sub(blast.xy).toVar()
    const d = p.sub(blast.xy).toVar()
    d.subAssign(ab.mul(clamp(dot(d,ab).div(max(dot(ab,ab),.001)),0,1)))
    const l = length(d).toVar()
    return vec3(d.div(max(l,.01)),l)
  },{p: 'vec2',return: 'vec3'})
  // The wave of air that rolls out from a shot: which way it pushes, and how hard. A fingertip
  // sends out the same one, only smaller and slower.
  const pushAt = Fn(([p]) => {
    const beam = fromBeam(p).toVar(), shot = step(.9,blastPush)
    const front = exp(abs(beam.z.sub(blastAge.mul(mix(4.5,10,shot)))).negate().mul(mix(2.2,.9,shot)))
    return vec3(beam.xy,1).mul(blastPush.mul(front).mul(exp(blastAge.negate().mul(2.6))))
  },{p: 'vec2',return: 'vec3'})
  return {scorch, clock, singed, blast, blastAge, blastLight, blastPush, burnAt, charred, fromBeam, pushAt}
})
