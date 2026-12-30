import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { bank, height, shade, path, run, breadth, sand, steps, wet, bounds } from '../world/terrain.js'
import { streambed } from '../world/streambed.js'
import { solid } from '../drawing/stencil.js'
import { damp } from '../drawing/damp.js'
import { grained } from '../world/underfoot.js'
import { charred, regrow } from '../world/burn.js'
import { cropped, within } from './plot.js'
import { boulderSpots, cobble, hewn } from './boulders.js'
import { fineStalk, poppy, skyward, stalk, susan, tulip } from './blooms.js'
import { near, nearing } from './near.js'
import { rows } from '../drawing/rows.js'
import { inside } from '../drawing/inside.js'
import { skyward as openly } from '../shading/skyward.js'
import { either } from '../nodes/trial.js'
import { dampNodes } from '../nodes/damp.js'

export function meadow(scene, sky) {
  let seed = 35
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const transform = new THREE.Object3D()
  const palette = ['#fbf0cf', '#f4b94e', '#e98468'], kinds = [tulip,susan,poppy]
  const stones = new THREE.InstancedMesh(cobble(4,false), new THREE.MeshStandardMaterial({flatShading:true}), 290)
  const stems = new THREE.InstancedMesh(stalk(), new THREE.MeshStandardMaterial({color:'#6f943c',vertexColors:true,side:THREE.DoubleSide,...solid}), 2500)
  inside.wears(stems.material).onBeforeCompile = shader => skyward(shader,1,sky)
  const petal = inside.wears(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,...solid}))
  const blooms = kinds.map(kind => new THREE.InstancedMesh(kind.shape(),petal,1100))
  const picked = kinds.map(() => 0)
  // Petals hold a little of the day's light after dark.
  const dyeing = fine => shader => {
    skyward(shader,.46,sky,fine)
    shader.fragmentShader = 'uniform float night;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb*night*.13;')
  }
  petal.onBeforeCompile = dyeing(false)
  // Those he stands among, better made. As many as there are in the thick of it.
  const fineStems = new THREE.InstancedMesh(fineStalk(),inside.wears(stems.material.clone(),true),220)
  fineStems.material.onBeforeCompile = shader => skyward(shader,1,sky,true)
  const finePetal = inside.wears(petal.clone(),true)
  finePetal.onBeforeCompile = dyeing(true)
  for (const material of [fineStems.material,finePetal]) material.customProgramCacheKey = () => 'fine'
  const fine = [fineStems,...kinds.map(kind => new THREE.InstancedMesh(kind.fine(),finePetal,120))], whole = [stems,...blooms]
  // The same made of nodes; see nodes/trial.js.
  const slots = {...sky,...near}, green = {color:'#6f943c',vertexColors:true,side:THREE.DoubleSide,...solid}, leafy = {vertexColors:true,flatShading:true,side:THREE.DoubleSide,...solid}
  const ported = new Map([[stems.material,['stems',green,1,{}]],[petal,['petals',leafy,.46,{glow:.13}]],[fineStems.material,['fine stems',green,1,{fine:true}]],[finePetal,['fine petals',leafy,.46,{fine:true,glow:.13}]]]
    .map(([old,[name,look,much,how]]) => [old,either(name,old,() => inside.wears(made.skyward(look,much,slots,how),!!how.fine))]))
  for (const mesh of [...whole,...fine]) mesh.material = ported.get(mesh.material)
  for (const mesh of fine) {
    mesh.setColorAt(0,new THREE.Color())
    mesh.frustumCulled = mesh.visible = false
    inside.brings(scene,mesh)
  }
  const copied = new THREE.Matrix4(), dyed = new THREE.Color(), looked = new THREE.Vector2(1e9,0)
  // Where a stem or bloom appears in the close view, or -1 if it does not.
  const nearby = whole.map(mesh => new Int16Array(mesh.instanceMatrix.count).fill(-1))
  // A bent stem should not send the whole field back to the graphics card.
  // Changes close to each other go together, including any still waiting off screen.
  function changed(attribute, first, count = 1) {
    const start = first*attribute.itemSize, length = count*attribute.itemSize
    const span = attribute.updateRanges.find(span => start < span.start+span.count+1000 && start+length+1000 > span.start)
    if (span) {
      const end = Math.max(span.start+span.count,start+length)
      span.start = Math.min(span.start,start)
      span.count = end-span.start
    } else attribute.addUpdateRange(start,length)
    attribute.needsUpdate = true
  }
  function copy(which, slot, to, n) {
    whole[which].getMatrixAt(slot,copied); to.setMatrixAt(n,copied)
    whole[which].getColorAt(slot,dyed); to.setColorAt(n,dyed)
  }
  function closeups() {
    const eye = near.lensAt.value
    if (!nearing.on) {
      if (looked.x < 1e8) { looked.x = 1e9; for (const mesh of fine) mesh.visible = false }
      return
    }
    if (Math.hypot(eye.x-looked.x,eye.z-looked.y) <= .3) return
    looked.set(eye.x,eye.z)
    for (const slots of nearby) slots.fill(-1)
    for (const mesh of fine) mesh.count = 0
    for (const flower of flowers) {
      if (!flower.slots || (flower.x-eye.x)**2+(flower.z-eye.z)**2 >= 5.9**2) continue
      for (const [which,slot] of flower.slots) {
        const mesh = fine[which], n = mesh.count
        if (n >= mesh.instanceMatrix.count || slot >= nearby[which].length) continue
        nearby[which][slot] = n
        copy(which,slot,mesh,n)
        mesh.count++
      }
    }
    for (const mesh of fine) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      changed(mesh.instanceMatrix,0,mesh.count)
      changed(mesh.instanceColor,0,mesh.count)
    }
  }
  if (sky) stones.material = either('pebbles',damp(stones.material,sky,{dark:.64,gloss:.42}),old => made.dampNodes(old,sky,{dark:.64,gloss:.42}))
  stones.castShadow = true
  function place(mesh,index,x,y,z,w,h,d,color,spin) {
    transform.position.set(x,y,z)
    transform.scale.set(w,h,d)
    transform.rotation.y = (spin ?? random()) * Math.PI
    transform.updateMatrix()
    mesh.setMatrixAt(index,transform.matrix)
    if (color) mesh.setColorAt(index,new THREE.Color(color))
  }
  for (let i = 0; i < 220; i++) {
    const z = random() * 38 - 19
    const x = (random() < .5 ? -1 : 1) * (1.7 + random() ** 3 * 12)
    const radius = (.055 + random() ** 3 * .26)*(shade(x,z) > 0 || sand(x,z) > .4 || bank(x,z) < .1 ? .001 : 1)
    place(stones,i,x,height(x,z),z,radius,radius*.7,radius*.8,'#ada690')
  }
  const flowers = []
  const moving = new Set()
  let index = 0
  // They grow in drifts, each mostly of one colour, with quiet grass between:
  // coral gathers toward the beach, amber along the trail, cream up on the hill.
  // Where, how long and wide, which way it lies, which colour, how many.
  const [cream,amber,coral] = [0,1,2]
  const drifts = [
    [-11.2,7,2.3,.95,.5,coral,54],[-12.3,2,1.8,.85,-.9,coral,38],[-13.1,-3.6,2.4,.9,1.2,amber,44],[-12,-8.6,2,.9,.9,coral,36],
    [-4.8,13.1,1.8,.55,.1,amber,30],[-6.4,19.6,2.6,1,.1,cream,44],[-13.4,19.8,1.8,.8,0,amber,30],[3.8,19,2.4,.9,-.15,coral,44],[11,19.2,2.6,1,.1,cream,44],
    [-3.4,8.2,.95,.6,1.2,cream,16],[3.4,9.4,1.7,.65,-.9,coral,34],[5.2,11.5,1.6,.65,-.5,amber,34],[5.5,6.2,1.6,.7,.3,amber,32],
    [11,1.7,1.8,.8,.4,amber,34],[3.2,-3.7,1.5,.65,1.1,cream,30],[-5,-9.8,1.9,.8,.2,coral,36],[-8,-7.2,1.4,.8,.5,amber,30],[-8.4,-13.8,2.4,1,0,cream,44],
    [3.4,-13,1.8,.8,.2,coral,36],[9.2,-7.5,2,.9,.4,amber,40],[13,-11,2.6,1.1,.2,cream,46],[14.6,-4.6,2.2,.9,-.3,coral,42],[12.4,10.4,1.1,.6,1.3,coral,22],
    [-3.7,1.7,1.3,.7,.8,amber,30],[-9.6,-16.4,2,.9,.2,coral,36],[5,-16.8,2.2,.9,-.2,cream,54]
  ]
  // These keep their own dice, so nothing nearer in moves.
  let roll = 4177
  const dice = () => (roll = roll*16807%2147483647)/2147483647
  // Not in the tree's shade, in water, in the sand, or in the garden.
  const free = (x, z) => shade(x,z) < .3 && wet(x,z) > 1.25 && bank(x,z) > .3 && sand(x,z) < .15 && within(x,z) < -.15 && cropped(x,z) < .1 && Math.abs(x-path(z)) > 1.75 &&
    boulderSpots.every(([a,b,r]) => Math.hypot(x-a,z-b) > r*1.05)
  // Places the bushes and stones already fill. A flower thrown there is left out only after
  // its dice are spent, so that the stones thrown later stay where they are.
  const filled = [[-14.4,5,1.5],[12.1,4.3,.85],[11.2,5.5,.65],[-10.6,-6.3,.8],[22.9,-.55,.75],[-3.4,-9.3,.2],
    [7.4,17.8,.4],[6.9,18,.15],[24.6,15.7,.5],[25.7,15.4,.15]]
  function drift(x, z, long, wide, turn, tone, count) {
    const c = Math.cos(turn), s = Math.sin(turn), taken = []
    for (let i = 0; i < count; i++) {
      let px, pz, tries = 0, ok = false
      while (!ok && tries++ < 40) {
        const a = dice()*2*Math.PI, r = dice()**.62*(dice() < .1 ? 1.5 : 1), u = Math.cos(a)*r*long, v = Math.sin(a)*r*wide
        px = x+u*c-v*s; pz = z+u*s+v*c
        ok = free(px,pz) && taken.every(p => Math.hypot(p[0]-px,p[1]-pz) > .17)
      }
      if (!ok) continue
      taken.push([px,pz])
      // Tallest in the thick of it, and now and then a stray from next door.
      const y = height(px,pz), edge = Math.min(1,Math.hypot(px-x,pz-z)/long), length = (.42+dice()*.34+.14*(1-edge))*(.62+.38*Math.min(1,Math.max(0,(bank(px,pz)-.3)/2.2)))
      const kind = dice() < .07 ? (tone+1+Math.floor(dice()*2))%3 : tone, color = palette[kind], size = .92+.3*dice()
      if (filled.some(([a,b,r]) => Math.hypot(px-a,pz-b) < r)) continue
      place(stems,index,px,y+length*.5,pz,1,length,1,'#ffffff',0)
      flowers.push(flower(index,px,y,pz,length,color,size,kind))
      index++
    }
  }
  for (const one of drifts) drift(...one)
  for (let i = 0; i < 19; i++) {
    let x, z
    do {
      const angle = dice()*2*Math.PI, away = 17+15*Math.sqrt(dice())
      x = Math.sin(angle)*away
      z = Math.cos(angle)*away
    } while (Math.abs(x-path(z)) < 4 || Math.abs(x) < 16.5 && Math.abs(z) < 19 || sand(x-2,z) > .05 || bank(x,z) < 1.6 || within(x,z) > -2 || cropped(x,z) > 0)
    drift(x,z,2+dice()*1.2,.8+dice()*.5,dice()*3-1.5,i%3,33)
  }

  // Each flower can bend from its root, burn, and grow back.
  function flower(index,x,y,z,length,color,size,kind) {
    const {wide,nod,bud:[few,narrow,tall]} = kinds[kind], petals = blooms[kind], slot = picked[kind]++
    // No two hold their heads alike. They turn to the light, and to whoever is looking.
    const luck = n => { const v = Math.sin(index*n+x*7.3+z*3.1)*43758.5453; return v-Math.floor(v) }
    const shut = luck(5.13)*10 < few, big = wide*size*(.72+.52*luck(2.71)), hang = nod*(.45+.9*luck(9.37)), way = .32+3.4*(luck(3.33)-.5)
    const held = new THREE.Vector3(big*(shut ? narrow : 1),big*(shut ? tall : .75+.5*luck(7.77)),big*(shut ? narrow : 1))
    const facing = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.cos(way),0,-Math.sin(way)),hang)
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),luck(1.91)*6.28))
    transform.position.set(x,y+length,z)
    transform.quaternion.copy(facing)
    transform.scale.copy(held)
    transform.updateMatrix()
    transform.rotation.set(0,0,0)
    petals.setMatrixAt(slot,transform.matrix)
    petals.setColorAt(slot,new THREE.Color(color).multiplyScalar(.9+.2*luck(4.19)))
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
      x, y, z, length, color, top, health:1, slots:[[0,index],[kind+1,slot]],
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
        transform.quaternion.multiply(facing)
        transform.scale.copy(held).multiplyScalar(bloom)
        transform.updateMatrix()
        petals.setMatrixAt(slot,transform.matrix)
        stems.setColorAt(index,tone.set('#ffffff').lerp(ash,burnt))
        petals.setColorAt(slot,tone.copy(petal).lerp(ash,burnt))
        for (const [which,id] of bloomer.slots) {
          changed(whole[which].instanceMatrix,id)
          changed(whole[which].instanceColor,id)
        }
        // Wind is in the shader. Only a bent or burnt flower changes here.
        if (nearing.on) for (const [which,id] of bloomer.slots) {
          const n = nearby[which][id]
          if (n === undefined || n < 0) continue
          const mesh = fine[which]
          copy(which,id,mesh,n)
          changed(mesh.instanceMatrix,n)
          changed(mesh.instanceColor,n)
        }
      }
    }
    return bloomer
  }

  // Stones along the stream, some with their feet in it, and the ones across
  // the ford. All the rock there is gets drawn as a single piece.
  const {rocks,pieces} = hewn(), colors = ['#938d86','#aaa397','#777783']
  const chipped = [2,5,6,9,12].map(seed => cobble(seed)), chips = [3,7,10].map(seed => cobble(seed,false))
  const pick = (list, x, z) => list[Math.floor(Math.abs(x*7.3+z*3.1)*9)%list.length]
  // Lighter along its worn edges, darker toward the ground, and with moss on
  // whatever faces up and away from the sun.
  function painted(shape,matrix,color,mossy = 0) {
    const piece = shape.clone().applyMatrix4(matrix)
    const at = piece.attributes.position, tone = new Float32Array(at.count*3), shade = new THREE.Color(), moss = new THREE.Color('#6f8443')
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
    let low = 99, high = -99
    for (let i = 0; i < at.count; i++) { low = Math.min(low,at.getY(i)); high = Math.max(high,at.getY(i)) }
    for (let i = 0; i < at.count; i += 3) {
      a.fromBufferAttribute(at,i); b.fromBufferAttribute(at,i+1); c.fromBufferAttribute(at,i+2)
      const x = (a.x+b.x+c.x)/3, y = (a.y+b.y+c.y)/3, z = (a.z+b.z+c.z)/3
      b.sub(a); c.sub(a); a.crossVectors(b,c).normalize()
      const thin = piece.attributes.edge?.getX(i) ?? 0, up = (y-low)/(high-low || 1)
      const grown = mossy*THREE.MathUtils.smoothstep(a.y*.8-a.z*.55-a.x*.3+.12*Math.sin(x*3.1+z*2.3),.62,.95)
      // Dark where the water keeps it wet.
      const damp = bank(x,z) < .3 && y < height(x,z)+.16 ? .62 : 1
      shade.copy(color).multiplyScalar(damp*(.86+.16*up)*(1+.16*thin)).lerp(moss,.62*grown)
      for (let k = 0; k < 9; k += 3) shade.toArray(tone,i*3+k)
    }
    piece.setAttribute('color',new THREE.BufferAttribute(tone,3))
    for (const name of ['uv','edge','normal']) piece.deleteAttribute(name)
    return piece
  }
  const large = []
  const boulder = (x,z,r,flat,color,y = height(x,z)) => {
    transform.position.set(x,y+r*flat*.3,z)
    transform.rotation.set(dice()*.4-.2,dice()*Math.PI*2,dice()*.4-.2)
    transform.scale.set(r*(.9+.35*dice()),r*flat,r)
    transform.updateMatrix()
    pieces.push(painted(pick(r > .2 ? chipped : chips,x,z),transform.matrix,new THREE.Color(color),r > .3 ? .8 : 0))
    boulders.push({x,z,r})
    if (r > .42) large.push(post(new THREE.Vector3(x,height(x,z),z),r*.8+.62,height(x,z)+r))
  }
  // Stones lie in company where the stream bends, one or two big ones and then
  // smaller, some with their feet in the water. Between them the bank is clear.
  for (const [x,side,big,count] of [[-16.2,-1,.4,5],[-14.2,1,.46,6],[-2.9,-1,.5,7],[-4,1,.36,5],[4.6,-1,.62,8],[7.4,1,.38,5],[10.9,-1,.5,6],[13,1,.42,6],[17.4,-1,.66,8],[20.4,1,.4,5],[24.6,-1,.5,6]]) {
    for (let i = 0; i < count; i++) {
      const r = i ? i < 3 ? big*(.42+.2*dice()) : .08+.1*dice() : big, a = dice()*6.28, d = i ? big*(.75+.32*i) : 0
      const px = x+Math.cos(a)*d*1.5, pz = run(px)+side*(breadth(px)+(i%3 === 2 ? -.22 : .16)+Math.abs(Math.sin(a))*d*.45)*1.05
      boulder(px,pz,r,.6+.25*dice(),colors[(i+Math.round(x))%3 < 0 ? 0 : (i+Math.abs(Math.round(x)))%3])
    }
  }
  const {small,rocks:sills} = streambed()
  const standing = boulders.map(({x,z,r}) => ({x,z,r:r*.95,top:height(x,z)+r}))
  // The pebbles are only ever seen from above, through water: a few faces, and no shadow.
  const pebble = new THREE.CylinderGeometry(.62,1,1,5).toNonIndexed(), bed = []
  // Without the side it lies on.
  for (const name of Object.keys(pebble.attributes)) pebble.setAttribute(name,new THREE.BufferAttribute(pebble.attributes[name].array.slice(0,45*pebble.attributes[name].itemSize),pebble.attributes[name].itemSize))
  for (const list of [small,sills]) for (const {x,z,r,flat,y,color} of list) {
    transform.position.set(x,y,z)
    transform.rotation.set(dice()*.4-.2,dice()*Math.PI*2,dice()*.4-.2)
    transform.scale.set(r*(1+.25*dice()),r*flat,r)
    transform.updateMatrix()
    if (list === small) bed.push(painted(pebble,transform.matrix,new THREE.Color(color),0))
    else pieces.push(painted(pick(chipped,x,z),transform.matrix,new THREE.Color(color),r > .3 ? .7 : 0))
    standing.push({x,z,r,top:y+r*flat*.8})
    if (r > .42) large.push(post(new THREE.Vector3(x,height(x,z),z),r*.8+.62,height(x,z)+r))
  }
  for (const {x,z,r,top,turn} of steps) {
    transform.position.set(x,top-.17,z)
    transform.rotation.set(0,turn,0)
    transform.scale.set(r*1.12,.17,r*1.12)
    transform.updateMatrix()
    pieces.push(painted(new THREE.CylinderGeometry(.92,1.08,2,9).toNonIndexed(),transform.matrix,new THREE.Color('#a59d90')))
  }
  // Further out than it used to go. All of this is thrown last, so that nothing
  // nearer in has moved.
  for (let i = 220; i < stones.count; i++) {
    const z = (i%2 ? 1 : -1)*(19+dice()*21), x = path(z)+(dice() < .5 ? -1 : 1)*(1.6+dice()**2*7)
    const radius = (.055+dice()**3*.24)*(bank(x,z) < .1 ? .001 : 1)
    place(stones,i,x,height(x,z),z,radius,radius*.7,radius*.8,'#ada690',dice())
  }
  for (const one of [[26.5,-10.8,2.2,.9,.4,coral,34],[30,-7.4,1.8,.8,-.6,cream,30],[20.5,-19.5,2.6,1,.2,amber,42],[14,-24,2.4,1,-.2,cream,40],[4.6,-22.6,1.9,.8,.3,coral,32],
    [-6,-22.5,2.2,.9,-.3,amber,34],[-13.5,-20.5,2,.9,.4,cream,34],[30.4,4.6,1.7,.8,1.1,amber,30],[25,10.6,2.2,.9,.3,coral,34],[24,22.6,2.4,.9,-.3,cream,38],
    [17,24.6,2.1,.9,.2,coral,34],[8.4,26.6,2.2,.9,-.1,amber,34],[-5.6,25.4,2,.8,.3,coral,32],[-12.5,24.6,2.2,.9,-.2,cream,36],[4,29.6,2,.9,.2,cream,30]]) drift(...one)
  for (let i = 0; i < 12; i++) {
    const angle = -.6+i/12*3.9, away = 35+7*dice()
    const x = Math.sin(angle)*away, z = Math.cos(angle)*away
    if (Math.abs(x-path(z)) > 4 && sand(x-2,z) < .05 && bank(x,z) > 2) drift(x,z,2.4+dice(),1,dice()*3-1.5,i%3,26)
  }
  stems.count = Math.min(index,2500)
  blooms.forEach((mesh,i) => { mesh.count = Math.min(picked[i],1100) })
  // Each kind in one go. Parted into squares there would be five times as many things to draw,
  // for hardly fewer corners: most of the squares have some of the picture in them.
  for (const mesh of [stones,...whole]) {
    mesh.matrixAutoUpdate = false
    mesh.computeBoundingSphere()
    mesh.boundingSphere.radius += 1.4
  }
  scene.add(stones,...whole)
  let rocky = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,...solid})
  if (sky) {
    damp(rocky,sky,{dark:.62,gloss:.4}); grained(rocky)
    rocky = either('rocks',rocky,old => inside.wears(made.dampNodes(old,{...sky,...near},{dark:.62,gloss:.4,grained:true})))
  }
  const squares = new Map()
  for (const piece of pieces) {
    piece.computeBoundingBox()
    const {min,max} = piece.boundingBox, key = Math.floor((min.x+max.x)/36)+','+Math.floor((min.z+max.z)/36)
    if (!squares.has(key)) squares.set(key,[])
    squares.get(key).push(piece)
  }
  for (const [key,some] of squares) squares.set(key,mergeGeometries(some))
  rows(scene,squares,rocky).name = 'rocks'
  const gravel = new THREE.Mesh(mergeGeometries(bed),rocky)
  gravel.receiveShadow = true
  scene.add(gravel)
  transform.rotation.set(0,0,0)
  return {rocks, large, standing, flowers, update(dt) { for (const flower of moving) flower.update(dt); closeups() }}
}

