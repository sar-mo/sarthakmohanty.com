import { DataUtils } from 'three'
import { fresh, height, offshore } from './terrain.js'

/*
 * How the ground lies: one surface with so many corners each way, so far apart, and how far its edge is
 * from the middle. It is cut into tiles, so that only the ones in view are drawn.
 */
export const cells = 561, apart = .2, edge = 56
// How many tiles there are in a strip, and how many squares there are along the side of each.
export const tiles = 14, step = (cells-1)/tiles
// A tile may have only every so many of its corners inside.
export const skips = [2,4,8]

/* The most that such a tile is too high or too low anywhere. */
function amiss(place, wide, skip) {
  let most = 0
  for (let j = 0; j < wide-1; j += skip) for (let i = 0; i < wide-1; i += skip) {
    const tall = (u, v) => place[((j+v)*wide+i+u)*3+2]
    const a = tall(0,0), b = tall(0,skip), c = tall(skip,0), d = tall(skip,skip)
    for (let v = 0; v <= skip; v++) for (let u = 0; u <= skip; u++) {
      const s = u/skip, t = v/skip
      most = Math.max(most,Math.abs(tall(u,v)-(s+t < 1 ? a+(c-a)*s+(b-a)*t : d+(b-d)*(1-s)+(c-d)*(1-t))))
    }
  }
  return most
}

/* What a ball around all of its corners would be, as three has it. */
function around(place) {
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity]
  for (let i = 0; i < place.length; i++) {
    min[i%3] = Math.min(min[i%3],place[i])
    max[i%3] = Math.max(max[i%3],place[i])
  }
  const [x,y,z] = min.map((low, i) => (low+max[i])*.5)
  let far = 0
  for (let i = 0; i < place.length; i += 3) {
    const dx = x-place[i], dy = y-place[i+1], dz = z-place[i+2]
    far = Math.max(far,dx*dx+dy*dy+dz*dz)
  }
  return [x,y,z,Math.sqrt(far)]
}

/* Yields the tiles a strip at a time, from north to south, and at last how high the land is everywhere. */
export function* lie() {
  const side = cells, squares = side-1, wide = step+1
  // In the plane's own terms: x east, y north, and z up.
  const spots = Float32Array.from({length:side},(_,i) => i*apart-edge)
  // Whatever is drawn that has to know how high it is somewhere looks here: the ground, and the top of any water.
  const {toHalfFloat} = DataUtils, land = new Uint16Array(side*side*2)
  const tall = new Float32Array(side*side), normal = new Float32Array(side*side*3)
  // What three's computeVertexNormals does, without a call for every number.
  function face(a, b, c, x, y, z) {
    normal[a] += x; normal[a+1] += y; normal[a+2] += z
    normal[b] += x; normal[b+1] += y; normal[b+2] += z
    normal[c] += x; normal[c+1] += y; normal[c+2] += z
  }
  let known = 0, sloped = 0
  for (let v = 0; v < tiles; v++) {
    const from = v*step, to = from+step
    // Slopes along the strip's last row need one more row beyond it.
    for (const last = Math.min(squares,to+1); known <= last; known++) {
      const z = spots[known]
      for (let i = 0; i < side; i++) {
        const at = known*side+i, y = tall[at] = height(spots[i],z)
        land[at*2] = toHalfFloat(y)
        land[at*2+1] = toHalfFloat(Math.max(y,fresh(spots[i],z)))
      }
    }
    for (const last = Math.min(squares,to+1); sloped < last; sloped++) {
      const deep = spots[sloped+1]-spots[sloped]
      for (let i = 0; i < squares; i++) {
        const a = sloped*side+i, b = a+side, over = spots[i+1]-spots[i]
        const ha = tall[a], hb = tall[b], hc = tall[b+1], hd = tall[a+1]
        face(a*3,b*3,a*3+3,deep*(ha-hd),over*(hb-ha),over*deep)
        face(b*3,b*3+3,a*3+3,deep*(hb-hc),over*(hc-hd),over*deep)
      }
    }
    const strip = [], own = wide*wide*6, row = new Float32Array(own*tiles)
    for (let u = 0; u < tiles; u++) {
      // Far enough out the sea hides the bottom completely. The easternmost
      // vertex is closest to shore on each row.
      let near = Infinity
      for (let j = from; j <= to; j++) near = Math.min(near,offshore(spots[(u+1)*step],spots[j]))
      if (near > 17) continue
      const place = new Float32Array(wide*wide*3), start = strip.length*own
      for (let j = 0, k = 0, put = start; j < wide; j++) for (let i = 0; i < wide; i++, k += 3, put += 6) {
        const at = (from+j)*side+u*step+i
        row[put] = place[k] = spots[u*step+i]
        row[put+1] = place[k+1] = -spots[from+j]
        row[put+2] = place[k+2] = tall[at]
        const x = normal[at*3], y = normal[at*3+1], z = normal[at*3+2]
        const size = 1/Math.sqrt(x*x+y*y+z*z)
        row[put+3] = x*size
        row[put+4] = y*size
        row[put+5] = z*size
      }
      strip.push({start,ball:around(place),off:skips.map(skip => amiss(place,wide,skip))})
    }
    yield ['strip'+v,{row,tiles:strip}]
  }
  yield ['land',land]
}
