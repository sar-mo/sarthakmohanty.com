/*
 * Playing by thumb. A joystick that turns up under whichever finger starts to
 * drag, and a button to fire, which is there for as long as the visitor drives.
 */
// A tap that slips a little is still a tap, and not a wish to drive.
const slack = 10
// How far the knob travels, and how much of that is already full speed.
const reach = 31
const full = 17
const words = 'Hold<br>to fire'

export function thumbs(surface, {push, pinch}) {
  const stick = document.querySelector('#stick')
  const button = document.querySelector('#fire')
  const knob = stick.firstElementChild
  button.innerHTML = `<i class="rim"></i><i class="band"></i><b>${words}</b><b class="ready" aria-hidden="true">${words}</b>`
  const from = {x:0,y:0}, last = {x:0,y:0}
  let finger = null, dragging = false, pressed = null
  // Two fingers that come down together are a pinch. Where each of them is.
  const pair = new Map()
  let landed = 0, apart = 0
  const gap = () => { const [a,b] = pair.values(); return Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)) }

  function lift(event) {
    // The finger that is left over does not start walking.
    pair.delete(event.pointerId)
    if (event.pointerId !== finger) return
    drop()
  }
  function drop() {
    finger = null
    dragging = false
    stick.classList.remove('held')
    push(0,0)
  }
  surface.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || pair.size > 1) return
    // One finger walks. Another landing while it does changes nothing.
    if (finger !== null) {
      if (dragging && event.timeStamp-landed > 220) return
      pair.set(finger,{...last}).set(event.pointerId,{x:event.clientX,y:event.clientY})
      surface.setPointerCapture(event.pointerId)
      apart = gap()
      drop()
      return
    }
    if (pair.size) return
    landed = event.timeStamp
    last.x = event.clientX
    last.y = event.clientY
    finger = event.pointerId
    surface.setPointerCapture(finger)
    from.x = event.clientX
    from.y = event.clientY
  })
  surface.addEventListener('pointermove', event => {
    const held = pair.get(event.pointerId)
    if (held) {
      held.x = event.clientX
      held.y = event.clientY
      if (pair.size < 2) return
      const now = gap()
      pinch(now/apart)
      apart = now
      return
    }
    if (event.pointerId !== finger) return
    last.x = event.clientX
    last.y = event.clientY
    let x = event.clientX-from.x, y = event.clientY-from.y
    const far = Math.hypot(x,y)
    if (!dragging) {
      if (far < slack) return
      dragging = true
      document.body.classList.add('thumbs')
      stick.classList.add('held')
    }
    // Past the rim the whole thing comes along, so turning back is immediate.
    if (far > reach) {
      from.x += x*(1-reach/far)
      from.y += y*(1-reach/far)
      x *= reach/far
      y *= reach/far
    }
    stick.style.translate = `${from.x}px ${from.y}px`
    knob.style.translate = `${x}px ${y}px`
    const speed = 1/Math.max(full,Math.hypot(x,y))
    push(x*speed,y*speed)
  })
  surface.addEventListener('pointerup',lift)
  surface.addEventListener('pointercancel',lift)
  surface.addEventListener('lostpointercapture',lift)

  const release = event => {
    if (event && event.pointerId !== pressed) return
    pressed = null
    button.classList.remove('held')
  }
  button.addEventListener('pointerdown', event => {
    if (pressed !== null) return
    pressed = event.pointerId
    button.setPointerCapture(pressed)
    button.classList.add('held')
  })
  for (const end of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(end,release)
  button.addEventListener('contextmenu', event => event.preventDefault())
  // Back to a mouse or keys: none of this is needed.
  const away = event => { if (event.pointerType !== 'touch') document.body.classList.remove('thumbs') }
  window.addEventListener('pointerdown',away)
  window.addEventListener('keydown',away)

  let shown = -1
  let shot = false
  button.addEventListener('animationend', () => button.classList.remove('shot'))
  return {
    get firing() { return pressed !== null },
    /* Show the shot building, and let a ring go when it leaves. */
    charge(amount, fired) {
      if (fired && !shot && pressed !== null) button.classList.add('shot')
      shot = fired
      amount = fired ? 1 : Math.round(amount*40)/40
      if (amount !== shown) button.style.setProperty('--charge',shown = amount)
    },
    release() { drop(); pair.clear(); release() }
  }
}
