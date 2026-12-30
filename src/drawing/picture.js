import * as THREE from 'three'

/*
 * What is in the picture just now, whoever is looking and from wherever. Told once a
 * frame who that is, and then asked by whatever would rather not be drawn for nothing.
 */
const sides = new THREE.Frustum(), through = new THREE.Matrix4(), spot = new THREE.Vector3()
let looking = false, fine = 1
export const picture = {
  /* Whoever is looking: from up there, or out of his eye. */
  camera:null,
  /* `grain` is how many pixels a metre takes up. Through his eye that is for one a metre away. */
  look(camera, grain) {
    looking = true
    picture.camera = camera
    fine = grain
    sides.setFromProjectionMatrix(through.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  },
  /* Could any of something there be seen, or its shadow, or the two of them in the water? What
     flies has its shadow further off. */
  sees({x, y = 0, z}) {
    const room = 4.5+Math.max(0,y)
    // Not how far away it is: that is for the haze to say.
    for (let i = 0; i < 4 && looking; i++) if (sides.planes[i].distanceToPoint(spot.set(x,y,z)) < -room) return false
    return true
  },
  meets:box => !looking || sides.intersectsBox(box),
  /* How many metres a pixel covers there. */
  grain:at => (picture.camera?.isPerspectiveCamera ? Math.max(.5,picture.camera.position.distanceTo(at)) : 1)/fine
}
