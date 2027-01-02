import * as THREE from 'three'

/*
 * The way into him and out again. Touch him, or press the eye at the top or the key E: he looks up,
 * one leans in to his eye, and looks out of it. The way back is the same the other way round, from
 * the same button, which stays where it is under the thumb. Escape only ever leads out.
 */
const {clamp} = THREE.MathUtils
const names = ['See through his eyes','Back outside']
// Seconds to lean in and to lean back out, and how near one is when his lids begin to close.
const inward = .72, outward = 1.05, shutting = .62
// A fingertip needs this much room around him, in pixels to either side.
const finger = 36
// Seconds after coming in before his sight is made, so that it is there when somebody asks.
// That is also when the button blinks at them, once.
const settling = 2.5
// And how long he then looks out over the meadow before he goes on with whatever he was at, often with his nose to the ground.
const first = 4

export function visit({canvas, camera, player, head, mind, eyes, calm, coarse, away, ready, left}) {
  const button = document.querySelector('#eyes'), {body} = document
  const low = new THREE.Vector3(), high = new THREE.Vector3(), eye = new THREE.Vector3()
  // `wanted` is where the visitor wants to be, and `asked` whether his lids have been told.
  let wanted = false, asked = false, near = 0, glancing = 0, over = false, waited = 0, shown = false, seen = 0

  const onPage = point => {
    point.project(camera)
    point.set((1+point.x)*innerWidth/2,(1-point.y)*innerHeight/2,0)
  }
  /* Whether that spot of the page is on him, from his feet up to his head. */
  function on(x, y, touch) {
    if (!head() || away() || eyes.on || wanted) return false
    const metre = innerHeight/2*camera.projectionMatrix.elements[5]
    onPage(low.copy(player).setY(player.y+.35))
    onPage(head().localToWorld(high.set(0,.35,0)))
    const dx = high.x-low.x, dy = high.y-low.y
    const t = clamp(((x-low.x)*dx+(y-low.y)*dy)/(dx*dx+dy*dy || 1),0,1)
    return Math.hypot(low.x+dx*t-x,low.y+dy*t-y) < Math.max(touch ? finger : 0,.72*metre)
  }
  /* With the mouse in hand he looks about at once, without a click first. Not everybody lets go of it. */
  function enter(mouse) {
    if (wanted || away()) return
    wanted = true
    asked = false
    if (mouse) canvas.requestPointerLock()?.catch?.(() => {})
  }
  function leave() {
    if (!wanted) return
    wanted = false
    eyes.enter(false)
  }
  const either = mouse => wanted ? leave() : enter(mouse)
  function name() {
    button.setAttribute('aria-label',names[+shown])
    button.title = shown ? '' : `${names[0]}${coarse ? '' : ' (E)'}`
  }
  button.addEventListener('click',event => { either(!coarse && event.pointerType !== 'touch'); button.blur() })
  window.addEventListener('keydown',event => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
    if (event.target instanceof Element && event.target.closest('dialog,input')) return
    if (event.key === 'Escape') leave()
    else if (event.key.toLowerCase() === 'e') either(!coarse)
  })
  // While the browser has the mouse locked it keeps Escape to itself. All there is to see of it is that
  // the mouse is free again. Going to another window frees it too, and that is no wish to leave.
  document.addEventListener('pointerlockchange',() => { if (document.pointerLockElement !== canvas && document.hasFocus()) leave() })
  name()

  return {
    on, enter,
    get wanted() { return wanted },
    /* The mouse is there. He only glances up when it comes, or he would never see where he is going. */
    hover(x, y) {
      const now = on(x,y,false)
      if (now && !over) glancing = 1.3
      return over = now
    },
    /* On the way in or out, when nobody else has him. */
    get coming() { return !eyes.on && (wanted || near > .35) },
    /* For the camera: where his eye is, how near to it, and how many times larger that makes everything. */
    get near() { return calm.matches ? 0 : near*near*(3-2*near) },
    get zoom() {
      const most = clamp(.3*Math.min(innerWidth,innerHeight)*camera.top/(.25*innerHeight),3,6.5)
      return Math.exp(this.near*Math.log(most))
    },
    get eye() { return head()?.localToWorld(eye.set(0,.39,-.86)) },
    update(dt) {
      const inside = eyes.on || eyes.waiting
      if (inside !== shown) {
        // The button turns into the other one while his lids are closed.
        shown = inside
        body.classList.toggle('inside',shown)
        name()
        // #debug goes in and out by itself. Whoever has asked to come in again meanwhile still does.
        if (shown && eyes.wanted) wanted = asked = true
        else if (!shown && asked) wanted = false
        if (!shown) left()
      }
      seen = eyes.on ? seen+dt : 0
      if (eyes.on) near = 1
      else if (!wanted) near = Math.max(0,near-dt/outward)
      else {
        // On a slow phone not everything may be there yet. Then that is as far as it goes, for now.
        near = Math.min(asked || ready() ? 1 : shutting,near+dt/inward)
        if (near > shutting && !asked) { asked = true; eyes.enter(true) }
      }
      glancing = Math.max(0,glancing-dt)
      const him = mind()
      if (him) {
        const out = eyes.on && seen < first ? 'out' : false
        him.called = this.coming ? 'up' : out
        him.glances = glancing > 0
      }
      if (waited > settling || away() || !ready()) return
      waited += dt
      if (waited <= settling) return
      // Made ahead of time, little by little, so that nobody has to wait for it.
      eyes.prepare().catch(() => {})
      if (!calm.matches && !wanted) button.classList.add('blinks')
    }
  }
}
