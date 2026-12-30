import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/*
 * What small animals are put together from. The fireflies need it at once and the others
 * only when they come, so no animal lives in here.
 */
export const gem = (x, y, z, detail = 1) => new THREE.OctahedronGeometry(1,detail).scale(x,y,z)

/* Colour a shape one face at a time, by where the face is. */
export function patterned(geometry, tone) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  const at = flat.attributes.position, list = new Float32Array(at.count*3), color = new THREE.Color()
  for (let i = 0; i < at.count; i += 3) {
    const mid = axis => (at.array[i*3+axis]+at.array[i*3+3+axis]+at.array[i*3+6+axis])/3
    color.set(tone(mid(0),mid(1),mid(2)))
    for (let k = 0; k < 3; k++) color.toArray(list,(i+k)*3)
  }
  flat.setAttribute('color',new THREE.BufferAttribute(list,3))
  flat.computeVertexNormals()
  return flat
}

/* The other wing of a pair: the same shape turned over, for the left side. */
export function mirrored(geometry) {
  const other = geometry.clone().scale(-1,1,1)
  for (const {array} of Object.values(other.attributes)) for (let i = 0; i < array.length; i += 9) for (let k = 3; k < 6; k++) {
    const kept = array[i+k]
    array[i+k] = array[i+k+3]
    array[i+k+3] = kept
  }
  return other
}

/* Something thin, seen from both sides. */
export const sheer = geometry => mergeGeometries([geometry,mirrored(geometry).scale(-1,1,1)])

/* Several pieces as one, each with a colour, or a colour for each of its faces. */
export function joined(parts) {
  return mergeGeometries(parts.map(([geometry,tone]) => {
    const piece = patterned(geometry,typeof tone === 'function' ? tone : () => tone)
    piece.deleteAttribute('uv')
    return piece
  }))
}

/* A three-sided rod through some points, for legs and feelers. */
export function rod(points, wide) {
  const at = points.map(p => new THREE.Vector3(...p)), rings = [], list = []
  const way = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3()
  at.forEach((p,i) => {
    way.subVectors(at[Math.min(i+1,at.length-1)],at[Math.max(i-1,0)]).normalize()
    a.set(Math.abs(way.y) > .9 ? 1 : 0,Math.abs(way.y) > .9 ? 0 : 1,0).cross(way).normalize()
    b.crossVectors(way,a)
    rings.push([0,1,2].map(k => p.clone().addScaledVector(a,Math.cos(k*2.094)*wide[i]).addScaledVector(b,Math.sin(k*2.094)*wide[i])))
  })
  for (let i = 1; i < rings.length; i++) for (let k = 0; k < 3; k++) {
    const [p,q] = [rings[i-1],rings[i]], n = (k+1)%3
    for (const v of [p[k],p[n],q[k],p[n],q[n],q[k]]) list.push(...v)
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(list,3))
  shape.computeVertexNormals()
  return shape
}
