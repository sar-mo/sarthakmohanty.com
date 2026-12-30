import { Continue, Discard, Fn, If, Loop, abs, attribute, cameraPosition, cameraProjectionMatrix, distance, dot, exp, float, floor, fract, length, max, min, mix, mod, modelViewMatrix, positionGeometry, select, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { live, many } from '../shading/read.js'
import { bare } from './kit.js'

export function wallNodes(how, {slots, around, pitch, wide}) {
  const {uniforms} = how, clock = live(uniforms.clock,'float'), night = live(uniforms.night,'float'), shown = live(uniforms.shown,'float'), near = live(uniforms.near,'vec3'), hits = many(uniforms.hits,'vec4')
  const material = bare(how), at = varyingProperty('vec3','at'), away = varyingProperty('float','away')
  const hash = p => fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
  const from = (p, q) => length(vec2(mod(p.x.sub(q.x).add(around*.5),around).sub(around*.5),p.y.sub(q.y)))
  material.vertexNode = Fn(() => {
    at.assign(attribute('place','vec3'))
    away.assign(distance(positionGeometry,cameraPosition))
    return cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionGeometry,1))
  })()
  material.fragmentNode = Fn(() => {
    const r = vec2(1,1.7320508), h = vec2(.5,1.7320508*.5), uv = at.xy.div(pitch).toVar(), flat = at.z.greaterThan(.5).toVar()
    const a = mod(uv,r).sub(h).toVar(), b = mod(uv.sub(h),r).sub(h).toVar(), g = select(dot(a,a).lessThan(dot(b,b)),a,b).toVar()
    const cell = uv.sub(g).mul(pitch).toVar(), q = abs(g).toVar(), edge = max(dot(q,vec2(.5,.8660254)),q.x).mul(2).toVar()
    const luck = hash(floor(vec2(mod(cell.x,around-.01),cell.y).mul(7).add(.5))).toVar()

    // Awake where something is close by.
    // The ground is only ever lit from the foot of the wall.
    const d = from(cell,vec2(near.x,select(flat,0,near.y))).toVar()
    const lit = near.z.mul(exp(d.mul(d).mul(-.28))).mul(sin(clock.mul(2.1).add(luck.mul(6.3))).mul(.3).add(.7)).toVar()
    lit.addAssign(shown.mul(sin(clock.mul(1.3).add(luck.mul(6.3))).mul(.08).add(.5)))
    const spark = float(0).toVar()
    Loop(slots,({i}) => {
      const hit = hits.element(i).toVar(), age = clock.sub(hit.z).toVar()
      If(age.lessThan(0).or(age.greaterThan(2.6)),() => { Continue() })
      const s = select(flat,length(vec2(from(cell,vec2(hit.x,0)),.6)),from(cell,hit.xy)).toVar()
      // Each cell takes the push from its neighbour a little unevenly.
      const front = s.sub(age.mul(float(7.5).sub(age.mul(1.2)))).add(luck.sub(.5).mul(.7)).toVar()
      const fade = hit.w.mul(exp(age.mul(-1.5))).mul(exp(s.mul(-.16)))
      lit.addAssign(fade.mul(exp(front.mul(front).mul(-1.9)).mul(1.25).add(exp(s.mul(-1.05)).mul(.5).mul(exp(age.mul(-1.8))))))
      spark.addAssign(hit.w.mul(exp(s.mul(s).mul(-2.2))).mul(exp(age.mul(-7))))
    })
    If(lit.add(spark).lessThan(.004),() => { Discard() })
    // Lines swell and cells fill as the push goes through.
    const full = min(1,lit).toVar(), line = smoothstep(float(.93).sub(full.mul(.1)),1,edge).toVar()
    const inner = smoothstep(.2,1,edge).mul(.34).add(step(.72,luck).mul(.1))
    const strength = lit.mul(line.mul(.95).add(inner.mul(full.mul(.65).add(.35)))).add(spark.mul(.55)).toVar()
    // Fades out overhead, brightest where it meets the grass.
    strength.mulAssign(select(flat,
      smoothstep(.6,wide,abs(at.y)).oneMinus().mul(.62),
      smoothstep(2.4,6.4,at.y).oneMinus().mul(1.25).mul(exp(max(0,at.y).mul(-4.5)).mul(.9).add(1))))
    // Right at his eye it would be all there is to see.
    strength.mulAssign(mix(select(flat,.12,.4),1,smoothstep(.6,4,away)))
    const cool = mix(vec3(.42,.72,1),vec3(.7,.58,1),sin(cell.x.mul(.55).add(cell.y.mul(.9)).add(clock.mul(.4))).mul(.5).add(.5))
    const color = mix(cool,vec3(1,.97,.95),min(1,spark.add(lit.mul(line).mul(.55))))
    strength.assign(min(1.15,strength))
    // By day it has to cover a little as well as glow to be seen.
    return vec4(color.mul(strength).mul(mix(.95,.8,night)),strength.mul(mix(.7,.18,night)))
  })()
  return material
}
