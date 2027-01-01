import { Fn, atan, attribute, cameraProjectionMatrix, cameraViewMatrix, fract, length, max, min, mix, modelViewMatrix, pointUV, positionGeometry, select, sin, smoothstep, sqrt, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { pointSize } from '../drawing/nodes.js'
import { flat } from '../shading/fog.js'
import { live } from '../shading/read.js'
import { bare } from './kit.js'

/* Smoke, steam and petals. */
export function puffNodes(how) {
  const material = bare(how), scale = live(how.uniforms.scale,'float')
  const tint = varyingProperty('vec4','tint'), soft = varyingProperty('float','soft'), turn = varyingProperty('float','turn')
  material.vertexNode = Fn(() => {
    const width = attribute('width','float')
    turn.assign(fract(width.mul(7)))
    tint.assign(attribute('shade','vec4'))
    const at = cameraProjectionMatrix.mul(modelViewMatrix).mul(vec4(positionGeometry,1)).toVar()
    // From above w is 1. Right at somebody's eye it would only be a blot.
    const size = width.mul(scale).div(at.w).mul(select(flat,1,smoothstep(.15,.7,at.w))).toVar()
    pointSize.assign(size)
    soft.assign(step(5,size))
    return at
  })()
  material.fragmentNode = Fn(() => {
    // Anything big enough to look square, smoke mostly, is a round puff.
    const q = vec2(pointUV.x.sub(.5),pointUV.y.oneMinus().sub(.5)).toVar()
    // Billows: a few round lobes, lighter on their upper sides.
    const around = atan(q.y,q.x).toVar(), far = length(q).toVar()
    const lobes = sin(around.mul(3).add(turn.mul(9))).mul(.022).add(.45).add(sin(around.mul(2).sub(turn.mul(5))).mul(.02)).toVar()
    const puff = mix(1,smoothstep(lobes.sub(.34),lobes,far).oneMinus(),soft)
    const color = tint.rgb.mul(mix(1,q.y.mul(-1.3).add(1.35).sub(far.mul(.7)),soft))
    return vec4(color.mul(max(tint.a,step(tint.a,-.001).mul(tint.a.negate()))),max(tint.a,0)).mul(puff)
  })()
  return material
}
/* Sparks. */
export function sliverNodes(how) {
  const material = bare(how), tint = varyingProperty('vec4','tint')
  material.vertexNode = Fn(() => {
    const flight = attribute('flight','vec4'), speed = attribute('speed','vec4'), position = positionGeometry
    const at = cameraViewMatrix.mul(vec4(flight.xyz,1)).toVar()
    const way = cameraViewMatrix.mul(vec4(speed.xyz,0)).xy.toVar()
    const pace = length(way).toVar()
    way.assign(select(pace.greaterThan(.01),way.div(pace),vec2(0,1)))
    const stretch = min(2.6,pace.mul(.55)).add(1).toVar(), t = speed.w
    at.xy.addAssign(vec2(way.y,way.x.negate()).mul(position.x).div(sqrt(stretch)).add(way.mul(position.y).mul(.5).mul(stretch)).mul(flight.w))
    const color = mix(vec3(2,1.6,.8),vec3(1.9,.72,.1),smoothstep(0,.28,t)).toVar()
    color.assign(mix(color,vec3(1.1,.16,.03),smoothstep(.3,.8,t)))
    tint.assign(vec4(color.mul(select(position.y.greaterThan(.9),1.25,.85)),t.mul(t).mul(t).oneMinus()))
    return cameraProjectionMatrix.mul(at)
  })()
  material.fragmentNode = tint
  return material
}
/* Drops of water in the air. */
export function beadNodes(how) {
  const material = bare(how), tint = varyingProperty('vec4','tint')
  material.vertexNode = Fn(() => {
    const bead = attribute('bead','vec4'), dye = attribute('dye','vec4'), position = positionGeometry
    const at = cameraViewMatrix.mul(vec4(bead.xyz,1)).toVar()
    const middle = at.xy.toVar()
    const way = cameraViewMatrix.mul(vec4(attribute('course','vec3'),0)).xy.toVar()
    const pace = length(way).toVar(), stretch = min(1.5,pace.mul(.42)).add(1).toVar()
    way.assign(select(pace.greaterThan(.01),way.div(pace),vec2(0,1)))
    at.xy.addAssign(vec2(way.y,way.x.negate()).mul(position.x).div(sqrt(stretch)).add(way.mul(position.y).mul(.55).mul(stretch)).mul(bead.w).mul(1.25))
    // Right in front of an eye one of them would be the whole picture.
    at.xy.assign(select(flat,at.xy,mix(middle,at.xy,smoothstep(.4,1.6,at.z.negate()))))
    // The leading end catches the light.
    tint.assign(vec4(dye.rgb.mul(select(position.y.greaterThan(.5),1.2,select(position.y.lessThan(-.5),.72,.95))),dye.a))
    return cameraProjectionMatrix.mul(at)
  })()
  material.fragmentNode = tint
  return material
}
