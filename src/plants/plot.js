import { height, ledgeFoot } from '../world/terrain.js'

/*
 * The lie of the old vegetable garden, shared by whoever lives there: the fence,
 * the rows, the scarecrow, the web, and the burrows in the bank to the north.
 */
export const plot = {x:17, z:7.4, wide:7.2, deep:4.8, turn:-.1}
const smooth = (a, b, x) => { x = Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x) }
const c = Math.cos(plot.turn), s = Math.sin(plot.turn)
// From along and across the plot to a place in the world.
export const inPlot = (u, v) => { const x = plot.x+u*c+v*s, z = plot.z-u*s+v*c; return {x,z,y:height(x,z)} }
// How far inside the fence a spot is. Negative is outside.
export const within = (x, z) => {
  const dx = x-plot.x, dz = z-plot.z, u = dx*c-dz*s, v = dx*s+dz*c
  return Math.min(plot.wide/2-Math.abs(u),plot.deep/2-Math.abs(v))
}
// Posts in order round the fence. Between a post with `open` and the next, the
// rails are gone: that is how everyone gets in.
const w = plot.wide/2, d = plot.deep/2
export const posts = [[-w,-d],[-w/3,-d],[w/3,-d,'open'],[w,-d],[w,0],[w,d],[w/3,d],[-w/3,d],[-w,d,'open'],[-w,0]]
  .map(([u,v,open]) => ({...inPlot(u,v),open:Boolean(open),tall:.95}))
// The spider's corner: the span nearest the viewer, in full sun.
export const webSpan = [posts[6],posts[7]]
// Grass keeps low on this side of it, or nobody would see the web. 0 to 1.
export function beforeWeb(x, z) {
  const from = inPlot(-w/3+.6,d), dx = x-from.x, dz = z-from.z, u = Math.abs(dx*c-dz*s), v = dx*s+dz*c
  return Math.max(0,Math.min(1,(1.2-u)*3))*Math.max(0,Math.min(1,(1.15-Math.abs(v-.55))*2.5))
}
export const scarecrow = inPlot(.9,-.5)
export const rows = [-1.5,-.5,.55,1.5].map(v => ({from:inPlot(-3,v),to:inPlot(3,v)}))
// Where the rabbits live: a ledge of rock north-east of the garden, with the
// lawn in front of it nibbled down to nothing. 1 in the middle, 0 outside.
export const lawn = {x:21.3, z:3.5, wide:3.7, deep:2.1}
export const cropped = (x, z) => {
  const a = Math.atan2(z-lawn.z,x-lawn.x), d = Math.hypot((x-lawn.x)/lawn.wide,(z-lawn.z)/lawn.deep)/(1+.09*Math.sin(a*3+1)+.06*Math.sin(a*5))
  return 1-smooth(.62,1.05,d)
}
// Ways into the warren, under the ledge.
export const burrows = [19.4,21.35,23.1].map(x => ({x,z:ledgeFoot(x)+.34})).map(at => ({...at,y:height(at.x,at.z)}))

// The rows were never straight. How far across the plot each one is, by how far
// along, and how much bare earth is left at a spot, from 0 to 1.
export const dugTo = .95
const beds = [-1.5,-.5,.55,1.5]
export const crook = (row, u) => beds[row]+.12*Math.sin(u*1.05+row*2.1)+.05*Math.sin(u*2.6+row)
export const inRow = (row, u, off = 0) => inPlot(u,crook(row,u)+off)
export function tilled(x, z) {
  const dx = x-plot.x, dz = z-plot.z
  if (Math.abs(dx) > 4.6 || Math.abs(dz) > 3.6) return 0
  const u = dx*c-dz*s, v = dx*s+dz*c
  let d = 9
  // The last row was never finished.
  for (let row = 0; row < 4; row++) d = Math.min(d,Math.abs(v-crook(row,u))+(row === 3 ? Math.max(0,u-dugTo) : 0))
  return (1-smooth(.26,.5,d))*(1-smooth(2.9,3.4,Math.abs(u)))
}
export const plotShader = `
  float tilledAt(vec2 p) {
    vec2 o = p-vec2(${plot.x.toFixed(2)},${plot.z.toFixed(2)});
    if (abs(o.x) > 4.6 || abs(o.y) > 3.6) return 0.;
    float u = o.x*${c.toFixed(5)}-o.y*${s.toFixed(5)}, v = o.x*${s.toFixed(5)}+o.y*${c.toFixed(5)};
    vec4 row = vec4(0.,1.,2.,3.);
    vec4 d = abs(v-(vec4(${beds.map(v => v.toFixed(2)).join(',')})+.12*sin(u*1.05+row*2.1)+.05*sin(u*2.6+row)));
    d.w += max(0.,u-${dugTo});
    return (1.-smoothstep(.26,.5,min(min(d.x,d.y),min(d.z,d.w))))*(1.-smoothstep(2.9,3.4,abs(u)));
  }
`
