import * as THREE from 'three'

/*
 * Where something small can sit on each flower of the meadow. Every bloom hangs its head its
 * own way and is its own size, so this looks at the bloom as it is drawn at that moment.
 */
// How high above the root of the petals, as a share of the size of the bloom, and how
// far out one can stand there.
const seats = {poppy:[.2,.3], susan:[.38,.34], tulip:[.98,.3]}

export function seated(scene, flowers) {
  const key = (x, z) => `${x.toFixed(3)} ${z.toFixed(3)}`
  const found = new Map(), matrix = new THREE.Matrix4(), e = matrix.elements
  for (const mesh of scene.children) {
    const seat = seats[mesh.geometry?.name]
    if (seat) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i,matrix); found.set(key(e[12],e[14]),[mesh,i,seat]) }
  }
  const out = new THREE.Vector3()
  for (const flower of flowers) {
    const place = found.get(key(flower.x,flower.z))
    if (!place) continue
    const [mesh,slot,[high,wide]] = place
    mesh.getMatrixAt(slot,matrix)
    // Not a bud, which has nowhere to sit.
    flower.open = Math.hypot(e[0],e[1],e[2]) > .7*Math.hypot(e[4],e[5],e[6])
    /* The middle of the bloom, or towards one side of it, and which way is up there. */
    flower.seat = (into, up, dx = 0, dz = 0) => {
      mesh.getMatrixAt(slot,matrix)
      up?.set(e[4],e[5],e[6]).normalize()
      return into.copy(out.set(dx*wide,high,dz*wide).applyMatrix4(matrix))
    }
  }
}
