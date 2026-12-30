import * as THREE from 'three'
import { fresh, height, offshore } from './terrain.js'
import { apart, cells as side, edge, landMap } from '../shading/land.js'
import { near } from '../plants/near.js'
import { inside } from '../drawing/inside.js'
import { foam } from './foam.js'
import { field as open } from '../drawing/stencil.js'
import { soilMaterial } from './soil.js'

// How many tiles there are in a strip.
const tiles = 14

/* The soil, the trail, scorch marks, and puddles. */
export function ground(scene, burn, sky, shore, trail, drains, etched) {
  const slots = {...burn.uniforms,...sky,...shore,...near,...foam.uniforms,...etched,wearMap:{value:trail.wear},runoffMap:{value:drains.map}}
  const laidWith = inside.wears(eyes => foam.wears(soilMaterial(open,slots,eyes)))
  const laying = lie(), all = [], strips = []
  const lay = () => {
    const {value, done} = laying.next(), strip = []
    if (value) strips.push(strip)
    for (const tile of value ?? []) {
      const mesh = new THREE.Mesh(tile,laidWith)
      mesh.rotation.x = -Math.PI / 2
      mesh.updateMatrixWorld()
      // It never moves, so that need not be worked out again every frame.
      mesh.matrixAutoUpdate = false
      mesh.receiveShadow = true
      // Last of all that is solid, so that nothing is worked out for the ground under the grass.
      mesh.renderOrder = 1
      scene.add(mesh)
      const it = {mesh,tile,center:tile.boundingSphere.center.clone().applyMatrix4(mesh.matrixWorld),radius:tile.boundingSphere.radius}
      all.push(it)
      strip.push(it)
    }
    return done
  }
  // Tiles beside each other that are in the picture, and as fine as each other, are drawn in one go,
  // with the first of them.
  const sides = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere()
  scene.onBeforeRender = (renderer, _, camera) => {
    sides.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    for (const strip of strips) {
      let first = null
      for (const {mesh,center,radius} of strip) {
        const {geometry} = mesh, each = geometry.index.count/tiles
        ball.center.copy(center)
        ball.radius = radius
        mesh.visible = !mesh.frustumCulled || sides.intersectsSphere(ball)
        if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
        if (first?.index === geometry.index) { first.drawRange.count += each; mesh.visible = false }
        else { first = geometry; first.drawRange.count = each }
      }
    }
  }
  // The first strip gives the graphics card its shader to build. The rest are
  // laid while it does, one at a time, so the page never stops for them.
  lay()
  const laid = new Promise(done => {
    const next = () => {
      let over = lay()
      // Behind another tab each wait would be a whole second.
      while (!over && document.hidden) over = lay()
      over ? done() : setTimeout(next)
    }
    setTimeout(next)
  })
  let simple = false
  return {laid, soil:laidWith, fit(eye) {
    if (!eye && !simple) return
    simple = !!eye
    // Far off, a tile may be a little wrong, as long as it is by less than half a pixel.
    for (const {mesh,tile,center,radius} of all) {
      let shape = tile
      if (eye) {
        const away = center.distanceTo(eye)-radius
        if (away > 5) for (const {simple,off} of tile.userData.rougher) if (off < away*.0012) shape = simple
      }
      mesh.geometry = shape
    }
  }}
}

/* A tile with only every so many of its corners inside, and all of them along its edge, so that it
   meets its neighbours whatever is done to them. */
function rough(step, skip) {
  const wide = step+1, index = [], at = (i, j) => j*wide+i
  for (let j = skip; j < step-skip; j += skip) for (let i = skip; i < step-skip; i += skip) {
    const a = at(i,j), b = at(i,j+skip), c = at(i+skip,j), d = at(i+skip,j+skip)
    index.push(a,b,c,b,d,c)
  }
  // Each side the same way, turned a quarter: along the edge, and `skip` further in.
  const turns = [(s,t) => at(s,t),(s,t) => at(step-t,s),(s,t) => at(step-s,step-t),(s,t) => at(t,step-s)]
  for (const turn of turns) for (let s = 0; s < step; s += skip) {
    const inner = Math.min(step-skip,Math.max(skip,s)), next = Math.min(step-skip,Math.max(skip,s+skip)), half = skip/2
    for (let k = 0; k < skip; k++) index.push(turn(s+k,0),turn(k < half ? inner : next,skip),turn(s+k+1,0))
    if (inner !== next) index.push(turn(s+half,0),turn(inner,skip),turn(next,skip))
  }
  return index
}
/* The most that such a tile is too high or too low anywhere. */
function amiss(place, wide, skip) {
  let most = 0
  for (let j = 0; j < wide-1; j += skip) for (let i = 0; i < wide-1; i += skip) {
    const tall = (u, v) => place[((j+v)*wide+i+u)*3+2], a = tall(0,0), b = tall(0,skip), c = tall(skip,0), d = tall(skip,skip)
    for (let v = 0; v <= skip; v++) for (let u = 0; u <= skip; u++) {
      const s = u/skip, t = v/skip
      most = Math.max(most,Math.abs(tall(u,v)-(s+t < 1 ? a+(c-a)*s+(b-a)*t : d+(b-d)*(1-s)+(c-d)*(1-t))))
    }
  }
  return most
}

