import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'

const rings = 12
const sides = 6
const thick = .036
const length = .62

/*
 * One dark red cable, out of the neck bearing and up into the side of the head.
 * Its length never changes, so it bows out when the head sits low and pulls
 * nearly straight when the neck stretches.
 */
export function cable(robot, head) {
  const position = new THREE.BufferAttribute(new Float32Array((rings+1)*sides*3),3)
  const normal = new THREE.BufferAttribute(new Float32Array((rings+1)*sides*3),3)
  const index = []
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
    const a = i*sides+j, b = i*sides+(j+1)%sides
    index.push(a,a+sides,b,b,a+sides,b+sides)
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',position)
  shape.setAttribute('normal',normal)
  shape.setIndex(index)
  const red = new THREE.MeshStandardMaterial({color:0x8e1026,roughness:.6,...solid})
  const mesh = new THREE.Mesh(shape,red)
  mesh.castShadow = true
  mesh.frustumCulled = false
  mesh.userData.neck = true
  robot.add(mesh)
  // Where it goes into the head.
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(.062,.07,.05,8).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0x403754,roughness:.7,...solid}))
  socket.position.set(.45,.36,.17)
  socket.castShadow = true
  head.add(socket)

  const root = new THREE.Vector3(), plug = new THREE.Vector3(), aside = new THREE.Vector3()
  const p = [0,1,2,3].map(() => new THREE.Vector3())
  const at = new THREE.Vector3(), way = new THREE.Vector3(), out = new THREE.Vector3(), up = new THREE.Vector3()
  const sway = new THREE.Vector3(), speed = new THREE.Vector3(), last = new THREE.Vector3(), push = new THREE.Vector3()
  const turn = new THREE.Euler(0,0,0,'YXZ')
  let placed = false

  return {update(dt) {
    // The bearing turns with the head, so the cable never winds up.
    turn.setFromQuaternion(head.quaternion,'YXZ')
    root.set(.27,.21,.13).applyAxisAngle(up.set(0,1,0),turn.y)
    plug.set(.475,.36,.17).applyQuaternion(head.quaternion).add(head.position)
    aside.set(1,0,0).applyQuaternion(head.quaternion)
    // It lags behind quick turns and settles.
    push.subVectors(plug,last).divideScalar(dt).clampLength(0,6)
    last.copy(plug)
    if (!placed) { push.set(0,0,0); placed = true }
    const h = Math.min(dt,.02)
    speed.addScaledVector(sway,-190*h).addScaledVector(push,-1.5*h*8).multiplyScalar(Math.exp(-9*h))
    sway.addScaledVector(speed,h).clampLength(0,.09)

    const reach = root.distanceTo(plug)
    const slack = Math.sqrt(Math.max(.004,length*length-reach*reach))
    p[0].copy(root)
    p[1].copy(root).addScaledVector(aside,.16+slack*.45).add(sway)
    p[2].copy(plug).addScaledVector(aside,.06+slack*.36).add(sway)
    p[2].y -= .05+slack*.12
    p[3].copy(plug)
    for (let i = 0; i <= rings; i++) {
      const t = i/rings, u = 1-t
      at.set(0,0,0).addScaledVector(p[0],u*u*u).addScaledVector(p[1],3*u*u*t).addScaledVector(p[2],3*u*t*t).addScaledVector(p[3],t*t*t)
      way.set(0,0,0).addScaledVector(push.subVectors(p[1],p[0]),u*u).addScaledVector(push.subVectors(p[2],p[1]),2*u*t).addScaledVector(push.subVectors(p[3],p[2]),t*t).normalize()
      out.set(0,0,1).applyQuaternion(head.quaternion).cross(way).normalize()
      up.crossVectors(way,out)
      for (let j = 0; j < sides; j++) {
        const angle = j/sides*2*Math.PI, c = Math.cos(angle), s = Math.sin(angle), k = i*sides+j
        const x = out.x*c+up.x*s, y = out.y*c+up.y*s, z = out.z*c+up.z*s
        normal.setXYZ(k,x,y,z)
        position.setXYZ(k,at.x+x*thick,at.y+y*thick,at.z+z*thick)
      }
    }
    position.needsUpdate = normal.needsUpdate = true
  }}
}
