import { DepthTexture, LessEqualCompare, Matrix4, MeshStandardNodeMaterial, Texture, Vector2, Vector3, Vector4 } from 'three/webgpu'
import { Continue, Fn, If, Loop, abs, add, all, any, array, atan, clamp, cos, distance, dot, exp, float, floor, fract, greaterThan, ivec2, length, lessThan, mat2, max, min, mix, mul, normalize, output, positionGeometry, pow, property, screenCoordinate, screenSize, select, sin, smoothstep, sqrt, step, sub, texture, uniform, uniformArray, varying, vec2, vec3, vec4 } from 'three/tsl'
import { byHand } from '../drawing/shadows.js'

/*
 * The ground once more, in the shading language that both WebGL and WebGPU can be made from. A
 * trial: ground.js still has the one in GLSL, and only `?tsl` lays this one. `?tsl=ab` lays the old
 * one and leaves both in `soils`, to compare. Same sums, same order. Only knows the usual foam.
 */
// For whatever is not there yet when the shader is built.
const none = new Texture(), noShade = new DepthTexture(1,1)
noShade.compareFunction = byHand ? null : LessEqualCompare
// Our textures are read the way they were drawn, so nothing is to be turned over.
const asDrawn = node => { node.setupUV = (_, at) => at; return node }
const see = (map, at) => asDrawn(map.sample(at).level(0))
// The four nearest depths, blended, as in shadows.js.
const litIn = map => s => {
  if (!byHand) return asDrawn(map.sample(s.xy).compare(s.z))
  const size = map.value.image, wide = vec2(size.width,size.height), p = s.xy.mul(wide).sub(.5).toVar(), f = fract(p).toVar(), i = ivec2(floor(p)).toVar()
  const nearer = (x, y) => step(s.z,asDrawn(map.load(clamp(i.add(ivec2(x,y)),ivec2(0,0),ivec2(wide).sub(1)))).r)
  return mix(mix(nearer(0,0),nearer(1,0),f.x),mix(nearer(0,1),nearer(1,1),f.x),f.y)
}
/* How three softens the sun's shadow, turned the same way at every pixel as in its GLSL. */
export function soften(shadow) {
  shadow.filterNode = ({depthTexture, shadowCoord}) => {
    const lit = litIn(texture(depthTexture)), at = vec2(shadowCoord.x,shadowCoord.y.oneMinus()).toVar(), z = shadowCoord.z.toVar()
    if (byHand) return lit(vec3(at,z))
    const spot = vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))
    const turn = fract(fract(dot(spot,vec2(.06711056,.00583715))).mul(52.9829189)).mul(Math.PI*2).toVar()
    const one = i => { const way = turn.add(i*2.399963229728653); return lit(vec3(at.add(vec2(cos(way),sin(way)).mul(Math.sqrt((i+.5)/5)*shadow.radius/shadow.mapSize.x)),z)) }
    return one(0).add(one(1)).add(one(2)).add(one(3)).add(one(4)).mul(.2)
  }
}

