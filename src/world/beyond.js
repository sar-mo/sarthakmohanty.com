import * as THREE from 'three'
import { inside } from '../drawing/inside.js'
import { breadth, height, offshore, path, run } from './terrain.js'

const smooth = THREE.MathUtils.smoothstep

/*
 * The land past the end of the land. From above nobody ever gets to see that it ends, but
 * whoever stands near the edge looks right over it. The meadow goes on there over a few swells
 * and up into hills, until the haze has it all. Nobody can walk on it. What grows on it is in
 * plants/afar.js.
 */
export const edge = 56
// How far out each ring of corners is. The first lies just under the last of the real ground.
const rings = [-.5,0,1.5,3.5,6,9,12.5,16.5,21,26,32,39,47,56,67,80]
const turned = [(s,k) => [s,-k],(s,k) => [k,s],(s,k) => [-s,k],(s,k) => [-k,-s]]
const plain = Array.from({length:57}, (_,i) => i/28-1)

function rise(x, z, far) {
  const inland = 1-smooth(offshore(x,z),-38,-9)
  if (far <= 0 || !inland) return 0
  const swells = 1.1+1.5*Math.sin(x*.11+z*.045+.6)*Math.cos(z*.093-x*.03)+.5*Math.sin(x*.21-z*.17)
  const hills = 5+2.6*Math.sin(x*.052+z*.021+1.9)+2.3*Math.sin(z*.061-x*.034+.4)+.8*Math.sin(x*.13+z*.12)
  // The stream comes down a valley of its own, and the trail goes over where it is lowest.
  const valley = x > 0 ? smooth(Math.abs(z-run(x)),4,30) : 1, saddle = 1-.5*Math.exp(-(((x-path(z))/11)**2))
  return inland*valley*saddle*(smooth(far,0,18)*swells+smooth(far,8,58)*hills)
}

/* The corners of one ring along one of its sides, as how far along that side they are. In the east
   they crowd together where the stream is, or it would have no bed. */
function corners(turn, k) {
  const even = plain.map(s => s*k)
  if (turn !== 1) return even
  const middle = run(k), wide = breadth(k), near = [-4,-2.4,-1.5,-1,-.5,0,.5,1,1.5,2.4,4].map(v => middle+v*wide)
  const side = (from, to, many) => Array.from({length:many}, (_,i) => from+(to-from)*i/many)
  return [...side(-k,near[0],26),...near,...side(k,near.at(-1),20).reverse()]
}

/* The ground there, and `lie`, which says how high it is anywhere on it, as it is drawn. */
function beyond() {
  const place = [], index = [], sides = []
  for (let turn = 0; turn < 4; turn++) {
    const rows = rings.map(far => {
      const k = edge+far, across = corners(turn,k), first = place.length/3
      const tall = across.map(s => {
        const [x,z] = turned[turn](s,k), y = height(x,z)+rise(x,z,far)-(far < 0 ? .3 : 0)
        place.push(x,-z,y)
        return y
      })
      return {k,across,tall,first,sea:across.map(s => offshore(...turned[turn](s,k)) > 9)}
    })
    sides.push(rows)
    for (let r = 0; r < rows.length-1; r++) for (let i = 0; i < rows[r].across.length-1; i++) {
      const [near,far] = [rows[r],rows[r+1]], a = near.first+i, b = a+1, c = far.first+i, d = c+1
      // The sea is there instead.
      if (!(near.sea[i] && near.sea[i+1] && far.sea[i] && far.sea[i+1])) index.push(a,b,c,b,d,c)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(place,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  // Two sides meet in a corner, and must have the light the same way there.
  const up = geometry.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3()
  sides.forEach((rows, turn) => rows.forEach((row, r) => {
    const mine = row.first+row.across.length-1, other = sides[(turn+1)%4][r].first
    a.fromBufferAttribute(up,mine).add(b.fromBufferAttribute(up,other)).normalize()
    for (const i of [mine,other]) up.setXYZ(i,a.x,a.y,a.z)
  }))
  function lie(x, z) {
    const k = Math.max(Math.abs(x),Math.abs(z))
    if (k <= edge) return height(x,z)
    let turn = 3
    if (-z === k) turn = 0
    else if (x === k) turn = 1
    else if (z === k) turn = 2
    const along = [x,z,-x,-z][turn], rows = sides[turn]
    const r = Math.min(rows.length-2,rows.findLastIndex(row => row.k <= k)), near = rows[r], far = rows[r+1]
    const t = (k-near.k)/(far.k-near.k)
    const at = i => near.across[i]+(far.across[i]-near.across[i])*t
    let i = 0
    while (i < near.across.length-2 && at(i+1) < along) i++
    const s = Math.min(1,Math.max(0,(along-at(i))/(at(i+1)-at(i))))
    // Either of the two halves of that piece of ground.
    return s+t < 1 ? near.tall[i]+(near.tall[i+1]-near.tall[i])*s+(far.tall[i]-near.tall[i])*t
      : far.tall[i+1]+(far.tall[i]-far.tall[i+1])*(1-s)+(near.tall[i+1]-far.tall[i+1])*(1-t)
  }
  return {geometry,lie}
}

/* Only for whoever looks out of his eyes, so nobody else has to wait for it or send it anywhere:
   it is made the first time he is asked for. `soil` is what the ground is painted with, and
   `grow` makes what stands on it, and gives back what makes the rest. */
export function horizon(scene, soil, grow) {
  const all = new THREE.Group()
  all.matrixAutoUpdate = all.visible = false
  scene.add(all)
  inside.later(() => {
    const {geometry,lie} = beyond(), land = new THREE.Mesh(geometry,soil)
    land.rotation.x = -Math.PI/2
    land.updateMatrixWorld()
    land.matrixAutoUpdate = false
    land.receiveShadow = true
    land.renderOrder = 1
    all.add(land)
    inside.later(() => inside.later(grow(all,lie)))
  })
  return all
}
