// The moon and the seasons go by the date. What was painted is compared on the day it was painted, or it would never fit for long.
export const date = new Date(2027,0,1,18)

/*
 * For the browser, before the page begins: keeps the first picture that is shown in `window.first`, and then everything
 * stands still. Only his likeness in the puddle comes a little later than that in the page, and is in it already.
 */
export const first = `{
  const Now = Date, since = ${+date}-Now.now()
  window.Date = class extends Now {
    constructor(...when) { when.length ? super(...when) : super(Now.now()+since) }
    static now() { return Now.now()+since }
  }
}
addEventListener('DOMContentLoaded',() => new MutationObserver(() => {
  if (document.body.classList.contains('loading') || !window.robot || window.first) return
  const {renderer, post, focus} = robot, {width, height} = renderer.domElement
  renderer.setAnimationLoop(null)
  post.own.resting = false
  post.render(0,focus)
  window.first = new OffscreenCanvas(width,height).getContext('2d')
  window.first.drawImage(renderer.domElement,0,0)
}).observe(document.body,{attributes:true}))`