const kinds = {float:Number, vec2:Vector2, vec3:Vector3, vec4:Vector4, mat4:Matrix4}
export function soilMaterial(options, slots) {
  // The same numbers every other shader has, read where they are kept.
  const live = (name, type) => { const node = uniform(new kinds[type](),type); Object.defineProperty(node,'value',{get:() => slots[name].value ?? null,set() {}}); return node }
  const [clock,singed,blastLight,night,shadowReady,lamp,rain,soaked,brim,cover,flood] = ['clock','singed','blastLight','night','shadowReady','lamp','rain','soaked','brim','cover','flood'].map(name => live(name,'float'))
  const [blast,shadeDrift,lensAt] = ['blast','shadeDrift','lensAt'].map(name => live(name,'vec4'))
  const [ambient,direct,toSun,lampAt,lampTo,lensTo] = ['ambient','direct','toSun','lampAt','lampTo','lensTo'].map(name => live(name,'vec3'))
  const [shadowMatrix] = ['shadowMatrix'].map(name => live(name,'mat4'))
  const map = (name, empty = none) => { const node = texture(empty); Object.defineProperty(node,'value',{get:() => slots[name].value ?? empty,set() {}}); return node }
  const [scorch,cloudMap,turfMap,bedMap,shoreMap,printMap,wearMap,runoffMap,grainMap] = ['scorch','cloudMap','turfMap','bedMap','shoreMap','printMap','wearMap','runoffMap','grainMap'].map(name => map(name))
  const [flies,fires] = ['flies','fires'].map(name => uniformArray(slots[name].value,'vec4'))
  const litBy = litIn(map('shadowMap',noShade)), fetch = (map, at) => asDrawn(map.load(at))
  const field = varying(vec3(positionGeometry.x,positionGeometry.z,positionGeometry.y.negate()))
  const soilTone = property('vec3','soilTone'), smolder = property('vec3','smolder'), wet = property('float','wet'), under = property('float','under')
  const pools = array([vec4(.851,7.3,1.85,1.22),vec4(-.939,10.9,2.1,1.4),vec4(-.783,5.3,.8,.54),vec4(.991,-11.6,2,1.32),vec4(-.569,27,1.7,1.1),vec4(26.2,-8.6,1.5,1.1)])
  const burnAt = Fn(([p]) => {
    If(singed.lessThan(.5).or(max(abs(p.x),abs(p.y)).greaterThan(48.8)),() => {
      return vec2(99,0)
    })
    const cell = fetch(scorch,ivec2(clamp(p.div(98).add(.5).mul(836),vec2(0),vec2(835)))).xy.toVar()
    return vec2(clock.sub(cell.x),select(clock.lessThan(cell.x),0,cell.y))
  },{ p: 'vec2',return: 'vec2' })
  const charred = Fn(([age]) => {
    return smoothstep(0,.3,age).mul(sub(1,smoothstep(16.5,22.5,age)))
  },{ age: 'float',return: 'float' })
  const fromBeam = Fn(([p]) => {
    const ab = blast.zw.sub(blast.xy).toVar()
    const d = p.sub(blast.xy).toVar()
    d.subAssign(ab.mul(clamp(dot(d,ab).div(max(dot(ab,ab),.001)),0,1)))
    const l = length(d).toVar()
    return l
  },{ p: 'vec2',return: 'float' })
  const skyGap = Fn(([p]) => {
    const q = p.xz.sub(toSun.xz.div(toSun.y).mul(p.y)).mul(.043).toVar()
    return see(cloudMap,q.add(shadeDrift.xy)).r.mul(.62).add(see(cloudMap,q.mul(2.3).add(shadeDrift.zw)).r.mul(.38))
  },{ p: 'vec3',return: 'float' })
  const cloudLight = Fn(([p]) => {
    return smoothstep(add(.34,mul(.24,cover)),add(.6,mul(.26,cover)),skyGap(p))
  },{ p: 'vec3',return: 'float' })
  const shadowAt = Fn(([p]) => {
    If(shadowReady.lessThan(.5),() => {
      return 1
    })
    const s = shadowMatrix.mul(vec4(p,1)).xyz.toVar()
    If(any(lessThan(s,vec3(0))).or(any(greaterThan(s,vec3(1)))),() => {
      return 1
    })
    return litBy(vec3(s.xy,s.z.sub(.0015)))
  },{ p: 'vec3',return: 'float' })
  const lampLight = Fn(([p]) => {
    const v = p.sub(lampAt).toVar()
    const d = length(v).toVar()
    return lamp.mul(smoothstep(.8,.98,dot(v.div(max(d,.01)),lampTo))).div(add(1,d.mul(d).mul(.045)))
  },{ p: 'vec3',return: 'float' })
  const flyLight = Fn(([p]) => {
    If(night.lessThan(.05),() => {
      return 0
    })
    const sum = float(0).toVar()
    Loop(8,({ i }) => {
      const v = p.sub(flies.element(i).xyz).toVar()
      sum.addAssign(flies.element(i).w.mul(exp(dot(v,v).negate().mul(1.1))))
    })
    return sum
  },{ p: 'vec3',return: 'float' })
  const fireLight = Fn(([p]) => {
    const sum = float(0).toVar()
    Loop(6,({ i }) => {
      If(fires.element(i).w.lessThan(.01),() => {
        Continue()
      })
      const v = p.sub(fires.element(i).xyz).toVar()
      sum.addAssign(fires.element(i).w.div(add(1,dot(v,v).mul(2.6))))
    })
    return max(0,sum.sub(.07))
  },{ p: 'vec3',return: 'float' })
  const poolAt = Fn(([p]) => {
    const q = float(81).toVar()
    Loop(6,({ i }) => {
      const delta = p.sub(pools.element(i).xy).div(pools.element(i).zw).toVar()
      q.assign(min(q,dot(delta,delta)))
    })
    return sqrt(q)
  },{ p: 'vec2',return: 'float' })
  const vergeAt = Fn(([p]) => {
    const middle = mul(.85,sin(p.y.mul(.36))).add(mul(.3,sin(p.y.mul(.83)))).toVar()
    const side = select(p.x.greaterThan(middle),1,-1).toVar()
    return abs(p.x.sub(middle)).sub(1.22).sub(mul(.34,sin(p.y.mul(.83).add(side.mul(1.9))))).sub(mul(.24,sin(p.y.mul(2.17).add(side.mul(4.1))))).sub(mul(.1,sin(p.y.mul(5.3).add(p.x.mul(2)))))
  },{ p: 'vec2',return: 'float' })
  const reclaimedAt = Fn(([p]) => {
    const n = sin(p.x.mul(1.9).add(p.y.mul(.7)).add(.6)).add(sin(p.y.mul(1.45).sub(p.x.mul(1.1)).add(2.2))).add(mul(.6,sin(p.x.mul(3.7).add(p.y.mul(3.1))))).toVar()
    return clamp(n.sub(.55).div(1.1),0,1)
  },{ p: 'vec2',return: 'float' })
  const shadeOf = Fn(([p]) => {
    const q = p.sub(vec2(7.3,-.6)).toVar()
    const a = atan(q.y,q.x).toVar()
    return smoothstep(0,2.3,mul(4.2,add(1,mul(.1,sin(a.mul(3).add(1)))).add(mul(.07,sin(a.mul(5))))).sub(length(q)))
  },{ p: 'vec2',return: 'float' })
  const inlet = Fn(([z]) => {
    const d = z.sub(17.1).div(2.3).toVar()
    return exp(d.negate().mul(d))
  },{ z: 'float',return: 'float' })
  const shoreline = Fn(([z]) => {
    return float(-20.6).add(mul(1.15,sin(z.mul(.17).add(.6)))).add(mul(.5,sin(z.mul(.43).add(2.1)))).add(mul(1.35,inlet(z)))
  },{ z: 'float',return: 'float' })
  const offshore = Fn(([p]) => {
    return shoreline(p.y).sub(p.x)
  },{ p: 'vec2',return: 'float' })
  const sandAt = Fn(([p]) => {
    const s = offshore(p).toVar()
    return sub(1,smoothstep(-.7,.6,s.negate().sub(5.1).sub(mul(.9,inlet(p.y))).sub(mul(.75,sin(p.y.mul(.83).add(p.x.mul(.4))))).sub(mul(.4,sin(p.y.mul(2.1).sub(p.x.mul(.7))))).sub(mul(.2,sin(p.y.mul(4.7).add(p.x.mul(1.9)))))))
  },{ p: 'vec2',return: 'float' })
  const bell = Fn(([x,m,w]) => {
    const d = x.sub(m).div(w).toVar()
    return exp(d.negate().mul(d))
  },{ x: 'float',m: 'float',w: 'float',return: 'float' })
  const runAt = Fn(([x]) => {
    return add(15.8,mul(1.3,sin(x.mul(.28)))).add(mul(.5,sin(x.mul(.61)))).sub(mul(5.2,smoothstep(23.5,31,x)))
  },{ x: 'float',return: 'float' })
  const breadthAt = Fn(([x]) => {
    return add(.88,mul(.17,sin(x.mul(1.1)))).add(mul(.07,sin(x.mul(2.7).add(1)))).add(mul(1.65,bell(x,-11,2.1))).add(mul(.52,bell(x,-.2,1.6))).add(mul(.5,bell(x,26.1,.8))).add(mul(.4,bell(x,-6.9,.9))).add(mul(1.3,sub(1,smoothstep(-20.5,-15.8,x))))
  },{ x: 'float',return: 'float' })
  const streamTurn = Fn(([x]) => {
    const t = clamp(x.sub(23.5).div(7.5),0,1).toVar()
    return mul(.364,cos(x.mul(.28))).add(mul(.305,cos(x.mul(.61)))).sub(mul(4.16,t).mul(sub(1,t)))
  },{ x: 'float',return: 'float' })
  const bankAt = Fn(([p]) => {
    const far = abs(p.y.sub(runAt(p.x))).toVar()
    return select(far.greaterThan(9),9,far.div(length(vec2(1,streamTurn(p.x)))).sub(breadthAt(p.x)))
  },{ p: 'vec2',return: 'float' })
  const tilledAt = Fn(([p]) => {
    const o = p.sub(vec2(17,7.4)).toVar()
    If(abs(o.x).greaterThan(4.6).or(abs(o.y).greaterThan(3.6)),() => {
      return 0
    })
    const u = o.x.mul(.995).sub(o.y.mul(-.09983)).toVar()
    const v = o.x.mul(-.09983).add(o.y.mul(.995)).toVar()
    const row = vec4(0,1,2,3).toVar()
    const d = abs(v.sub(vec4(-1.5,-.5,.55,1.5).add(mul(.12,sin(u.mul(1.05).add(row.mul(2.1))))).add(mul(.05,sin(u.mul(2.6).add(row)))))).toVar()
    d.w.addAssign(max(0,u.sub(.95)))
    return sub(1,smoothstep(.26,.5,min(min(d.x,d.y),min(d.z,d.w)))).mul(sub(1,smoothstep(2.9,3.4,abs(u))))
  },{ p: 'vec2',return: 'float' })
  const seaward = Fn(([p]) => {
    return offshore(p).add(flood.mul(11))
  },{ p: 'vec2',return: 'float' })
  const onStrip = Fn(([p]) => {
    return vec2(offshore(p).sub(-10.4).div(28.4),p.y.div(96).add(.5))
  },{ p: 'vec2',return: 'vec2' })
  const inStrip = Fn(([q]) => {
    return all(greaterThan(q,vec2(.002))).and(all(lessThan(q,vec2(.998))))
  },{ q: 'vec2',return: 'bool' })
  const dice = Fn(([p]) => {
    return fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
  },{ p: 'vec2',return: 'float' })
  const soft = Fn(([p]) => {
    const a = floor(p).toVar()
    const f = fract(p).toVar()
    f.assign(f.mul(f).mul(sub(3,mul(2,f))))
    return mix(mix(dice(a),dice(a.add(vec2(1,0))),f.x),mix(dice(a.add(vec2(0,1))),dice(a.add(1)),f.x),f.y)
  },{ p: 'vec2',return: 'float' })
  const suds = Fn(([p_immutable,amount,run,sunny]) => {
    const p = p_immutable.toVar()
    If(amount.lessThan(.03),() => {
      return vec2(0)
    })
    p.addAssign(mul(.3,vec2(sin(p.y.mul(1.1)),sin(p.x.mul(.9).add(p.y.mul(.4))))))
    const worn = mix(soft(p.mul(vec2(2,1.1))),soft(p.mul(vec2(.95,2.4))),run).mul(.6).add(soft(p.mul(vec2(2.7,3.6)).add(7)).mul(.4)).toVar()
    const left = amount.mul(1.2).sub(worn.sub(.12).mul(1.25)).toVar()
    If(left.lessThan(-.08),() => {
      return vec2(0)
    })
    const q = p.mul(mix(vec2(1.75,1.35),vec2(1.5,1.8),run)).add(mul(.3,vec2(soft(p.mul(3)),soft(p.mul(3).add(31))))).toVar()
    const home = floor(q).toVar()
    const at = q.sub(home).toVar()
    const lean = vec2(0).toVar()
    const near = float(9).toVar()
    const next = float(9).toVar()
    const own = float(0).toVar()
    Loop(9,({ i }) => {
      const c = vec2(float(i).mod(3).sub(1),floor(float(i).div(3)).sub(1)).toVar()
      const spot = home.add(c).toVar()
      const mark = dice(spot).toVar()
      const d = at.sub(c).sub(.5).sub(mul(.95,vec2(mark,dice(spot.add(17))).sub(.5))).toVar()
      const far = dot(d,d).toVar()
      If(far.lessThan(near),() => {
        next.assign(near)
        near.assign(far)
        own.assign(mark)
        lean.assign(d)
      }).Else(() => {
        next.assign(min(next,far))
      })
    })
    const seam = sqrt(next).sub(sqrt(near)).toVar()
    const there = sub(1,smoothstep(0,.05,seam.sub(mul(.95,smoothstep(-.12,.5,left))))).toVar()
    const tone = add(.56,mul(.3,own)).add(mul(.55,dot(lean,sunny))).sub(mul(.22,sub(1,smoothstep(0,.1,seam))).mul(smoothstep(.2,.6,left))).toVar()
    return vec2(there,floor(clamp(tone,0,.99).mul(4)).div(3))
  },{ p: 'vec2',amount: 'float',run: 'float',sunny: 'vec2',return: 'vec2' })
  const foamOnSand = Fn(([p,amount]) => {
    const raft = suds(p,amount.mul(.7),.35,vec2(.6,.8)).toVar()
    return vec2(raft.x.mul(.6).mul(smoothstep(.1,.4,amount)),raft.y)
  },{ p: 'vec2',amount: 'float',return: 'vec2' })
  const wornAt = Fn(([p]) => {
    return see(wearMap,p.div(72).add(.5)).r
  },{ p: 'vec2',return: 'float' })
  const runoffAt = Fn(([p]) => {
    const r = see(runoffMap,p.sub(vec2(-24,-40)).div(vec2(60,80))).toVar()
    return vec4(r.xy,r.zw.mul(2).sub(1))
  },{ p: 'vec2',return: 'vec4' })
  const soot = Fn(([p]) => {
    const f = burnAt(p).toVar()
    const lit = f.y.mul(step(0,f.x)).toVar()
    return vec4(charred(f.x).mul(f.y),lit.mul(exp(f.x.negate().mul(1.5))),lit.mul(smoothstep(0,.25,f.x)).mul(sub(1,smoothstep(1.8,6.5,f.x))),lit.mul(sub(1,smoothstep(4,21,f.x))))
  },{ p: 'vec2',return: 'vec4' })
  const smoothSoot = Fn(([p]) => {
    const c = float(.11722488).toVar()
    const g = p.div(c).sub(.5).toVar()
    const f = fract(g).toVar()
    const a = floor(g).add(.5).mul(c).toVar()
    return mix(mix(soot(a),soot(a.add(vec2(c,0))),f.x),mix(soot(a.add(vec2(0,c))),soot(a.add(vec2(c))),f.x),f.y)
  },{ p: 'vec2',return: 'vec4' })
  const hash = Fn(([p]) => {
    return fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
  },{ p: 'vec2',return: 'float' })
  const grain = Fn(([p]) => {
    const a = floor(p).toVar()
    const f = p.sub(a).toVar()
    return see(grainMap,a.add(f.mul(f).mul(sub(3,mul(2,f)))).add(.5).div(256)).r
  },{ p: 'vec2',return: 'float' })
  const closeTo = Fn(([p,from,far]) => {
    return select(lensTo.z.greaterThan(.5),sub(1,smoothstep(from,far,distance(p,lensAt.xyz))),0)
  },{ p: 'vec3',from: 'float',far: 'float',return: 'float' })
  const piece = Fn(([p,many,salt]) => {
    const q = p.mul(many).toVar()
    const home = floor(q).toVar()
    const luck = hash(home.add(salt)).toVar()
    const turn = hash(home.add(salt).add(5.3)).mul(6.283).toVar()
    const off = fract(q).sub(.5).sub(mul(.36,vec2(hash(home.add(salt).add(1.7)),hash(home.add(salt).add(3.1))).sub(.5))).toVar()
    const c = cos(turn).toVar()
    const s = sin(turn).toVar()
    return vec3(c.mul(off.x).add(s.mul(off.y)),c.mul(off.y).sub(s.mul(off.x)),luck)
  },{ p: 'vec2',many: 'float',salt: 'float',return: 'vec3' })
  const stoneAt = Fn(([q_immutable,r,luck]) => {
    const q = q_immutable.toVar()
    q.mulAssign(vec2(1,add(1.25,mul(.5,luck))))
    return r.sub(max(max(abs(q.x).mul(.92).add(q.y.mul(.38)),abs(q.y).mul(.97).sub(q.x.mul(.24))),dot(abs(q),vec2(.62,.72))))
  },{ q: 'vec2',r: 'float',luck: 'float',return: 'float' })
  const stony = Fn(([ground_immutable,p,many,salt,often,show,sunward,wetted]) => {
    const ground = ground_immutable.toVar()
    const at = piece(p,many,salt).toVar()
    If(at.z.greaterThan(often),() => {
      return ground
    })
    const r = add(.1,mul(.2,fract(at.z.mul(37)))).toVar()
    const rim = stoneAt(at.xy,r,fract(at.z.mul(91))).toVar()
    const behind = piece(p.add(sunward.mul(.055).div(many).mul(4)),many,salt).toVar()
    const shade = select(behind.z.equal(at.z),smoothstep(-.03,.05,stoneAt(behind.xy,r,fract(at.z.mul(91)))),0).toVar()
    const far = piece(p.sub(sunward.mul(.03).div(many).mul(4)),many,salt).toVar()
    const bright = select(far.z.equal(at.z),sub(1,smoothstep(-.02,.05,stoneAt(far.xy,r,fract(at.z.mul(91))))),1).toVar()
    const tone = mix(vec3(.42,.36,.3),vec3(.62,.56,.48),fract(at.z.mul(53))).toVar()
    tone.assign(mix(tone,vec3(.4,.4,.45),step(.7,fract(at.z.mul(17)))).mul(mix(1,.66,wetted)))
    ground.mulAssign(sub(1,mul(.42,shade).mul(show)))
    return mix(ground,tone.mul(add(.86,mul(.38,bright))),smoothstep(0,.03,rim).mul(show))
  },{ ground: 'vec3',p: 'vec2',many: 'float',salt: 'float',often: 'float',show: 'float',sunward: 'vec2',wetted: 'float',return: 'vec3' })
  const strawy = Fn(([ground,p,many,salt,often,show]) => {
    const at = piece(p,many,salt).toVar()
    const bend = at.x.add(mul(.35,at.y).mul(at.y)).toVar()
    const on = step(at.z,often).mul(sub(1,smoothstep(.018,.034,abs(bend)))).mul(sub(1,smoothstep(.34,.4,abs(at.y)))).toVar()
    return mix(ground,mix(vec3(.62,.5,.27),vec3(.38,.27,.14),step(.5,fract(at.z.mul(61)))),on.mul(show).mul(.85))
  },{ ground: 'vec3',p: 'vec2',many: 'float',salt: 'float',often: 'float',show: 'float',return: 'vec3' })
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
  },{ ground: 'vec3',p: 'vec2',many: 'float',salt: 'float',often: 'float',show: 'float',return: 'vec3' })
  const dabs = Fn(([p]) => {
    const home = floor(p).toVar()
    const luck = hash(home).toVar()
    return add(.3,mul(.62,luck)).add(mul(.75,smoothstep(.12,.62,length(p.sub(home).sub(.5).sub(mul(.62,vec2(hash(home.add(3.1)),hash(home.add(7.3))).sub(.5)))))))
  },{ p: 'vec2',return: 'float' })
  const soil = eyes => Fn(() => {
    soilTone.assign(vec3(1))
    const p = field.xz.toVar()
    const n = grain(p.mul(1.3)).add(mul(.3,grain(p.mul(8)))).toVar()
    const turf = vec4(0).toVar()
    const bed = vec4(0).toVar()
    If(all(lessThan(abs(p),vec2(55.8))),() => {
      const at = p.div(112).add(.5).toVar()
      turf.assign(see(turfMap,at))
      bed.assign(see(bedMap,at))
    }).Else(() => {
      turf.assign(vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p)))
      bed.assign(vec4(sandAt(p),bankAt(p),poolAt(p),1))
    })
    const sandy = bed.x.toVar()
    const froth = float(0).toVar()
    const come = float(0).toVar()
    const damp = float(0).toVar()
    const bare = float(1).toVar()
    const cover_ = float(0).toVar()
    const roof = turf.w.toVar()
    const wetted = float(0).toVar()
    If(soaked.greaterThan(0),() => {
      const spots = mix(min(dabs(mat2(vec2(.83,.56),vec2(-.56,.83)).mul(p).mul(4.6)),dabs(mat2(vec2(.34,-.94),vec2(.94,.34)).mul(p).mul(6.3).add(3.7))),grain(p.mul(.8)).mul(.7).add(mul(.3,grain(p.mul(4)))),max(smoothstep(0,.02,sub(.02,rain)),smoothstep(.45,.8,soaked))).toVar()
      wetted.assign(smoothstep(0,.2,soaked.mul(1.35).mul(sub(1,mul(.78,roof))).sub(spots.mul(.95))))
    })
    If(sandy.lessThan(.9),() => {
      const edge = turf.x.add(mul(.75,n.sub(.65))).toVar()
      const moss = turf.y.mul(smoothstep(.35,.95,n.add(mul(.25,turf.y)))).toVar()
      const lawn = mix(vec3(.075,.13,.04),vec3(.25,.31,.085),n.mul(.7)).toVar()
      cover_.assign(max(smoothstep(-.5,.3,edge),moss.mul(.7)))
      bare.assign(sub(1,cover_))
      soilTone.assign(mix(vec3(.48,.33,.19).mul(add(.75,mul(.36,n))),lawn,cover_))
      soilTone.assign(mix(soilTone,vec3(.46,.33,.2).mul(add(.75,mul(.36,n))),sub(1,smoothstep(.6,1.35,length(p.sub(vec2(-1.064,1.4))).add(mul(.5,n.sub(.6)))))))
      const way = wornAt(p).toVar()
      If(way.greaterThan(.02),() => {
        soilTone.assign(mix(soilTone,vec3(.4,.29,.17).mul(add(.75,mul(.36,n))),smoothstep(.25,.9,way.add(mul(.35,n.sub(.65)))).mul(.85)))
      })
      const dug = turf.z.toVar()
      If(dug.greaterThan(0),() => {
        soilTone.assign(mix(soilTone,vec3(.27,.175,.105).mul(add(.62,mul(.6,n))),smoothstep(.1,.6,dug.add(mul(.5,n.sub(.65))))))
      })
      const litter = roof.toVar()
      const fleck = mat2(vec2(.8,.6),vec2(-.6,.8)).mul(p).mul(6.5).toVar()
      const pick = hash(floor(fleck)).toVar()
      const pick2 = hash(floor(fleck.yx.mul(.83).add(4))).toVar()
      const leaves = mix(vec3(.2,.105,.045),vec3(.6,.3,.075),pick.mul(pick2)).toVar()
      leaves.assign(mix(leaves,vec3(.74,.47,.12),step(.86,pick)))
      soilTone.assign(mix(soilTone,leaves,smoothstep(.15,.95,litter.add(mul(.5,n.sub(.65))).add(mul(.35,pick2.sub(.5))))))
    })
    If(sandy.greaterThan(.001),() => {
      const s = offshore(p).toVar()
      const ripple = sin(s.mul(7).add(mul(1.6,sin(p.y.mul(1.3).add(s.mul(.7))))).add(n.mul(3))).mul(sub(1,smoothstep(-2.6,-1.6,s))).toVar()
      const grit = mix(vec3(.74,.525,.28),vec3(.87,.655,.375),n.mul(.75).add(mul(.05,ripple))).toVar()
      const speck = hash(floor(p.mul(17))).toVar()
      grit.mulAssign(sub(1,mul(.2,step(.965,speck))))
      grit.assign(mix(grit,vec3(.86,.76,.6),step(.988,hash(floor(p.mul(15)).add(7)))))
      const q = onStrip(p).toVar()
      If(inStrip(q),() => {
        const memory = see(shoreMap,q).toVar()
        damp.assign(memory.w)
        froth.assign(memory.z)
        const e = vec2(.045).toVar()
        const marked = see(printMap,q).xy.toVar()
        const print = marked.x.toVar()
        come.assign(marked.y)
        const lean = vec2(see(printMap,onStrip(p.add(vec2(e.x,0)))).x.sub(print),see(printMap,onStrip(p.add(vec2(0,e.y)))).x.sub(print)).toVar()
        grit.mulAssign(clamp(sub(1,dot(lean,normalize(toSun.xz.add(vec2(.0001)))).mul(mix(.75,.35,night))).add(min(print,0).mul(.2)),.5,1.35))
      })
      const drying = smoothstep(.16,.62,damp.add(mul(.16,n.sub(.65)))).toVar()
      grit.assign(mix(grit,grit.mul(vec3(.55,.5,.46)),drying))
      grit.divAssign(add(1,mul(1.3,lampLight(field))))
      soilTone.assign(mix(soilTone,grit,smoothstep(.3,.62,sandy.add(mul(.35,n.sub(.65))))))
      soilTone.assign(mix(soilTone,soilTone.mul(vec3(.66,.61,.57)),wetted.mul(sandy).mul(sub(1,drying))))
      damp.assign(smoothstep(.55,1,damp).mul(sandy))
    })
    if (eyes) {
      const by = closeTo(field,2,8.5).toVar()
      const shallow = bed.y.toVar()
      If(by.greaterThan(.01),() => {
        const sunward = normalize(toSun.xz.add(.0001)).toVar()
        const open_ = bare.mul(sub(1,smoothstep(0,.35,roof))).mul(sub(1,smoothstep(.1,.4,sandy))).mul(smoothstep(-.02,.1,shallow)).mul(by).toVar()
        If(open_.greaterThan(.01),() => {
          const crust = grain(p.mul(vec2(9,13)).add(mul(2,grain(p.mul(4))))).toVar()
          const grit_ = grain(p.mul(vec2(61,53))).toVar()
          const crack = abs(grain(p.mul(vec2(5,6)).add(mul(.6,grain(p.mul(19))))).sub(.5)).toVar()
          soilTone.mulAssign(add(1,open_.mul(mul(.14,smoothstep(.42,.5,crust).sub(.5)).add(mul(.16,smoothstep(.72,.8,grit_).sub(sub(1,smoothstep(.2,.28,grit_))))).sub(mul(.3,sub(1,smoothstep(.008,.026,crack))).mul(smoothstep(.4,.7,grain(p.mul(1.3).add(7))))))))
          soilTone.assign(strawy(soilTone,p,7,2,.3,open_))
          soilTone.assign(stony(soilTone,p,15,11,.3,open_,sunward,wetted))
          soilTone.assign(stony(soilTone,p,6,23,.2,open_,sunward,wetted))
        })
        If(cover_.greaterThan(.01),() => {
          const turfy = cover_.mul(sub(1,roof)).mul(by).toVar()
          const low = grain(p.mul(vec2(31,27)).add(3)).mul(.6).add(grain(p.mul(11)).mul(.4)).toVar()
          soilTone.assign(mix(soilTone,mix(vec3(.085,.08,.035),vec3(.2,.27,.07),floor(low.mul(3.99)).div(3)),turfy.mul(.75)))
          soilTone.assign(strawy(soilTone,p,8,4,.4,turfy.mul(.8)))
        })
        If(roof.greaterThan(.02),() => {
          const littered = smoothstep(.02,.4,roof).mul(by).toVar()
          const mould = mix(vec3(.13,.075,.04),vec3(.26,.15,.07),floor(grain(p.mul(17)).mul(2.99)).div(2)).toVar()
          soilTone.assign(mix(soilTone,mould,littered.mul(.9)))
          Loop(4,({ i }) => {
            soilTone.assign(leafy(soilTone,p.mul(mat2(vec2(.8,.6),vec2(-.6,.8))).add(float(i).mul(3.7)),add(4.2,mul(.8,float(i))),float(i).mul(13),add(.45,mul(.45,roof)),littered))
          })
        })
        If(sandy.greaterThan(.3),() => {
          const dryish = by.mul(smoothstep(.3,.7,sandy)).mul(smoothstep(-.3,.2,shallow)).toVar()
          const run_ = offshore(p).toVar()
          const wave = sin(run_.add(mul(.12,sin(p.y.mul(2.3)))).add(mul(.22,grain(p.mul(1.7)))).mul(31)).toVar()
          const calm = smoothstep(.35,.65,grain(p.mul(.6).add(9))).mul(sub(1,damp)).toVar()
          soilTone.mulAssign(add(1,dryish.mul(mul(.075,wave).mul(calm).add(mul(.2,smoothstep(.7,.8,grain(p.mul(vec2(57,63)))).sub(sub(1,smoothstep(.2,.3,grain(p.mul(vec2(57,63)))))))))))
          soilTone.assign(stony(soilTone,p,9,31,.075,dryish,sunward,wetted))
          const at = piece(p,8,41).toVar()
          const shell = step(at.z,.05).mul(smoothstep(0,.03,sub(.12,length(at.xy.mul(vec2(1,1.3)))))).mul(step(-.05,at.y)).toVar()
          soilTone.assign(mix(soilTone,vec3(.93,.84,.74).mul(add(.82,mul(.25,step(.5,fract(atan(at.x,at.y.add(.08)).mul(2.6)))))),shell.mul(dryish)))
        })
      })
    }
    const fire = select(singed.lessThan(.5),vec4(0),smoothSoot(p.add(mul(.12,vec2(grain(p.mul(5)).sub(.5),grain(p.mul(5).add(9)).sub(.5)))))).toVar()
    const black = smoothstep(.1,.6,fire.x.add(mul(.35,n.sub(.65)))).toVar()
    If(black.greaterThan(0),() => {
      soilTone.assign(mix(soilTone,mix(vec3(.045,.032,.034),vec3(.15,.125,.125),grain(p.mul(11)).mul(.55)),black.mul(.9)))
    })
    const side = bed.y.toVar()
    If(sandy.greaterThan(0).and(side.lessThan(1.6)),() => {
      soilTone.mulAssign(mix(vec3(1),vec3(.6,.55,.5),sandy.mul(sub(1,damp)).mul(sub(1,smoothstep(-.1,1.3,side.add(mul(.7,n.sub(.65))))))))
    })
    If(side.lessThan(1),() => {
      const muddy = sub(1,smoothstep(.02,.62,side.add(mul(.5,n.sub(.65))))).mul(sub(1,mul(.75,sandy))).toVar()
      soilTone.assign(mix(soilTone,vec3(.3,.21,.125).mul(add(.7,mul(.4,n))),muddy.mul(.85)))
      If(side.lessThan(.12),() => {
        const lie = p.mul(vec2(5.2,6.4)).add(mul(.7,vec2(grain(p.mul(3)),grain(p.mul(3).add(7))))).toVar()
        const pick = hash(floor(lie)).toVar()
        const round = length(fract(lie).sub(.5)).toVar()
        const stone = mix(vec3(.24,.21,.16),vec3(.52,.48,.4),pick).toVar()
        pick.mulAssign(sub(1,mul(.6,sandy)))
        const silt = mix(vec3(.2,.16,.095).mul(add(.7,mul(.5,n))),stone,sub(1,smoothstep(.36,.5,round)).mul(step(.45,pick))).toVar()
        soilTone.assign(mix(soilTone,silt,sub(1,smoothstep(-.06,.12,side.add(mul(.12,n.sub(.65))))).mul(sub(1,mul(.85,sandy)))))
      })
      soilTone.mulAssign(mix(1,.72,sub(1,mul(.8,sandy)).mul(sub(1,smoothstep(.02,.34,side.add(mul(.2,n.sub(.65))))))))
    })
    If(wetted.greaterThan(0),() => {
      soilTone.mulAssign(mix(vec3(1),mix(vec3(.82,.86,.84),mix(vec3(.5,.46,.45),vec3(.74,.62,.52),roof),bare),wetted.mul(sub(1,sandy)).mul(sub(1,black))))
    })
    soilTone.mulAssign(mix(.68,1.06,cloudLight(field)))
    const q = bed.z.toVar()
    If(q.lessThan(1.7),() => {
      q.addAssign(mul(.32,grain(p.mul(2.6)).sub(.5)).add(mul(.08,grain(p.mul(9)).sub(.5))))
    })
    const rills = float(0).toVar()
    If(brim.greaterThan(.01),() => {
      q.subAssign(brim.mul(.3).mul(sub(1,smoothstep(1.2,1.7,q))))
      const r = runoffAt(p.add(mul(.18,vec2(grain(p.mul(2.1)).sub(.5),grain(p.mul(2.1).add(5)).sub(.5))))).toVar()
      const open_ = max(smoothstep(.35,.75,bare),0).mul(sub(1,smoothstep(.1,.4,sandy))).mul(sub(1,mul(.9,roof))).mul(smoothstep(.1,.5,side)).toVar()
      q.assign(min(q,sub(1.5,mul(.85,smoothstep(-.02,.3,r.x.add(mul(.1,grain(p.mul(6)).sub(.5))).sub(sub(1,brim.mul(.8))))).mul(open_))))
      rills.assign(smoothstep(.36,.62,r.y.add(mul(.12,grain(p.mul(vec2(5,5))).sub(.5)))).mul(open_).mul(smoothstep(.1,.5,rain)).mul(brim).mul(sub(1,smoothstep(0,.4,r.x))))
      If(rills.greaterThan(.01),() => {
        const way = r.zw.mul(1.7).toVar()
        const s = fract(clock.mul(.8)).toVar()
        const a = grain(p.sub(way.mul(s).mul(.6)).mul(vec2(9))).toVar()
        const b = grain(p.sub(way.mul(fract(s.add(.5))).mul(.6)).mul(9).add(3.7)).toVar()
        rills.mulAssign(add(.35,mul(.65,smoothstep(.42,.72,mix(a,b,abs(mul(2,s).sub(1)))))))
      })
    })
    soilTone.mulAssign(mix(.52,1,smoothstep(.95,1.4,q)))
    wet.assign(max(max(sub(1,smoothstep(.93,1,q)),damp.mul(.34)),max(wetted.mul(bare).mul(sub(1,sandy)).mul(sub(1,roof)).mul(add(.1,mul(.2,brim).mul(smoothstep(.45,.8,n)))),rills.mul(.55))))
    const puddle = sub(1,smoothstep(.93,1,q)).toVar()
    under.assign(sub(1,mul(.8,puddle).mul(sub(1,smoothstep(1.12,1.26,bed.z)))))
    If(fire.z.greaterThan(0),() => {
      wet.mulAssign(sub(1,smoothstep(.16,.4,fire.z.add(mul(.34,grain(p.mul(3.1)).sub(.5))))))
    })
    soilTone.assign(mix(soilTone,vec3(.075,.062,.045),min(wet,puddle).mul(.4)))
    If(froth.greaterThan(.02).and(seaward(p).lessThan(.3)),() => {
      const raft = foamOnSand(p,froth).toVar()
      soilTone.assign(mix(soilTone,mix(vec3(.72,.78,.78),vec3(.92,.93,.9),raft.y),raft.x))
    })
    If(puddle.mul(wet).mul(fire.w).greaterThan(.01),() => {
      const drift = p.add(mul(.09,vec2(sin(clock.mul(.31).add(p.y.mul(2.3))),cos(clock.mul(.27).add(p.x.mul(1.9)))))).toVar()
      const scum = smoothstep(0,.14,fire.w.sub(.1).sub(mul(.78,mul(.62,grain(drift.mul(3.6))).add(mul(.38,grain(drift.mul(12))))))).toVar()
      const ash = grain(drift.mul(15).add(3)).toVar()
      soilTone.assign(mix(soilTone,mix(vec3(.045,.036,.038),vec3(.24,.22,.21),ash.mul(ash)),scum.mul(wet).mul(.92)))
      wet.mulAssign(sub(1,mul(.82,scum)))
    })
    smolder.assign(vec3(0))
    If(fire.y.greaterThan(0),() => {
      const veins = pow(sub(1,abs(mul(2,grain(p.mul(4.5).add(vec2(0,clock.mul(.25))))).sub(1))),5).toVar()
      const patches = smoothstep(.35,.85,grain(p.mul(1.7).add(3)).add(mul(.3,fire.y))).toVar()
      smolder.assign(vec3(1,.2,.02).mul(fire.y).mul(veins.mul(1.9).mul(patches).add(mul(.3,fire.y).mul(patches)).add(.08)).mul(sub(1,wet)))
    })
    smolder.addAssign(soilTone.mul(vec3(.75,.85,.2)).mul(flyLight(field)).mul(1.6))
    If(wetted.greaterThan(.3),() => {
      const bit = floor(p.mul(24)).toVar()
      const gleam = step(.982,hash(bit)).mul(add(.5,mul(.5,sin(clock.mul(1.7).add(hash(bit.add(3)).mul(40)))))).toVar()
      smolder.addAssign(gleam.mul(wetted).mul(max(bare,sandy.mul(.6))).mul(sub(1,wet)).mul(direct.mul(cloudLight(field)).mul(shadowAt(field)).mul(.9).add(ambient.mul(.18)).add(vec3(1,.62,.34).mul(lampLight(field)).mul(1.2))))
    })
    smolder.addAssign(soilTone.add(.015).mul(vec3(1,.4,.12)).mul(fireLight(field)).mul(mix(.9,1.3,night)))
    If(blastLight.greaterThan(0),() => {
      const beam = fromBeam(p).toVar()
      smolder.addAssign(vec3(1,.36,.1).mul(.75).mul(exp(beam.negate().mul(1.25))).add(vec3(.8,.12,.2).mul(.2).mul(exp(beam.negate().mul(.5)))).mul(blastLight))
    })
    return vec4(soilTone,1)
  })()
  const material = new MeshStandardNodeMaterial(options), above = soil(false), within = soil(true)
  material.roughness = 1
  material.emissiveNode = smolder
  // The final pass reads this to know where to put reflections.
  material.outputNode = vec4(output.rgb,wet.mul(under).oneMinus())
  /* Whether somebody looks at it from among the grass; see inside.js. */
  material.dress = eyes => { material.colorNode = eyes ? within : above; material.needsUpdate = true }
  material.dress(false)
  return material
}
