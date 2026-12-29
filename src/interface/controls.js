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
  let clicking = false, aiming = false, aimed = 0
  // Where a finger has turned his eyes: which way, and how far up.
  let bearing = 0, tipped = 0
  // The point floats a little in front of the robot, toward the viewer, so looking
  // at it also shows its face.
  const cursor = {point:new THREE.Vector3(), distance:Infinity, still:Infinity, travel:0, present:false}
  const cursorPixel = new THREE.Vector2()

  function sight(event) {
    if (cursor.present) {
      cursor.travel += Math.hypot(event.clientX-cursorPixel.x,event.clientY-cursorPixel.y) * 2 * camera.top / innerHeight
    }
    cursorPixel.set(event.clientX,event.clientY)
    cursor.present = true
    cursor.still = 0
  }
  function track(event) {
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
      bearing -= x*.006
      tipped = THREE.MathUtils.clamp(tipped-y*.005,-1,1)
    },
    tap(x,y) { if (!door.open && !spotted(x,y,true) && !eyes.on) touched(x,y) },
    pinch(times) { if (!door.open) glance.by(times) }
  })
  canvas.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') track(event) })
  // A click or a tap is nothing to do with the robot. It carries on. What is under it
  // may mind.
  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') return
    track(event)
    if (event.pointerType === 'mouse' && event.button === 0) {
      // Nobody means to shoot the one they are pointing at.
      if (!door.open) {
        if (spotted(event.clientX,event.clientY)) return
        if (!eyes.on && !document.body.classList.contains('driven')) touched(event.clientX,event.clientY)
      }
      clicking = true
      canvas.setPointerCapture(event.pointerId)
    }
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
  window.addEventListener('blur', () => { keys.clear(); clicking = false; thumb.release() })
  const held = (key, arrow) => Number(keys.has(key) || keys.has('arrow'+arrow))

  return {
    cursor, glance, thumb, direction,
    get running() { return keys.has('shift') },
    get firing() { return clicking || !!thumb.aim && !door.open },
    /* Whether a finger has asked for him, by resting on somewhere. A mouse button alone
       does not. */
    get calling() { return !!(thumb.aim || thumb.looking) && !door.open },
    /* How far up or down the visitor would like to look, from -1 to 1. A finger drags it
       there, and it stays. */
    get lift() {
      return document.body.classList.contains('thumbs') ? tipped : pointer.y
    },
    /* Which way to go, over the ground. Nowhere, until the visitor has come in. */
    read() {
      if (!thumb.looking) bearing = eyes.facing
      direction.set(held('d','right')-held('a','left'),0,held('s','down')-held('w','up'))
      direction.x += touch.x
      direction.z += touch.y
      direction.applyAxisAngle(camera.up,eyes.on ? eyes.facing : course).clampLength(0,1)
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
      head.getWorldPosition(pivot).project(camera)
      const finger = thumb.aim
      if (finger) { pointer.set(finger.x/innerWidth*2-1,1-finger.y/innerHeight*2); aiming = true; aimed = 0 }
      else if (document.body.classList.contains('thumbs') && !fire.charge) aiming = false
      // Resolve the screen direction in a horizontal plane through the neck.
      const x = (pointer.x - pivot.x) * camera.right
      const z = (pivot.y - pointer.y) * camera.top * offset.length() / offset.y
      aimed += dt
      const watching = aiming && (aimed < 1.6 || firing || fire.charge > 0)
      // Through his own eyes, he keeps turning towards the pointer, faster the further out it is.
      const angle = thumb.looking ? bearing : watching && eyes.on ? eyes.facing-pointer.x*Math.abs(pointer.x)*.16 : watching ? Math.hypot(x,z) > .24 ? Math.atan2(-x,-z) + course : null
        : drive.length() > .8 ? Math.atan2(-drive.x,-drive.z) : null
      mind.aim(dt,angle,watching ? 30 : 9)
    }
  }
}
