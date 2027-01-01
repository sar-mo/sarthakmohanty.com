import * as THREE from 'three'
import { NodeMaterial } from 'three/webgpu'
import { Fn, floor, min, positionGeometry, step, vec4 } from 'three/tsl'
import { dice } from '../shading/dice.js'
import { bankAt, poolAt, reclaimedAt, sandAt, shadeOf, tilledAt, vergeAt } from '../shading/land.js'
import { edge } from './lie.js'
import { pixel } from '../shading/read.js'

/*
 * What the ground is made of never changes, and working it out takes dozens of sines for every
 * pixel of it in every picture. So the graphics card does that once, at the start, and draws it
 * into textures. The noise that roughens it is drawn once too.
 */
const cells = 1024, grains = 256
export function etch(renderer) {
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1), before = renderer.getRenderTarget()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2))
  quad.frustumCulled = false
  const draw = (size, options, node) => {
    const page = new THREE.WebGLRenderTarget(size,size,{type:THREE.HalfFloatType,depthBuffer:false,...options})
    const material = new NodeMaterial()
    Object.assign(material,{fog:false,depthTest:false,depthWrite:false,vertexNode:vec4(positionGeometry.xy,0,1),fragmentNode:node})
    quad.material = material
    renderer.setRenderTarget(page)
    renderer.render(quad,flat)
    material.dispose()
    return page.texture
  }
  const lie = () => pixel.div(cells).sub(.5).mul(edge*2).toVar()
  // The verge, what has grown back, what is dug, and the shade of the oak. Then how sandy it is,
  // how far from the stream, and how far from a puddle.
  const turf = draw(cells,{},Fn(() => { const p = lie(); return vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p)) })())
  const bed = draw(cells,{},Fn(() => { const p = lie(); return vec4(sandAt(p),bankAt(p),min(9,poolAt(p)),1) })())
  const grain = draw(grains,{format:THREE.RedFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping},Fn(() => {
    const at = floor(pixel), p = at.sub(step(grains/2,at).mul(grains)).toVar()
    return vec4(dice(p),0,0,1)
  })())
  quad.geometry.dispose()
  renderer.setRenderTarget(before)
  return {turfMap:{value:turf}, bedMap:{value:bed}, grainMap:{value:grain}}
}
