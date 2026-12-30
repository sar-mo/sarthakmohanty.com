import * as THREE from 'three'
import { early, period, strength } from './shore.js'

/*
 * Every wave the sea sends, written down for the shaders: how big it is all along the beach,
 * and how many seconds early. Each has a row of its own, and once it has gone the next one gets it.
 */
export const long = 256, many = 32
const wide = long*2, data = new Uint16Array(wide*many*2), known = new Array(many).fill(null)
const map = new THREE.DataTexture(data,wide,many,THREE.RGFormat,THREE.HalfFloatType)
map.minFilter = map.magFilter = THREE.LinearFilter

/* Those on the beach just now, and all that are on their way as far out as anybody can see. */
function follow(time) {
  const first = Math.floor(time/period)-3
  for (let n = first; n < first+many; n++) {
    const row = n%many
    if (known[row] === n) continue
    known[row] = n
    for (let i = 0; i < wide; i++) {
      const z = (i+.5)/wide*long-long/2, k = (row*wide+i)*2
      data[k] = THREE.DataUtils.toHalfFloat(strength(n,z))
      data[k+1] = THREE.DataUtils.toHalfFloat(early(n,z))
    }
    map.needsUpdate = true
  }
}
export const combers = {map, follow}
