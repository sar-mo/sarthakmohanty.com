import * as THREE from 'three'
import { height, offshore } from './terrain.js'

const smooth = THREE.MathUtils.smoothstep

/*
 * The land past the end of the land. From above nobody ever gets to see that it ends, but
 * whoever stands near the edge looks right over it. A few big facets carry it on until the
 * haze has it all, and rise a little on the way, so that there is nothing behind them.
 */
export function beyond(from) {
  // The first ring lies just under the last of the real ground.
  const rings = [-.5,0,2,5,10,17,27,40,58,80], side = 100, around = side*4
  const place = [], index = [], out = []
  for (const far of rings) for (let i = 0; i < around; i++) {
    const s = i%side/side*2-1, turn = Math.floor(i/side), k = from+far
    const [x,z] = [[s,-1],[1,s],[-s,1],[-1,-s]][turn].map(v => v*k)
    const inland = 1-smooth(offshore(x,z),-34,-8)
    const rise = smooth(far,1,44)*inland*(3.1+1.5*Math.sin(x*.071+1.3)*Math.cos(z*.083)+.9*Math.sin(x*.19-z*.16))
    place.push(x,-z,height(x,z)+rise-(far < 0 ? .3 : 0))
    out.push(offshore(x,z) > 9)
  }
  for (let r = 0; r < rings.length-1; r++) for (let i = 0; i < around; i++) {
    const a = r*around+i, b = r*around+(i+1)%around, c = a+around, d = b+around
    // The sea is there instead.
    if (!(out[a] && out[b] && out[c] && out[d])) index.push(a,b,c,b,d,c)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(place,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
