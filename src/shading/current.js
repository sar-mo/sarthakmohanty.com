import { Fn, div, float, floor, fract, min, mix, mul, select, sin, smoothstep, sub, vec2, vec3 } from 'three/tsl'
import { breadthAt, runAt } from './land.js'
import { kept, live, see } from './read.js'
import { skyLight } from './sky.js'

/* The surface of the stream is laid on in short strokes that lie along the current and go with it, and
   each is one colour, the way the sea is painted. Small folds run through them. */
export const currents = kept(['clock',...skyLight.needs],slots => {
  const clock = live(slots.clock,'float'), {cloudMap} = skyLight(slots)
  const strokeAt = Fn(([p,size,drift]) => {
    const bed = select(drift.greaterThan(0),runAt(p.x),0).toVar()
    const q = vec2(p.x,p.y.sub(bed)).div(size).toVar()
    const row = floor(q.y).toVar()
    const slip = fract(sin(row.mul(78.23)).mul(43758.545)).toVar()
    const gone = drift.mul(float(.8).add(mul(.4,slip))).toVar()
    q.x.addAssign(slip.mul(9).add(gone))
    const cell = floor(q.x).toVar()
    const middle = vec2(cell.add(.5).sub(slip.mul(9)).sub(gone),row.add(.5)).mul(size).toVar()
    return vec3(middle.x,middle.y.add(select(drift.greaterThan(0),runAt(middle.x),0)),fract(sin(cell.mul(41.3).add(row.mul(289.1))).mul(45758.5453)))
  },{p:'vec2',size:'vec2',drift:'float',return:'vec3'})
  const foldAt = Fn(([p]) => {
    const across = p.y.sub(runAt(p.x)).toVar(), quick = div(.8,breadthAt(p.x)).toVar()
    const q = vec2(p.x.mul(.16).add(clock.mul(.05)),across.mul(.42)).toVar()
    return see(cloudMap,q).r.mul(.6).add(see(cloudMap,q.mul(vec2(2.7,2.1)).add(vec2(clock.mul(.06).mul(min(quick,1.3)),.37))).r.mul(.4))
  },{p:'vec2',return:'float'})
  const currentAt = Fn(([p]) => {
    const a = foldAt(p).toVar(), quick = sub(1,smoothstep(.6,2,breadthAt(p.x))).toVar()
    return vec2(foldAt(p.add(vec2(.09,0))).sub(a),foldAt(p.add(vec2(0,.09))).sub(a)).div(.09).mul(mix(.1,.3,quick))
  },{p:'vec2',return:'vec2'})
  return {strokeAt, foldAt, currentAt}
})
