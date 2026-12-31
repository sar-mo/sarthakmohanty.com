/*
 * Who draws it all. That is WebGPU where it is any good, and else WebGL. The shaders are the same for
 * both. `?webgl` insists on the second, to see how that does.
 */

/* Three also takes a graphics card that can do only part of it, or none at all, played by the
   processor. WebGL is the better way there, and where the card was taken away before. */
async function strong() {
  // Safari, and every browser on an iPhone, builds the shaders of WebGPU one by one and stops for each. On a
  // phone that comes to more than ten seconds of nothing at all. With WebGL it builds them on the side, and
  // draws each picture faster too (measured in Safari 26.5).
  if (/^Apple/.test(navigator.vendor)) return false
  // Some browsers let nobody look in there.
  try { if (sessionStorage.getItem('lost')) return false } catch {}
  const card = await navigator.gpu?.requestAdapter().catch(() => null)
  return !!card && !(card.info?.isFallbackAdapter ?? card.isFallbackAdapter)
}

/* Whether it is WebGPU that draws. */
let onGPU = false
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
    return (await plain())()
  }
}
