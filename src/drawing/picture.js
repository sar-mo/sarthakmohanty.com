import * as THREE from 'three'

/*
 * What is in the picture just now, whoever is looking and from wherever. Told once a
 * frame who that is, and then asked by whatever would rather not be drawn for nothing.
 */
const sides = new THREE.Frustum(), through = new THREE.Matrix4()
let looking = false
export const picture = {
  look(camera) {
    looking = true
    sides.setFromProjectionMatrix(through.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  },
  /* Could any of something there be seen, or its shadow, or the two of them in the water? What
     flies has its shadow further off. */
  sees(at) {
    const room = 4.5+Math.max(0,at.y)
    // Not how far away it is: that is for the haze to say.
    for (let i = 0; i < 4 && looking; i++) if (sides.planes[i].distanceToPoint(at) < -room) return false
    return true
  },
  meets:box => sides.intersectsBox(box)
}
