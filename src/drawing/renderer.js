import { asked, itself, nodes } from '../nodes/trial.js'

/*
 * Who draws it all. That is WebGL, and with `?webgpu` in the address, as a trial, WebGPU: that one
 * can only draw what is made of nodes, so it comes with all that `?tsl` has. With `?auto` it is
 * WebGPU where that is any good, and else WebGL with the same nodes. See trial.js.
 */

/* Three also takes a graphics card that can do only part of it, or none at all, played by the
   processor. WebGL is the better way there, and where the card was taken away before. */
async function strong() {
  // Some browsers let nobody look in there.
  try { if (sessionStorage.getItem('lost')) return false } catch {}
  const card = await navigator.gpu?.requestAdapter().catch(() => null)
  return !!card && !(card.info?.isFallbackAdapter ?? card.isFallbackAdapter)
}

/* Whether it is drawn by WebGPU's renderer, over whatever that then draws with. */
export let onGPU = asked.has('webgpu')
// The world has its own depth. What reaches the page is one flat picture, and needs none.
const plain = () => import('./webgl.js').then(({WebGLRenderer}) => () => new WebGLRenderer({antialias:false,depth:false}))
async function choose() {
  const good = (onGPU || itself) && await strong()
  if (itself) onGPU = good
  return onGPU ? import('./webgpu.js').then(({webgpu}) => () => webgpu(!good || asked.get('webgpu') === 'gl')) : plain()
}
// Asked for right away, see start.js.
const coming = Promise.all([choose(),nodes()])
coming.catch(() => {})
export async function renderers() {
  const [make] = await coming
  if (!onGPU) return make()
  // It may promise much and then not start.
  try { return await make() } catch (error) {
    console.error(error)
    onGPU = false
    return (await plain())()
  }
}
