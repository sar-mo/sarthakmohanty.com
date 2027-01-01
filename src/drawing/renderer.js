/*
 * Who draws it all. That is WebGPU, and where there is none three's renderer does it with WebGL by
 * itself. `?webgl` insists on that, to see how it does.
 */
const coming = import('./webgpu.js')
coming.catch(() => {})
let who = null
export const drawn = () => who?.real ? 'WebGPU' : 'WebGL'
export async function renderers() {
  const {webgpu} = await coming
  // Somebody may insist, or the graphics card was taken away before. Some browsers let nobody look in there.
  let without = new URLSearchParams(location.search).has('webgl')
  try { without ||= !!sessionStorage.getItem('lost') } catch {}
  return who = await webgpu(without)
}
