import { Fn, select, vec2, vec3 } from 'three/tsl'
import { soft } from '../dice.js'
import { foamOverStep } from '../foam.js'

/* See world/foams/rafts.js. They lie on the water, not in it. It only holds itself up in a bead where it ends. */
export const kept = true
export { foamOverStep }
export const foamOnSea = Fn(([p, s, edge, amount, wave, time, sunny]) => {
  return select(s.lessThan(.4).and(edge.greaterThan(.12)).and(s.add(edge).lessThan(soft(vec2(p.y.mul(2.6),3)).mul(.06).add(.012))),vec3(1,1,0),vec3(0))
},{p:'vec2', s:'float', edge:'float', amount:'float', wave:'vec3', time:'float', sunny:'vec2', return:'vec3'})
export const foamOnBrook = () => vec3(0)
export const foamOnSand = () => vec2(0)
