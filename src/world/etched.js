import * as THREE from 'three'
import { poolShader, streamShader, vergeShader, shadeShader, coastShader } from './terrain.js'
import { plotShader } from '../plants/plot.js'
import { made } from '../nodes/trial.js'

/*
 * What the ground is made of never changes, and working it out takes dozens of sines for every
 * pixel of it in every picture. So the graphics card does that once, at the start, and draws it
 * into textures. The noise that roughens it is drawn once too. The very same sums, so that it
 * all lies where it did.
 */
const reach = 56, cells = 1024, grains = 256
const hashShader = 'float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }'
const lieShader = `
  ${poolShader}
  ${vergeShader}
  ${shadeShader}
  ${coastShader}
  ${streamShader}
  ${plotShader}
`

export function etch(renderer) {
  const nodes = made.etchings?.(renderer,{reach,cells,grains})
  if (nodes?.only) return nodes.slots
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1), target = renderer.getRenderTarget()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2))
  quad.frustumCulled = false
  const draw = (size, options, fragmentShader) => {
    const page = new THREE.WebGLRenderTarget(size,size,{type:THREE.HalfFloatType,depthBuffer:false,...options})
    quad.material = new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:'void main() { gl_Position = vec4(position.xy,0.,1.); }',fragmentShader})
    renderer.setRenderTarget(page)
    renderer.render(quad,flat)
    quad.material.dispose()
    return page.textures
  }
  const [turf,bed] = draw(cells,{count:2},`
    layout(location = 0) out vec4 turf;
    layout(location = 1) out vec4 bed;
    ${lieShader}
    void main() {
      vec2 p = (gl_FragCoord.xy/${cells}.-.5)*${reach*2}.;
      turf = vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p));
      bed = vec4(sandAt(p),bankAt(p),min(9.,poolAt(p)),1.);
    }`)
  // One number to each square, those left of the middle and below it at the far end.
  const [grain] = draw(grains,{format:THREE.RedFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping},`
    layout(location = 0) out float luck;
    ${hashShader}
    void main() {
      vec2 at = floor(gl_FragCoord.xy);
      luck = hash(at-${grains}.*step(${grains/2}.,at));
    }`)
  quad.geometry.dispose()
  renderer.setRenderTarget(target)
  const slots = {turfMap:{value:turf}, bedMap:{value:bed}, grainMap:{value:grain}}
  if (nodes) window.etched = [slots,nodes.slots]
  return slots
}

export const grainShader = `
  uniform sampler2D grainMap;
  ${hashShader}
  // Blended between four squares, which the graphics card does by itself.
  float grain(vec2 p) {
    vec2 a = floor(p), f = p-a;
    return textureLod(grainMap,(a+f*f*(3.-2.*f)+.5)/${grains}.,0.).r;
  }
`
export const etchedShader = `
  uniform sampler2D turfMap, bedMap;
  ${lieShader}
  // The verge, what has grown back, what is dug, and the shade of the oak. Then how sandy it
  // is, how far from the stream, and how far from a puddle.
  void lieAt(vec2 p, out vec4 turf, out vec4 bed) {
    vec2 at = p/${reach*2}.+.5;
    if (all(lessThan(abs(p),vec2(${reach-.2})))) {
      turf = textureLod(turfMap,at,0.);
      bed = textureLod(bedMap,at,0.);
    } else {
      turf = vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p));
      bed = vec4(sandAt(p),bankAt(p),poolAt(p),1.);
    }
  }
`
