import { WebGLRenderer } from 'three'

/*
 * Who draws it all. That is WebGL, and with `?webgpu` in the address, as a trial, WebGPU: that one
 * can only draw what is made of nodes, so it brings the `?tsl` along that all of those go by. This
 * has to be the first thing that main.js asks for.
 */
const asked = new URLSearchParams(location.search), trial = asked.get('webgpu')
if (trial !== null && !asked.has('tsl')) history.replaceState(null,'',`${location.search}&tsl${location.hash}`)

/* Whether it is drawn by WebGPU's renderer, over whatever that then draws with. */
export const onGPU = trial !== null
export async function renderers() {
  if (onGPU) return (await import('./webgpu.js')).webgpu(trial === 'gl')
  return new WebGLRenderer({antialias:false})
}
