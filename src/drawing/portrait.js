import * as THREE from 'three'
import { ours, suit } from './depth.js'
import { sight } from './sight.js'
import { both, instead, made } from '../nodes/trial.js'

/*
 * A photograph is a piece of what is on the page: the same moment from the same place,
 * with whatever stood in front of it and beside it. Only it is drawn once more, just that
 * piece, with pixels as fine as if one had been standing there.
 */
export const across = 240, down = 180
// The camera is asked to be this much brighter after dark.
const flash = 1.35

export function portraits({renderer, scene, post, scales, night}) {
  const {shared, gather, soften, compose, run} = post.parts
  const target = (part, options = {}) => new THREE.WebGLRenderTarget(across/part,down/part,{type:THREE.HalfFloatType,depthBuffer:false,...options})
  const frame = target(1,{depthBuffer:true,stencilBuffer:true,samples:post.frame.samples,storeMultisampledDepthBuffer:post.frame.storeMultisampledDepthBuffer,storeMultisampledColorBuffer:false,storeMultisampledStencilBuffer:false}), finished = target(1), glows = [target(2),target(2)]
  frame.depthTexture = new THREE.DepthTexture(across,down,THREE.UnsignedInt248Type)
  frame.depthTexture.format = THREE.DepthStencilFormat
  const paper = target(1,{type:THREE.UnsignedByteType}), dots = new Uint8Array(across*down*4)
  const develop = new THREE.ShaderMaterial({
    depthTest:false, depthWrite:false, uniforms:{image:{value:finished.texture},night},
    vertexShader:'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader:`
      varying vec2 at;
      uniform sampler2D image;
      uniform float night;
      void main() {
        vec3 color = max(vec3(0.),texture2D(image,at).rgb)*mix(1.,${flash},night);
        // Prints come out with a little more to them than the air there had.
        color = max(vec3(0.),mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.14)*vec3(1.02,1.,.96)-.012)*1.07;
        gl_FragColor = sRGBTransferOETF(vec4(color,1.));
      }`
  })

  instead(develop,() => made.developing(flash))
  /* `camera` is the one the page is seen through, and the rest the piece of the page, in its
     pixels. `threads` are widths, in metres to a pixel, of what is always one pixel wide. */
  function take(camera, {x, y, wide, tall}, threads = []) {
    // Not a copy of it: his own head is left out for that one camera only.
    const finer = across/wide*innerWidth/(post.frame.width-2)
    camera.setViewOffset(innerWidth,innerHeight,x,y,wide,tall)
    camera.updateMatrixWorld()
    const swapped = [[shared.image,frame.texture],[shared.depth,frame.depthTexture],[compose.uniforms.glow,glows[0].texture],
      // The shafts are worked out for the whole of the page.
      [shared.simple,1],[post.own.shown.ownPart,new THREE.Vector4(x/innerWidth,1-(y+tall)/innerHeight,wide/innerWidth,tall/innerHeight)],...scales.map(scale => [scale,scale.value*finer]),...threads.map(thread => [thread,thread.value/finer])].map(([slot,value]) => {
      const was = slot.value
      slot.value = value
      return () => { slot.value = was }
    })
    const {x:dx, y:dy} = shared.texel.value, shadows = renderer.shadowMap.autoUpdate
    shared.texel.value.set(1/across,1/down)
    suit(camera,renderer)
    ours(shared.toScreen.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera)
    shared.toWorld.value.copy(shared.toScreen.value).invert()
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    run(gather,glows[0])
    const {along, image} = soften.uniforms
    for (const reach of [1,2,3.5]) for (const [from,to,rx,ry] of [[0,1,reach*2/across,0],[1,0,0,reach*2/down]]) {
      image.value = glows[from].texture
      along.value.set(rx,ry)
      run(soften,glows[to])
    }
    run(compose,finished)
    run(develop,paper)
    // WebGPU cannot say what it drew before the next picture, and the print stays empty until then.
    const later = !renderer.readRenderTargetPixels && renderer.readRenderTargetPixelsAsync(paper,0,0,across,down,dots)
    if (!later) renderer.readRenderTargetPixels(paper,0,0,across,down,dots)
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate = shadows
    camera.clearViewOffset()
    for (const back of swapped) back()
    shared.texel.value.set(dx,dy)

    const print = document.createElement('canvas'), pen = print.getContext('2d')
    print.width = across
    print.height = down
    const fix = () => {
      const picture = pen.createImageData(across,down)
      for (let row = 0; row < down; row++) picture.data.set(dots.subarray((down-1-row)*across*4,(down-row)*across*4),row*across*4)
      pen.putImageData(picture,0,0)
    }
    if (later) later.then(fix,() => {})
    else fix()
    return print
  }
  const looks = sight({renderer,post})
  return {
    take, sight:looks, materials:both([develop,looks.material]),
    /* Once behind the veil, so that the first photograph is as quick as the rest. */
    rehearse(camera) { take(camera,{x:0,y:0,wide:innerWidth,tall:innerHeight}); looks.rehearse(); looks.now([]) }
  }
}
