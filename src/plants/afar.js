import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'
import { rows } from '../drawing/rows.js'
import { offshore, bank, sand, verge } from '../world/terrain.js'
import { cobble } from './boulders.js'

/*
 * What grows on the land past the edge, where nobody can go: the meadow, getting thinner until the
 * ground is only painted like it, a few copses, stones and flowers. All of it is drawn in two or
 * three goes. It lies in slices round the world, from the sea in the north round to the sea in the
 * south, so that those in the picture always follow each other.
 */
const slices = 16
const sliceOf = (x, z) => Math.min(slices-1,Math.floor((Math.atan2(z,x)/Math.PI+1)/2*slices))
const smooth = THREE.MathUtils.smoothstep

// Where trees stand, how many, how far apart, and what kind: broad ones or slender ones.
const copses = [
  [15,-67,1,0,0],[33,-93,6,8,0],[25,-80,3,3,1],[61,-71,4,6,0],[84,-26,5,7,0],[63,-35,1,0,0],
  [94,-5,3,5,0],[73,27,2,3,1],[86,43,5,7,0],[61,64,3,5,0],[40,88,5,7,0],[17,66,1,0,0],[-7,74,3,3,1],[-4,99,3,6,0]
]
// Stones, and patches of flowers: where, how many, and how far they are spread.
const stones = [[9,-61,3,2],[39,-62,4,3],[62,-19,3,2],[80,-37,4,4],[66,18,3,2.4],[79,40,3,3],[52,58,4,3],[27,77,4,3],[-9,61,3,2],[-3,-69,2,2]]
const patches = [[13,-54,60,4,0],[36,-55,50,4,2],[57,-41,70,5,1],[60,-13,50,4,0],[58,2,40,3,2],[59,22,70,5,1],[54,47,60,4,0],[31,57,60,4,2],[12,60,60,5,1],[-9,54,40,3,0],[50,-20,40,3,2],[51,31,40,3,0]]
const petals = ['#fbf0cf','#f4b94e','#e98468']

