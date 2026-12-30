import * as THREE from 'three'
import { height } from './terrain.js'

const size = 98
const cells = 836
export const burnt = {size,cells}
// Not before the last flame is out and its coals are cold; see flames.js.
export const regrow = {start:16.5, end:22.5}

const smooth = (a,b,x) => { x = Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x) }
// How burnt something is, by seconds since the fire reached it.
export const charred = age => smooth(0,.3,age)*(1-smooth(regrow.start,regrow.end,age))

// How far off the ground a beam is by the time it has gone this far. Clearing
// a hill can carry it well over whatever lies beyond.
export const above = (from, direction, s) => from.y+direction.y*s-height(from.x+direction.x*s,from.z+direction.z*s)

/*
 * A top-down map of the field. Each cell stores when the fire arrives and how
 * hard it burns, so the shaders can work out everything after that by age.
 */
export function burnField() {
  const data = new Float32Array(cells*cells*2)
  const map = new THREE.DataTexture(data,cells,cells,THREE.RGFormat,THREE.FloatType)
  map.needsUpdate = true
  const clock = {value:0}
  let last = -Infinity, scar = null
  const uniforms = {
    scorch:{value:map}, clock,
    // Whether there is any use in looking at the map. Most of the time nothing has burnt,
    // and every bit of ground and every blade would ask in vain.
    singed:{get value() { return clock.value-last < 60 ? 1 : 0 }},
    blast:{value:new THREE.Vector4()}, blastAge:{value:99}, blastLight:{value:0},
    // How hard it pushes: 1 for a shot, and hardly at all for a fingertip.
    blastPush:{value:1}
  }

  // Where a spot is kept, or -1 if it is off the map.
  function cellAt(x, z) {
    const column = Math.floor((x/size+.5)*cells), row = Math.floor((z/size+.5)*cells)
    return column < 0 || row < 0 || column >= cells || row >= cells ? -1 : (row*cells+column)*2
  }
  function touch(x, z, birth, strength) {
    const i = cellAt(x,z)
    if (i < 0) return
    const now = uniforms.clock.value
    const age = now-data[i]
    if (data[i+1] && age < .5) {
      data[i+1] = Math.max(data[i+1],strength)
      return
    }
    // Ground that is still black stays black instead of flashing green again.
    const already = data[i+1] ? charred(age) : 0
    data[i] = already > .05 ? now-.3*already : birth
    data[i+1] = Math.max(already*data[i+1],strength)
  }

  return {
    uniforms,
    /* Whether anything is black, or was a moment ago. If not, nobody needs to ask. */
    get fresh() { return uniforms.singed.value > 0 },
    /* The last line that was burnt: {from, direction, length, at}. */
    get scar() { return scar },
    /* How black it is here now, from 0 to 1. The shaders work it out in the same way. */
    at(x, z) {
      const i = cellAt(x,z)
      return i < 0 || !data[i+1] ? 0 : charred(clock.value-data[i])*smooth(.12,.5,data[i+1])
    },
    /* How hard the fire hit this spot, if it got here in the last `dt` seconds. */
    caught(x, z, dt) {
      const i = cellAt(x,z), age = i < 0 ? -1 : clock.value-data[i]
      return age >= 0 && age < dt ? smooth(.12,.5,data[i+1]) : 0
    },
    /* A small breath of air, outward from one spot. It gives way to anything bigger. */
    breathe(x, z) {
      if (uniforms.blastPush.value === 1 && uniforms.blastAge.value < .8) return
      uniforms.blast.value.set(x,z,x,z)
      uniforms.blastAge.value = 0
      uniforms.blastPush.value = .3
    },
    /* Scorch beneath a beam, less where it passes high overhead. */
    line(from, direction, length) {
      const now = last = uniforms.clock.value
      const cell = size/cells
      scar = {from:from.clone(),direction:direction.clone(),length,at:now}
      for (let s = .5; s < length; s += cell*.7) {
        const x = from.x+direction.x*s
        const z = from.z+direction.z*s
        const over = Math.max(0,above(from,direction,s))
        const heat = Math.min(1,1.3-.2*over)*Math.max(0,Math.min(1,(3.4-over)/1.2))
        if (heat < .1) continue
        const reach = .74*heat + .07*Math.sin(s*1.9) + .06*Math.sin(s*5.3)
        for (let w = -1; w <= 1; w += cell*.7) {
          const edge = Math.abs(w)/reach
          if (edge > 1) continue
          // The fire catches along the middle, then creeps outward.
          touch(x-direction.z*w,z+direction.x*w,now+s*.006+edge*edge*.45,heat*(1-.75*edge**3))
        }
      }
      map.needsUpdate = true
    },
    disc(center, radius) {
      const now = last = uniforms.clock.value
      const cell = size/cells*.8
      for (let x = -radius; x <= radius; x += cell) for (let z = -radius; z <= radius; z += cell) {
        const edge = Math.hypot(x,z)/(radius*(.85+.15*Math.sin(Math.atan2(z,x)*5)))
        if (edge < 1) touch(center.x+x,center.z+z,now+.05+edge*.35,1-.7*edge**3)
      }
      map.needsUpdate = true
    }
  }
}

