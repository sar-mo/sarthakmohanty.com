import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const all = [], sides = new THREE.Frustum(), seen = new THREE.Matrix4()

/*
 * Things of one look that stand still, parted into squares of ground: `squares` has the shape of
 * each under 'x,z'. They lie in one list, square after square, so that those in the picture that
 * follow each other there are drawn in one go. `room` is how far any of it may lean out of where it
 * was put. Gives back what throws the shadow of them all, which is never in the picture itself.
 */
export function rows(scene, squares, material, {room = 0, parent = scene, order = 0, shadow = true} = {}) {
  const place = key => key.split(',').map(Number)
  const shapes = [...squares].sort(([a],[b]) => place(a)[1]-place(b)[1] || place(a)[0]-place(b)[0]).map(([,shape]) => shape)
  const list = mergeGeometries(shapes), shade = new THREE.Mesh(list,material)
  let end = 0
  const parts = shapes.map(shape => {
    const own = new THREE.BufferGeometry(), {count} = shape.index ?? shape.attributes.position, mesh = new THREE.Mesh(own,material)
    own.attributes = list.attributes
    own.index = list.index
    own.setDrawRange(end,count)
    end += count
    shape.computeBoundingSphere()
    own.boundingSphere = shape.boundingSphere
    own.boundingSphere.radius += room
    mesh.renderOrder = order
    mesh.receiveShadow = shadow
    mesh.matrixAutoUpdate = false
    return {mesh,own,count}
  })
  parent.add(...parts.map(({mesh}) => mesh))
  if (shadow) {
    scene.add(shade)
    all.push({shade,parts})
  }
  shade.castShadow = shade.receiveShadow = true
  shade.matrixAutoUpdate = shade.frustumCulled = shade.visible = false
  shade.onAfterShadow = () => { shade.visible = false }
  const before = scene.onBeforeRender
  scene.onBeforeRender = (renderer, _, camera, target) => {
    before(renderer,_,camera,target)
    sides.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    let first = null
    for (const {mesh,own,count} of parts) {
      mesh.visible = !mesh.frustumCulled || sides.intersectsSphere(own.boundingSphere)
      if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
      if (first) { first.drawRange.count += count; mesh.visible = false }
      else { first = own; own.drawRange.count = count }
    }
  }
  return shade
}

/* Only while its shadows are drawn are those there that throw them: from the first square to the
   last that it shines on. When all is drawn once at the start, all of them are. */
export function shading({shadow}) {
  const {updateMatrices} = shadow
  shadow.updateMatrices = light => {
    updateMatrices.call(shadow,light)
    const frame = shadow.getFrustum()
    for (const {shade,parts} of all) {
      const lit = parts.filter(({mesh,own}) => !mesh.frustumCulled || frame.intersectsSphere(own.boundingSphere))
      if (!(shade.visible = lit.length > 0)) continue
      const from = lit[0].own.drawRange.start, last = lit.at(-1)
      shade.geometry.setDrawRange(from,last.own.drawRange.start+last.count-from)
    }
  }
}
