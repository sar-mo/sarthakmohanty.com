import * as THREE from 'three'
import { cells, skips, step, tiles } from './lie.js'
import { chart } from './chart.js'
import { surveyed } from './surveyed.js'
import { landMap } from '../shading/land.js'
import { near } from '../plants/near.js'
import { inside } from '../drawing/inside.js'
import { joined } from '../drawing/joined.js'
import { field as open } from '../drawing/stencil.js'
import { soilMaterial } from './soil.js'

/* The soil, the trail, scorch marks, and puddles. `first` is the first strip of it. */
export function ground(scene, burn, sky, shore, trail, drains, etched, first) {
  const slots = {...burn.uniforms,...sky,...shore,...near,...etched,wearMap:{value:trail.wear},runoffMap:{value:drains}}
  const laidWith = inside.wears(eyes => soilMaterial(open,slots,eyes))
  const cut = cutting(), all = []
  const lay = found => {
    const strip = []
    for (const tile of cut(found)) {
      const mesh = new THREE.Mesh(tile,laidWith)
      mesh.rotation.x = -Math.PI / 2
      mesh.updateMatrixWorld()
      // It never moves, so that need not be worked out again every frame.
      mesh.matrixAutoUpdate = false
      mesh.receiveShadow = true
      // Last of all that is solid, so that nothing is worked out for the ground under the grass.
      mesh.renderOrder = 1
      scene.add(mesh)
      const it = {mesh,tile,ball:tile.boundingSphere.clone().applyMatrix4(mesh.matrixWorld),many:tile.index.count/tiles}
      all.push(it)
      strip.push(it)
    }
    // Those beside each other, and as fine as each other, are drawn in one go.
    joined(scene,strip)
  }
  // The first strip gives the graphics card its shader to build. The rest are laid while it does, one at
  // a time, so the page never stops for them. Behind another tab each wait would be a whole second.
  lay(first)
  const breath = () => document.hidden || new Promise(done => setTimeout(done))
  const laid = (async () => {
    for (let v = 1; v < tiles; v++) {
      await breath()
      lay(await surveyed('strip'+v))
    }
    await breath()
    landMap.value = chart('land',cells,cells,THREE.RGFormat,THREE.HalfFloatType)
    await surveyed('land')
  })()
  let simple = false
  return {laid, soil:laidWith, fit(eye) {
    if (!eye && !simple) return
    simple = !!eye
    // Far off, a tile may be a little wrong, as long as it is by less than half a pixel.
    for (const it of all) {
      const {tile,ball} = it
      let shape = tile
      if (eye) {
        const away = ball.distanceToPoint(eye)
        if (away > 5) for (const {simple,off} of tile.userData.rougher) if (off < away*.0012) shape = simple
      }
      it.mesh.geometry = shape
      it.many = shape.index.count/tiles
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
/* Makes the tiles of a strip out of what lie.js has found. All of them share the order of their corners. */
function cutting() {
  const wide = step+1, index = []
  for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
    const a = j*wide+i, b = a+wide
    index.push(a,b,a+1,b,b+1,a+1)
  }
  // For as many of them in a row as there can be. Each starts with its own.
  const inRow = index => new THREE.BufferAttribute(Uint16Array.from({length:index.length*tiles},(_,i) => index[i%index.length]+Math.floor(i/index.length)*wide*wide),1)
  const shared = inRow(index), rougher = skips.map(skip => inRow(rough(step,skip)))
  return ({row,tiles}) => {
    const list = new THREE.InterleavedBuffer(row,6)
    return tiles.map(({start,ball:[x,y,z,r],off}) => {
      const tile = new THREE.BufferGeometry()
      tile.boundingSphere = new THREE.Sphere(new THREE.Vector3(x,y,z),r)
      tile.setAttribute('position',new THREE.InterleavedBufferAttribute(list,3,start))
      tile.setAttribute('normal',new THREE.InterleavedBufferAttribute(list,3,start+3))
      tile.setIndex(shared)
      tile.setDrawRange(0,index.length)
      // The same corners, fewer of them, and how far that is from the real thing.
      tile.userData.rougher = rougher.map((index, i) => {
        const simple = new THREE.BufferGeometry()
        simple.setAttribute('position',tile.attributes.position)
        simple.setAttribute('normal',tile.attributes.normal)
        simple.setIndex(index)
        simple.boundingSphere = tile.boundingSphere
        return {simple,off:off[i]}
      })
      return tile
    })
  }
}
