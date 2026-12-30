import { DoubleSide, MeshStandardNodeMaterial } from 'three/webgpu'
import { Fn, If, attribute, cos, dot, fract, length, mat2, max, mix, normalViewGeometry, normalize, positionGeometry, select, sin, smoothstep, step, varyingProperty, vec2, vec3, vertexColor } from 'three/tsl'
import { solid } from '../drawing/stencil.js'
import { burning } from '../shading/burn.js'
import { upright } from '../shading/read.js'

/* What fireweed.js draws, made of nodes. Change both. `low` is where along the stem the flowers
   start. Its shadow is still drawn in GLSL, as all of them are. */
export function willowMaterial(slots, low) {
  const {burnAt, charred} = burning(slots), autumn = varyingProperty('vec3','autumn')
  const material = new MeshStandardNodeMaterial({side:DoubleSide,roughness:.9,...solid})
  material.positionNode = Fn(() => {
    const along = attribute('along','float'), kind = attribute('kind','float'), root = attribute('root','vec4'), stage = attribute('stage','vec4'), bend = attribute('bend','vec4')
    const rise = stage.x, a = along.mul(rise).toVar(), tall = root.w, q = positionGeometry.toVar()
    const look = vec3(0,fract(bend.w),0).toVar()
    If(kind.greaterThan(.5).and(kind.lessThan(1.5)),() => {
      const out1 = smoothstep(along.mul(.8),along.mul(.8).add(.3),rise)
      q.mulAssign(out1.mul(look.y.mul(.3).add(.85)))
      q.y.subAssign(dot(q.xz,q.xz).mul(stage.w.mul(5).add(1.2)))
      look.x.assign(max(smoothstep(.1,.9,stage.z.sub(along.mul(.8))),stage.w))
    }).ElseIf(kind.greaterThan(1.5),() => {
      // Each waits its turn as a drooping bud, opens, and leaves a pod.
      const f = along.sub(low).div(+(1-low).toFixed(2)), turn = stage.y.mul(1.7).sub(f).toVar()
      const seen = smoothstep(along.mul(.75),along.mul(.75).add(.25),rise).toVar(), open = smoothstep(.04,.2,turn).mul(smoothstep(.72,.84,turn).oneMinus()).toVar()
      If(kind.lessThan(2.5),() => {
        const bud = smoothstep(.74,.84,turn).oneMinus(), out2 = normalize(positionGeometry.xz.add(1e-5)).toVar()
        const shut = vec3(out2.mul(.06),-.035).xzy
        q.assign(mix(shut.add(positionGeometry.sub(vec3(out2.mul(length(positionGeometry.xz)),.02).xzy).mul(.34)),positionGeometry,open).mul(seen).mul(bud))
        look.z.assign(open.oneMinus())
      }).Else(() => {
        const pod = smoothstep(.1,.8,turn).toVar()
        q.mulAssign(mix(.45,1,pod).mul(seen))
        q.y.mulAssign(pod.mul(stage.z.mul(.9).oneMinus()))
        look.x.assign(stage.z)
      })
    }).Else(() => { look.x.assign(stage.w) })
    If(kind.greaterThan(1.5),() => { q.mulAssign(look.y.mul(.33).add(.82)) })
    const c = cos(bend.z).toVar(), s = sin(bend.z).toVar()
    q.xz.assign(mat2(vec2(c,s),vec2(s.negate(),c)).mul(q.xz))
    // A shoot comes up with its head bowed.
    const bow = smoothstep(.5,1,rise).oneMinus().mul(a).mul(a).mul(.25)
    const lean = bend.xy.mul(a).mul(a).add(vec2(c,s).mul(bow.add(sin(a.mul(5).add(bend.z)).mul(.04).mul(a)))).toVar()
    const fire = burnAt(root.xz).toVar()
    // It comes up while the ground is still black, so only a new fire counts.
    const burnt = step(1,bend.w).mul(charred(fire.x)).mul(smoothstep(.12,.5,fire.y)).toVar()
    look.x.assign(max(look.x,burnt))
    look.z.assign(max(look.z.mul(burnt.oneMinus()),0))
    q.addAssign(vec3(lean.x,a.sub(dot(lean,lean).mul(.35)),lean.y).mul(tall))
    q.y.mulAssign(burnt.mul(.85).oneMinus())
    autumn.assign(vec3(look.x,select(burnt.greaterThan(.02),burnt.negate(),look.y),look.z))
    return root.xyz.add(q)
  })()
  material.colorNode = Fn(() => {
    const color = mix(vertexColor().rgb,vec3(.46,.07,.2),autumn.z.mul(.8)).toVar()
    color.assign(mix(color,mix(vec3(.36,.1,.05),vec3(.34,.22,.11),autumn.y.mul(.5).add(.5)),autumn.x.mul(.85)))
    return select(autumn.y.lessThan(0),mix(color,vec3(.03,.024,.026),autumn.y.negate()),color)
  })()
  // Lit like the grass, from above, whichever side is showing.
  material.normalNode = normalViewGeometry
  material.receivedShadowPositionNode = upright()
  return material
}
