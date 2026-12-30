import * as THREE from 'three'
import { height, clearing, surface, wet } from '../world/terrain.js'
import { above } from '../world/burn.js'
import { boulderSpots } from './boulders.js'
import { inside } from '../drawing/inside.js'
import { near } from './near.js'
import { clockMaterials } from './clocks.js'

const seeds = 8
// Seconds after losing its seeds: bare, then a yellow flower, then a clock.
const stages = {bloom:18, close:50, ripe:64}
// Some never get as far as a clock, so there are always a few of every age.
const [clock,flower,bud,bare] = [0,1,2,3]
// The breeze that carries the seeds, the same way the gusts go.
const breeze = [.94,-.34]
// Seconds in the air for a seed that comes down.
const landing = 3.8
// Where they crowd together: x and z from the middle, how wide, how many of a hundred.
const clumps = [[.1,.1,.8,34],[-1.55,-.75,.5,17],[1.5,-.55,.45,15],[-.75,1.3,.45,12],[.5,-1.8,.4,8]]

/* Where each one stands. Always the same, so the patch keeps its shape. */
function planted(amount) {
  let roll = 9173
  const dice = () => (roll = roll*16807%2147483647)/2147483647
  const heads = []
  for (let i = 0; i < 4000 && heads.length < amount; i++) {
    let pick = dice()*100, x, z, thick = 0
    const clump = clumps.find(([,,,share]) => (pick -= share) < 0)
    const angle = dice()*2*Math.PI, away = dice()
    if (clump) {
      thick = 1-away
      x = clearing.x+clump[0]+Math.cos(angle)*away*clump[2]*1.7
      z = clearing.z+clump[1]+Math.sin(angle)*away*clump[2]*1.7
    } else {
      // The rest are strays, some of them well outside.
      const out = clearing.radius*(.5+.95*away)
      x = clearing.x+Math.cos(angle)*out
      z = clearing.z+Math.sin(angle)*out
    }
    const kind = dice(), luck = dice(), tall = dice(), wide = dice()
    if (wet(x,z) < 1.5 || boulderSpots.some(([a,b,r]) => Math.hypot(x-a,z-b) < r*1.15)) continue
    if (heads.some(head => Math.hypot(head.x-x,head.z-z) < .27+.12*wide)) continue
    const stage = kind < .62 ? clock : kind < .85 ? flower : kind < .94 ? bud : bare
    // Clocks stand up on long stalks, flowers and buds stay down in the grass.
    const length = stage === clock ? .42+.3*tall+.2*thick : stage === bare ? .45+.25*tall : .3+.2*tall
    heads.push({x,y:height(x,z),z,length,luck,stage,size:.095+.085*wide*wide+.025*thick,
      // Part of a clock may have gone already.
      worn:stage === clock && dice() < .24 ? .35+.35*dice() : 0,blown:-200})
  }
  // The far ones are drawn first, since each can be seen through.
  return heads.sort((a,b) => a.z-b.z)
}

/*
 * A clearing with dandelions of every age. The graphics card works out where
 * each seed is from the moment its head was blown, so a puff of them costs little.
 */
