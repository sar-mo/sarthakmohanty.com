import { Fn, dot, floor, fract, mix, mul, sin, sub, vec2, vec3 } from 'three/tsl'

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
/* And smoothly through space, by whichever dice are thrown there. */
export const softly = dice => Fn(([p]) => {
  const i = floor(p).toVar(), f = fract(p).toVar()
  const at = (x, y, z) => dice(i.add(vec3(x,y,z)))
  f.assign(f.mul(f).mul(vec3(3).sub(f.mul(2))))
  return mix(mix(mix(at(0,0,0),at(1,0,0),f.x),mix(at(0,1,0),at(1,1,0),f.x),f.y),mix(mix(at(0,0,1),at(1,0,1),f.x),mix(at(0,1,1),at(1,1,1),f.x),f.y),f.z)
},{p: 'vec3',return: 'float'})
