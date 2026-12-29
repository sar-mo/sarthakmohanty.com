import * as THREE from 'three'
import { lens } from './lens.js'
import { thumbs } from './thumbs.js'

/*
 * Keys, mouse and fingers, turned into where to go, where to aim, and what the
 * robot can see of the cursor.
 */
const steering = ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']

export function controls({canvas, watcher, coarse, door, busy, spotted, eyes, touched}) {
  const {camera, offset, view} = watcher
  const keys = new Set(), direction = new THREE.Vector3(), touch = new THREE.Vector2(), pointer = new THREE.Vector2()
  const pivot = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3()
  const course = Math.atan2(offset.x,offset.z)
  // How far the beam would tip up, where he is aiming now.
  let tip = 0
  let clicking = false, aiming = false, aimed = 0
  // Looking out of his eyes: how fast the keys or the stick turn him, what is left of a swipe,
  // and where the button went down and how long ago. Short is a touch, and long is the laser.
  let turning = 0, looked = 9, press = null, taken = 9
  const swipe = {x:0, y:0}, short = .2
  const gripped = () => document.pointerLockElement === canvas
  const dot = document.querySelector('#dot')
  // Whoever is there has his picture taken. Anything else is touched, and from inside he looks at it.
  function tap(x, y, finger) {
    if (door.open || spotted(x,y,finger)) return
    const far = touched(x,y)
    if (!eyes.on) return
    eyes.toward(x,y,far)
    looked = 0
  }
  // The point floats a little in front of the robot, toward the viewer, so looking
  // at it also shows its face.
  const cursor = {point:new THREE.Vector3(), distance:Infinity, still:Infinity, travel:0, present:false}
  const cursorPixel = new THREE.Vector2()

  function sight(event) {
    if (gripped()) return
    if (cursor.present) {
      cursor.travel += Math.hypot(event.clientX-cursorPixel.x,event.clientY-cursorPixel.y) * 2 * camera.top / innerHeight
    }
    cursorPixel.set(event.clientX,event.clientY)
    cursor.present = true
    cursor.still = 0
  }
  function track(event) {
    if (gripped()) return
    pointer.set(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2)
    aiming = event.pointerType !== 'touch'
    aimed = 0
  }
  window.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') sight(event) })
  document.documentElement.addEventListener('pointerleave', () => { cursor.present = false })
  const glance = lens(canvas,{coarse, asleep:() => door.open || busy()})
  const thumb = thumbs(canvas,{
    push(x,y) { touch.set(x,y) },
    looks:() => eyes.on,
    look(x,y) {
      looked = 0
      eyes.turn(-x*.0055,-y*.0045)
      swipe.x = x
      swipe.y = y
    },
    tap(x,y) { tap(x,y,true) },
    pinch(times) { if (!door.open) glance.by(times) }
  })
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return
    track(event)
    // Some browsers now and then report a jump that nobody made.
    if (!gripped() || Math.hypot(event.movementX,event.movementY) > 260) return
    looked = 0
    eyes.turn(-event.movementX*.0021,-event.movementY*.0019)
  })
  // A click or a tap is nothing to do with the robot. It carries on. What is under it
  // may mind.
  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') return
    track(event)
    if (event.pointerType === 'mouse' && event.button === 0) {
      // Nobody means to shoot the one they are pointing at.
      if (!door.open && !eyes.on) {
        if (spotted(event.clientX,event.clientY)) return
        if (!document.body.classList.contains('driven')) touched(event.clientX,event.clientY)
      }
      if (eyes.on) press = gripped() ? {x:innerWidth/2, y:innerHeight/2, age:0} : {x:event.clientX, y:event.clientY, age:0}
      // The first click through his eyes takes the mouse, and Escape gives it back.
      if (eyes.on && !gripped()) canvas.requestPointerLock()?.catch?.(() => {})
      clicking = true
      if (!eyes.on) canvas.setPointerCapture(event.pointerId)
    }
  })
  document.addEventListener('pointerlockchange',() => { clicking = aiming = false; taken = 0 })
  window.addEventListener('pointerup',event => {
    if (!eyes.on || event.pointerType === 'touch') return
    if (press?.age < short) tap(press.x,press.y)
    press = null
    clicking = false
  })
  canvas.addEventListener('lostpointercapture',event => { if (event.pointerType !== 'touch') clicking = false })
  canvas.addEventListener('contextmenu',event => { if (coarse) event.preventDefault() })
  window.addEventListener('keydown', event => {
    // Shortcuts belong to the browser. A Mac never says when their letter comes
    // back up, so it would be held down for good.
    if (event.target instanceof HTMLElement && event.target.closest('dialog')) return keys.clear()
    if (event.metaKey || event.ctrlKey || event.altKey) return keys.clear()
    const key = event.key.toLowerCase()
    // Runs. Nobody is told; people try it anyway.
    if (key === 'shift') keys.add(key)
    if (!steering.includes(key)) return
    if (door.open && !event.repeat) door.go()
    event.preventDefault()
    keys.add(key)
  })
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()))
  window.addEventListener('blur', () => { keys.clear(); clicking = false; press = null; thumb.release() })
  const held = (...names) => Number(names.some(key => keys.has(key)))

  // Everything but the mouse itself that turns his head while somebody looks out of it.
  function glide(dt) {
    looked = eyes.sent ? 0 : looked+dt
    aimed += dt
    taken += dt
    if (press) press.age += dt
    const finger = thumb.aim, ease = 1-Math.exp(-9*dt)
    if (finger) { pointer.set(finger.x/innerWidth*2-1,1-finger.y/innerHeight*2); aiming = true; aimed = 0 }
    // The arrows turn, and so does the stick, a little, for whoever has only one thumb free.
    let goal = 2.1*(held('arrowleft')-held('arrowright'))-(thumb.looking ? 0 : 1.15*touch.x*Math.abs(touch.x)), up = 0
    // Before the mouse has been taken he turns towards it, faster the further out it is.
    if (aiming && !gripped() && !eyes.sent && document.body.classList.contains('driven') && (aimed < 1.6 || clicking)) {
      const far = Math.max(0,Math.abs(pointer.x)-.12)/.88
      goal -= Math.sign(pointer.x)*far*far*3.4
      up = (pointer.y*(pointer.y > 0 ? .8 : 1.05)-.1-eyes.look.pitch)*ease*.6
    }
    turning += (goal-turning)*ease
    if (Math.abs(turning) < .002) turning = 0
    // A swipe runs on for a moment after the finger has gone.
    const left = Math.exp(-9*dt)
    swipe.x *= left
    swipe.y *= left
    if (thumb.looking) eyes.turn(turning*dt,up)
    else eyes.turn(turning*dt-swipe.x*.0055*.5,up-swipe.y*.0045*.5)
  }

  /* Which way to turn for the beam to go through a spot that far across the picture. With a hill
     ahead it tips up, and what goes up also goes up the picture. So he turns a little further
     down, by as much as that takes away. How far it tips depends on where he turns, and so on. */
  const steep = Math.hypot(offset.x,offset.z)/offset.y
  function toward(x, z, fire) {
    let yaw = 0
    for (let i = 0; i < 3; i++) {
      const up = tip*steep, a = x*x+z*z, b = z*up, far = (-b+Math.sqrt(Math.max(0,b*b+a*(1-up*up))))/a
      yaw = Math.atan2(-x*far,-(z*far+up))+course
      tip += (fire.rising(yaw)-tip)*.5
    }
    return yaw
  }

  return {
    cursor, glance, thumb, direction,
    get running() { return keys.has('shift') },
    get firing() { return clicking && !(eyes.on && press?.age < short) || !!thumb.aim && !door.open },
    /* Whether a finger has asked for him, by resting on somewhere. A mouse button alone
       does not. */
    get calling() { return !!(thumb.aim || thumb.looking || eyes.on && (looked < .1 || turning || clicking)) && !door.open },
    /* Which way to go, over the ground. Nowhere, until the visitor has come in. */
    read(dt) {
      if (eyes.on) glide(dt)
      else {
        // Whatever was still turning him does not wait for the next time.
        turning = swipe.x = swipe.y = 0
        press = null
        if (gripped()) document.exitPointerLock()
      }
      // A point to go by, just after he has been given the mouse and then only over somebody.
      dot.classList.toggle('on',eyes.on && gripped() && (taken < 1.6 || canvas.style.cursor === 'pointer'))
      // From inside the arrows to the sides turn him instead.
      const aside = eyes.on ? [] : ['arrowright','arrowleft']
      direction.set(held('d',aside[0])-held('a',aside[1]),0,held('s','arrowdown')-held('w','arrowup'))
      direction.x += touch.x
      direction.z += touch.y
      direction.applyAxisAngle(camera.up,eyes.on ? eyes.look.yaw : course).clampLength(0,1)
      if (door.open) direction.set(0,0,0)
      return direction.lengthSq() > .001
    },
    /* Works out where the cursor is, as seen from the robot's head. */
    locate(dt, head) {
      cursor.still += dt
      if (!cursor.present) return
      head.localToWorld(pivot.set(0,.39,0))
      cursor.point.copy(pivot)
      pivot.project(camera)
      const x = (cursorPixel.x / innerWidth * 2 - 1 - pivot.x) * camera.right / camera.zoom
      const y = (1 - cursorPixel.y / innerHeight * 2 - pivot.y) * camera.top / camera.zoom
      cursor.distance = Math.hypot(x,y)
      right.setFromMatrixColumn(camera.matrixWorld,0)
      up.setFromMatrixColumn(camera.matrixWorld,1)
      cursor.point.addScaledVector(right,x).addScaledVector(up,y).addScaledVector(view,1.9)
    },
    /* Turns the head: after the mouse while that is in use, else the way it goes. */
    aim(dt, {head, mind, drive, fire, firing}) {
      if (eyes.on) return mind.aim(dt,eyes.look.yaw,45,THREE.MathUtils.clamp(eyes.look.pitch,-.5,.45))
      // From the height of his lens, so that the beam goes right through the pointer.
      head.localToWorld(pivot.set(0,.39,0)).project(camera)
      const finger = thumb.aim
      if (finger) { pointer.set(finger.x/innerWidth*2-1,1-finger.y/innerHeight*2); aiming = true; aimed = 0 }
      else if (document.body.classList.contains('thumbs') && !fire.charge) aiming = false
      // Resolve the screen direction in a horizontal plane through his lens.
      const x = (pointer.x - pivot.x) * camera.right
      const z = (pivot.y - pointer.y) * camera.top * offset.length() / offset.y
      aimed += dt
      const watching = aiming && (aimed < 1.6 || firing || fire.charge > 0)
      const angle = watching ? Math.hypot(x,z) > .24 ? toward(x,z,fire) : null
        : drive.length() > .8 ? Math.atan2(-drive.x,-drive.z) : null
      mind.aim(dt,angle,watching ? 30 : 9)
    }
  }
}
