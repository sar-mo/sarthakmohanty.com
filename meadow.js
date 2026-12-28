import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bank, height, shade, path, run, breadth, sand, steps, wet, bounds } from './terrain.js'
import { solid } from './stencil.js'
import { charred, regrow } from './burn.js'
import { within } from './plot.js'

export function meadow(scene, sky) {
  let seed = 35
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const transform = new THREE.Object3D()
  const palette = ['#fbf0cf', '#f4b94e', '#e98e6c']
  // Clumps further out, so the edges of the field are not bare.
  const wild = 104
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1), new THREE.MeshStandardMaterial({flatShading:true}), 220)
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(.014,.018,1,4,1,true), new THREE.MeshStandardMaterial({color:'#4a692c',...solid}), 960+wild*6)
  const petals = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1), new THREE.MeshStandardMaterial(solid), 960+wild*6)
  // Petals hold a little of the day's light after dark.
  if (sky) petals.material.onBeforeCompile = shader => {
    shader.uniforms.night = sky.night
    shader.fragmentShader = 'uniform float night;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb*night*.13;')
  }
  scene.add(stones,stems,petals)
  stones.castShadow = true
  function place(mesh,index,x,y,z,w,h,d,color,spin) {
    transform.position.set(x,y,z)
    transform.scale.set(w,h,d)
    transform.rotation.y = (spin ?? random()) * Math.PI
    transform.updateMatrix()
    mesh.setMatrixAt(index,transform.matrix)
    if (color) mesh.setColorAt(index,new THREE.Color(color))
  }
  for (let i = 0; i < stones.count; i++) {
    const z = random() * 38 - 19
    const x = (random() < .5 ? -1 : 1) * (1.7 + random() ** 3 * 12)
    const radius = (.055 + random() ** 3 * .26)*(shade(x,z) > 0 || sand(x,z) > .4 || bank(x,z) < .1 ? .001 : 1)
    place(stones,i,x,height(x,z),z,radius,radius*.7,radius*.8,'#ada690')
  }
  const flowers = []
  const moving = new Set()
  let index = 0
  for (let i = 0; i < 160; i++) {
    const z = random() * 38 - 19
    const x = (random() < .5 ? -1 : 1) * (2.25 + random() * 14)
    const color = palette[Math.floor(random()*palette.length)]
    for (let j = 0; j < 6; j++) {
      const px = x + random() - .5
      const pz = z + random() - .5
      const y = height(px,pz)
      // Nothing this bright grows in the tree's shade, in a puddle, or in the garden.
      const length = (.38 + random() * .46)*(shade(px,pz) > .3 || wet(px,pz) < 1.25 || sand(px,pz) > .15 || within(px,pz) > -.15 ? .01 : 1)
      place(stems,index,px,y+length*.5,pz,1,length,1,'#ffffff')
      const wide = length > .1 ? 1 : .001
      place(petals,index,px,y+length,pz,.108*wide,.078*wide,.108*wide,color)
      if (length > .1) flowers.push(flower(index,px,y,pz,length,color))
      index++
    }
  }
  // These keep their own dice, so nothing nearer in moves.
  let roll = 4177
  const dice = () => (roll = roll*16807%2147483647)/2147483647
  for (let i = 0; i < wild; i++) {
    let x, z
    do {
      const angle = dice()*2*Math.PI, away = 17+17*Math.sqrt(dice())
      x = Math.sin(angle)*away
      z = Math.cos(angle)*away
    } while (Math.abs(x-path(z)) < 2.4 || Math.abs(x) < 16.5 && Math.abs(z) < 19 || sand(x-1,z) > .05 || bank(x,z) < .8)
    const color = palette[Math.floor(dice()*palette.length)]
    for (let j = 0; j < 6; j++) {
      const px = x+dice()-.5, pz = z+dice()-.5, y = height(px,pz), length = .38+dice()*.46
      if (within(px,pz) > -.15) { index++; continue }
      place(stems,index,px,y+length*.5,pz,1,length,1,'#ffffff',0)
      place(petals,index,px,y+length,pz,.108,.078,.108,color,0)
      flowers.push(flower(index,px,y,pz,length,color))
      index++
    }
  }

  // Each flower can bend from its root, burn, and grow back.
  function flower(index,x,y,z,length,color) {
    const petal = new THREE.Color(color)
    const tone = new THREE.Color()
    const ash = new THREE.Color('#1c1517')
    let age = Infinity
    const tilt = new THREE.Vector3()
    const velocity = new THREE.Vector3()
    const tip = new THREE.Vector3()
    const turn = new THREE.Quaternion()
    const vertical = new THREE.Vector3(0,1,0)
    const top = target => {
      tip.set(tilt.x,1,tilt.z).setLength(length*(.28+.72*bloomer.health))
      target.copy(tip)
      target.x += x
      target.y += y
      target.z += z
      return target
    }
    const bloomer = {
      x, y, z, length, color, top, health:1,
      burn(delay) {
        // Still black: keep it that way and start the regrowth over.
        age = bloomer.health < .5 ? .3 : -delay
        moving.add(bloomer)
      },
      nudge(dx,dz) {
        velocity.x += dx
        velocity.z += dz
        moving.add(bloomer)
      },
      update(dt) {
        velocity.addScaledVector(tilt,-130*dt).multiplyScalar(Math.exp(-3.2*dt))
        tilt.addScaledVector(velocity,dt)
        age += dt
        const burnt = charred(age)
        bloomer.health = 1-burnt
        if (tilt.lengthSq()+velocity.lengthSq() < .00002 && age > regrow.end+1) {
          bloomer.health = 1
          tilt.set(0,0,0)
          velocity.set(0,0,0)
          moving.delete(bloomer)
        }
        top(tip)
        transform.position.set(x,y,z).add(tip).multiplyScalar(.5)
        transform.quaternion.copy(turn.setFromUnitVectors(vertical,tip.sub(transform.position).normalize()))
        transform.scale.set(1,length*(.28+.72*bloomer.health),1)
        transform.updateMatrix()
        stems.setMatrixAt(index,transform.matrix)
        top(transform.position)
        // The bloom opens last.
        const bloom = Math.max(.02,age < 1 ? 1-.75*burnt : (bloomer.health-.45)/.55)
        transform.scale.set(.108,.078,.108).multiplyScalar(bloom)
        transform.updateMatrix()
        petals.setMatrixAt(index,transform.matrix)
        stems.setColorAt(index,tone.set('#ffffff').lerp(ash,burnt))
        petals.setColorAt(index,tone.copy(petal).lerp(ash,burnt))
        stems.instanceColor.needsUpdate = petals.instanceColor.needsUpdate = true
        stems.instanceMatrix.needsUpdate = petals.instanceMatrix.needsUpdate = true
      }
    }
    return bloomer
  }

  const rocks = []
  const stone = new THREE.DodecahedronGeometry(1, 0)
  const colors = ['#938d86','#aaa397','#777783']
  for (const [x,z,size] of [[4.1,-7.8,1.88],[-5.5,5.8,1.46],[-3.3,-7.9,1.32],
    [-7,-3,1.9],[6,-10,1.68],[-6,-12,1.45],[8,8,1.75],[-9,0,1.24],[8,13,1.52]]) {
    const cluster = new THREE.Group()
    cluster.position.set(x,height(x,z),z)
    cluster.rotation.y = random()*Math.PI
    for (let i=0;i<3;i++) {
      const rock = new THREE.Mesh(stone,new THREE.MeshStandardMaterial({color:colors[i],flatShading:true,...solid}))
      const radius = size * [1,.56,.36][i]
      rock.position.set([0,.8,-.85][i]*size, radius*.54, [0,.4,.26][i]*size)
      rock.scale.set(radius, radius*1.38, radius*.86)
      rock.rotation.set(.24,random()*Math.PI,.13)
      cluster.add(rock)
      rocks.push(rock)
    }
    cluster.updateMatrixWorld()
  }
  // Stones along the stream, some with their feet in it, and the ones across
  // the ford. All the rock there is gets drawn as a single piece.
  const pieces = rocks.map(rock => painted(rock.geometry,rock.matrixWorld,rock.material.color))
  function painted(shape,matrix,color) {
    const piece = shape.clone().applyMatrix4(matrix)
    const at = piece.attributes.position, tone = new Float32Array(at.count*3)
    for (let i = 0; i < at.count; i++) {
      // Dark where the water keeps it wet.
      const damp = bank(at.getX(i),at.getZ(i)) < .3 && at.getY(i) < height(at.getX(i),at.getZ(i))+.16 ? .62 : 1
      color.clone().multiplyScalar(damp).toArray(tone,i*3)
    }
    piece.setAttribute('color',new THREE.BufferAttribute(tone,3))
    piece.deleteAttribute('uv')
    return piece
  }
  const boulder = (x,z,r,flat,color) => {
    transform.position.set(x,height(x,z)+r*flat*.3,z)
    transform.rotation.set(dice()*.4-.2,dice()*Math.PI*2,dice()*.4-.2)
    transform.scale.set(r*(.9+.35*dice()),r*flat,r)
    transform.updateMatrix()
    pieces.push(painted(stone,transform.matrix,new THREE.Color(color)))
    boulders.push({x,z,r})
  }
  for (let i = 0; i < 46; i++) {
    const x = -15+dice()*42, side = dice() < .5 ? -1 : 1, near = dice()**1.6
    const z = run(x)+side*(breadth(x)+near*1.5-.12)*1.05, r = .09+.3*dice()**2.2
    if (Math.abs(x-path(z)) < 1.5 || i%3 === 0 && Math.abs(x+11) < 3) continue
    boulder(x,z,r,.62+.3*dice(),colors[i%3])
    // Rocks lie in company.
    if (r > .2) for (let k = 0; k < 2; k++) boulder(x+(dice()-.5)*r*4,z+(dice()-.5)*r*3,r*(.25+.25*dice()),.7,colors[(i+k)%3])
  }
  for (const {x,z,r,top,turn} of steps) {
    transform.position.set(x,top-.17,z)
    transform.rotation.set(0,turn,0)
    transform.scale.set(r*1.12,.17,r*1.12)
    transform.updateMatrix()
    pieces.push(painted(new THREE.CylinderGeometry(.92,1.08,2,9).toNonIndexed(),transform.matrix,new THREE.Color('#a59d90')))
  }
  const rockery = new THREE.Mesh(mergeGeometries(pieces),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,...solid}))
  rockery.castShadow = rockery.receiveShadow = true
  scene.add(rockery)
  transform.rotation.set(0,0,0)
  return {rocks, flowers, update(dt) { for (const flower of moving) flower.update(dt) }}
}

