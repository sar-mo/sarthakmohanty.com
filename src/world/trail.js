import * as THREE from 'three'
import { keep, recall } from '../keep.js'

// Reaches well past the edge of the meadow, in cells of a fifth of a unit.
const cells = 360
const size = 72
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
  // Where so many feet have gone the same way that the grass gives up. Nobody
  // draws these: they appear, and fade again if nothing uses them.
  const worn = new Float32Array(cells*cells)
  const paths = new Uint8Array(cells*cells)
  const wear = new THREE.DataTexture(paths,cells,cells,THREE.RedFormat)
  wear.magFilter = wear.minFilter = THREE.LinearFilter
  wear.unpackAlignment = 1
  // A faint track can survive until the next visit by the flock. A fully
  // worn cell closes in half an hour, even if nobody walks there again.
  const heal = (w, seconds) => Math.max(0,Math.sqrt(w)-seconds/1800)**2
  const old = recall('trails72',[])
  const elapsed = Math.max(0,(Date.now()-recall('trailTime',Date.now()))/1000)
  for (let i = 0; i+1 < old.length; i += 2) if (old[i] < worn.length) paths[old[i]] = 255*(worn[old[i]] = heal(Math.min(1,old[i+1]/99),elapsed))
  wear.needsUpdate = true
  let healing = 0, saving = 0, trodden = false
  const spread = [[0,0,1],[1,0,.5],[-1,0,.5],[0,1,.5],[0,-1,.5]]
  const live = new Set()
  let due = 0
  // Dew that has been knocked off takes the rest of the morning to settle again.
  const shaken = new Float32Array(cells*cells)
  let settling = 0
  // A fresh footprint goes to the graphics card at once, as a few short rows. With many
  // rows it is quicker to send the lot.
  const low = new Int16Array(cells).fill(cells), high = new Int16Array(cells).fill(-1), fresh = new Set(), changed = new Set()
  let sent = false
  function send(all) {
    let rows = 0
    for (const k of fresh) if (show(k)) changed.add(k)
    fresh.clear()
    // Under someone who stands still it is all as it was.
    if (!all && !changed.size) return
    for (const k of changed) {
      const row = Math.floor(k/cells), column = k-row*cells
      if (high[row] < 0) rows++
      low[row] = Math.min(low[row],column)
      high[row] = Math.max(high[row],column)
    }
    map.clearUpdateRanges()
    // They wait their turn until they have really been sent: it may be a while before anybody looks.
    if (all || rows > 24) sent = false
    else if (sent) for (let j = 0; j < cells; j++) if (high[j] >= 0) map.addUpdateRange((j*cells+low[j])*4,(high[j]-low[j]+1)*4)
    low.fill(cells)
    high.fill(-1)
    map.needsUpdate = true
  }
  function show(k) {
    const a = data[k*4], b = data[k*4+1], c = data[k*4+2], d = data[k*4+3]
    data[k*4] = 128+127*lean[k*2]
    data[k*4+1] = 128+127*lean[k*2+1]
    data[k*4+2] = 255*Math.min(1,press[k])
    data[k*4+3] = 255*shaken[k]
    return a !== data[k*4] || b !== data[k*4+1] || c !== data[k*4+2] || d !== data[k*4+3]
  }
  map.onUpdate = () => { sent = true; changed.clear() }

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
        fresh.add(k)
        if (force < press[k]) continue
        press[k] = force
        // Outward from the middle, and along with whatever is passing.
        const wx = ox/radius+dx, wz = oz/radius+dz
        const l = Math.max(.2,Math.hypot(wx,wz))
        lean[k*2] = wx/l
        lean[k*2+1] = wz/l
      }
    }
  }
  return {
    map, wear, stamp,
    /* An animal's foot, or a whole small animal. Heavier ones wear more. */
    walk(x, z, amount) {
      const i = Math.floor((x+size/2)/cell), j = Math.floor((z+size/2)/cell)
      if (i < 1 || j < 1 || i > cells-2 || j > cells-2) return
      for (const [di,dj,share] of spread) {
        const k = (j+dj)*cells+i+di
        worn[k] = Math.min(1,worn[k]+amount*share)
        paths[k] = 255*worn[k]
      }
      trodden = true
    },
    wornAt(x, z) {
      const i = Math.floor((x+size/2)/cell), j = Math.floor((z+size/2)/cell)
      return i < 0 || j < 0 || i >= cells || j >= cells ? 0 : worn[j*cells+i]
    },
    update(dt) {
      due += dt
      if ((healing += dt) > 2) {
        // Half an hour without a visitor and it has grown over.
        for (let k = 0; k < worn.length; k++) if (worn[k] > 0) paths[k] = 255*(worn[k] = heal(worn[k],healing))
        if (trodden && (saving += healing) > 30) {
          const list = []
          for (let k = 0; k < worn.length && list.length < 8000; k++) if (worn[k] > .2) list.push(k,Math.round(worn[k]*99))
          keep('trails72',list)
          keep('trailTime',Date.now())
          saving = 0
          trodden = false
        }
        healing = 0
        wear.needsUpdate = true
      }
      if ((settling += dt) > 1) {
        let drier = false
        for (let k = 0; k < shaken.length; k++) if (shaken[k] > 0) {
          shaken[k] = Math.max(0,shaken[k]-settling/150)
          data[k*4+3] = 255*shaken[k]
          drier = true
        }
        settling = 0
        if (drier) send(true)
      }
      if (!live.size) { due = 0; return }
      // It gets up again so slowly that ten times a second is plenty.
      if (due < .1) { if (fresh.size) send(); return }
      for (const k of live) {
        // Quick at first, then the last of it takes its time.
        press[k] -= due*(.035+.16*press[k])
        if (press[k] <= 0) { press[k] = 0; live.delete(k) }
        show(k)
      }
      due = 0
      send(true)
    }
  }
}

export const trailShader = `
  uniform sampler2D trailMap, wearMap;
  float wornAt(vec2 p) { return textureLod(wearMap,p/${size}.+.5,0.).r; }
  float shakenAt(vec2 p) { return textureLod(trailMap,p/${size}.+.5,0.).a; }
  // xy: which way it lies, z: how flat.
  vec3 trailAt(vec2 p) {
    vec3 t = textureLod(trailMap,p/${size}.+.5,0.).rgb;
    return vec3((t.xy*2.-1.)*t.z,t.z);
  }
`
