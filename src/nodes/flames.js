import { Fn, abs, attribute, cameraProjectionMatrix, cameraViewMatrix, clamp, cos, dot, float, floor, fract, length, mat2, max, min, mix, normalize, positionGeometry, pow, select, sin, smoothstep, sqrt, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare } from './trial.js'

// Right, up and toward the eye, in the world.
const row = k => vec3(cameraViewMatrix.element(0).element(k),cameraViewMatrix.element(1).element(k),cameraViewMatrix.element(2).element(k))
const putAt = p => cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(p,1))

export function fireNodes(old) {
  const time = live(old.uniforms.time,'float'), night = live(old.uniforms.night,'float')
  const material = bare(old), tint = varyingProperty('vec4','tint')
  const dice = n => fract(sin(n).mul(43758.545))
  material.vertexNode = Fn(() => {
    const place = attribute('place','vec4'), luck = attribute('luck','vec4'), trait = attribute('trait','vec2'), coat = attribute('coat','float'), position = positionGeometry
    const size = place.w, left = trait.y
    // Each tongue lives for under a second, then starts again elsewhere.
    const beat = time.mul(mix(1.05,1.7,luck.x)).div(size.mul(.35).add(.75)).add(luck.y.mul(7)).add(trait.x.mul(13)).toVar()
    const t = fract(beat).toVar(), again = floor(beat).add(luck.z.mul(91)).add(trait.x.mul(57)).toVar()
    const a = dice(again).mul(6.283).toVar(), b = dice(again.add(3.7)).toVar(), c = dice(again.add(9.1)).toVar()
    // Small fires have fewer of them.
    const here = step(luck.w,size.mul(.8).add(.3)), out = sqrt(b).mul(float(.47).sub(coat.mul(.09))).toVar()
    const spot = vec2(cos(a),sin(a)).mul(out).mul(size).mul(mix(1,.62,t)).toVar()
    // Tallest in the middle, and shorter the paler it is.
    const tall = size.mul(float(1.42).sub(coat.mul(.31))).mul(out.mul(1.35).oneMinus()).mul(c.mul(.85).mul(c).add(.42)).toVar()
    const grow = smoothstep(0,.42,t).toVar(), leave = smoothstep(.5,1,t).toVar(), s = position.y
    // Pulls free of the ground at the end and shrinks as it climbs.
    const lift = leave.mul(tall).mul(.72), reach = tall.mul(grow).mul(leave.mul(.78).oneMinus()).toVar(), y = lift.add(s.mul(reach)).toVar()
    const wide = size.mul(float(.125).sub(coat.mul(.013))).mul(b.mul(.55).add(.7)).mul(leave.mul(.62).oneMinus()).mul(grow)
    const shape = pow(max(0,sin(pow(mix(.1,1,s),.62).mul(3.1416))),.9).mul(s.mul(.25).oneMinus())
    // The air it moves through turns it about, all neighbours alike.
    const h = y.div(max(size,.001)).toVar()
    const curl = sin(h.mul(5.2).sub(time.mul(7)).add(trait.x.mul(30))).mul(.6).add(sin(h.mul(9).sub(time.mul(11.3)).add(luck.y.mul(6.3))).mul(.4))
    const lean = curl.mul(.15).mul(h).add(h.mul(.17).mul(h)).mul(size).mul(left), hook = luck.x.sub(.5).mul(.6).mul(s).mul(s).mul(reach)
    const p = place.xyz.add(vec3(spot.x,y.mul(left),spot.y))
      .add(row(0).mul(lean.add(hook).add(position.x.mul(wide).mul(shape).mul(here).mul(left.oneMinus().mul(.7).add(1)))))
      .add(row(2).mul(coat.mul(.02).add(.1)))
    const deep = vec3(.62,.045,.02), red = vec3(1.02,.17,.025), orange = vec3(1.3,.43,.045), gold = vec3(1.5,.86,.13), cream = vec3(1.65,1.36,.6)
    // Hot at the root, cooling as it rises and ages.
    const cool = clamp(s.mul(.55).add(t.mul(.6)).add(c.sub(.5).mul(.35)),0,1).toVar()
    const color = select(coat.lessThan(.5),mix(red,deep,cool),select(coat.lessThan(1.5),mix(orange,red,cool.mul(.9)),select(coat.lessThan(2.5),mix(gold,orange,cool),mix(cream,gold,cool)))).toVar()
    // Eyes get used to the dark; without this it burns out to one yellow.
    color.mulAssign(mix(vec3(1),vec3(.8,.62,.5),night))
    // One side of the fold catches more light than the other.
    color.mulAssign(position.x.mul(.24).mul(select(luck.z.greaterThan(.5),1,-1)).add(1))
    tint.assign(vec4(color,mix(.8,.96,min(1,coat)).mul(smoothstep(.82,1,t).oneMinus()).mul(smoothstep(0,.12,s.add(coat.mul(.05))))))
    // One that has gone out is left off the screen altogether.
    return select(size.greaterThan(.001),putAt(p),vec4(2,2,2,1))
  })()
  material.fragmentNode = tint
  return material
}
/* What it burns. */
export function coalNodes(old) {
  const {ambient, direct, toSun} = skyLight(old.uniforms), time = live(old.uniforms.time,'float')
  const material = bare(old), at = varyingProperty('vec3','at'), face = varyingProperty('vec3','face'), heat = varyingProperty('vec2','heat')
  const dice = p => fract(sin(dot(p,vec3(127.1,311.7,74.7))).mul(43758.545))
  const grain = Fn(([p]) => {
    const i = floor(p).toVar(), f = fract(p).toVar()
    f.assign(f.mul(f).mul(vec3(3).sub(f.mul(2))))
    const low = vec4(dice(i),dice(i.add(vec3(1,0,0))),dice(i.add(vec3(0,1,0))),dice(i.add(vec3(1,1,0))))
    const high = vec4(dice(i.add(vec3(0,0,1))),dice(i.add(vec3(1,0,1))),dice(i.add(vec3(0,1,1))),dice(i.add(vec3(1,1,1))))
    const m = mix(low,high,f.z).toVar()
    return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y)
  },{p:'vec3',return:'float'})
  material.vertexNode = Fn(() => {
    const place = attribute('place','vec4'), trait = attribute('trait','vec2'), bed = attribute('bed','vec3')
    const c = cos(trait.x.mul(6.28)).toVar(), s = sin(trait.x.mul(6.28)).toVar(), turn = mat2(vec2(c,s),vec2(s.negate(),c)), n = attribute('normal','vec3')
    const p = positionGeometry.mul(bed.x).mul(1.3).toVar()
    p.xz.assign(turn.mul(p.xz))
    const around = turn.mul(n.xz).toVar()
    p.y.assign(p.y.mul(bed.z).sub(bed.z.oneMinus().mul(.07)))
    at.assign(positionGeometry.add(trait.x.mul(9)))
    face.assign(vec3(around.x,n.y,around.y))
    heat.assign(vec2(bed.y,attribute('warm','float')))
    return putAt(place.xyz.add(p))
  })()
  material.fragmentNode = Fn(() => {
    const n = normalize(face).toVar()
    // Ash settles on top.
    const color = mix(vec3(.05,.036,.04),vec3(.34,.3,.3),smoothstep(.45,.95,n.y).mul(smoothstep(.35,.7,grain(at.mul(21))))).toVar()
    color.mulAssign(ambient.add(direct.mul(max(0,dot(n,toSun)))))
    const breath = sin(time.mul(2.1).add(heat.y.mul(6.3)).add(at.x.mul(3))).mul(.28).add(.72)
    const crack = abs(grain(at.mul(13)).mul(2).sub(1)).oneMinus(), low = max(0,n.y).mul(.55).oneMinus()
    const glow = heat.x.mul(breath).mul(low).mul(smoothstep(.72,.97,crack).mul(1.3).add(heat.y.mul(.12))).toVar()
    return vec4(color.add(mix(vec3(.8,.07,.01),vec3(1.7,.62,.1),clamp(glow,0,1)).mul(glow)),1)
  })()
  return material
}
/* What it throws on the grass around it. */
export function shineNodes(old) {
  const time = live(old.uniforms.time,'float')
  const material = bare(old), at = varyingProperty('vec2','at'), strong = varyingProperty('float','strong')
  material.vertexNode = Fn(() => {
    const place = attribute('place','vec4'), trait = attribute('trait','vec2'), {x, y} = positionGeometry
    at.assign(positionGeometry.xy)
    strong.assign(trait.y.mul(min(1,place.w.mul(1.2))).mul(sin(time.mul(11).add(trait.x.mul(40))).mul(.15).mul(sin(time.mul(6.3).add(trait.x.mul(17)))).add(.85)))
    return putAt(place.xyz.add(vec3(0,place.w.mul(.22),0)).add(row(0).mul(x).add(row(1).mul(y).mul(.75)).mul(place.w.mul(1.25).add(.35))))
  })()
  material.fragmentNode = Fn(() => {
    const away = max(0,length(at).oneMinus()).toVar()
    return vec4(1,.36,.07,strong.mul(.1).mul(away).mul(away))
  })()
  return material
}
