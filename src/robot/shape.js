import * as THREE from 'three'

/* The parts of the robot that can touch things, as simple solids. */
export function solids(robot, head, walk) {
  const slab = (part, center, size) => ({part, center, size, body:true,
    position:new THREE.Vector3(), was:new THREE.Vector3(), velocity:new THREE.Vector3(), quaternion:new THREE.Quaternion()})
  const slabs = [
    slab(robot,new THREE.Vector3(0,-.02,0),new THREE.Vector3(.5,.21,.55)),
    slab(head,new THREE.Vector3(0,.44,-.04),new THREE.Vector3(.62,.44,.78))
  ]
  const list = [...slabs,...walk.feet.map((foot,i) => ({a:walk.knees[i], b:foot, r:.2}))]
  return {
    list,
    update() {
      robot.updateMatrixWorld(true)
      for (const {part,center,position,quaternion} of slabs) {
        position.copy(center).applyMatrix4(part.matrixWorld)
        part.getWorldQuaternion(quaternion)
      }
      return list
    }
  }
}
