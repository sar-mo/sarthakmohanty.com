import * as THREE from 'three'
import { depthAt, surface } from '../world/terrain.js'

/* What he sees, from where the beam comes out. Only #debug asks for it. */
export function eyes(scene, above) {
  const camera = new THREE.PerspectiveCamera(70,1,.06,70)
  const fog = {near:0, far:0}
  const ahead = new THREE.Vector3()
  let on = false, facing = 0, tilt = 0
  return {
    camera,
    get on() { return on },
    set on(value) {
      if (value === on) return
      on = value
      above.shown = on
      if (on) { fog.near = scene.fog.near; fog.far = scene.fog.far }
      scene.fog.near = on ? 12 : fog.near
      scene.fog.far = on ? 58 : fog.far
    },
    /* Which way he looks, over the ground. Walking on means that way. */
    get facing() { return facing },
    /* How high the water stands that he is looking into, or null if there is none near. */
    get water() {
      for (let far = .3; far < 4; far += .3) {
        const x = camera.position.x-Math.sin(facing)*far, z = camera.position.z-Math.cos(facing)*far
        if (depthAt(x,z) > .01) return surface(x,z)
      }
      return null
    },
    /* How wide he sees, in degrees from top to bottom. */
    get wide() { return camera.fov },
    set wide(value) { camera.fov = value },
    /* `lift` is where the visitor would like to look, from -1 at his feet to 1 at the sky. */
    update(dt, time, head, lift) {
      camera.aspect = innerWidth/innerHeight
      camera.updateProjectionMatrix()
      head.updateWorldMatrix(true,false)
      head.localToWorld(camera.position.set(0,.39,-.9))
      head.getWorldQuaternion(camera.quaternion)
      camera.getWorldDirection(ahead)
      facing = Math.atan2(-ahead.x,-ahead.z)
      // He holds his head up for whoever is above him. From in here he looks straight ahead.
      tilt += (lift*(lift > 0 ? .72 : .95)-tilt)*(1-Math.exp(-7*dt))
      camera.rotateX(tilt-.2)
      camera.updateMatrixWorld()
      above.update(time)
    }
  }
}
