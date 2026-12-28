/*
 * Playing by thumb. A joystick that turns up under whichever finger starts to
 * drag, and a button to fire, which is there for as long as the visitor drives.
 */
const slack = 5
// How far the knob travels, and how much of that is already full speed.
const reach = 31
const full = 17
const words = 'Hold<br>to fire'

export function thumbs(surface, {push, tapped}) {
  const stick = document.querySelector('#stick')
  const button = document.querySelector('#fire')
  const knob = stick.firstElementChild
  button.innerHTML = `<i class="rim"></i><i class="band"></i><b>${words}</b><b class="ready" aria-hidden="true">${words}</b>`
  const from = {x:0,y:0}
  let finger = null, dragging = false, pressed = null

  function lift(event) {
    if (event.pointerId !== finger) return
    // A finger that never went anywhere was a tap.
    if (!dragging && event.type === 'pointerup') tapped(event)
    drop()
  }
  function drop() {
    finger = null
    dragging = false
    stick.classList.remove('held')
    push(0,0)
  }
  surface.addEventListener('pointerdown', event => {
    // One finger walks. Another landing meanwhile changes nothing.
    if (event.pointerType !== 'touch' || finger !== null) return
    finger = event.pointerId
    surface.setPointerCapture(finger)
    from.x = event.clientX
    from.y = event.clientY
  })
  surface.addEventListener('pointermove', event => {
    if (event.pointerId !== finger) return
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
    release() { drop(); release() }
  }
}
