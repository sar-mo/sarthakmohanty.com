import { smooth } from '../sums.js'
import { depthAt, pools, pond, run, stepped, wet as wetness } from './terrain.js'

export const columns = 104
export const rows = 68
// Half of what the world has. Waves this small would be gone before anyone saw them.
const gravity = 4.6
// Steps a second. The finest cells under the deepest water would bear half as many.
export const beat = 60
export const inside = (x,z,reach = 1.06) => wetness(x,z) < reach && !stepped(x,z)
// The puddles, then stretches of the stream: the pond, the ford, and between.
const sheet = (x,rx,rz) => ({x,z:run(x),rx,rz,stream:true,cell:.07})
export const waters = [
  ...pools.map(pool => ({...pool,cell:.045})),
  sheet(pond.x,pond.rx,pond.rz),
  sheet(-.2,3.3,2.1),
  sheet(-6.2,2.9,2.1),
  sheet(6.6,3.4,2.1),
  sheet(-17.4,3.64,2.4)
]

/* For each of those: how well it `keep`s what moves in it at every spot, how hard its surface is
   pulled flat there, and between what columns there is any water, row by row. */
export const basins = () => waters.map(pool => {
  const {cell} = pool, count = columns*rows
  // Deep in the middle; the edges soak waves up instead of bouncing them.
  const keep = new Float32Array(count), pull = new Float32Array(count)
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const x = (i+.5-columns/2)*cell, z = (j+.5-rows/2)*cell
    const q = pool.stream
      ? Math.max(stepped(x+pool.x,z+pool.z) ? 2 : 0,.96+(wetness(x+pool.x,z+pool.z)-1)*.7,Math.abs(x)/3.64*1.12)
      : Math.hypot(x/pool.rx,z/pool.rz)
    const edge = i && j && i < columns-1 && j < rows-1
    const deep = q < 1.3 ? depthAt(x+pool.x,z+pool.z) : 0
    pull[j*columns+i] = gravity*Math.max(.012,Math.min(.5,deep))/(cell*cell)/beat
    // A film of water holds on to its bed, and nothing travels far in it.
    keep[j*columns+i] = edge ? Math.exp(-(1+7*Math.exp(-deep/.035)+38*smooth(.9,1.22,q))/beat) : 0
  }
  // Most of the sheet is dry land. Only what lies between these, row by row, is worth a look.
  const first = new Uint8Array(rows).fill(columns), last = new Uint8Array(rows)
  for (let j = 1; j < rows-1; j++) for (let i = 1; i < columns-1; i++) if (keep[j*columns+i] > .8) { first[j] = Math.min(first[j],i); last[j] = i }
  return {keep,pull,first,last}
})
