import * as THREE from 'three'

/*
 * One instanced thing that is all over the field, parted into squares, so that only the squares in
 * the picture are drawn. `room` is how far any of it may lean out of where it was put. Gives back
 * the parts, and for each of them that there was, which part it is in now and as which.
 */
export function parted(whole, side, room = .5) {
  const squares = new Map(), parts = [], homes = [], matrix = new THREE.Matrix4(), color = new THREE.Color()
  for (let i = 0; i < whole.count; i++) {
    const {array} = whole.instanceMatrix, key = Math.floor(array[i*16+12]/side)+','+Math.floor(array[i*16+14]/side)
    if (!squares.has(key)) squares.set(key,[])
    squares.get(key).push(i)
  }
  for (const all of squares.values()) {
    const part = new THREE.InstancedMesh(whole.geometry,whole.material,all.length)
    all.forEach((i,at) => {
      whole.getMatrixAt(i,matrix)
      part.setMatrixAt(at,matrix)
      if (whole.instanceColor) { whole.getColorAt(i,color); part.setColorAt(at,color) }
      homes[i] = [part,at]
    })
    part.castShadow = whole.castShadow
    part.receiveShadow = whole.receiveShadow
    part.matrixAutoUpdate = false
    part.computeBoundingSphere()
    part.boundingSphere.radius += room
    parts.push(part)
  }
  return {parts,homes}
}
