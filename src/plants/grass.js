import * as THREE from 'three'
import { height, cairn, pools, bank, run, reclaimed, sand, verge, glade, shade } from '../world/terrain.js'
import { near } from './near.js'
import { inside } from '../drawing/inside.js'
import { burrows, beforeWeb, cropped, tilled, within } from './plot.js'
import { bladeMaterial } from './blades.js'

const half = 48
const blades = 9
// Beds run away from the camera, which always looks the same way, so a narrow
// screen takes in few that it only shows a part of.
const facing = Math.atan2(3,9)
const across = {x:Math.cos(facing), z:-Math.sin(facing)}, away = {x:Math.sin(facing), z:Math.cos(facing)}
const wide = 2.8, long = 6.5

/*
 * One tuft, drawn many times. The field is cut into beds so that only the
 * ones on screen are drawn, which pays for the extra density.
 */
export function grass(scene, burn, sky, obstacles, trail, coarse) {
  let seed = 721
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  // `joints` are how far up a blade bends, `slim` how narrow it is, and `loose` how far apart they stand.
  function tuft(blades, joints, slim, random, loose = 1) {
    const shape = {position:[], stem:[], broad:[], index:[]}
    for (let i = 0; i < blades; i++) {
      const angle = (i+random()*.8)*2*Math.PI/blades
      const dx = Math.cos(angle), dz = Math.sin(angle)
      const out = (.04+.2*Math.sqrt(random()))*loose
      const x = dx*out, z = dz*out
      const tall = .62+random()*.62
      const wide = tall*(.075+random()*.05)*slim
      const lean = tall*(.16+random()*.5)
      const luck = random()
      const first = shape.position.length/3
      // Tapering joints give each blade a curved silhouette.
      for (const t of joints) for (const side of t < 1 ? [-1,1] : [0]) {
        const w = wide*(1-t*(slim < 1 ? t*.7 : .55))*side
        shape.position.push(dx*lean*t*t-dz*w,t*tall*(1-.12*t),dz*lean*t*t+dx*w)
        shape.stem.push(x,z,luck,t)
        shape.broad.push(-dz*w,dx*w,side)
      }
      for (let k = first; k < first+joints.length*2-4; k += 2) shape.index.push(k,k+1,k+2,k+2,k+1,k+3)
      const last = first+joints.length*2-4
      shape.index.push(last,last+1,last+2)
    }
    const geometry = new THREE.BufferGeometry()
    for (const [name,wide] of [['position',3],['stem',4],['broad',3]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(shape[name],wide))
    return geometry.setIndex(shape.index)
  }
  let again = seed
  const plain = tuft(blades,[0,.52,1],1,random)
  // The same blades for far off, where each is a pixel wide: straight, and a little broader for it.
  const straight = tuft(blades,[0,1],1.3,() => (again = (Math.imul(again,1664525)+1013904223) >>> 0)/4294967296)
  // For between those, right in front of him.
  let own = 88
  const slender = tuft(15,[0,.3,.58,.82,1],.42,() => (own = own*16807%2147483647)/2147483647)

  const uniforms = {
    ...burn.uniforms, ...sky, ...near,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    density:{value:1}, sparse:{value:0}, time:{value:0}, trailMap:{value:trail.map}, wearMap:{value:trail.wear}
  }
  // The fine ones are slender, for in between.
  const material = inside.wears(bladeMaterial(uniforms)), fine = inside.wears(bladeMaterial(uniforms,true),true)

  // Sow a jittered grid, thinner on phones.
  const step = coarse ? .4 : .33
  const plots = new Map()
  const rocks = obstacles.filter(o => o.radius > 1.26).map(o =>
    ({x:o.center.x,z:o.center.z,r2:((o.radius-1.26)*.72)**2}))
  function onRock(x,z) {
    for (const rock of rocks) if ((rock.x-x)**2+(rock.z-z)**2 < rock.r2) return true
    return false
  }
  let tufts = 0
  for (let gx = -half; gx < half; gx += step) for (let gz = -half; gz < half; gz += step) {
    const x = Math.min(half-.01,gx+random()*step*1.1)
    const z = Math.min(half-.01,gz+random()*step*1.1)
    const a = random(), b = random()
    // Thick outside the trail, straggling at its edge, and in places creeping
    // right across it.
    const edge = verge(x,z)
    const taken = reclaimed(x,z)
    const cover = Math.max(THREE.MathUtils.smoothstep(edge,-.55,.4),taken*.75,.035)
    const short = glade(x,z)
    const under = shade(x,z)
    if (random() > cover*(1-.3*short)*(1-.8*under)) continue
    // It thins out into the sand, with a few tufts further down than the rest.
    const dry = sand(x,z)
    if (dry > .02 && (dry > .93 || b < dry*1.15)) continue
    const bare = Math.hypot(x-cairn.x,z-cairn.z)
    if (bare < .75 || random() > bare-.55) continue
    if (onRock(x,z)) continue
    if (bank(x,z) < .06) continue
    // Worn bare on the doorstep of a burrow.
    if (burrows.some(hole => Math.hypot((x-hole.x)/.42,(z-hole.z-.28)/.55) < 1)) continue
    if (pools.some(pool => ((x-pool.x)/pool.rx)**2+((z-pool.z)/pool.rz)**2 < 1.15**2)) continue
    const broad = .5+.28*Math.sin(x*.55+z*.31+1.2)+.22*Math.sin(z*.73-x*.4)
    const small = .5+.25*Math.sin(x*1.3+z)+.25*Math.cos(z*1.8-x)
    const lush = broad*.55+small*.45
    // Low beside the stream, and lowest on the near side, or it would hide it.
    const e = bank(x,z), lowly = z > run(x) ? 1-.66*(1-THREE.MathUtils.smoothstep(e,.3,3)) : 1-.4*(1-THREE.MathUtils.smoothstep(e,.1,1.2))
    const size = (.27+.36*lush+.15*b)*THREE.MathUtils.clamp(.5+edge*.6,.3+.14*taken,1)*(1-.45*short)*(1-.42*under)*(1-.35*dry)*(1-.42*THREE.MathUtils.smoothstep(within(x,z),-1.5,.2))*(1-.6*beforeWeb(x,z))*lowly*(1-.55*Math.exp(-(((x+6.6)/1.9)**2))*(z > run(x) ? 1-THREE.MathUtils.smoothstep(e,.8,2.4) : 0))*(1-.72*cropped(x,z))
    // The old garden keeps some of its earth clear, and is thin between the rows.
    const garden = within(x,z), dug = garden > 0 ? tilled(x,z) : 0
    if (garden > .15 && a*7.3%1 < Math.max(.3,dug*.93)) continue
    const y = height(x,z)
    const column = Math.floor((x*across.x+z*across.z)/wide), row = Math.floor((x*away.x+z*away.z)/long)
    const key = column+','+row
    let plot = plots.get(key)
    if (!plot) plots.set(key,plot = {spot:[],trait:[],low:99,high:-99,size:0,column,row})
    plot.spot.push(x,y,z,size)
    plot.trait.push(a*2*Math.PI,THREE.MathUtils.clamp(1.05-broad*1.05+(b-.5)*.35+.6*dry,0,1),(height(x+.1,z)-y)*10,(height(x,z+.1)-y)*10)
    plot.low = Math.min(plot.low,y)
    plot.high = Math.max(plot.high,y)
    plot.size = Math.max(plot.size,size)
    tufts++
  }
  const fields = []
  // How many of a bed's tufts are worth drawing at all.
  const count = (full, share) => Math.ceil(full*Math.min(1,Math.min(uniforms.density.value,share)+.15))
  // All of them lie in one buffer, bed after bed and column after column, so that beds that
  // follow each other can be drawn in one go.
  const all = new THREE.InstancedInterleavedBuffer(new Float32Array(tufts*9),9), of = (size, at, list = all) => new THREE.InterleavedBufferAttribute(list,size,at)
  let laid = 0
  plots.forEach(plot => {
    // Shuffled, so drawing only some of them thins the field evenly.
    for (let a = plot.spot.length/4-1; a > 0; a--) {
      const b = Math.floor(random()*(a+1))
      for (const list of [plot.spot,plot.trait]) for (let k = 0; k < 4; k++) {
        [list[a*4+k],list[b*4+k]] = [list[b*4+k],list[a*4+k]]
      }
    }
    const geometry = new THREE.InstancedBufferGeometry()
    for (const [name,list] of Object.entries(plain.attributes)) geometry.setAttribute(name,list)
    geometry.setIndex(plain.index)
    const amount = plot.spot.length/4
    plot.fill = () => {
      const from = plot.from = laid*9
      for (let i = 0; i < amount; i++) all.array.set([...plot.spot.slice(i*4,i*4+4),...plot.trait.slice(i*4,i*4+4),i/amount],from+i*9)
      for (const shape of [geometry,between,distant]) for (const [name,size,at] of [['spot',4,0],['trait',4,4],['rank',1,8]]) shape.setAttribute(name,of(size,from+at))
      laid += amount
    }
    geometry.instanceCount = amount
    const u = (plot.column+.5)*wide, v = (plot.row+.5)*long
    const center = new THREE.Vector3(u*across.x+v*away.x,(plot.low+plot.high)/2,u*across.z+v*away.z)
    const mesh = new THREE.Mesh(geometry,material)
    geometry.boundingSphere = new THREE.Sphere(center,Math.hypot(wide/2,long/2,(plot.high-plot.low)/2)+4)
    const between = new THREE.InstancedBufferGeometry()
    for (const [name,list] of Object.entries(slender.attributes)) between.setAttribute(name,list)
    between.setIndex(slender.index)
    between.instanceCount = amount
    between.boundingSphere = geometry.boundingSphere
    const thicket = new THREE.Mesh(between,fine)
    thicket.matrixAutoUpdate = thicket.visible = false
    inside.brings(scene,thicket)
    const distant = new THREE.InstancedBufferGeometry()
    for (const [name,list] of Object.entries(straight.attributes)) distant.setAttribute(name,list)
    distant.setIndex(straight.index)
    distant.instanceCount = amount
    distant.boundingSphere = geometry.boundingSphere
    fields.push({plot,mesh,thicket,geometry,distant,full:amount,center,rise:(plot.high-plot.low)/2,size:plot.size})
    // It never moves, so its place is not worked out again every frame.
    mesh.matrixAutoUpdate = false
    scene.add(mesh)
  })
  fields.sort((a,b) => a.plot.column-b.plot.column || a.plot.row-b.plot.row)
  for (const {plot} of fields) plot.fill()
  // Beds that follow each other, are drawn whole and have the same blades, go with the first.
  // In the water only those near him are, each by itself.
  function join(camera) {
    let first = null, plain = false
    for (const {mesh,distant,full} of fields) {
      const {geometry} = mesh, far = geometry === distant, amount = geometry.instanceCount
      if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
      if (first && far === plain) { first.instanceCount += amount; mesh.visible = false }
      else { first = geometry; plain = far }
      if (amount < full) first = null
    }
  }
  // Far off only some of each bed is drawn, so there they cannot go together as they lie. For whoever
  // looks out over the field they lie in a second list, three beds side by side at a time, and of
  // those three first what is drawn from furthest away. Made the first time somebody does.
  let clumps = null
  function clump() {
    const list = new THREE.InstancedInterleavedBuffer(new Float32Array(tufts*9),9), sets = new Map()
    for (const field of fields) {
      const {column,row} = field.plot, key = Math.floor(column/3)+','+row
      if (!sets.has(key)) sets.set(key,[])
      sets.get(key).push(field)
    }
    let end = 0
    return [...sets.values()].filter(beds => beds.length > 1).map(beds => {
      const geometry = new THREE.InstancedBufferGeometry(), first = end, bounds = geometry.boundingSphere = new THREE.Sphere()
      const order = beds.flatMap(({plot,full}) => Array.from({length:full},(_,i) => ({at:plot.from+i*9,rank:i/full}))).sort((a,b) => a.rank-b.rank)
      for (const {at} of order) { list.array.set(all.array.subarray(at,at+9),end); end += 9 }
      for (const [name,part] of Object.entries(straight.attributes)) geometry.setAttribute(name,part)
      geometry.setIndex(straight.index)
      for (const [name,size,at] of [['spot',4,0],['trait',4,4],['rank',1,8]]) geometry.setAttribute(name,of(size,first+at,list))
      for (const bed of beds) bounds.union(bed.geometry.boundingSphere)
      const mesh = new THREE.Mesh(geometry,material)
      mesh.matrixAutoUpdate = false
      scene.add(mesh)
      return {mesh,beds,full:order.length}
    })
  }
  // A bed is far longer than it is wide, so its round bounds would let in many
  // that are out of the picture. Compare its real shape with the frame instead.
  const right = new THREE.Vector3(), up = new THREE.Vector3(), ahead = new THREE.Vector3(), from = new THREE.Vector3()
  // All beds run the same way. Project their common footprint just once
  // on each axis, then allow for the height and lean of each bed.
  const horizontal = {axis:right}, vertical = {axis:up}
  function frame(edge, min, max, zoom, lean) {
    const {axis} = edge
    const w = Math.abs(axis.x*across.x+axis.z*across.z)
    const l = Math.abs(axis.x*away.x+axis.z*away.z)
    edge.room = (wide/2+.25)*w+(long/2+.25)*l
    edge.slope = Math.abs(axis.y)
    edge.below = lean*(w+l)-2.4*Math.min(0,axis.y)
    edge.above = lean*(w+l)+2.4*Math.max(0,axis.y)
    edge.low = min/zoom+from.dot(axis)
    edge.high = max/zoom+from.dot(axis)
  }
  function sees(edge, {center,rise,size}) {
    const at = center.dot(edge.axis), half = edge.room+rise*edge.slope
    return at+half+size*edge.above > edge.low && at-half-size*edge.below < edge.high
  }
  // The same for somebody who stands in it, whose picture gets wider with distance.
  const sides = new THREE.Frustum(), seen = new THREE.Matrix4(), rooms = [0,0,0,0], slopes = [0,0,0,0], leans = [0,0,0,0]
  function framed({center,rise,size}) {
    for (let i = 0; i < 4; i++) if (sides.planes[i].distanceToPoint(center)+rooms[i]+rise*slopes[i]+size*leans[i] < 0) return false
    return true
  }
  const before = scene.onBeforeRender
  scene.onBeforeRender = (renderer, _, camera) => {
    before(renderer,_,camera)
    // The pass for his reflection alone has no grass.
    if (!camera.layers.isEnabled(0) && !camera.layers.isEnabled(2)) return
    from.setFromMatrixPosition(camera.matrixWorld)
    // three looks at each of them once more by its round bounds. That has to be known before any
    // are joined, or the first of a row could take the others with it.
    sides.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    if (!camera.isPerspectiveCamera) {
      camera.matrixWorld.extractBasis(right,up,ahead)
      const {gust,blastAge} = uniforms
      const lean = 1.8+1.7*gust.value.w+2.2*Math.exp(-2.6*blastAge.value)
      frame(horizontal,camera.left,camera.right,camera.zoom,lean)
      frame(vertical,camera.bottom,camera.top,camera.zoom,lean)
      uniforms.sparse.value = 0
      for (const field of fields) {
        const {mesh,geometry,thicket,full} = field
        thicket.visible = false
        if (!(mesh.visible = !mesh.frustumCulled || sees(horizontal,field) && sees(vertical,field) && sides.intersectsSphere(geometry.boundingSphere))) continue
        mesh.geometry = geometry
        geometry.instanceCount = count(full,1)
      }
      if (clumps) for (const {mesh} of clumps) mesh.visible = false
      join(camera)
      return
    }
    const sparse = uniforms.sparse.value = .25
    // Only the four sides: nothing stands behind him that is between all of them, and a mirror
    // has bent the other two.
    for (let i = 0; i < 4; i++) {
      const {x,y,z} = sides.planes[i].normal
      const w = Math.abs(x*across.x+z*across.z), l = Math.abs(x*away.x+z*away.z)
      rooms[i] = (wide/2+.25)*w+(long/2+.25)*l
      slopes[i] = Math.abs(y)
      leans[i] = (1.8+1.7*uniforms.gust.value.w+2.2*Math.exp(-2.6*uniforms.blastAge.value))*(w+l)+2.4*Math.max(0,y)
    }
    // Fewer and fewer of them the further away.
    const share = off => THREE.MathUtils.lerp(1,sparse,THREE.MathUtils.smoothstep(off,9,34))
    const eye = near.lensAt.value, eyed = near.lensTo.value.z > .5
    for (const field of fields) {
      const {mesh,thicket,geometry,distant,full,center} = field
      const dx = center.x-from.x, dz = center.z-from.z
      const off = field.off = Math.sqrt(dx*dx+dz*dz)-long/2-wide/2
      thicket.visible = false
      if (!(mesh.visible = !mesh.frustumCulled || framed(field) && sides.intersectsSphere(geometry.boundingSphere))) continue
      mesh.geometry = off > 15 ? distant : geometry
      mesh.geometry.instanceCount = count(full,share(off))
      // Even in a reflection the fine blades fade by distance to his real eye.
      // The closest root can lie .24 m beyond the edge of this bed.
      if (!eyed || off >= 9) continue
      const x = center.x-eye.x, z = center.z-eye.z
      const u = Math.max(0,Math.abs(x*across.x+z*across.z)-wide/2)
      const v = Math.max(0,Math.abs(x*away.x+z*away.z)-long/2)
      thicket.visible = u*u+v*v < 9.25**2
    }
    for (const {mesh,beds,full} of clumps ??= clump()) {
      let many = 0, closest = Infinity
      for (const bed of beds) { if (bed.mesh.visible) many++; closest = Math.min(closest,bed.off) }
      if (!(mesh.visible = many > 1 && closest > 15)) continue
      for (const bed of beds) bed.mesh.visible = false
      mesh.geometry.instanceCount = Math.min(full,count(full,share(closest))+beds.length)
    }
    join(camera)
  }
  return {
    tufts, tuft, material, density:uniforms.density,
    thin(share) {
      if (share === uniforms.density.value) return
      uniforms.density.value = share
      for (const {geometry,thicket,full} of fields) geometry.instanceCount = thicket.geometry.instanceCount = count(full,1)
    },
    update(time) {
      uniforms.time.value = time
    }
  }
}
