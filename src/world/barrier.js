import * as THREE from 'three'
import { bounds, surface } from './terrain.js'
import { premixed } from '../drawing/stencil.js'
import { wallNodes } from '../nodes/barrier.js'

// The colour of what flies off it.
export const fleck = new THREE.Color(.55,.8,1.15)
// How far out it stands in each direction, just past where the robot stops.
export const wallAt = (x, z) => bounds(x,z,.95)
// How far along it a direction is, measured on the ground.
const turns = 720
const lengths = [0]
const point = i => { const a = i/turns*2*Math.PI, x = Math.cos(a), z = Math.sin(a), r = wallAt(x,z); return [x*r,z*r] }
for (let i = 1; i <= turns; i++) {
  const [ax,az] = point(i-1), [bx,bz] = point(i)
  lengths.push(lengths[i-1]+Math.hypot(bx-ax,bz-az))
}
const around = lengths[turns]
function along(x, z) {
  const at = (Math.atan2(z,x)/(2*Math.PI)+1)%1*turns, i = Math.min(turns-1,Math.floor(at))
  return lengths[i]+(lengths[i+1]-lengths[i])*(at-i)
}
const pitch = around/Math.round(around/.62)
const slots = 8

/*
 * The edge of the world. Nothing shows until something comes near; then the
 * cells closest to it wake, and any touch runs outward through the rest.
 */
export function barrier(scene, sky) {
  const across = 288, tall = 14, rise = 7, wide = 4.6, deep = 12
  const position = [], place = [], index = []
  // A dome that bends in overhead, so some of it always faces the camera.
  const profile = [[0,-.15,-.15]]
  for (let j = 1; j <= tall; j++) {
    const [r,y,s] = profile[j-1], step = rise/tall
    const bend = 1.15*THREE.MathUtils.smoothstep(s+step/2,.9,5)
    profile.push([r-Math.sin(bend)*step,y+Math.cos(bend)*step,s+step])
  }
  // Rows of corners side by side, all the way round. corner() says how far out one is, how high, and how far along its row.
  const band = (rows, flat, corner) => {
    const first = position.length/3
    for (let i = 0; i <= across; i++) {
      const angle = i/across*2*Math.PI, c = Math.cos(angle), n = Math.sin(angle), wall = wallAt(c,n)
      const far = i === across ? around : along(c,n)
      for (let j = 0; j <= rows; j++) {
        const [out,y,s] = corner(j,c,n,wall)
        position.push(c*(wall+out),y,n*(wall+out))
        place.push(far,s,flat)
        if (i < across && j < rows) {
          const a = first+i*(rows+1)+j, b = a+rows+1
          index.push(a,b,a+1,b,b+1,a+1)
        }
      }
    }
  }
  band(tall,0,(j,c,n,wall) => { const [r,h,s] = profile[j]; return [r,surface(c*wall,n*wall)+h,s] })
  // And the same cells running through the grass on both sides.
  band(deep,1,(j,c,n,wall) => { const s = (j/deep*2-1)*wide; return [s,surface(c*(wall+s),n*(wall+s))+.34,s] })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('place',new THREE.Float32BufferAttribute(place,3))
  geometry.setIndex(index)
  const uniforms = {
    clock:{value:0}, night:sky.night,
    // Where along the wall, how high, when, and how hard.
    hits:{value:Array.from({length:slots}, () => new THREE.Vector4(0,0,-99,0))},
    near:{value:new THREE.Vector3(0,1,0)}, shown:{value:0}
  }
  const mesh = new THREE.Mesh(geometry,wallNodes({uniforms, side:THREE.DoubleSide, ...premixed},{slots,around:+around.toFixed(4),pitch:+pitch.toFixed(5),wide}))
  mesh.renderOrder = 5
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)
  let slot = 0
  let last = -99
  return {
    /* Keeps all of it lit, for looking at. */
    get shown() { return uniforms.shown.value > 0 },
    set shown(on) { uniforms.shown.value = on ? 1 : 0 },
    /* Something struck it here. */
    hit(x, y, z, force = 1) {
      const r = wallAt(x,z)/Math.hypot(x,z)
      const ground = surface(x*r,z*r)
      uniforms.hits.value[slot++%slots].set(along(x,z),Math.max(.1,y-ground),uniforms.clock.value,force)
      last = uniforms.clock.value
    },
    update(dt, time, player, pressing) {
      uniforms.clock.value = time
      const near = uniforms.near.value
      near.x = along(player.x,player.z)
      // Nothing gives it away until somebody walks into it.
      const goal = .7*pressing
      near.z += (goal-near.z)*(1-Math.exp(-6*dt))
      mesh.visible = near.z > .004 || time-last < 2.7 || uniforms.shown.value > 0
    }
  }
}
