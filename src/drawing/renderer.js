/*
 * Who draws it all. That is WebGPU where it is any good, and else WebGL. The shaders are the same for
 * both. `?webgl` insists on the second, to see how that does.
 */

/* Three also takes a graphics card that can do only part of it, or none at all, played by the
   processor. WebGL is the better way there, and where the card was taken away before. */
async function strong() {
  // `?webgpu` insists on it, to see how an older one does.
  const insisted = new URLSearchParams(location.search).has('webgpu')
  // Until 27.3 Safari stood still for seconds while it built shaders, whoever asked for them.
  if (!insisted && /^Apple/.test(navigator.vendor) && !(parseFloat(/Version\/([\d.]+)/.exec(navigator.userAgent)?.[1]) >= 27.3)) return false
  // Some browsers let nobody look in there.
  try { if (sessionStorage.getItem('lost')) return false } catch {}
  const card = await navigator.gpu?.requestAdapter().catch(() => null)
  return !!card && !(card.info?.isFallbackAdapter ?? card.isFallbackAdapter)
}

/* Whether it is WebGPU that draws. */
let onGPU = false
export const drawn = () => onGPU ? 'WebGPU' : 'WebGL'
const plain = () => import('./webgl.js').then(({webgl}) => webgl)
async function choose() {
  onGPU = !new URLSearchParams(location.search).has('webgl') && await strong()
  return onGPU ? import('./webgpu.js').then(({webgpu}) => webgpu) : plain()
}
// Asked for right away, see start.js.
const coming = choose()
coming.catch(() => {})
export async function renderers() {
  const make = await coming
  if (!onGPU) return make()
  // It may promise much and then not start.
  try { return await make() } catch (error) {
    console.error(error)
    onGPU = false
    return (await plain())()
  }
}
