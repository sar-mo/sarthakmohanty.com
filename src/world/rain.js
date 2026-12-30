import * as THREE from 'three'
import { grove, height, tide } from './terrain.js'
import { rainNodes } from '../nodes/rain.js'

const box = {x:38, z:44}, high = 9, pace = 27, fall = high/pace, spray = .3

/*
 * The drops. Nobody works out where any of them is: each knows the moment, and from
 * that where it is on its way down, where it will land, and on what: the ground, the
 * water, the crown of the oak or the robot's back. Where one lands is where it splashes.
 */
export function rainfall(scene, sky, clock, gusts, pads, coarse) {
  const amount = coarse ? 2200 : 4600
  const luck = Float32Array.from({length:amount*4},(_,i) => { const s = Math.sin(i*12.9898+4)*43758.5453; return s-Math.floor(s) })
  // The few that come down when it is hardly raining should not all be neighbours.
  for (let i = 0; i < amount; i++) luck[i*4+3] = (i+.5)/amount
  const attribute = new THREE.InstancedBufferAttribute(luck,4)
  const middle = {value:new THREE.Vector3()}, lean = {value:new THREE.Vector2(.2,-.07)}, him = {value:new THREE.Vector4(0,-50,0,0)}
  const uniforms = {...sky, clock, middle, lean, him}
  const base = height(grove.x,grove.z)
  const over = {
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    // Leaves the alpha channel alone: puddles are marked there.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor
  }
  const n = x => +x.toFixed(3)
  const made = rainNodes(uniforms,{pads:pads.map(([x,y,z,r]) => [n(grove.x+x),n(base+y+.25),n(grove.z+z),n(r*.95)]),grove:{x:n(grove.x),z:n(grove.z)},box,high,pace,fall:n(fall),spray,tide:n(tide)})
  const make = (corners, material) => {
    const shape = new THREE.InstancedBufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(corners,3))
    shape.setIndex([0,1,2,2,1,3])
    shape.setAttribute('luck',attribute)
    shape.instanceCount = amount
    const mesh = new THREE.Mesh(shape,material)
    mesh.frustumCulled = false
    mesh.renderOrder = 5
    scene.add(mesh)
    return mesh
  }
  const streaks = make([-1,0,0, 1,0,0, -1,1,0, 1,1,0],made.streaks(over))
  const splashes = make([-1,-.5,0, 1,-.5,0, -1,1,0, 1,1,0],made.splashes(over))
  const slant = new THREE.Vector2()
  return {
    meshes:[streaks,splashes], lean:lean.value,
    /* Where he is standing, the top of him, and how broad he is. */
    over(x, y, z, broad) { him.value.set(x,y,z,broad) },
    update(dt, time, focus) {
      middle.value.copy(focus)
      const pushed = gusts.at(focus)
      slant.set(gusts.direction.x,gusts.direction.z).multiplyScalar(.15+.05*Math.sin(time*.43)+.1*sky.rain.value+.5*pushed)
      lean.value.lerp(slant,1-Math.exp(-2*dt))
      streaks.visible = splashes.visible = sky.rain.value > .001
      // The last of them only fall when it is hardest, so there is no need to ask the rest.
      streaks.geometry.instanceCount = splashes.geometry.instanceCount = Math.min(amount,Math.ceil(amount*sky.rain.value**.85))
    }
  }
}
