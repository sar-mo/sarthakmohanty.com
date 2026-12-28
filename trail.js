import * as THREE from 'three'

// Reaches well past the edge of the meadow, in cells of a fifth of a unit.
const cells = 290
const size = 58
const cell = size/cells

/* Where things have been pressed flat lately, and which way. It springs back. */
export function trails() {
  const lean = new Float32Array(cells*cells*2)
  const press = new Float32Array(cells*cells)
  const data = new Uint8Array(cells*cells*4)
  for (let i = 0; i < data.length; i += 4) data[i] = data[i+1] = 128
  const map = new THREE.DataTexture(data,cells,cells)
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  const live = new Set()
  let due = 0
  // Dew that has been knocked off takes the rest of the morning to settle again.
  const shaken = new Float32Array(cells*cells)
  let settling = 0

  function stamp(x, z, radius, strength, dx = 0, dz = 0) {
    const reach = Math.ceil(radius/cell)
    const ci = Math.floor((x+size/2)/cell), cj = Math.floor((z+size/2)/cell)
    for (let j = Math.max(1,cj-reach); j <= Math.min(cells-2,cj+reach); j++) {
      for (let i = Math.max(1,ci-reach); i <= Math.min(cells-2,ci+reach); i++) {
        const ox = (i+.5)*cell-size/2-x, oz = (j+.5)*cell-size/2-z
        const d = Math.hypot(ox,oz)/radius
        if (d >= 1) continue
        const force = strength*(1-d*d)
        const k = j*cells+i
        shaken[k] = Math.max(shaken[k],Math.min(1,force*2.2))
        live.add(k)
        if (force < press[k]) continue
        press[k] = force
        // Outward from the middle, and along with whatever is passing.
        const wx = ox/radius+dx, wz = oz/radius+dz
        const l = Math.max(.2,Math.hypot(wx,wz))
        lean[k*2] = wx/l
        lean[k*2+1] = wz/l
        live.add(k)
      }
    }
  }
  return {
    map, stamp,
    update(dt) {
      due += dt
      if ((settling += dt) > 1) {
        for (let k = 0; k < shaken.length; k++) if (shaken[k] > 0) {
          shaken[k] = Math.max(0,shaken[k]-settling/150)
          data[k*4+3] = 255*shaken[k]
          map.needsUpdate = true
        }
        settling = 0
      }
      // Recovery is slow, so half the frames are plenty.
      if (due < .03 || !live.size) return
      for (const k of live) {
        // Quick at first, then the last of it takes its time.
        press[k] -= due*(.035+.16*press[k])
        if (press[k] <= 0) { press[k] = 0; live.delete(k) }
        data[k*4] = 128+127*lean[k*2]
        data[k*4+1] = 128+127*lean[k*2+1]
        data[k*4+2] = 255*Math.min(1,press[k])
        data[k*4+3] = 255*shaken[k]
      }
      due = 0
      map.needsUpdate = true
    }
  }
}

export const trailShader = `
  uniform sampler2D trailMap;
  float shakenAt(vec2 p) { return textureLod(trailMap,p/${size}.+.5,0.).a; }
  // xy: which way it lies, z: how flat.
  vec3 trailAt(vec2 p) {
    vec3 t = textureLod(trailMap,p/${size}.+.5,0.).rgb;
    return vec3((t.xy*2.-1.)*t.z,t.z);
  }
`
