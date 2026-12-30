import { Fn, If, abs, add, clamp, cos, dot, float, floor, fract, max, mix, mul, select, sin, smoothstep, step, sub, vec2, vec3 } from 'three/tsl'
import { kept, map, see } from './read.js'

/*
 * What etched.js drew at the start, read again, and the ground at his feet. From above a path is one
 * soft colour, and that is enough. For whoever stands on it there are small stones in it, straw, and
 * fallen leaves one by one. It is painted on, a flat colour and a lit edge each, and fades out a few
 * metres off.
 */
export const graining = kept(['grainMap'],slots => {
  const grainMap = map(slots.grainMap)
  const hash = Fn(([p]) => {
    return fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
  },{p: 'vec2',return: 'float'})
  // Blended between four squares, which the graphics card does by itself.
  const grain = Fn(([p]) => {
    const a = floor(p).toVar()
    const f = p.sub(a).toVar()
    return see(grainMap,a.add(f.mul(f).mul(sub(3,mul(2,f)))).add(.5).div(256)).r
  },{p: 'vec2',return: 'float'})
  // One thing to a square, somewhere in it and turned some way. Gives back where p is on it, and its luck.
  const piece = Fn(([p,many,salt]) => {
    const q = p.mul(many).toVar()
    const home = floor(q).toVar()
    const luck = hash(home.add(salt)).toVar()
    const turn = hash(home.add(salt).add(5.3)).mul(6.283).toVar()
    const off = fract(q).sub(.5).sub(mul(.36,vec2(hash(home.add(salt).add(1.7)),hash(home.add(salt).add(3.1))).sub(.5))).toVar()
    const c = cos(turn).toVar()
    const s = sin(turn).toVar()
    return vec3(c.mul(off.x).add(s.mul(off.y)),c.mul(off.y).sub(s.mul(off.x)),luck)
  },{p: 'vec2',many: 'float',salt: 'float',return: 'vec3'})
  // How far in from the rim of a stone with a few straight sides. Above 0 is on it.
  const stoneAt = Fn(([q_immutable,r,luck]) => {
    const q = q_immutable.toVar()
    q.mulAssign(vec2(1,add(1.25,mul(.5,luck))))
    return r.sub(max(max(abs(q.x).mul(.92).add(q.y.mul(.38)),abs(q.y).mul(.97).sub(q.x.mul(.24))),dot(abs(q),vec2(.62,.72))))
  },{q: 'vec2',r: 'float',luck: 'float',return: 'float'})
  const stony = Fn(([ground_immutable,p,many,salt,often,show,sunward,wetted]) => {
    const ground = ground_immutable.toVar()
    const at = piece(p,many,salt).toVar()
    If(at.z.greaterThan(often),() => {
      return ground
    })
    const r = add(.1,mul(.2,fract(at.z.mul(37)))).toVar()
    const rim = stoneAt(at.xy,r,fract(at.z.mul(91))).toVar()
    // Where the light would have to come through it, there is a little shade.
    const behind = piece(p.add(sunward.mul(.055).div(many).mul(4)),many,salt).toVar()
    const shade = select(behind.z.equal(at.z),smoothstep(-.03,.05,stoneAt(behind.xy,r,fract(at.z.mul(91)))),0).toVar()
    const far = piece(p.sub(sunward.mul(.03).div(many).mul(4)),many,salt).toVar()
    const bright = select(far.z.equal(at.z),sub(1,smoothstep(-.02,.05,stoneAt(far.xy,r,fract(at.z.mul(91))))),1).toVar()
    const tone = mix(vec3(.42,.36,.3),vec3(.62,.56,.48),fract(at.z.mul(53))).toVar()
    tone.assign(mix(tone,vec3(.4,.4,.45),step(.7,fract(at.z.mul(17)))).mul(mix(1,.66,wetted)))
    ground.mulAssign(sub(1,mul(.42,shade).mul(show)))
    return mix(ground,tone.mul(add(.86,mul(.38,bright))),smoothstep(0,.03,rim).mul(show))
  },{ground: 'vec3',p: 'vec2',many: 'float',salt: 'float',often: 'float',show: 'float',sunward: 'vec2',wetted: 'float',return: 'vec3'})
  const strawy = Fn(([ground,p,many,salt,often,show]) => {
    const at = piece(p,many,salt).toVar()
    const bend = at.x.add(mul(.35,at.y).mul(at.y)).toVar()
    const on = step(at.z,often).mul(sub(1,smoothstep(.018,.034,abs(bend)))).mul(sub(1,smoothstep(.34,.4,abs(at.y)))).toVar()
    return mix(ground,mix(vec3(.62,.5,.27),vec3(.38,.27,.14),step(.5,fract(at.z.mul(61)))),on.mul(show).mul(.85))
  },{ground: 'vec3',p: 'vec2',many: 'float',salt: 'float',often: 'float',show: 'float',return: 'vec3'})
  // Lobed like the ones up there, with a rib, each a shade of its own and dark along one side.
  const leafy = Fn(([ground,p,many,salt,often,show]) => {
    const at = piece(p,many,salt).toVar()
    If(at.z.greaterThan(often),() => {
      return ground
    })
    const t = at.y.div(.92).add(.5).toVar()
    const wide = mul(.21,sin(mul(3.14,clamp(t,0,1)))).mul(add(1,mul(.28,sin(t.mul(25))))).toVar()
    const on = step(0,t).mul(step(t,1)).mul(sub(1,smoothstep(wide.sub(.02),wide.add(.012),abs(at.x)))).toVar()
    const luck = fract(at.z.mul(43)).toVar()
    const under = step(0,t).mul(step(t,1)).mul(sub(1,smoothstep(wide,wide.add(.12),abs(at.x.add(.05))))).toVar()
    const tone = select(luck.lessThan(.3),vec3(.34,.16,.07),select(luck.lessThan(.55),vec3(.55,.25,.07),select(luck.lessThan(.8),vec3(.68,.38,.1),vec3(.42,.1,.05)))).toVar()
    tone.mulAssign(select(at.x.greaterThan(0),1.12,.86).mul(sub(1,mul(.3,sub(1,smoothstep(.008,.022,abs(at.x)))))).mul(add(.8,mul(.35,fract(at.z.mul(19))))))
    return mix(ground.mul(sub(1,mul(.4,under).mul(show))),tone,on.mul(show))
  },{ground: 'vec3',p: 'vec2',many: 'float',salt: 'float',often: 'float',show: 'float',return: 'vec3'})
  return {grainMap, hash, grain, piece, stoneAt, stony, strawy, leafy}
})
