import * as THREE from 'three'
import { NodeMaterial } from 'three/webgpu'
import { Fn, dot, floor, fract, min, positionGeometry, sin, step, vec2, vec4 } from 'three/tsl'
import { bankAt, poolAt, reclaimedAt, sandAt, shadeOf, tilledAt, vergeAt } from '../shading/land.js'
import { pixel } from '../shading/read.js'

/*
 * Trial: what etched.js draws once at the start, made of nodes, with `?tsl`. `?tsl=ab` draws both, to
 * compare. Change both. One picture at a time: the WebGL renderer cannot have nodes draw into two.
 */
export function etchings(renderer, {reach, cells, grains}) {
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial === null) return null
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1), before = renderer.getRenderTarget()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2))
  quad.frustumCulled = false
  const draw = (size, options, node) => {
    const page = new THREE.WebGLRenderTarget(size,size,{type:THREE.HalfFloatType,depthBuffer:false,...options}), material = new NodeMaterial()
    Object.assign(material,{fog:false,depthTest:false,depthWrite:false,vertexNode:vec4(positionGeometry.xy,0,1),fragmentNode:node})
    quad.material = material
    renderer.setRenderTarget(page)
    renderer.render(quad,flat)
    material.dispose()
    return page.texture
  }
  const lie = () => pixel.div(cells).sub(.5).mul(reach*2).toVar()
  const turf = draw(cells,{},Fn(() => { const p = lie(); return vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p)) })())
  const bed = draw(cells,{},Fn(() => { const p = lie(); return vec4(sandAt(p),bankAt(p),min(9,poolAt(p)),1) })())
  const grain = draw(grains,{format:THREE.RedFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping},Fn(() => {
    const at = floor(pixel), p = at.sub(step(grains/2,at).mul(grains)).toVar()
    return vec4(fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545)),0,0,1)
  })())
  quad.geometry.dispose()
  renderer.setRenderTarget(before)
  return {only:trial === '', slots:{turfMap:{value:turf}, bedMap:{value:bed}, grainMap:{value:grain}}}
}
