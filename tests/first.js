/*
 * For the browser, before the page begins: keeps the first picture that is shown in `window.first`, and then everything
 * stands still. Only his likeness in the puddle comes a little later than that in the page, and is in it already.
 */
export const first = `addEventListener('DOMContentLoaded',() => new MutationObserver(() => {
  if (document.body.classList.contains('loading') || !window.robot || window.first) return
  const {renderer, post, focus} = robot, {width, height} = renderer.domElement
  renderer.setAnimationLoop(null)
  post.own.resting = false
  post.render(0,focus)
  window.first = new OffscreenCanvas(width,height).getContext('2d')
  window.first.drawImage(renderer.domElement,0,0)
}).observe(document.body,{attributes:true}))`