export function dandelions(scene, burn, sky, scale, coarse, random = Math.random) {
  const between = (a,b) => a+random()*(b-a)
  const heads = planted(coarse ? 68 : 84)
  const clocks = heads.filter(head => head.stage === clock)
  // They come back one after another, not all in the same moment.
  for (const head of heads) head.pace = .85+.45*head.luck
  for (const head of clocks) if (!head.worn && random() < .1) head.blown = -between(4,46)
  const count = heads.length

  const uniforms = {...burn.uniforms,...sky,...near,scale,time:{value:0},feet:{value:[0,1,2,3].map(() => new THREE.Vector2(99,99))}}

  // Stalks.
  const stem = new THREE.CylinderGeometry(.013,.017,1,4,4,true).translate(0,.5,0)
  const stalks = new THREE.InstancedBufferGeometry()
  stalks.setIndex(stem.index)
  stalks.setAttribute('position',stem.attributes.position)
  const roots = Float32Array.from(heads.flatMap(({x,y,z,length}) => [x,y,z,length]))
  const lucks = Float32Array.from(heads.map(head => head.luck))
  stalks.setAttribute('root',new THREE.InstancedBufferAttribute(roots,4))
  stalks.setAttribute('luck',new THREE.InstancedBufferAttribute(lucks,1))
  stalks.instanceCount = count

  // One soft disc per head: the bud, the yellow flower, or the haze of the clock.
  const blownHeads = new THREE.BufferAttribute(Float32Array.from(heads.map(head => head.blown)),1).setUsage(THREE.DynamicDrawUsage)
  const discs = new THREE.BufferGeometry()
  discs.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3))
  discs.setAttribute('root',new THREE.BufferAttribute(roots,4))
  discs.setAttribute('trait',new THREE.BufferAttribute(Float32Array.from(heads.flatMap(({luck,size,stage,worn}) => [luck,size,stage,worn])),4))
  discs.setAttribute('blown',blownHeads)

  // And the seeds, which are only drawn once they are in the air.
  const total = clocks.length*seeds
  const seedRoot = new Float32Array(total*4), spoke = new Float32Array(total*4), lucky = new Float32Array(total)
  // When each let go, how hard it was pushed, and how high the ground is where
  // it comes down. Those that never do have a ground far below.
  const blown = new THREE.BufferAttribute(new Float32Array(total*4),4).setUsage(THREE.DynamicDrawUsage)
  // How the stalk was leaning when it let go of them.
  const parted = new THREE.BufferAttribute(new Float32Array(total*2),2).setUsage(THREE.DynamicDrawUsage)
  clocks.forEach((head,i) => {
    head.first = i*seeds
    for (let k = 0; k < seeds; k++) {
      const n = i*seeds+k
      // Evenly around a sphere.
      const y = 1-2*(k+.5)/seeds
      const angle = k*2.39996+head.luck*9
      const flat = Math.sqrt(1-y*y)
      seedRoot.set([head.x,head.y,head.z,head.length],n*4)
      spoke.set([Math.cos(angle)*flat*head.size,y*head.size,Math.sin(angle)*flat*head.size,random()],n*4)
      lucky[n] = head.luck
      blown.setXYZW(n,-200,0,0,-99)
    }
  })
  const cloud = new THREE.BufferGeometry()
  cloud.setAttribute('position',new THREE.BufferAttribute(new Float32Array(total*3),3))
  cloud.setAttribute('root',new THREE.BufferAttribute(seedRoot,4))
  cloud.setAttribute('spoke',new THREE.BufferAttribute(spoke,4))
  cloud.setAttribute('luck',new THREE.BufferAttribute(lucky,1))
  cloud.setAttribute('blown',blown)
  cloud.setAttribute('parted',parted)
  const [stemmed,topped,flown] = clockMaterials(uniforms,{stages,landing,breeze})
  const stalkMesh = new THREE.Mesh(stalks,inside.wears(stemmed)), discPoints = new THREE.Points(discs,inside.wears(topped)), seedPoints = new THREE.Points(cloud,flown())
  scene.add(stalkMesh,discPoints,seedPoints)
  stalks.boundingSphere = discs.boundingSphere = new THREE.Sphere().setFromPoints(heads.map(({x,y,z}) => new THREE.Vector3(x,y,z)))
  stalks.boundingSphere.radius += 1.5
  seedPoints.frustumCulled = false
  // Nobody sees the seeds until they fly, nor when the last of them is down.
  const flying = Math.max(landing+1.8,5.8)+.5
  let loose = -99
  discPoints.renderOrder = 1
  seedPoints.renderOrder = 2

  const gale = {x:0, z:0, at:() => 0}
  const ripe = head => uniforms.time.value-head.blown > (stages.ripe+2)*head.pace
  function release(head, x, z) {
    const now = uniforms.time.value
    api.released?.(head)
    head.blown = loose = now
    blownHeads.setX(heads.indexOf(head),now)
    let px = gale.x*gale.at(head)*.8, pz = gale.z*gale.at(head)*.8
    for (const foot of uniforms.feet.value) {
      const dx = head.x-foot.x, dz = head.z-foot.y, d = Math.max(.05,Math.hypot(dx,dz))
      const push = 1.1*(1-THREE.MathUtils.smoothstep(d,.14,.48))/d
      px += dx*push
      pz += dz*push
    }
    const stop = landing*2/3, drift = stop-(1-Math.exp(-stop*.9))/.9, spent = (1-Math.exp(-stop*1.6))/1.6
    for (let k = 0; k < seeds; k++) {
      const n = head.first+k, own = spoke[n*4+3], other = own*13.7%1
      parted.setXY(n,px,pz)
      // Half-empty clocks have fewer to give.
      if (k < head.worn*seeds) { blown.setXYZW(n,-200,0,0,-99); continue }
      const vx = x*between(.6,1.2)+between(-.35,.35), vz = z*between(.6,1.2)+between(-.35,.35)
      let ground = -99
      if (k%4 === 1) {
        // This one comes down: the sums the shader does, to see on what.
        const far = drift*(1.35+.4*head.luck+.6*other)
        const lx = head.x+px*head.length+vx*spent+breeze[0]*far, lz = head.z+pz*head.length+vz*spent+breeze[1]*far
        const stony = boulderSpots.some(([a,b,r]) => Math.hypot(lx-a,lz-b) < r*1.5)
        if (!stony) ground = surface(lx,lz)+(wet(lx,lz) < 1 ? .05 : .3)
      }
      blown.setXYZW(n,now,vx,vz,ground)
    }
    blownHeads.needsUpdate = blown.needsUpdate = parted.needsUpdate = true
  }

  const api = {
    heads,
    /* How much of the clearing is ready to be run through. */
    get ripeness() { return clocks.filter(ripe).length/clocks.length },
    /* Blow on whatever is within reach. */
    puff(point, reach, x, z) {
      for (const head of clocks) if (ripe(head) && Math.hypot(head.x-point.x,head.z-point.z) < reach) release(head,x,z)
    },
    /* A shot strips everything along its path. */
    shock(from, direction, length) {
      for (const head of clocks) {
        const along = (head.x-from.x)*direction.x+(head.z-from.z)*direction.z
        const across = (head.x-from.x)*direction.z-(head.z-from.z)*direction.x
        if (!ripe(head) || along < -.5 || along > length+1 || Math.abs(across) > 3) continue
        // Not when it passes high overhead.
        if (above(from,direction,Math.max(0,along)) > 3.4) continue
        const push = Math.sign(across)*4*Math.exp(-Math.abs(across)*.5)
        release(head,direction.z*push+direction.x,-direction.x*push+direction.z)
      }
    },
    update(dt, time, feet, velocity, gusts) {
      uniforms.time.value = time
      seedPoints.visible = time-loose < flying+dt
      gale.x = gusts.direction.x
      gale.z = gusts.direction.z
      gale.at = gusts.blowing ? gusts.at : () => 0
      feet.forEach((foot,i) => uniforms.feet.value[i].set(foot.x,foot.z))
      const speed = Math.hypot(velocity.x,velocity.z)
      // At a run the air he pushes along reaches further than his feet.
      const reach = .55+.2*THREE.MathUtils.smoothstep(speed,1.6,3.2)
      for (const head of clocks) {
        let d = Infinity, dx = 0, dz = 0
        for (const foot of feet) {
          const x = head.x-foot.x, z = head.z-foot.z, away = Math.hypot(x,z)
          if (away < d) { d = away; dx = x; dz = z }
        }
        const squall = gusts.blowing ? gusts.at(head) : 0
        // Walking softly loses a few; running loses nearly all.
        const chance = d < reach ? .4*speed+Math.max(0,speed-1.6)*7 : 0
        // A gust strips each one as its front goes through; a few hang on.
        const gone = head.luck < .95 && squall > .3+.4*head.luck
        if (!(chance || gone) || !ripe(head)) {
          // Now and then one goes by itself.
          if (random() < dt*.00035 && ripe(head)) release(head,.3,-.1)
          continue
        }
        if (gone || random() < dt*chance) {
          const out = 1.1/Math.max(.3,d)
          release(head,dx*out+velocity.x*.35+gusts.direction.x*squall*8,dz*out+velocity.z*.35+gusts.direction.z*squall*8)
        }
      }
    }
  }
  return api
}