// The loose stones along the stream, for whoever is small enough to walk into one.
export const boulders = []

// Half the width of the body. The feet look after themselves.
export const hull = .8

/* Something round to walk around. The radius already includes the robot. */
export const post = (center, radius) => ({center, radius, gap(x, z, normal) {
  const dx = x-center.x, dz = z-center.z, d = Math.hypot(dx,dz) || .001
  normal?.set(dx/d,0,dz/d)
  return d-radius
}})

// The outline of a rock seen from above, as a counterclockwise loop.
function outline(points) {
  points.sort((a,b) => a[0]-b[0] || a[1]-b[1])
  const cross = (o,a,b) => (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
  const half = list => {
    const loop = []
    for (const p of list) {
      while (loop.length > 1 && cross(loop.at(-2),loop.at(-1),p) <= 0) loop.pop()
      loop.push(p)
    }
    return loop.slice(0,-1)
  }
  return [...half(points),...half([...points].reverse())]
}

/* Rocks block with their real outline, so the gaps you see are gaps. */
export function rockCollision(rocks) {
  const vertex = new THREE.Vector3()
  const outlines = rocks.map(rock => {
    const center = rock.getWorldPosition(new THREE.Vector3())
    const points = rock.geometry.attributes.position
    const loop = []
    let far = 0
    for (let i = 0; i < points.count; i++) {
      vertex.fromBufferAttribute(points,i).applyMatrix4(rock.matrixWorld)
      loop.push([vertex.x,vertex.z])
      far = Math.max(far,Math.hypot(vertex.x-center.x,vertex.z-center.z))
    }
    const edges = outline(loop)
    // Signed distance to the outline; negative inside.
    function edge(x, z, normal) {
      let inside = -Infinity, near = Infinity, nx = 0, nz = 0, ix = 0, iz = 0
      for (let i = 0; i < edges.length; i++) {
        const a = edges[i], b = edges[(i+1)%edges.length]
        const ex = b[0]-a[0], ez = b[1]-a[1], l = Math.hypot(ex,ez)
        if (l < .0001) continue
        const depth = ((x-a[0])*ez-(z-a[1])*ex)/l
        if (depth > inside) { inside = depth; ix = ez/l; iz = -ex/l }
        const t = THREE.MathUtils.clamp(((x-a[0])*ex+(z-a[1])*ez)/(l*l),0,1)
        const dx = x-a[0]-ex*t, dz = z-a[1]-ez*t, d = Math.hypot(dx,dz)
        if (d < near) { near = d; nx = dx/(d || 1); nz = dz/(d || 1) }
      }
      if (inside <= 0) { normal?.set(ix,0,iz); return inside }
      normal?.set(nx,0,nz)
      return near
    }
    return {center,far,edge}
  })
  const obstacles = outlines.map(({center,far,edge}) => ({center, radius:far+1.26, gap(x, z, normal) {
    // Most rocks are nowhere near.
    const rough = Math.hypot(x-center.x,z-center.z)-far-hull
    if (rough > .5) { normal?.set(1,0,0); return rough }
    return edge(x,z,normal)-hull
  }}))
  const start = new THREE.Vector3()
  const normal = new THREE.Vector3()
  function move(player, direction, distance) {
    start.copy(player)
    player.addScaledVector(direction,distance)
    const pressed = Math.max(0,Math.hypot(player.x,player.z)-bounds(player.x,player.z))
    // Resolve corners as well as individual faces, preserving tangential motion.
    for (let pass = 0; pass < 8; pass++) {
      const out = Math.hypot(player.x,player.z), rim = bounds(player.x,player.z)
      if (out > rim) player.multiplyScalar(rim/out)
      let clear = true
      for (const obstacle of obstacles) {
        const gap = obstacle.gap(player.x,player.z,normal)
        if (gap >= -.0001) continue
        clear = false
        player.addScaledVector(normal,-gap)
      }
      if (clear) return pressed
    }
    player.copy(start)
    return pressed
  }
  /* Draw a foothold in toward the body until it is clear of the rocks. */
  const lumps = []
  function footing(foot, body) {
    // Over the ford it reaches for a stone, if there is one near enough.
    if (foot.z > 13 && Math.abs(foot.x) < 3) {
      let best = null, near = .66
      for (const step of steps) {
        const d = Math.hypot(foot.x-step.x,foot.z-step.z)
        if (d < near) { near = d; best = step }
      }
      if (best && near > best.r*.45) {
        foot.x = best.x+(foot.x-best.x)*best.r*.45/near
        foot.z = best.z+(foot.z-best.z)*best.r*.45/near
      }
    }
    for (const {x,z,r} of lumps) {
      const dx = foot.x-x, dz = foot.z-z, d = Math.hypot(dx,dz), clear = r+.17
      if (d >= clear) continue
      // Round things turn it aside instead, toward whichever way the body is.
      const bx = dx/(d || 1)+.8*(body.x-x)/Math.hypot(body.x-x,body.z-z), bz = dz/(d || 1)+.8*(body.z-z)/Math.hypot(body.x-x,body.z-z), l = Math.hypot(bx,bz) || 1
      foot.x = x+bx/l*clear
      foot.z = z+bz/l*clear
    }
    for (const {center,far,edge} of outlines) {
      if (Math.hypot(foot.x-center.x,foot.z-center.z) > far+.3) continue
      for (let i = 0; i < 12 && edge(foot.x,foot.z) < .23; i++) {
        foot.x += (body.x-foot.x)*.09
        foot.z += (body.z-foot.z)*.09
      }
    }
  }
  return {move, obstacles, footing, lumps}
}
