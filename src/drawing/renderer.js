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
  // A graphics process that has died before may never answer. The other way asks somebody else.
  const quiet = new Promise(done => setTimeout(done,10000))
  who = await (without ? webgpu(true) : Promise.race([webgpu(),quiet]))
  return who ??= await webgpu(true)
}
