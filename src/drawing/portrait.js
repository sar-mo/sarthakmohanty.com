import * as THREE from 'three'
import { sight } from './sight.js'
import { developing } from './passes.js'

/*
 * A photograph is a piece of what is on the page: the same moment from the same place,
 * with whatever stood in front of it and beside it. Only it is drawn once more, just that
 * piece, with pixels as fine as if one had been standing there.
 */
export const across = 240, down = 180
// The camera is asked to be this much brighter after dark.
const flash = 1.35

export function portraits({renderer, scene, post, scales, night}) {
  const {shared, compose, through, bloom, run} = post.parts
  const target = (part, options = {}) => new THREE.WebGLRenderTarget(across/part,down/part,{type:THREE.HalfFloatType,depthBuffer:false,...options})
  const frame = target(1,{
    depthBuffer:true, stencilBuffer:true, samples:post.frame.samples,
    storeMultisampledDepthBuffer:post.frame.storeMultisampledDepthBuffer, storeMultisampledColorBuffer:false, storeMultisampledStencilBuffer:false
  })
  const finished = target(1), glows = [target(2),target(2)]
  frame.depthTexture = new THREE.DepthTexture(across,down,THREE.UnsignedInt248Type)
  frame.depthTexture.format = THREE.DepthStencilFormat
  const paper = target(1,{type:THREE.UnsignedByteType})
  const develop = developing(flash)({image:{value:finished.texture},night})

  /* `camera` is the one the page is seen through, and the rest the piece of the page, in its
     pixels. `threads` are widths, in metres to a pixel, of what is always one pixel wide. The print
     takes a moment to develop. */
  function take(camera, {x, y, wide, tall}, threads = []) {
    // Not a copy of it: his own head is left out for that one camera only.
    const finer = across/wide*innerWidth/(post.frame.width-2)
    camera.setViewOffset(innerWidth,innerHeight,x,y,wide,tall)
    camera.updateMatrixWorld()
    const meanwhile = [
      [shared.image,frame.texture], [shared.depth,frame.depthTexture], [compose.slots.glow,glows[0].texture],
      // The shafts are worked out for the whole of the page.
      [shared.simple,1],
      [post.own.shown.ownPart,new THREE.Vector4(x/innerWidth,1-(y+tall)/innerHeight,wide/innerWidth,tall/innerHeight)],
      ...scales.map(scale => [scale,scale.value*finer]),
      ...threads.map(thread => [thread,thread.value/finer])
    ]
    const swapped = meanwhile.map(([slot,value]) => {
      const was = slot.value
      slot.value = value
      return () => { slot.value = was }
    })
    const {x:dx, y:dy} = shared.texel.value, shadows = renderer.shadowMap.autoUpdate
    shared.texel.value.set(1/across,1/down)
    through(camera)
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    bloom(glows,[1,2,3.5])
    run(compose,finished)
    run(develop,paper)
    const dots = new Uint8Array(across*down*4), drawn = renderer.readRenderTargetPixelsAsync(paper,0,0,across,down,dots)
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate = shadows
    camera.clearViewOffset()
    for (const back of swapped) back()
    shared.texel.value.set(dx,dy)

    const print = document.createElement('canvas'), pen = print.getContext('2d')
    print.width = across
    print.height = down
    return drawn.then(() => {
      const picture = pen.createImageData(across,down)
      const long = across*4
      for (let row = 0; row < down; row++) {
        const from = (down-1-row)*long
        picture.data.set(dots.subarray(from,from+long),row*long)
      }
      pen.putImageData(picture,0,0)
      return print
    })
  }
  const looks = sight({renderer,post})
  return {
    take, sight:looks, materials:[develop,looks.material],
    /* Once behind the veil, so that the first photograph is as quick as the rest. */
    rehearse(camera) { take(camera,{x:0,y:0,wide:innerWidth,tall:innerHeight}).catch(() => {}); looks.shares([]).catch(() => {}) }
  }
}
