import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { joined } from './joined.js'

const all = []

/*
 * Things of one look that stand still, parted into squares of ground: `squares` has the shape of
 * each under 'x,z'. They lie in one list, square after square, so that those in the picture that
 * follow each other there are drawn in one go. `room` is how far any of it may lean out of where it
 * was put. Gives back what throws the shadow of them all, which is never in the picture itself.
 */
export function rows(scene, squares, material, {room = 0, parent = scene, order = 0, shadow = true} = {}) {
  const place = key => key.split(',').map(Number)
  const sorted = [...squares].sort(([a],[b]) => {
    const [ax,az] = place(a), [bx,bz] = place(b)
    return az-bz || ax-bx
  })
  const shapes = sorted.map(([,shape]) => shape)
  const list = mergeGeometries(shapes), shade = new THREE.Mesh(list,material)
  let end = 0
  const parts = shapes.map(shape => {
    const own = new THREE.BufferGeometry(), mesh = new THREE.Mesh(own,material)
    const {count} = shape.index ?? shape.attributes.position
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
    return {mesh,own,ball:own.boundingSphere,many:count}
  })
  parent.add(...parts.map(({mesh}) => mesh))
  if (shadow) {
    scene.add(shade)
    all.push({shade,parts})
  }
  shade.castShadow = shade.receiveShadow = true
  shade.matrixAutoUpdate = shade.frustumCulled = shade.visible = false
  shade.onAfterShadow = () => { shade.visible = false }
  joined(scene,parts)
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
      shade.visible = lit.length > 0
      if (!shade.visible) continue
      const from = lit[0].own.drawRange.start, last = lit.at(-1)
      shade.geometry.setDrawRange(from,last.own.drawRange.start+last.many-from)
    }
  }
}
