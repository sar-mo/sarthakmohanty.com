import * as THREE from 'three'

/*
 * What he sees, from where the beam comes out. Only #debug asks for it. The meadow was
 * made to be looked down on, so there is no sky up here, only haze.
 */
export function eyes(scene) {
  const camera = new THREE.PerspectiveCamera(70,1,.06,70)
  const fog = {near:0, far:0}
  const ahead = new THREE.Vector3()
  let on = false, facing = 0
  return {
    camera,
    get on() { return on },
    set on(value) {
      if (value === on) return
      on = value
      if (on) { fog.near = scene.fog.near; fog.far = scene.fog.far }
      scene.fog.near = on ? 5 : fog.near
      scene.fog.far = on ? 34 : fog.far
    },
    /* Which way he looks, over the ground. Walking on means that way. */
    get facing() { return facing },
    /* How wide he sees, in degrees from top to bottom. */
    get wide() { return camera.fov },
    set wide(value) { camera.fov = value },
    update(head) {
      camera.aspect = innerWidth/innerHeight
      camera.updateProjectionMatrix()
      head.updateWorldMatrix(true,false)
      head.localToWorld(camera.position.set(0,.39,-.9))
      head.getWorldQuaternion(camera.quaternion)
      camera.getWorldDirection(ahead)
      facing = Math.atan2(-ahead.x,-ahead.z)
      // He holds his head up for whoever is above him, which from in here is all haze.
      camera.rotateX(-.24)
      camera.updateMatrixWorld()
    }
  }
}
