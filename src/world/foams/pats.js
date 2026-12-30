import { DoubleSide, NodeMaterial } from 'three/webgpu'
import { Fn, If, attribute, atan, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, clamp, cos, cross, dFdx, dFdy, dot, floor, max, mix, normalize, positionGeometry, select, sin, smoothstep, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { field } from '../../drawing/stencil.js'
import { flat, fogging } from '../../shading/fog.js'
import { foamOverStep, soft } from '../../shading/foam.js'
import { live } from '../../shading/read.js'
import { skyLight } from '../../shading/sky.js'
import { waves } from '../../shading/waves.js'
import { tide } from '../terrain.js'

/* What rafts.js draws, made of nodes. Change both. */
export function patMaterial(slots, scene) {
  const {seaward, wavesAt, surgeAt, washAt, flood} = waves(slots), {night, ambient, direct, toSun, shadowAt, cloudLight, flyLight, lampLight, fireLight} = skyLight(slots)
  const seaTime = live(slots.seaTime,'float'), at = varyingProperty('vec3','at'), pale = varyingProperty('float','pale'), {fogDepth, fogged} = fogging(scene)
  const material = new NodeMaterial()
  Object.assign(material,field,{side:DoubleSide,fog:false})
  material.vertexNode = Fn(() => {
    const lies = attribute('lies','vec4'), looks = attribute('looks','vec4'), position = positionGeometry
    const p = lies.xy.toVar(), s = seaward(p).toVar(), y = looks.w.toVar(), own = lies.w.mul(7).toVar()
    If(looks.z.lessThanEqual(.5),() => {
      const wave = vec3(0).toVar()
      If(s.greaterThan(-.5),() => { wave.assign(wavesAt(s,p,seaTime)) })
      const surge = surgeAt(p).toVar(), over = washAt(p.y,seaTime).add(surge.y).add(s).toVar()
      y.assign(max(flood.add(tide).add(wave.x).add(surge.x.mul(smoothstep(0,.8,s))),looks.w.add(select(over.greaterThan(0),smoothstep(0,1.2,over).mul(.055).add(.025),0))))
      const lean = max(0,wave.x).toVar()
      p.x.addAssign(lean.mul(lean.mul(.75).mul(smoothstep(3,7,s).oneMinus()).mul(smoothstep(1.2,3,s)).add(.3)).mul(smoothstep(0,1.2,s)))
    })
    // No two are cut alike.
    const a = atan(position.z,position.x).toVar()
    const q = position.xz.mul(sin(a.mul(2).add(own)).mul(.1).add(1).add(sin(a.mul(3).add(own.mul(2.3))).mul(.1))).mul(lies.z).mul(vec2(1.25,.85)).toVar()
    const c = cos(lies.w), n = sin(lies.w)
    q.assign(vec2(c.mul(q.x).sub(n.mul(q.y)),n.mul(q.x).add(c.mul(q.y))))
    at.assign(vec3(p.x.add(q.x),y.add(.004).add(position.y.mul(looks.x).mul(sin(a.add(own)).mul(.25).add(1))),p.y.add(q.y)))
    pale.assign(looks.y)
    const seen = cameraViewMatrix.mul(vec4(at,1)).toVar(), put = cameraProjectionMatrix.mul(seen).toVar()
    // The sheet of water is only as exact as its mesh. A little closer to the eye, and
    // they are never under it.
    const closer = cameraProjectionMatrix.mul(seen.add(vec4(select(flat,vec3(0,0,.13),normalize(seen.xyz).mul(-.13)),0))).toVar()
    put.z.assign(closer.z.div(closer.w).mul(put.w))
    fogDepth.assign(seen.z.negate())
    return put
  })()
  material.fragmentNode = Fn(() => {
    const normal = normalize(cross(dFdx(at),dFdy(at))).toVar()
    If(dot(normal,select(flat,vec3(.2723,.5083,.8170),cameraPosition.sub(at))).lessThan(0),() => { normal.assign(normal.negate()) })
    const lit = shadowAt(at).mul(mix(.35,1,cloudLight(at))), tone = pale.add(dot(normal,toSun).mul(.34)).add(normal.y.mul(.3))
    const white = mix(vec3(.5,.69,.75),vec3(.9,.92,.87),floor(clamp(tone,0,.99).mul(4)).div(3)).mul(ambient.mul(.95).add(direct.mul(lit).mul(.72))).toVar()
    white.addAssign(white.mul(2.1).add(.02).mul(vec3(.75,.85,.2)).mul(flyLight(at)))
    white.addAssign(white.mul(1.6).add(.03).mul(vec3(1,.62,.34)).mul(lampLight(at)).mul(2))
    white.addAssign(white.add(.03).mul(vec3(1,.4,.12)).mul(fireLight(at)).mul(mix(.8,1.6,night)))
    return fogged(vec4(white,1))
  })()
  return material
}

/* What the water itself shows of them. They lie on it, not in it: it only holds itself up in a bead where it ends. */
const none = {
  foamOverStep,
  foamOnSea:Fn(([p, s, edge, amount, wave, time, sunny]) => select(s.lessThan(.4).and(edge.greaterThan(.12)).and(s.add(edge).lessThan(soft(vec2(p.y.mul(2.6),3)).mul(.06).add(.012))),vec3(1,1,0),vec3(0)),
    {p:'vec2', s:'float', edge:'float', amount:'float', wave:'vec3', time:'float', sunny:'vec2', return:'vec3'}),
  foamOnBrook:() => vec3(0),
  foamOnSand:() => vec2(0)
}
export const rafted = () => none
