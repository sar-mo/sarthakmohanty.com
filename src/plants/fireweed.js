import * as THREE from 'three'
import { height, sand, wet, verge, shade, glade } from '../world/terrain.js'
import { burnShader, regrow } from '../world/burn.js'
import { solid } from '../drawing/stencil.js'
import { willowMaterial } from './willow.js'
import { keep, recall } from '../keep.js'

const most = 14
const {clamp, smoothstep:smooth} = THREE.MathUtils
const tau = 2*Math.PI
const between = (a, b) => a+Math.random()*(b-a)
// Seconds in the life of a stem: up, in flower from the bottom, in seed, gone.
const life = {up:18, bloom:10, half:38, spent:470, silk:500, dry:760, gone:860}
// How far up the flowers have got. Quick at first, so that somebody sees it.
const reached = age => .5*smooth(age,life.bloom,life.half)+.5*clamp((age-life.half)/(life.spent-life.half),0,1)
// Where along the stem the flowers start.
const low = .44

/* One stem. x and z are how far off its middle, `along` is how far up it. */
function stem() {
  const position = [], along = [], kind = [], color = [], index = []
  const tone = new THREE.Color()
  const vertex = (x, y, z, h, part, tint) => { position.push(x,y,z); along.push(h); kind.push(part); tone.set(tint); color.push(tone.r,tone.g,tone.b); return along.length-1 }
  let last = null
  for (const [h,r] of [[0,.026],[.3,.022],[.6,.017],[.85,.011],[1,.004]]) {
    const ring = [0,1,2].map(i => vertex(Math.cos(i/3*tau)*r,0,Math.sin(i/3*tau)*r,h,0,h < .4 ? '#7d5a3e' : '#8d4a4c'))
    if (last) ring.forEach((_,i) => { const j = (i+1)%3; index.push(last[i],ring[i],ring[j],last[i],ring[j],last[j]) })
    last = ring
  }
  // Narrow willow leaves going round and up, shorter toward the flowers.
  for (let i = 0; i < 28; i++) {
    const h = .06+.46*i/27, a = i*2.4, c = Math.cos(a), s = Math.sin(a), long = .33*(1-.5*i/27), wide = .017
    const tint = i%3 ? '#5e8a48' : '#6f9a50'
    const [p,q,r,t] = [vertex(0,0,0,h,1,tint),vertex(c*long*.45-s*wide,long*.3,s*long*.45+c*wide,h,1,tint),vertex(c*long*.45+s*wide,long*.3,s*long*.45-c*wide,h,1,'#86a86a'),vertex(c*long,long*.16,s*long,h,1,tint)]
    index.push(p,q,t,p,t,r)
  }
  // Flowers: four notched petals facing out, on the long thin pod to be.
  for (let i = 0; i < 26; i++) {
    const f = i/25, h = low+.03+(.97-low)*f, a = i*2.4+.7, c = Math.cos(a), s = Math.sin(a), size = .13*(1-.6*f), out = .14*(1-.66*f)
    const heart = vertex(c*out,.02,s*out,h,2,'#b8407f')
    for (let k = 0; k < 4; k++) {
      const b = k/4*tau+.785, point = (turn, r) => { const u = Math.cos(b+turn)*size*r, v = Math.sin(b+turn)*size*r; return vertex(c*(out+.012)-s*u,.02+v,s*(out+.012)+c*u,h,2,k%2 ? '#ec96c6' : '#e07db5') }
      index.push(heart,point(-.55,1),point(.55,1))
    }
    index.push(vertex(-s*.007,0,c*.007,h,3,'#94506a'),vertex(s*.007,0,-c*.007,h,3,'#94506a'),vertex(c*out*1.35,.075,s*out*1.35,h,3,'#a05a68'))
  }
  const geometry = new THREE.InstancedBufferGeometry()
  for (const [name,list,wide] of [['position',position,3],['along',along,1],['kind',kind,1],['color',color,3]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(list,wide))
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(position.map((_,i) => i%3 === 1 ? 1 : 0),3))
  geometry.setIndex(index)
  return geometry
}

/*
 * What comes back first where the ground has burned: a stem here and there
 * along the scar, never many. They flower from the bottom up, go to seed, and
 * now and then a bit of their silk starts another somewhere else.
 */
