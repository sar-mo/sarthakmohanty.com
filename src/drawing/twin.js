import * as THREE from 'three'
import { depthAt } from '../world/terrain.js'

/*
 * Himself, upside down in the water at his feet. The last pass finds reflections in what is
 * already in the picture, and looking out of his own eyes he is not in it. So he alone is
 * drawn once more, small, from under the surface. Only ever for his own eyes.
 */
export function twin(renderer, scene) {
  const target = new THREE.WebGLRenderTarget(320,320,{type:THREE.HalfFloatType})
  const camera = new THREE.PerspectiveCamera(), ahead = new THREE.Vector3(), up = new THREE.Vector3(), to = new THREE.Vector3()
  const shown = {ownMap:{value:target.texture}, ownScreen:{value:new THREE.Matrix4()}, ownLevel:{value:-99}}
  let him = null, ease = 1.15
  return {
    shown, target,
    /* The one it is all about. Lights have to be on the same layer, or he would be dark. */
    of(robot) {
      him = robot
      robot.traverse(part => part.layers.enable(1))
      scene.traverse(thing => { if (thing.isLight) thing.layers.enable(1) })
      camera.layers.set(1)
    },
    draw(eye, level) {
      shown.ownLevel.value = level ?? -99
      if (!him || level === null) return
      camera.copy(eye,false)
      camera.layers.set(1)
      eye.getWorldDirection(ahead)
      up.setFromMatrixColumn(eye.matrixWorld,1)
      camera.position.setFromMatrixPosition(eye.matrixWorld)
      camera.position.y = 2*level-camera.position.y
      camera.up.set(up.x,-up.y,up.z)
      camera.lookAt(to.copy(camera.position).add(ahead.setY(-ahead.y)))
      camera.updateMatrixWorld()
      shown.ownScreen.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      // Water shows one's own face straight below, where nobody looks. His lies a little further
      // out, so that he meets it. With his feet in it they have to stay together.
      const {x,z} = eye.position, l = Math.hypot(ahead.x,ahead.z) || 1
      ease += ((depthAt(x-ahead.x/l,z-ahead.z/l) > .01 ? .25 : 1.15)-ease)*.08
      camera.position.x -= ahead.x/l*ease
      camera.position.z -= ahead.z/l*ease
      camera.updateMatrixWorld()
      const {background} = scene, alpha = renderer.getClearAlpha(), shadows = renderer.shadowMap.autoUpdate
      scene.background = null
      renderer.setClearAlpha(0)
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      renderer.shadowMap.autoUpdate = shadows
      renderer.setClearAlpha(alpha)
      scene.background = background
    }
  }
}
