import { Discard, Fn, If, Loop, abs, atan, cameraProjectionMatrix, clamp, cos, dot, exp, float, floor, fract, length, log, max, min, mix, mod, modelViewMatrix, normalize, positionGeometry, select, sin, smoothstep, step, uniform, uv, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { live, pixel } from '../shading/read.js'
import { bare } from './trial.js'

const hash = p => fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
const grain = Fn(([p]) => {
  const a = floor(p).toVar(), f = fract(p).toVar()
  f.assign(f.mul(f).mul(vec2(3).sub(f.mul(2))))
  return mix(mix(hash(a),hash(a.add(vec2(1,0))),f.x),mix(hash(a.add(vec2(0,1))),hash(a.add(1)),f.x),f.y)
},{p:'vec2',return:'float'})

export function beamNodes(old) {
  const {uniforms} = old, width = live(uniforms.width,'float'), clock = live(uniforms.clock,'float'), span = live(uniforms.span,'float'), sight = live(uniforms.sight,'float')
  const material = bare(old), at = varyingProperty('vec2','at')
  material.vertexNode = Fn(() => {
    const p = modelViewMatrix.mul(vec4(0,positionGeometry.y,0,1)).toVar(), axis = normalize(modelViewMatrix.element(1).xy).toVar()
    p.xy.addAssign(vec2(axis.y.negate(),axis.x).mul(positionGeometry.x).mul(3))
    at.assign(vec2(positionGeometry.x.mul(3),uv().y.mul(span)))
    return cameraProjectionMatrix.mul(p)
  })()
  material.fragmentNode = Fn(() => {
    const r = abs(at.x).toVar(), s = at.y
    // Narrow at the eye, swelling as it leaves.
    const body = width.mul(mix(.45,1,smoothstep(0,1.6,s))).toVar()
    const flow = grain(vec2(s.mul(1.3).sub(clock.mul(34)),at.x.mul(4))).mul(.65).add(grain(vec2(s.mul(3.7).sub(clock.mul(52)),at.x.mul(9))).mul(.35)).toVar()
    const edge = body.mul(.1).mul(flow.mul(.6).add(.75)).toVar(), core = smoothstep(edge.mul(.55),edge,r).oneMinus()
    const sheath = exp(r.negate().div(body.mul(.21).add(.004))).mul(flow.mul(.62).add(.66))
    // Two filaments wound around the core.
    const turn = s.mul(2.3).sub(clock.mul(26)).toVar(), swing = body.mul(.33).mul(sin(s.mul(.7)).mul(.2).add(.8)).toVar()
    const wind = exp(abs(at.x.sub(sin(turn).mul(swing))).mul(-30)).mul(cos(turn).mul(.4).add(.6))
      .add(exp(abs(at.x.add(sin(turn).mul(swing))).mul(-30)).mul(float(.6).sub(cos(turn).mul(.4))))
    const heat = max(core,sheath.mul(.72)).add(wind.mul(.5).mul(smoothstep(.25,.8,body))).toVar()
    heat.mulAssign(smoothstep(0,.12,width).mul(smoothstep(.7,1.5,r).oneMinus()))
    heat.assign(max(heat,sight.mul(smoothstep(.012,.03,r).oneMinus()).mul(step(.5,fract(s.mul(1.6).sub(clock.mul(5)))).mul(.3).add(.45)).mul(exp(s.mul(-.07)))))
    // Step the falloff so it sits with the pixels around it.
    const dither = mod(floor(pixel.x).add(floor(pixel.y).mul(2)),4).sub(1.5).mul(.012)
    heat.assign(floor(clamp(heat.add(dither),0,1).mul(9).add(.5)).div(9))
    If(heat.lessThan(.05),() => { Discard() })
    const color = mix(vec3(.3,.03,.3),vec3(.9,.04,.12),smoothstep(.05,.28,heat)).toVar()
    color.assign(mix(color,vec3(1,.32,.04),smoothstep(.25,.55,heat)))
    color.assign(mix(color,vec3(1,.8,.4),smoothstep(.5,.78,heat)))
    color.assign(mix(color,vec3(1,.985,.93),smoothstep(.76,.95,heat)))
    const cover = smoothstep(.02,.42,heat).toVar()
    return vec4(color.mul(max(cover,heat.mul(.8))),cover.mul(.92))
  })()
  return material
}
/* For whoever looks out of the lens it leaves by. */
export function throughNodes(old) {
  const {uniforms} = old, width = live(uniforms.width,'float'), clock = live(uniforms.clock,'float'), span = live(uniforms.span,'float')
  const material = bare(old), at = varyingProperty('vec3','at')
  material.vertexNode = Fn(() => {
    const s = positionGeometry.z.mul(max(span.sub(.12),.1)).add(.12).toVar()
    at.assign(vec3(positionGeometry.xy,s))
    return cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionGeometry.xy.mul(exp(s.mul(-.5)).mul(.42).add(.07)),s,1))
  })()
  material.fragmentNode = Fn(() => {
    // Strokes of one colour each. They get shorter the further they are, as anything does
    // that runs off into the distance.
    const turn = atan(at.y,at.x).div(6.2832).add(.5).toVar(), far = log(at.z.add(.25)).toVar(), heat = float(0).toVar()
    Loop(2,({i}) => {
      const lanes = select(i.equal(0),34,19).toVar(), lane = floor(turn.mul(lanes)).toVar(), luck = hash(vec2(lane,float(i).add(3))).toVar()
      const go = far.mul(luck.add(1.5)).sub(clock.mul(luck.mul(7).add(9))).add(luck.mul(20)).toVar(), bit = hash(vec2(lane,floor(go))).toVar()
      const side = abs(fract(turn.mul(lanes)).sub(.5)).mul(2), along = fract(go).toVar()
      // Each is a long splinter, blunt behind and sharp in front.
      const thin = smoothstep(.75,1,side.div(max(.02,min(along.mul(7),along.oneMinus()).mul(luck.mul(.5).add(.5))))).oneMinus()
      heat.assign(max(heat,step(.44,bit).mul(thin).mul(bit.mul(.5).add(.5))))
    })
    const close = smoothstep(.35,3.2,at.z).oneMinus().toVar()
    heat.assign(mix(max(heat,.72),heat,close).mul(min(1,width)))
    // Thin where it passes his eye, or he would see nothing else.
    heat.mulAssign(mix(1,.56,close).mul(smoothstep(.12,.3,at.z)))
    heat.assign(floor(heat.mul(8).add(.5)).div(8))
    If(heat.lessThan(.1),() => { Discard() })
    const color = mix(vec3(.75,.03,.16),vec3(1,.32,.04),smoothstep(.1,.42,heat)).toVar()
    color.assign(mix(color,vec3(1,.8,.4),smoothstep(.42,.68,heat)))
    color.assign(mix(color,vec3(1,.985,.93),smoothstep(.68,.9,heat)))
    // Up close it adds light and hides next to nothing.
    const cover = smoothstep(.05,.6,heat).toVar()
    return vec4(color.mul(cover).mul(mix(1.1,.8,close)),cover.mul(mix(.92,.6,close)))
  })()
  return material
}
/* The mark it leaves. All of them wear this one, and each has its own `age` in its userData. */
export function scorchNodes(old) {
  const age = uniform(0).onObjectUpdate(({object}) => object.userData.age?.value ?? 0)
  const material = bare(old), p = varyingProperty('vec2','p')
  material.vertexNode = Fn(() => {
    p.assign(uv().sub(.5))
    return cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionGeometry,1))
  })()
  material.fragmentNode = Fn(() => {
    const r = length(p).add(sin(p.x.mul(61)).mul(.035).mul(cos(p.y.mul(71)))).toVar()
    const heat = exp(age.mul(-2)).mul(smoothstep(.05,.32,r).oneMinus())
    return vec4(vec3(.025,.01,.009).add(heat.mul(vec3(1,.19,.01))),smoothstep(.29,.49,r).oneMinus().mul(smoothstep(2,4,age).oneMinus()))
  })()
  return material
}
