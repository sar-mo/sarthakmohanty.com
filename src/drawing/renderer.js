import { WebGLRenderer } from 'three'
import { nodes } from '../nodes/trial.js'

/*
 * Who draws it all. That is WebGL, and with `?webgpu` in the address, as a trial, WebGPU: that one
 * can only draw what is made of nodes, so it comes with all that `?tsl` has.
 */
const asked = new URLSearchParams(location.search)

/* Whether it is drawn by WebGPU's renderer, over whatever that then draws with. */
export const onGPU = asked.has('webgpu')
export async function renderers() {
  const [gpu] = await Promise.all([onGPU && import('./webgpu.js'),nodes()])
  // The world has its own depth. What reaches the page is one flat picture, and needs none.
  return gpu ? gpu.webgpu(asked) : new WebGLRenderer({antialias:false,depth:false})
}
