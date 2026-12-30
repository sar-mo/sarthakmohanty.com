import { Continue, Fn, If, Loop, abs, add, dot, float, floor, fract, length, max, mul, select, sin, smoothstep, sub, vec2, vec3 } from 'three/tsl'

/* The rings that rain makes on water. */
export const speck = Fn(([p]) => {
  return fract(sin(dot(p,vec2(41.3,289.1))).mul(45758.5453))
},{p: 'vec2',return: 'float'})
export const dimplesAt = Fn(([p,t,hard]) => {
  const sum = vec3(0).toVar()
  If(hard.lessThan(.004),() => {
    return sum
  })
  Loop(2,({ i }) => {
    const q = p.div(select(i.equal(0),.62,.41)).add(float(i).mul(3.7)).toVar()
    const home = floor(q).toVar()
    const beat = t.mul(select(i.equal(0),.95,1.35)).add(speck(home).mul(9)).toVar()
    const turn = floor(beat).toVar()
    const age = fract(beat).toVar()
    If(speck(home.add(turn.mul(1.7))).greaterThan(hard.mul(1.15)),() => {
      Continue()
    })
    const off = fract(q).sub(.5).sub(vec2(speck(home.add(turn)),speck(home.add(turn).add(5))).sub(.5).mul(.36)).toVar()
    const d = length(off).toVar()
    const r = add(.04,mul(.3,age)).toVar()
    const ring = d.sub(r).div(.05).toVar()
    const on = sub(1,smoothstep(.55,1.1,abs(ring))).mul(sub(1,age)).toVar()
    // Lit on the far side, and dark on the near one.
    sum.addAssign(vec3(off.div(max(d,.01)).mul(ring).mul(on).mul(1.5),on.mul(select(off.y.lessThan(0),1.1,.35))))
  })
  return sum
},{p: 'vec2',t: 'float',hard: 'float',return: 'vec3'})
