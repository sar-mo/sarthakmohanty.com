import { NodeMaterial } from 'three/webgpu'
import { Discard, Fn, cameraProjectionMatrix, mix, modelViewMatrix, positionGeometry, smoothstep, varyingProperty, vec3, vec4 } from 'three/tsl'
import { fogging } from '../shading/fog.js'
import { poolAt } from '../shading/land.js'
import { puddling } from '../shading/puddle.js'
import { skyLight } from '../shading/sky.js'
import { risen } from './terrain.js'

/* The tops of the puddles, for puddles.js. */
export function pooledMaterial(options, slots, scene) {
  const {brim, ambient, direct, shadowAt, cloudLight, lampLight, fireLight} = skyLight(slots)
  const {edgeAt, sootAt, filled} = puddling(slots)
  const {fogDepth, fogged} = fogging(scene)
  const field = varyingProperty('vec3','field'), material = new NodeMaterial()
  Object.assign(material,options,{fog:false})
  material.vertexNode = Fn(() => {
    field.assign(positionGeometry.add(vec3(0,brim.mul(risen.up),0)))
    const seen = modelViewMatrix.mul(vec4(field,1)).toVar()
    fogDepth.assign(seen.z.negate())
    return cameraProjectionMatrix.mul(seen)
  })()
  material.fragmentNode = Fn(() => {
    const p = field.xz.toVar()
    const q = edgeAt(p,poolAt(p)).toVar()
    const deep = smoothstep(.42,1,q).oneMinus().toVar()
    const solid = deep.mul(.66).add(.2).mul(smoothstep(.93,1,q).oneMinus()).toVar()
    solid.mulAssign(filled(p,sootAt(p).z))
    Discard(solid.lessThan(.01))
    const color = mix(vec3(.21,.15,.08),vec3(.03,.05,.05),deep).toVar()
    color.mulAssign(ambient.mul(.9).add(direct.mul(shadowAt(field)).mul(mix(.4,1,cloudLight(field))).mul(.6)))
    color.addAssign(vec3(1,.4,.12).mul(fireLight(field)).mul(.12).add(vec3(1,.62,.34).mul(lampLight(field)).mul(.2)))
    return fogged(vec4(color,solid))
  })()
  return material
}