/* One surface, cut into tiles so that only the ones in view are drawn. Yields
   them a strip at a time, from north to south. */
export function* lie() {
  const cells = side-1, step = cells/tiles, wide = step+1
  // In the plane's own terms: x east, y north, and z up.
  const spots = Float32Array.from({length:side},(_,i) => i*apart-edge)
  // Whatever is drawn that has to know how high it is somewhere looks here: the ground, and the top of any water.
  const {toHalfFloat} = THREE.DataUtils, land = new Uint16Array(side*side*2)
  const tall = new Float32Array(side*side), normal = new Float32Array(side*side*3)
  const index = []
  for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
    const a = j*wide+i, b = a+wide
    index.push(a,b,a+1,b,b+1,a+1)
  }
  // For as many of them in a row as there can be. Each starts with its own.
  const inRow = index => new THREE.BufferAttribute(Uint16Array.from({length:index.length*tiles},(_,i) => index[i%index.length]+Math.floor(i/index.length)*wide*wide),1)
  const shared = inRow(index), rougher = [2,4,8].map(skip => ({skip,index:inRow(rough(step,skip))}))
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
    for (const last = Math.min(cells,to+1); known <= last; known++) {
      const z = spots[known]
      for (let i = 0; i < side; i++) {
        const at = known*side+i, y = tall[at] = height(spots[i],z)
        land[at*2] = toHalfFloat(y)
        land[at*2+1] = toHalfFloat(Math.max(y,fresh(spots[i],z)))
      }
    }
    for (const last = Math.min(cells,to+1); sloped < last; sloped++) {
      const deep = spots[sloped+1]-spots[sloped]
      for (let i = 0; i < cells; i++) {
        const a = sloped*side+i, b = a+side, over = spots[i+1]-spots[i]
        const ha = tall[a], hb = tall[b], hc = tall[b+1], hd = tall[a+1]
        face(a*3,b*3,a*3+3,deep*(ha-hd),over*(hb-ha),over*deep)
        face(b*3,b*3+3,a*3+3,deep*(hb-hc),over*(hc-hd),over*deep)
      }
    }
    const strip = [], own = wide*wide*6, row = new THREE.InterleavedBuffer(new Float32Array(own*tiles),6)
    for (let u = 0; u < tiles; u++) {
      // Far enough out the sea hides the bottom completely. The easternmost
      // vertex is closest to shore on each row.
      let near = Infinity
      for (let j = from; j <= to; j++) near = Math.min(near,offshore(spots[(u+1)*step],spots[j]))
      if (near > 17) continue
      const place = new Float32Array(wide*wide*3), up = new Float32Array(wide*wide*3)
      for (let j = 0, k = 0; j < wide; j++) for (let i = 0; i < wide; i++, k += 3) {
        const at = (from+j)*side+u*step+i
        place[k] = spots[u*step+i]
        place[k+1] = -spots[from+j]
        place[k+2] = tall[at]
        const x = normal[at*3], y = normal[at*3+1], z = normal[at*3+2]
        const size = 1/Math.sqrt(x*x+y*y+z*z)
        up[k] = x*size
        up[k+1] = y*size
        up[k+2] = z*size
      }
      const tile = new THREE.BufferGeometry(), start = strip.length*own
      for (let k = 0; k < wide*wide; k++) for (let n = 0; n < 3; n++) {
        row.array[start+k*6+n] = place[k*3+n]
        row.array[start+k*6+3+n] = up[k*3+n]
      }
      tile.setAttribute('position',new THREE.BufferAttribute(place,3))
      tile.computeBoundingSphere()
      tile.setAttribute('position',new THREE.InterleavedBufferAttribute(row,3,start))
      tile.setAttribute('normal',new THREE.InterleavedBufferAttribute(row,3,start+3))
      tile.setIndex(shared)
      tile.setDrawRange(0,index.length)
      // The same corners, fewer of them, and how far that is from the real thing.
      tile.userData.rougher = rougher.map(({skip,index}) => {
        const simple = new THREE.BufferGeometry()
        simple.setAttribute('position',tile.attributes.position)
        simple.setAttribute('normal',tile.attributes.normal)
        simple.setIndex(index)
        simple.boundingSphere = tile.boundingSphere
        return {simple,off:amiss(place,wide,skip)}
      })
      strip.push(tile)
    }
    yield strip
  }
  const map = landMap.value = new THREE.DataTexture(land,side,side,THREE.RGFormat,THREE.HalfFloatType)
  map.minFilter = map.magFilter = THREE.LinearFilter
  map.needsUpdate = true
}