// The loose stones along the stream, for whoever is small enough to walk into one.
export const boulders = []

// Half the width of the body. The feet look after themselves.
export const hull = .8

/* Something round to walk around. The radius already includes the robot. */
/* `crest` is how high up it ends, for a head that could go by above it. Some also
   say with `berth` how much closer than the body a head may come. */
export const post = (center, radius, crest) => ({center, radius, crest, gap(x, z, normal) {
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
    let far = 0, crest = -Infinity
    for (let i = 0; i < points.count; i++) {
      vertex.fromBufferAttribute(points,i).applyMatrix4(rock.matrixWorld)
      loop.push([vertex.x,vertex.z])
      crest = Math.max(crest,vertex.y)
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
    return {center,far,edge,crest}
  })
  const obstacles = outlines.map(({center,far,edge,crest}) => ({center, radius:far+1.26, crest, gap(x, z, normal) {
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
      // Just as far as it has to go: in whole steps it would jump back and forth.
      for (let i = 0; i < 12; i++) {
        const short = .23-edge(foot.x,foot.z), away = Math.hypot(body.x-foot.x,body.z-foot.z)
        if (short < .002 || away < .05) break
        const t = Math.min(1,short/away)
        foot.x += (body.x-foot.x)*t
        foot.z += (body.z-foot.z)*t
      }
    }
  }
  return {move, obstacles, footing, lumps}
}