export function afar(land, lie, lawn, coarse) {
  let seed = 5113
  const random = () => (seed = seed*16807%2147483647)/2147483647
  const span = (a, b) => a+(b-a)*random()
  // Somewhere around a spot, thickest in the middle of it.
  const around = (x, z, wide) => { const a = random()*6.283, r = wide*Math.sqrt(random())*(.5+.5*random()); return [x+Math.cos(a)*r,z+Math.sin(a)*r] }

  /* ---- Trees, stones and flowers: one list of flat faces ---- */
  const shapes = Array.from({length:slices}, () => ({position:[],color:[]}))
  const tint = new THREE.Color(), dark = new THREE.Color(), light = new THREE.Color()
  const p = new THREE.Vector3(), side = new THREE.Vector3(), over = new THREE.Vector3(), up = new THREE.Vector3(0,1,0)
  let into = shapes[0]
  const corner = (x, y, z, {r,g,b}, much = 1) => { into.position.push(x,y,z); into.color.push(r*much,g*much,b*much) }
  const ball = new THREE.IcosahedronGeometry(1,0).attributes.position

  /* A cushion of leaves: a dark heart, and all over it sprigs, each one facet, the way the oak has them. */
  function cushion([x,y,z], wide, tall, color, sprigs) {
    const turn = random()*6
    tint.set(color).multiplyScalar(span(1.08,1.28))
    for (let i = 0; i < ball.count; i++) {
      p.fromBufferAttribute(ball,i).applyAxisAngle(up,turn)
      corner(x+p.x*wide*.88,y+p.y*tall*.88,z+p.z*wide*.88,tint,.5+.25*smooth(p.y,-.7,.8))
    }
    for (let i = 0; i < sprigs; i++) {
      const a = (i+random())*2.4, high = 1-1.75*(i+.5)/sprigs, out = Math.sqrt(1-high*high), size = wide*span(.24,.4), far = span(.82,1.06)
      p.set(Math.cos(a)*out,high,Math.sin(a)*out)
      // Lying along the outside of it, more or less, each tipped its own way.
      side.set(-Math.sin(a),span(-.5,.5),Math.cos(a)).normalize()
      over.copy(p).multiplyScalar(span(-.2,.55)).cross(side).add(side.clone().cross(p)).normalize()
      const cx = x+p.x*wide*far, cy = y+p.y*tall*far, cz = z+p.z*wide*far, much = span(.82,1.16)*(.66+.34*smooth(high,-.6,.5)), spin = random()*6.283
      for (let k = 0; k < 3; k++) {
        const u = Math.cos(spin+k*2.094)*size, v = Math.sin(spin+k*2.094)*size
        corner(cx+side.x*u+over.x*v,cy+side.y*u+over.y*v,cz+side.z*u+over.z*v,tint,much)
      }
    }
  }
  function limb(a, b, wide, end, color) {
    tint.set(color)
    const at = (from, r, k) => [from[0]+Math.cos(k*2.094)*r,from[1],from[2]+Math.sin(k*2.094)*r]
    for (let k = 0; k < 3; k++) {
      const [c,d,e,f] = [at(a,wide,k),at(a,wide,k+1),at(b,end,k),at(b,end,k+1)], much = 1+.12*(k-1)
      for (const q of [c,e,d,d,e,f]) corner(...q,tint,much)
    }
  }
  const greens = ['#7f9440','#8c9c48','#6f8a3c','#99a052'], golds = ['#c79a45','#b9793a','#c3a550']
  function broad(x, y, z, size) {
    const tone = random() < .3 ? golds : greens, turn = random()*6.283, base = greens[Math.floor(random()*4)]
    const lean = span(-.06,.06), at = (a, r, h) => [x+(Math.cos(a+turn)*r+lean*h)*size,y+h*size,z+Math.sin(a+turn)*r*size]
    limb(at(0,0,-.5),at(0,0,2.6),.3*size,.2*size,'#6d5548')
    for (let i = 0; i < 3; i++) limb(at(0,0,1.9),at(i*2.1,1.3,3.4),.15*size,.07*size,'#75594a')
    for (let i = 0; i < 6; i++) {
      const top = i > 4, a = i*1.257+span(-.2,.2)
      cushion(at(a,top ? .1 : span(1.25,1.6),top ? 4.9 : span(3.3,4.1)),(top ? 1.5 : span(1.25,1.6))*size,span(.8,1)*size,i%2 ? tone[Math.floor(random()*3)] : tone === golds ? golds[0] : base,coarse ? 26 : 44)
    }
  }
  function slender(x, y, z, size) {
    const lean = span(-.12,.12), at = (h, a = 0, r = 0) => [x+(lean*h+Math.cos(a)*r)*size,y+h*size,z+Math.sin(a)*r*size]
    limb(at(-.5),at(5.2),.13*size,.05*size,'#d5ccba')
    const tone = ['#a5ab4b','#b9ac4c','#94a347'][Math.floor(random()*3)]
    for (let i = 0; i < 4; i++) cushion(at([2.3,3.2,4.2,5.1][i],i*2.4,i > 2 ? 0 : .25),[.85,1.05,.85,.5][i]*size,[.8,.95,.95,.75][i]*size,tone,coarse ? 20 : 34)
  }
  function stone(x, y, z, size, color) {
    const shape = cobble(1+Math.floor(random()*900)).attributes, turn = random()*6.283, c = Math.cos(turn), s = Math.sin(turn), tall = span(.75,1.35), at = shape.position
    light.set(color).multiplyScalar(1.2)
    dark.set('#7d9048')
    for (let i = 0; i < at.count; i += 3) {
      const high = Math.min(at.getY(i),at.getY(i+1),at.getY(i+2)) > .5
      tint.copy(light).lerp(dark,high && random() < .5 ? .6 : 0).multiplyScalar((1+.26*shape.edge.getX(i))*span(.94,1.04))
      for (let k = i; k < i+3; k++) corner(x+(at.getX(k)*c-at.getZ(k)*s)*size,y+at.getY(k)*size*tall,z+(at.getX(k)*s+at.getZ(k)*c)*size,tint,.8+.2*smooth(at.getY(k),-.3,.6))
    }
  }
  const place = (x, z) => { into = shapes[sliceOf(x,z)]; return lie(x,z) }
  // What stands in the way of the grass, or has it dark and high about its feet.
  const shaded = []
  for (const [x,z,many,wide,kind] of copses) {
    const taken = []
    for (let i = 0, tries = 0; i < many && tries < 60; tries++) {
      const [a,b] = many > 1 ? around(x,z,wide*1.5) : [x,z], size = kind ? span(1.05,1.45) : span(1,1.5)
      if (taken.some(([c,d]) => Math.hypot(a-c,b-d) < (kind ? 1.9 : 3.6)) || offshore(a,b) > -9 || bank(a,b) < 2 || verge(a,b) < 2) continue
      taken.push([a,b])
      ;(kind ? slender : broad)(a,place(a,b),b,size)
      shaded.push([a,b,kind ? 1.6 : 3.4])
      i++
    }
    // And a bush or two at the edge of it.
    for (let i = 0; i < many/2; i++) {
      const [a,b] = around(x,z,wide*1.5+2.5), size = span(.55,1.1), y = place(a,b)
      if (offshore(a,b) < -9 && bank(a,b) > 1.5 && verge(a,b) > 1) cushion([a,y+.25*size,b],size*1.2,size,['#5f7d3a','#6f8a3c','#87924a'][i%3],24)
    }
  }
  for (const [x,z,many,wide] of stones) for (let i = 0; i < many; i++) {
    const [a,b] = i ? around(x,z,wide) : [x,z], size = i ? span(.3,.75) : span(1.1,1.9)
    stone(a,place(a,b)+size*.35,b,size,['#938d86','#aaa397','#7f7f89','#a3988a'][Math.floor((x+z+400)%4)])
  }
  for (const [x,z,many,wide,kind] of patches) for (let i = 0; i < (coarse ? many/2 : many); i++) {
    const [a,b] = around(x,z,wide), y = place(a,b)+span(.45,.72), r = span(.09,.15), turn = random()*6.283
    if (bank(a,b) < .8 || verge(a,b) < .4) continue
    tint.set(petals[random() < .8 ? kind : (kind+1)%3]).multiplyScalar(span(1.5,1.9))
    // A cup. From the side it would have little of the light, so it is brighter than it should be.
    const rim = Array.from({length:3}, (_,k) => [a+Math.cos(turn+k*2.094)*r,y+r*.9,b+Math.sin(turn+k*2.094)*r])
    for (let k = 0; k < 3; k++) { corner(a,y-r*.5,b,tint,.75); corner(...rim[(k+1)%3],tint); corner(...rim[k],tint) }
  }
  const squares = new Map()
  shapes.forEach(({position,color}, i) => {
    if (!position.length) return
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    shape.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
    squares.set(i+',0',shape)
  })
  const scene = land.parent
  rows(scene,squares,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:THREE.DoubleSide,...solid}),{parent:land,shadow:false})

  /* ---- Grass: the blades of the meadow, fewer and broader ---- */
  const tuft = lawn.tuft(5,[0,1],2.1,random,1.9), beds = Array.from({length:slices}, () => [])
  const reach = 104, step = coarse ? 1 : .77
  for (let gx = -30; gx < reach; gx += step) for (let gz = -reach; gz < reach; gz += step) {
    const x = gx+random()*step, z = gz+random()*step, k = Math.max(Math.abs(x),Math.abs(z)), luck = random()
    if (k < 48) continue
    const under = shaded.some(([a,b,r]) => (a-x)**2+(b-z)**2 < r*r) ? 1 : 0
    // Lines of taller, darker grass where it is damp, and none of it beyond what one can make out.
    const damp = smooth(Math.sin(x*.16+z*.07)+Math.sin(z*.19-x*.05+2),1.1,1.7)
    if (luck > (1-smooth(k,50,reach))**1.7+.25*damp*(1-smooth(k,70,reach))+.5*under) continue
    const dry = sand(x,z), e = bank(x,z), side = verge(x,z)
    if (dry > .02 && luck < dry*1.4 || e < .1 || side < -.1 || offshore(x,z) > -4) continue
    const broad = .5+.28*Math.sin(x*.55+z*.31+1.2)+.22*Math.sin(z*.73-x*.4), y = lie(x,z)
    const size = (.42+.3*broad+.2*random())*(1+.3*damp)*Math.min(1,.45+.5*Math.max(0,side))*(e < 3 ? .55+.15*e : 1)*(1-.4*under)*(1+.35*smooth(k,56,80))
    beds[sliceOf(x,z)].push([x,y-.03,z,size,random()*6.283,Math.min(1,Math.max(0,1.05-broad*1.05+span(-.17,.17)+.6*dry-.45*Math.max(damp,under))),(lie(x+.2,z)-y)*5,(lie(x,z+.2)-y)*5,0])
  }
  // Every other tuft is in a list of its own, and is left out where there is less detail, as on any phone.
  const halves = (coarse ? [0] : [0,1]).map(half => {
    const picked = beds.map(bed => bed.filter((_,i) => i%2 === half))
    const list = new THREE.InstancedInterleavedBuffer(new Float32Array(picked.flat(2)),9)
    let laid = 0
    return picked.filter(bed => bed.length).map(bed => {
      const shape = new THREE.InstancedBufferGeometry(), box = new THREE.Box3()
      for (const [name,part] of Object.entries(tuft.attributes)) shape.setAttribute(name,part)
      shape.setIndex(tuft.index)
      for (const [name,size,at] of [['spot',4,0],['trait',4,4],['rank',1,8]]) shape.setAttribute(name,new THREE.InterleavedBufferAttribute(list,size,laid+at))
      laid += bed.length*9
      for (const [x,y,z] of bed) box.expandByPoint(p.set(x,y,z))
      box.getBoundingSphere(shape.boundingSphere = new THREE.Sphere()).radius += 1.5
      const mesh = new THREE.Mesh(shape,lawn.material)
      mesh.matrixAutoUpdate = false
      land.add(mesh)
      return {mesh,shape,many:bed.length}
    })
  })
  const sides = new THREE.Frustum(), seen = new THREE.Matrix4(), before = scene.onBeforeRender
  scene.onBeforeRender = (renderer, _, camera, target) => {
    before(renderer,_,camera,target)
    if (!land.visible) return
    sides.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    halves.forEach((beds, half) => {
      let first = null
      for (const {mesh,shape,many} of beds) {
        mesh.visible = (!half || lawn.density.value > .7) && (!mesh.frustumCulled || sides.intersectsSphere(shape.boundingSphere))
        if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
        if (first) { first.instanceCount += many; mesh.visible = false }
        else { first = shape; first.instanceCount = many }
      }
    })
  }
}
