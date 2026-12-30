import * as THREE from 'three'

const sides = new THREE.Frustum(), through = new THREE.Matrix4(), told = new WeakMap()

/* Before every picture of this scene, whichever camera it is for, `look` hears which one, and between
   what sides everything in it lies. */
export function before(scene, look) {
  if (told.has(scene)) return told.get(scene).push(look)
  const all = [look], own = scene.onBeforeRender
  told.set(scene,all)
  scene.onBeforeRender = (renderer, _, camera, target) => {
    own.call(scene,renderer,_,camera,target)
    sides.setFromProjectionMatrix(through.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    for (const look of all) look(camera,sides)
  }
}

/*
 * Parts of one look that lie in one list, one after the other, are drawn in one go wherever none
 * between them is missing: the first draws those that follow it. That takes the same corners for
 * each. `many` is how much of the list a part takes up, and one that is `short` is not drawn to its
 * end, so nothing can follow it.
 */
export function join(parts, camera) {
  let first = null, sum = 0
  for (const {mesh,many,short} of parts) {
    if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
    const {geometry} = mesh
    if (first?.index === geometry.index) { mesh.visible = false; sum += many }
    else { first = geometry; sum = many }
    if (first.isInstancedBufferGeometry) first.instanceCount = sum
    else first.drawRange.count = sum
    if (short) first = null
  }
}

/* The same for parts that stand still, each within its own `ball`. */
export function joined(scene, parts, wanted = () => true) {
  before(scene,(camera,sides) => {
    const some = wanted()
    for (const {mesh,ball} of parts) mesh.visible = some && (!mesh.frustumCulled || sides.intersectsSphere(ball))
    join(parts,camera)
  })
}