export function fireweed(world) {
  const {scene, burn, life:living, zoo, robot, wind, obstacles = [], flock} = world
  const plants = [], coming = [], spires = []
  const geometry = stem()
  const lists = ['root','stage','bend'].map(name => {
    const list = new THREE.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute(name,list)
    return list
  })
  const [root,stage,bend] = lists
  const growing = `
    attribute float along, kind;
    attribute vec4 root;   // where, and how tall
    attribute vec4 stage;  // risen, how far the flowers have got, in seed, dried up
    attribute vec4 bend;   // leaning, turned, tone (+1 once it has caught fire)
    varying vec3 autumn;
    ${burnShader}
    vec3 grown() {
      float rise = stage.x, a = along*rise, tall = root.w;
      vec3 q = position;
      autumn = vec3(0.,fract(bend.w),0.);
      if (kind > .5 && kind < 1.5) {
        float out1 = smoothstep(along*.8,along*.8+.3,rise);
        q *= out1*(.85+.3*autumn.y); q.y -= dot(q.xz,q.xz)*(1.2+5.*stage.w);
        autumn.x = max(smoothstep(.1,.9,stage.z-along*.8),stage.w);
      } else if (kind > 1.5) {
        // Each waits its turn as a drooping bud, opens, and leaves a pod.
        float f = (along-${low.toFixed(2)})/${(1-low).toFixed(2)}, turn = stage.y*1.7-f;
        float seen = smoothstep(along*.75,along*.75+.25,rise), open = smoothstep(.04,.2,turn)*(1.-smoothstep(.72,.84,turn));
        if (kind < 2.5) {
          float bud = 1.-smoothstep(.74,.84,turn);
          vec2 out2 = normalize(position.xz+1e-5);
          vec3 shut = vec3(out2*.06,-.035).xzy;
          q = mix(shut+(position-vec3(out2*length(position.xz),.02).xzy)*.34,position,open)*seen*bud;
          autumn.z = 1.-open;
        } else {
          float pod = smoothstep(.1,.8,turn);
          q *= mix(.45,1.,pod)*seen; q.y *= pod*(1.-.9*stage.z);
          autumn.x = stage.z;
        }
      } else autumn.x = stage.w;
      if (kind > 1.5) q *= .82+.33*autumn.y;
      float c = cos(bend.z), s = sin(bend.z);
      q.xz = mat2(c,s,-s,c)*q.xz;
      // A shoot comes up with its head bowed.
      float bow = (1.-smoothstep(.5,1.,rise))*a*a*.25;
      vec2 lean = bend.xy*a*a+vec2(c,s)*(bow+.04*sin(a*5.+bend.z)*a);
      vec2 fire = burnAt(root.xz);
      // It comes up while the ground is still black, so only a new fire counts.
      float burnt = step(1.,bend.w)*charred(fire.x)*smoothstep(.12,.5,fire.y);
      autumn.x = max(autumn.x,burnt); autumn.z = max(autumn.z*(1.-burnt),0.);
      q += vec3(lean.x,a-.35*dot(lean,lean),lean.y)*vec3(tall);
      q.y *= 1.-.85*burnt;
      if (burnt > .02) autumn.y = -burnt;
      return root.xyz+q;
    }
  `
  const paint = material => {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,burn.uniforms)
      shader.vertexShader = growing+shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed = grown();')
      shader.fragmentShader = 'varying vec3 autumn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.46,.07,.2),autumn.z*.8);
        diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.36,.1,.05),vec3(.34,.22,.11),.5+.5*autumn.y),autumn.x*.85);
        if (autumn.y < 0.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.03,.024,.026),-autumn.y);`)
        // Lit like the grass, from above, whichever side is showing.
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif (!gl_FrontFacing) normal = -normal;')
    }
    material.customProgramCacheKey = () => material.type+'fireweed'
    return material
  }
  const mesh = new THREE.Mesh(geometry,paint(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9,...solid})))
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes it, to compare.
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    window.willow = [[mesh.material,willowMaterial(burn.uniforms,low)]]
    if (!trial) mesh.material = window.willow[0][1]
  }
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({side:THREE.DoubleSide})
  mesh.customDepthMaterial.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,burn.uniforms)
    shader.vertexShader = growing+shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed = grown();')
  }
  mesh.customDepthMaterial.customProgramCacheKey = () => 'fireweed shade'
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)

  const suits = (x, z) => sand(x,z) < .1 && wet(x,z) > 1.6 && verge(x,z) > .25 && shade(x,z) < .05 && glade(x,z) < .3
    && obstacles.every(rock => rock.gap(x,z) > -.45) && [...plants,...coming].every(other => Math.hypot(other.x-x,other.z-z) > .6)
    && !(world.hibiscus && Math.hypot(world.hibiscus.at.x-x,world.hibiscus.at.z-z) < 2)
  function sow({x, z, age = 0, tall = between(1.42,2.02), child = false}) {
    if (plants.length >= most) return null
    const y = height(x,z)
    // The same saved shoot keeps its bearing and its bend on the next visit.
    const seed = Math.round(x*100)*.73+Math.round(z*100)*1.37
    const spin = Math.sin(seed)*Math.PI, tone = .5+.5*Math.cos(seed*1.9)
    const rest = new THREE.Vector2(.12*Math.sin(seed*1.7),.09*Math.cos(seed*.7))
    const plant = {x,z,age,tall,child,at:new THREE.Vector3(x,y+tall*.75,z),spin,tone,rest,
      haste:between(.85,1.2),lean:rest.clone(),speed:new THREE.Vector2(),
      open:0,health:1,weight:0,bee:null,climb:true,silk:between(2,9),heir:child || Math.random() < .5,burnt:0,
      // Where a bee sits: h goes up through the flowers that are open now.
      seat(h, into) {
        const front = clamp(reached(plant.age)*1.7-.6+.45*h,0,1)
        const t = clamp(plant.age/life.up,0,1), rise = t*(2-t)*.99+.01
        const a = (low+(1-low)*front)*rise
        // Match the bowed tip in grown(), including when it first flowers.
        const curve = (1-smooth(rise,.5,1))*a*a*.25+.04*Math.sin(a*5+spin)*a
        const dx = plant.lean.x*a*a+Math.cos(spin)*curve, dz = plant.lean.y*a*a+Math.sin(spin)*curve
        return into.set(x+dx*tall+.06,y+(a-.35*(dx*dx+dz*dz))*tall,z+dz*tall+.09)
      }}
    // For butterflies; see hibiscus.js.
    plant.flower = {x, z, get health() { return plant.open > .7 && plant.health ? 1 : 0 }, top:into => plant.seat(.6,into)}
    plants.push(plant)
    return plant
  }

  /* ---- After a shot ---- */
  const {shot} = living
  let calm = 0
  living.shot = (origin, direction, length) => {
    shot(origin,direction,length)
    for (const plant of plants) {
      const s = clamp((plant.x-origin.x)*direction.x+(plant.z-origin.z)*direction.z,0,length)
      if (Math.hypot(plant.x-origin.x-direction.x*s,plant.z-origin.z-direction.z*s) < .7) { plant.health = 0; plant.burnt = 1.2 }
    }
    // Often nothing comes, and never again so soon after the last time.
    const crowd = plants.length+coming.length
    if (calm > 0 || Math.random() > .5*(1-crowd/most)) return
    const {data,width} = burn.uniforms.scorch.value.image
    const middle = between(1.5,Math.max(2,length-1)), many = 2+Math.floor(Math.random()**2*3)
    for (let i = 0, found = 0; i < 24 && found < many && plants.length+coming.length < most; i++) {
      const s = clamp(middle+between(-2.4,2.4),1,length), w = between(-.6,.6)
      const x = origin.x+direction.x*s-direction.z*w, z = origin.z+direction.z*s+direction.x*w
      // Only where the fire really went: the map has the shape of the scar.
      const cell = (Math.floor((z/90+.5)*width)*width+Math.floor((x/90+.5)*width))*2+1
      if (!(data[cell] > .4) || !suits(x,z)) continue
      coming.push({x,z,wait:regrow.start+between(-4,2)})
      found++
      calm = 45
    }
  }

  /* ---- Silk ---- */
  const blades = new THREE.BufferGeometry()
  blades.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:7}, (_,i) => { const a = i/7*tau, c = Math.cos(a), s = Math.sin(a); return [0,0,0,c*.06-s*.007,.05,s*.06+c*.007,c*.06+s*.007,.05,s*.06-c*.007] }).flat(),3))
  const drifting = zoo ? Array.from({length:5}, () => {
    const group = new THREE.Group(); group.add(zoo.part(blades,'#f6f0e4')); group.visible = false; zoo.add(group)
    return {group,at:group.position,speed:new THREE.Vector3(),age:0,fertile:false,seed:between(0,9)}
  }) : []
  function loosen(plant) {
    const bit = drifting.find(bit => !bit.group.visible)
    if (!bit) return
    bit.group.visible = true; bit.age = 0
    plant.seat(Math.random(),bit.at); bit.speed.set(0,.25,0)
    bit.fertile = plant.heir && !plant.child
    if (bit.fertile) plant.heir = false
  }
  function drift(bit, dt, time) {
    const {at,speed,group} = bit, gust = wind?.at(at) ?? 0, t = time+bit.seed
    bit.age += dt
    speed.x += (.42+.3*Math.sin(t*.7)+gust*5-speed.x)*dt*1.6
    speed.z += (-.15+.35*Math.sin(t*.53+2)-gust*1.8-speed.z)*dt*1.6
    speed.y += (.28*Math.sin(t*.9)+(bit.age < 6 ? .16 : -.12)-speed.y)*dt*1.6
    at.addScaledVector(speed,dt)
    group.rotation.set(.4*Math.sin(t*1.1),t*.5,.4*Math.cos(t*.8))
    const floor = height(at.x,at.z)
    // It comes down in the grass and is gone.
    group.scale.setScalar(Math.min(1,bit.age*2)*smooth(at.y-floor,.02,.25))
    if (at.y > floor+.03 && bit.age < 90) return
    group.visible = false
    if (bit.fertile && plants.length+coming.length < 10 && suits(at.x,at.z)) coming.push({x:at.x,z:at.z,child:true,wait:between(40,100)})
  }

  for (const [x,z,tall,age,child] of recall('fireweed',[])) sow({x,z,tall,age,child:Boolean(child)})
  let saving = 0, visit = 20, trouble = false
  const save = () => keep('fireweed',plants.filter(plant => plant.health && plant.age < life.dry).map(plant => [+plant.x.toFixed(2),+plant.z.toFixed(2),+plant.tall.toFixed(2),Math.round(plant.age),plant.child ? 1 : 0]))
  return {
    spires, plants, coming, sow,
    update(dt, time) {
      calm -= dt
      for (let i = coming.length-1; i >= 0; i--) if ((coming[i].wait -= dt) < 0) { sow(coming[i]); coming.splice(i,1); trouble = true }
      for (const bit of drifting) if (bit.group.visible) drift(bit,dt,time)
      spires.length = 0
      for (let i = plants.length-1; i >= 0; i--) {
        const plant = plants[i]
        plant.age += dt*plant.haste
        if (plant.burnt && (plant.burnt -= dt) <= 0 || plant.age > life.gone) { plants.splice(i,1); trouble = true }
      }
      geometry.instanceCount = plants.length
      mesh.visible = plants.length > 0
      if ((saving += dt) > 25 || trouble) { if (plants.length || trouble) save(); saving = 0; trouble = false }
      if (!plants.length) return
      for (let i = 0; i < plants.length; i++) {
        const plant = plants[i], {age,lean,speed,x,z} = plant
        const t = clamp(age/life.up,0,1), front = reached(age), seed = smooth(age,life.silk-40,life.silk+60), dry = smooth(age,life.dry-90,life.dry)
        plant.open = plant.health && front > .06 && front < .92 ? 1 : 0
        if (plant.open) spires.push(plant)
        if (seed > .5 && age < life.dry && (plant.silk -= dt) < 0) { plant.silk = between(7,20); loosen(plant) }
        // A spring in the wind, pushed over by feet, and by a bee that lands.
        const gust = wind?.at(plant) ?? 0
        let gx = plant.rest.x+.05+.05*Math.sin(time*1.1+x+plant.spin)*Math.sin(time*.43+z)+gust*.4+(plant.bee?.weight ?? 0)*.08, gz = plant.rest.y+.02*Math.sin(time*.9+z*2+plant.spin)-gust*.15
        for (const foot of robot.feet) {
          const dx = x-foot.x, dz = z-foot.z, d = Math.hypot(dx,dz)
          if (d < .5) { gx += dx/(d+.01)*(1-d/.5)*1.1; gz += dz/(d+.01)*(1-d/.5)*1.1 }
        }
        speed.x += ((gx-lean.x)*60-speed.x*4)*dt; speed.y += ((gz-lean.y)*60-speed.y*4)*dt
        lean.addScaledVector(speed,dt)
        const sink = smooth(age,life.dry,life.gone)
        root.setXYZW(i,x,plant.at.y-plant.tall*(.75+sink),z,plant.tall)
        stage.setXYZW(i,t*(2-t)*.99+.01,front,seed,dry)
        bend.setXYZW(i,lean.x,lean.y,plant.spin,plant.tone*.99+(plant.burnt > 0 ? 1 : 0))
      }
      for (const list of lists) list.needsUpdate = true
      if ((visit -= dt) < 0) {
        visit = between(20,50)
        const plant = spires[Math.floor(Math.random()*spires.length)]
        const fly = plant && flock?.flock.find(fly => fly.state === 'fly' && !fly.fear && !fly.guide && !fly.seat && fly.position.distanceTo(plant.at) < 9)
        if (fly) fly.flower = plant.flower
      }
    }
  }
}
