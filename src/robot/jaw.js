import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { solid } from '../drawing/stencil.js'

const reach = .95
const mouth = -.56

/*
 * Two steel fingers that slide out from under the chin. It holds a stone the
 * way a dog holds a stick, and everything it lifts, it lifts by moving itself.
 */
export function jaw(head) {
  const metal = (color,roughness = .6) => new THREE.MeshStandardMaterial({color,roughness,...solid})
  const steel = metal(0x686080), dark = metal(0x403754), pad = metal(0xc4213a,.9)
  // The whole thing swings forward as it comes out, into view of the eye.
  const arm = new THREE.Group()
  arm.position.set(0,.05,mouth+.04)
  head.add(arm)
  const fingers = [-1,1].map(side => {
    const group = new THREE.Group()
    const piece = (material,w,h,d,x,y,z = 0) => {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w,h,d,1,.012),material)
      mesh.position.set(x,y,z)
      mesh.castShadow = true
      group.add(mesh)
    }
    piece(dark,.05,1.02,.09,0,.51)
    piece(steel,.075,.2,.13,0,.09)
    piece(steel,.085,.045,.17,-side*.02,-.015)
    piece(pad,.03,.12,.13,-side*.045,.05)
    arm.add(group)
    return {side,group}
  })
  const rail = new THREE.Mesh(new RoundedBoxGeometry(.74,.06,.15,1,.02),dark)
  rail.position.y = -.055
  arm.add(rail)

  // He sees these himself, though nothing else of his own head.
  arm.traverse(part => { part.userData.held = true })

  const point = new THREE.Vector3()
  const slack = new THREE.Vector3()
  const before = new THREE.Vector3()
  const velocity = new THREE.Vector3()
  const facing = new THREE.Quaternion()
  const relative = new THREE.Quaternion()
  const level = new THREE.Quaternion()
  const state = {out:0, gap:.3}
  let stone = null

  const api = {
    /* What it is trying to do. */
    out:0, gap:.34,
    point,
    get stone() { return stone },
    get extension() { return state.out },
    hold(target) {
      stone = target
      stone.held = true
      slack.copy(stone.position).sub(point)
      head.getWorldQuaternion(facing)
      relative.copy(facing).invert().multiply(stone.mesh.quaternion)
      level.setFromAxisAngle(point.clone().set(0,1,0),2*Math.atan2(relative.y,relative.w))
    },
    drop() {
      if (!stone) return
      stone.velocity.copy(velocity).clampLength(0,2.5)
      stone = null
    },
    rest() { api.out = 0; api.gap = .3 },
    update(dt) {
      state.out += (api.out-state.out)*(1-Math.exp(-9*dt))
      state.gap += ((stone ? stone.radius*.93 : api.gap)-state.gap)*(1-Math.exp(-16*dt))
      const bottom = state.out*reach
      arm.rotation.x = .78*state.out
      for (const {side,group} of fingers) {
        group.position.set(side*(state.gap+.055),.02-bottom-.12*state.out,0)
        // They toe in slightly as they close.
        group.rotation.z = side*.12*(state.gap-.26)/.1*state.out
        group.visible = state.out > .02
      }
      rail.visible = state.out > .02
      head.updateWorldMatrix(true,true)
      before.copy(point)
      arm.localToWorld(point.set(0,-bottom-.05,0))
      velocity.subVectors(point,before).divideScalar(dt)
      if (!stone) return
      slack.multiplyScalar(Math.exp(-9*dt))
      stone.position.copy(point).add(slack)
      head.getWorldQuaternion(facing)
      relative.slerp(level,1-Math.exp(-4*dt))
      stone.mesh.quaternion.copy(facing).multiply(relative)
    }
  }
  return api
}
