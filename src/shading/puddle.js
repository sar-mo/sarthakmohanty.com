import { Fn, exp, float, floor, fract, mix, mul, select, smoothstep, step, sub, vec2, vec4 } from 'three/tsl'
import { burnt } from '../world/burn.js'
import { risen } from '../world/terrain.js'
import { burning } from './burn.js'
import { graining } from './grain.js'
import { skyLight } from './sky.js'

/* Where a puddle ends, for the ground it stands in and for the water in it. */
export const puddling = slots => {
  const {singed, burnAt, charred} = burning(slots)
  const {grain} = graining(slots)
  const {brim} = skyLight(slots)
  /* From how far out it is by `poolAt`, ragged and with what the rain has added. The water ends at 1. */
  const edgeAt = Fn(([p,pool]) => {
    const q = pool.add(mul(.32,grain(p.mul(2.6)).sub(.5)).add(mul(.08,grain(p.mul(9)).sub(.5))).mul(step(pool,1.7))).toVar()
    return q.sub(brim.mul(risen.out).mul(sub(1,smoothstep(1.2,1.7,q))))
  },{p:'vec2',pool:'float',return:'float'})
  // How black, how hot, how long a puddle stays boiled away here, and how
  // much soot is still afloat once the water has come back.
  const soot = Fn(([p]) => {
    const f = burnAt(p).toVar()
    const lit = f.y.mul(step(0,f.x)).toVar()
    return vec4(
      charred(f.x).mul(f.y),
      lit.mul(exp(f.x.negate().mul(1.5))),
      lit.mul(smoothstep(0,.25,f.x)).mul(sub(1,smoothstep(1.8,6.5,f.x))),
      lit.mul(sub(1,smoothstep(4,21,f.x)))
    )
  },{p:'vec2',return:'vec4'})
  // The map is coarse, so blend its four nearest cells.
  const smoothSoot = Fn(([p]) => {
    const c = float(burnt.size/burnt.cells).toVar()
    const g = p.div(c).sub(.5).toVar()
    const f = fract(g).toVar()
    const a = floor(g).add(.5).mul(c).toVar()
    return mix(mix(soot(a),soot(a.add(vec2(c,0))),f.x),mix(soot(a.add(vec2(0,c))),soot(a.add(vec2(c))),f.x),f.y)
  },{p:'vec2',return:'vec4'})
  const sootAt = p => select(singed.lessThan(.5),vec4(0),smoothSoot(p.add(mul(.12,vec2(grain(p.mul(5)).sub(.5),grain(p.mul(5).add(9)).sub(.5))))))
  /* A shot boils its way through. The bed shows until the water closes over it from both sides. */
  const filled = Fn(([p,boiled]) => {
    return select(boiled.greaterThan(0),sub(1,smoothstep(.16,.4,boiled.add(mul(.34,grain(p.mul(3.1)).sub(.5))))),1)
  },{p:'vec2',boiled:'float',return:'float'})
  return {edgeAt, sootAt, filled}
}
