import * as THREE from 'three'
import { bank, height, offshore, path } from './terrain.js'

/*
 * Where rain goes once it is down. The land is taken as it is, with the wheel of the
 * trail pressed into it and the small dents every field has, and water is poured over
 * it once: it runs downhill, joins up, and stands wherever it cannot get out.
 */
const west = -24, north = -40, wide = 60, long = 80, cell = .3
const columns = Math.round(wide/cell), rows = Math.round(long/cell)

const dice = (x, z) => { const s = Math.sin(x*127.1+z*311.7)*43758.545; return s-Math.floor(s) }
function dents(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = (x-i)**2*(3-2*(x-i)), v = (z-j)**2*(3-2*(z-j))
  return (dice(i,j)*(1-u)+dice(i+1,j)*u)*(1-v)+(dice(i,j+1)*(1-u)+dice(i+1,j+1)*u)*v
}

export function runoff() {
  const count = columns*rows, land = new Float32Array(count), full = new Float32Array(count).fill(Infinity)
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const x = west+(i+.5)*cell, z = north+(j+.5)*cell, off = (x-path(z))/.75
    land[j*columns+i] = height(x,z)-.07*Math.exp(-off*off)+.12*dents(x*.62+9,z*.62)+.05*dents(x*1.7,z*1.7+4)
  }
  // Fill it from the edges in, always from the lowest place the water has got to.
  const heap = [], order = new Int32Array(count), into = new Int32Array(count).fill(-1)
  const put = k => {
    let at = heap.push(k)-1
    while (at) { const up = (at-1)>>1; if (full[heap[up]] <= full[k]) break; heap[at] = heap[up]; at = up }
    heap[at] = k
  }
  const take = () => {
    const top = heap[0], last = heap.pop()
    if (!heap.length) return top
    let at = 0
    for (;;) {
      let next = at*2+1
      if (next >= heap.length) break
      if (next+1 < heap.length && full[heap[next+1]] < full[heap[next]]) next++
      if (full[heap[next]] >= full[last]) break
      heap[at] = heap[next]; at = next
    }
    heap[at] = last
    return top
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const k = j*columns+i, x = west+(i+.5)*cell, z = north+(j+.5)*cell
    // The stream and the sea take all they are given.
    if (i && j && i < columns-1 && j < rows-1 && bank(x,z) > 0 && offshore(x,z) < 0) continue
    full[k] = land[k]
    put(k)
  }
  const around = [1,-1,columns,-columns,columns+1,columns-1,1-columns,-1-columns]
  let done = 0
  while (heap.length) {
    const k = take(), i = k%columns
    order[done++] = k
    for (const step of around) {
      const n = k+step
      if (n < 0 || n >= count || full[n] < Infinity || Math.abs(n%columns-i) > 1) continue
      full[n] = Math.max(land[n],full[k]+.00001)
      into[n] = k
      put(n)
    }
  }
  // Then let it run back down the way it was reached, gathering as it goes.
  const flow = new Float32Array(count).fill(1), data = new Uint8Array(count*4)
  for (let n = done-1; n >= 0; n--) if (into[order[n]] >= 0) flow[into[order[n]]] += flow[order[n]]
  // Each hollow fills from its own lowest place, however deep it is.
  const seen = new Uint8Array(count)
  for (let k = 0; k < count; k++) {
    if (seen[k] || full[k]-land[k] < .006) continue
    const hollow = [k]
    let most = 0
    seen[k] = 1
    for (const at of hollow) {
      most = Math.max(most,full[at]-land[at])
      for (const step of around.slice(0,4)) {
        const n = at+step
        if (n >= 0 && n < count && !seen[n] && full[n]-land[n] >= .006) { seen[n] = 1; hollow.push(n) }
      }
    }
    const worth = Math.min(1,(hollow.length-5)/14)*Math.min(1,most/.03)
    if (worth > 0) for (const at of hollow) data[at*4] = 255*worth*(full[at]-land[at])/most
  }
  for (let k = 0; k < count; k++) {
    data[k*4+1] = 255*Math.min(1,Math.log2(flow[k])/11)
    const to = into[k] < 0 ? k : into[k], dx = to%columns-k%columns, dz = Math.floor(to/columns)-Math.floor(k/columns), l = Math.hypot(dx,dz) || 1
    data[k*4+2] = 127.5+127.5*dx/l
    data[k*4+3] = 127.5+127.5*dz/l
  }
  const map = new THREE.DataTexture(data,columns,rows)
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  return {
    map,
    /* How deep in a hollow a spot is: 1 at the bottom of one, 0 on open ground. */
    hollow(x, z) {
      const i = Math.floor((x-west)/cell), j = Math.floor((z-north)/cell)
      return i < 0 || j < 0 || i >= columns || j >= rows ? 0 : data[(j*columns+i)*4]/255
    }
  }
}

export const runoffShader = `
  uniform sampler2D runoffMap;
  // x: how deep in a hollow, y: how much runs past, zw: which way.
  vec4 runoffAt(vec2 p) {
    vec4 r = textureLod(runoffMap,(p-vec2(${west}.,${north}.))/vec2(${wide}.,${long}.),0.);
    return vec4(r.xy,r.zw*2.-1.);
  }
`
