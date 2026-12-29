import * as THREE from 'three'
import { depthAt, surface } from '../world/terrain.js'

/*
 * Himself, upside down in the water at his feet. The last pass finds reflections in what is
 * already in the picture. That will do for grass, but he comes out in slices, and looking out
 * of his own eyes he is not there at all. So he alone is drawn once more, small, from under
 * the surface, whenever there is water for him to be in.
 */
export function twin(renderer, scene) {
  const target = new THREE.WebGLRenderTarget(320,320,{type:THREE.HalfFloatType})
  const inside = new THREE.PerspectiveCamera(), above = new THREE.OrthographicCamera(-1.9,1.9,1.9,-1.9,1,40)
  const ahead = new THREE.Vector3(), up = new THREE.Vector3(), to = new THREE.Vector3(), across = new THREE.Vector3(), turn = new THREE.Quaternion()
  const shown = {ownMap:{value:target.texture}, ownScreen:{value:new THREE.Matrix4()}, ownLevel:{value:-99}}
  let him = null, below = [], ease = 1

  function draw(camera) {
    const {background} = scene, alpha = renderer.getClearAlpha(), shadows = renderer.shadowMap.autoUpdate
    camera.updateMatrixWorld()
    scene.background = null
    renderer.setClearAlpha(0)
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.shadowMap.autoUpdate = shadows
    renderer.setClearAlpha(alpha)
    scene.background = background
  }
  const settle = camera => {
    camera.updateMatrixWorld()
    shown.ownScreen.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  }

  return {
    shown,
    /* The one it is all about. Lights have to be on the same layer, or he would be dark. */
    of(robot, legs) {
      him = robot
      below = legs
      for (const thing of [robot,...legs]) thing.traverse(part => part.layers.enable(1))
      scene.traverse(thing => { if (thing.isLight) thing.layers.enable(1) })
      above.layers.set(1)
    },
    /* For whoever looks down at him from over there. */
    from(eye) {
      shown.ownLevel.value = -99
      if (!him) return
      eye.getWorldDirection(ahead)
      const {x,y,z} = him.position, l = Math.hypot(ahead.x,ahead.z)
      // What is reflected of him lies between him and them.
      for (let far = 0; far < 3.3; far += .4) for (const side of [0,.7,-.7]) {
        const px = x+(-ahead.x*far-ahead.z*side)/l, pz = z+(-ahead.z*far+ahead.x*side)/l
        if (depthAt(px,pz) < .01) continue
        shown.ownLevel.value = surface(px,pz)
        to.set(x,y+.95,z)
        above.position.copy(to).addScaledVector(ahead.setY(-ahead.y),-20)
        above.up.set(0,1,0)
        above.lookAt(to)
        settle(above)
        return draw(above)
      }
    },
    /* Out of his own eyes, into water that stands this high. */
    within(eye, level) {
      shown.ownLevel.value = level ?? -99
      if (!him || level === null) return
      inside.copy(eye,false)
      inside.layers.set(1)
      eye.getWorldDirection(ahead)
      up.setFromMatrixColumn(eye.matrixWorld,1)
      inside.position.setFromMatrixPosition(eye.matrixWorld)
      inside.position.y = 2*level-inside.position.y
      inside.up.set(up.x,-up.y,up.z)
      inside.lookAt(to.copy(inside.position).add(ahead.setY(-ahead.y)))
      settle(inside)
      // Water shows one's own face straight below, where nobody looks, and mostly chin. His lies
      // further out and is turned up to him, so that he meets it. With his feet in the water the
      // two have to stay together, and it shows what it would.
      const {x,z} = eye.position, l = Math.hypot(ahead.x,ahead.z) || 1
      ease += ((depthAt(x-ahead.x/l,z-ahead.z/l) > .01 ? .15 : 1)-ease)*.08
      inside.position.x -= ahead.x/l*2.1*ease
      inside.position.z -= ahead.z/l*2.1*ease
      turn.setFromAxisAngle(across.set(-ahead.z/l,0,ahead.x/l),.85*ease)
      inside.position.sub(eye.position).applyQuaternion(turn).add(eye.position)
      inside.quaternion.premultiply(turn)
      // From the bank it is only head and shoulders.
      for (const leg of below) leg.visible = ease < .5
      draw(inside)
      for (const leg of below) leg.visible = true
    }
  }
}
