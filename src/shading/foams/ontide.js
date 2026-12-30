import { If, bool, max, select, smoothstep, step, vec2 } from 'three/tsl'
import { soft } from '../foam.js'
import { see } from '../read.js'
import { course, strip } from '../../world/foams/measures.js'

/* The same as `tideShader` in world/foams/tide.js, made of nodes: for the water and the sand, to find their place in it. Change both. */
export const onTide = (s, z) => vec2(s.sub(strip.from).div(+(strip.to-strip.from).toFixed(2)),z.div(strip.along*2).add(.5))
export const onCourse = way => vec2(way.x.sub(course.from).div(course.to-course.from),way.y.div(+(course.wide*2).toFixed(2)).add(.5))
// Where the water ends it holds itself up in a bead, here and there.
export const beaded = (s, edge, z) => {
  const held = bool(false).toVar()
  If(s.lessThan(.4).and(edge.greaterThan(.12)),() => { held.assign(s.add(edge).lessThan(soft(vec2(z.mul(2.6),3)).mul(.075).mul(smoothstep(.2,.45,soft(vec2(z.mul(.9),11)))))) })
  return held
}
// Tumbling down the front of a wave it has the light behind it.
export const tumbling = (tone, wave) => select(wave.y.greaterThan(2.2).and(wave.x.greaterThan(.13)),max(.1,tone.sub(.36)),tone)
// What lies on the sand. While water is over it the sea draws it.
export const bared = (foamMap, q) => step(.5,see(foamMap,q).w)
export const tideMetre = [+(1/(strip.to-strip.from)).toFixed(6),+(1/strip.along/2).toFixed(6)], courseMetre = [+(1/(course.to-course.from)).toFixed(6),+(1/course.wide/2).toFixed(6)]
