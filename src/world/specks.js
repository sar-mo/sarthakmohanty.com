import { NodeMaterial } from 'three/webgpu'
import { Fn, abs, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, cos, dot, fract, length, max, min, mix, mod, pointUV, pow, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { glowing } from '../drawing/stencil.js'
import { pointSize } from '../drawing/nodes.js'
import { nearness } from '../shading/near.js'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'

/* What floats in the light, for motes.js. */
export function speckMaterial(slots) {
  const {night, rain, direct, toSun, shadowAt, cloudLight} = skyLight(slots)
  const {lensAt, lensTo} = nearness(slots)
  const time = live(slots.time,'float'), tall = live(slots.tall,'float'), tone = varyingProperty('vec4','tone')
  const material = new NodeMaterial()
  // It would take the fog of the scene by itself.
  Object.assign(material,glowing,{fog:false})
  material.vertexNode = Fn(() => {
    const seed = attribute('seed','vec4'), luck = seed.w, own = fract(luck.mul(57.3)).toVar(), dark = smoothstep(.45,.85,night).toVar()
    const box = mix(vec3(13,4.4,13),vec3(34,2.1,34),dark).toVar(), p = seed.xyz.mul(box).toVar()
    // Down goes with the wind; whoever has wings only wanders.
    p.xz.addAssign(mix(
      vec2(.94,-.34).mul(time).mul(own.mul(.16).add(.16)),
      vec2(sin(time.mul(.21).add(luck.mul(60))),cos(time.mul(.17).add(own.mul(50)))).mul(.9),
      dark))
    p.y.addAssign(mix(sin(time.mul(.4).add(luck.mul(40))).mul(.25).sub(time.mul(.02)),sin(time.mul(.5).add(luck.mul(40))).mul(.3),dark))
    const from = vec3(lensAt.x,lensAt.w,lensAt.z)
    p.xz.assign(mod(p.xz.sub(from.xz).add(box.xz.mul(.5)),box.xz).sub(box.xz.mul(.5)))
    const edge = smoothstep(.38,.5,max(abs(p.x),abs(p.z)).div(box.x)).oneMinus().toVar()
    p.y.assign(mod(p.y,box.y).add(.15))
    edge.mulAssign(smoothstep(0,.3,p.y.sub(.15)).mul(smoothstep(box.y.sub(.3),box.y,p.y.sub(.15)).oneMinus()))
    p.addAssign(from)
    const to = p.sub(cameraPosition).toVar(), far = length(to).toVar(), sunward = max(0,dot(to.div(far),toSun))
    edge.mulAssign(smoothstep(.45,1.1,far).mul(smoothstep(.03,.3,rain).mul(.95).oneMinus()).mul(lensTo.z))
    // A slow breath, and a long dark one after it.
    const t = fract(time.mul(own.mul(.05).add(.085)).add(luck.mul(9))).toVar()
    const breath = smoothstep(0,.16,t).mul(smoothstep(.24,.55,t).oneMinus())
    const down = step(.9,own)
    const day = direct.mul(pow(sunward,3).mul(2.6).add(.12).add(down.mul(.55))).mul(shadowAt(p)).mul(mix(.3,1,cloudLight(p)))
    const glow = mix(vec3(1,.62,.16),vec3(.66,.92,.2),step(.35,own)).mul(breath).mul(1.5).mul(step(luck,.62))
    tone.assign(vec4(mix(day,glow,dark).mul(edge),dark))
    const at = cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(p,1)).toVar()
    const wide = mix(mix(.013,.034,down),.2,dark).mul(tall).mul(cameraProjectionMatrix.element(1).y).mul(.5).div(at.w).toVar()
    // What would be less than a pixel is a fainter one.
    tone.rgb.mulAssign(min(1,wide.div(1.6)))
    pointSize.assign(max(1.6,wide))
    return at
  })()
  material.fragmentNode = Fn(() => {
    const r = length(pointUV.sub(.5)).mul(2).toVar()
    const speck = smoothstep(.55,1,r).oneMinus()
    const lamp = pow(max(0,r.oneMinus()),2.4).mul(.5).add(1).sub(smoothstep(.07,.2,r))
    return vec4(tone.rgb.mul(mix(speck,lamp,tone.w)),1)
  })()
  return material
}
