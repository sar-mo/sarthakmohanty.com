import { Fn, dot, floor, fract, mix, mul, sin, sub, vec2 } from 'three/tsl'

/* Dice for shaders: any one place always throws the same, from 0 to 1. */
export const dice = Fn(([p]) => {
  return fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
},{p: 'vec2',return: 'float'})
/* The same, but running smoothly from one throw to the next. */
export const soft = Fn(([p]) => {
  const a = floor(p).toVar()
  const f = fract(p).toVar()
  f.assign(f.mul(f).mul(sub(3,mul(2,f))))
  return mix(mix(dice(a),dice(a.add(vec2(1,0))),f.x),mix(dice(a.add(vec2(0,1))),dice(a.add(1)),f.x),f.y)
},{p: 'vec2',return: 'float'})
