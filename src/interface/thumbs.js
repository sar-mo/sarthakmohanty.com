/*
 * Playing by hand. There are no buttons: a finger that drags walks him about, one
 * that rests on a spot has him aim at it and fire, and one that only taps touches the
 * world. Two at once can walk and aim, or, if they come down together, lean in closer.
 * Through his eyes the left hand walks and the right one looks about, which nobody would guess. So
 * there the stick waits in its corner, see index.html, and goes back to it.
 */
// A tap that slips a little is still a tap, and not a wish to drive.
const slack = 10
// How long a finger has to rest before it means it, in thousandths of a second.
const patience = 260
// How far the knob travels, and how much of that is already full speed.
const reach = 31
const full = 17
// Around the stick in its corner, a finger that lands so near has taken hold of it.
const near = 64

export function thumbs(surface, {push, pinch, touch, look, looks}) {
  const stick = document.querySelector('#stick'), knob = stick.firstElementChild, ring = document.querySelector('#aim')
  // Every finger that is down, where it is, and what it is up to: 'walk', 'aim',
  // 'look', 'pinch', or nothing yet.
  const fingers = new Map()
  const doing = what => [...fingers.values()].filter(finger => finger.doing === what)
  let apart = 0
  const gap = () => {
    const [a,b] = doing('pinch')
    return b ? Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)) : 0
  }

  function mean(finger, what) {
    clearTimeout(finger.wait)
    if (finger.doing === 'walk') { stick.classList.remove('held'); push(0,0); leave() }
    if (finger.doing === 'aim') ring.classList.remove('held')
    finger.doing = what
    if (what === 'walk') stick.classList.add('held')
    if (what === 'aim') { follow(finger); ring.classList.add('held') }
    if (['walk','aim','look'].includes(what)) document.body.classList.add('thumbs')
  }
  /* Back to its corner, or nowhere to be seen, and then not before it has faded. */
  function leave() {
    knob.style.translate = ''
    setTimeout(() => { if (!doing('walk').length) stick.style.translate = '' },looks() ? 0 : 300)
  }
  /* Where it waits, if it does and a finger at `x`, `y` has taken hold of it. */
  function corner(x, y) {
    if (!looks() || doing('walk').length) return null
    const box = stick.getBoundingClientRect(), middle = {x:box.x+box.width/2,y:box.y+box.height/2}
    return Math.hypot(x-middle.x,y-middle.y) < near ? middle : null
  }
  function walk(finger) {
    const {from} = finger
    let x = finger.x-from.x, y = finger.y-from.y
    const far = Math.hypot(x,y)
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
  }
  const follow = ({x,y}) => { ring.style.translate = `${x}px ${y}px` }

  surface.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || fingers.size > 1) return
    const finger = {x:event.clientX, y:event.clientY, from:{x:event.clientX,y:event.clientY}, landed:event.timeStamp, doing:null}
    const [other] = fingers.values()
    fingers.set(event.pointerId,finger)
    surface.setPointerCapture(event.pointerId)
    // Once walking, the other hand can aim straight away.
    if (other && !other.doing && event.timeStamp-other.landed < 220) {
      mean(other,'pinch')
      mean(finger,'pinch')
      apart = gap()
      return
    }
    const held = corner(finger.x,finger.y)
    if (held) {
      finger.from = held
      mean(finger,'walk')
      return walk(finger)
    }
    // What it came down on is what it means, wherever that has got to when it lifts.
    finger.means = touch(finger.x,finger.y)
    // A finger on him means him, however long it stays, and not a shot at his own feet.
    if (!finger.means.his) finger.wait = setTimeout(() => { if (!finger.doing && !doing('aim').length) mean(finger,'aim') },patience)
  })
  surface.addEventListener('pointermove', event => {
    const finger = fingers.get(event.pointerId)
    if (!finger) return
    const {from} = finger, dx = event.clientX-finger.x, dy = event.clientY-finger.y
    finger.x = event.clientX
    finger.y = event.clientY
    if (finger.doing === 'pinch') {
      const now = gap()
      if (now) { pinch(now/apart); apart = now }
      return
    }
    if (finger.doing === 'aim') return follow(finger)
    if (finger.doing === 'look') return look(dx,dy)
    if (finger.doing !== 'walk') {
      if (Math.hypot(finger.x-from.x,finger.y-from.y) < slack || finger.doing) return
      // One of them walks. With that taken, the other can only be pointing.
      const taken = doing('walk').length
      // Through his eyes the right hand turns his head, as people expect.
      if (looks() && (taken || from.x > innerWidth/2)) return mean(finger,'look')
      if (taken && doing('aim').length) return
      mean(finger,taken ? 'aim' : 'walk')
      if (taken) return
    }
    walk(finger)
  })
  const lift = event => {
    const finger = fingers.get(event.pointerId)
    if (!finger) return
    // A busy page may take it for one that rests before it hears that it has long gone. The times are right.
    const still = !finger.doing || finger.doing === 'aim' && Math.hypot(finger.x-finger.from.x,finger.y-finger.from.y) < slack
    if (event.type === 'pointerup' && still) {
      const longest = finger.means.his ? 1200 : patience+40
      if (event.timeStamp-finger.landed < longest) finger.means.tap()
    }
    // The finger that is left over from a pinch does not start walking.
    mean(finger,finger.doing === 'pinch' ? 'pinch' : 'nothing')
    fingers.delete(event.pointerId)
  }
  for (const end of ['pointerup','pointercancel','lostpointercapture']) surface.addEventListener(end,lift)
  // Back to a mouse or keys: none of this is needed.
  const away = event => { if (event.pointerType !== 'touch') document.body.classList.remove('thumbs') }
  window.addEventListener('pointerdown',away)
  window.addEventListener('keydown',away)

  let shown = -1, shot = false
  ring.addEventListener('animationend', () => ring.classList.remove('shot'))
  return {
    /* The finger that is aiming, if there is one. */
    get aim() { return doing('aim')[0] },
    get looking() { return doing('look').length > 0 },
    /* Shows the shot building round that finger, and lets a ring go when it leaves. */
    charge(amount, fired) {
      if (fired && !shot && this.aim) ring.classList.add('shot')
      shot = fired
      amount = fired ? 1 : Math.round(amount*40)/40
      if (amount === shown) return
      shown = amount
      ring.style.setProperty('--charge',amount)
    },
    release() { for (const finger of fingers.values()) mean(finger,'nothing'); fingers.clear() }
  }
}
