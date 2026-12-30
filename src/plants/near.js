import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { inside } from '../drawing/inside.js'

/*
 * What changes for things that grow when somebody looks at them from among them, and not from
 * above: they bend out of the way of his eye, and light comes through them toward him. For whoever
 * looks down from up there it is not even in the shaders; see inside.js.
 */
export const near = {
  // Where his eye is, and how high the ground is under it. Which way it looks, and whether it does.
  lensAt:{value:new THREE.Vector4(0,-99,0,0)}, lensTo:{value:new THREE.Vector3(0,-1,0)},
  // How much he is moving through it, 0 to 1, and a clock to shiver by.
  brush:{value:new THREE.Vector2()}
}
const ahead = new THREE.Vector3()
export const nearing = {
  // What he sees through just now, if anybody is looking.
  camera:null,
  get on() { return near.lensTo.value.z > .5 },
  /* How far his eye is from there. */
  far(at) { return this.on ? ahead.subVectors(at,this.camera.position).length() : Infinity },
  /* Right before his eye there is nothing to see of a small flier but wing, so it goes round. */
  round(at, velocity, dt) {
    const far = this.far(at)
    if (far < 1.1) velocity.addScaledVector(ahead,(1.1-far)*34*dt/Math.max(.1,far))
  },
  look(camera, dt) {
    this.camera = camera
    inside.on = !!camera
    const at = near.lensAt.value, to = near.lensTo.value
    if (!camera) { to.z = 0; return }
    camera.getWorldDirection(ahead)
    const l = Math.hypot(ahead.x,ahead.z) || 1
    const pace = Math.min(1,Math.hypot(camera.position.x-at.x,camera.position.z-at.z)/dt/2.2)
    // It starts with his first step, and dies away after his last.
    const {value:brush} = near.brush
    brush.x += (pace-brush.x)*(1-Math.exp(-(pace > brush.x ? 9 : 2.4)*dt))
    brush.y = (brush.y+dt)%600
    at.set(camera.position.x,camera.position.y,camera.position.z,height(camera.position.x,camera.position.z))
    to.set(ahead.x/l,ahead.z/l,1)
  }
}
