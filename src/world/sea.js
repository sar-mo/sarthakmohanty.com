import * as THREE from 'three'
import { bank, flood, height, levelAt, offshore, seaward, shoreline, tide, waterline } from './terrain.js'
import { breaker, breaking, wash as washed, water as standing } from './shore.js'
import { ocean } from './ocean.js'
import { surge } from './surge.js'
import { foam } from './foam.js'
import { inside } from '../drawing/inside.js'
import { above } from './burn.js'
import { pressed, splashing } from './splash.js'
import { rows } from '../drawing/rows.js'
import { brineMaterial } from './brine.js'
import { strand } from './strand.js'

// The strip of beach that remembers things: from far up the sand to the edge of
// the world, along the whole coast. Measured across from the usual waterline.
const strip = {from:-10.4, to:18, along:48}
const most = 8
const clamp = THREE.MathUtils.clamp

// The sea's own waves, and the ones a shot sends through them.
const wash = (z, time) => washed(z,time)+surge.lap(z)
function water(x, z, time) {
  const over = standing(x,z,time)
  if (!surge.awake) return over
  const s = seaward(x,z)
  if (s > 0) return Math.max(.02,over+surge.at(x,z)-surge.gap(x,z)*breaker(s,z,time))
  return over || wash(z,time)+s <= 0 ? over : .03
}

/*
 * What the beach remembers. One picture holds ripples, foam and how wet the
 * sand is; another holds footprints. Both are redrawn from themselves each
 * frame, so a wave that has gone leaves the sand dark, and the next one
 * smooths out whatever was walked into it.
 */
export function coast(coarse) {
  const cell = coarse ? .078 : .056
  const wide = Math.round((strip.to-strip.from)/cell), tall = Math.round(strip.along*2/cell)
  const uniforms = {
    seaTime:{value:0}, flood, ...surge.uniforms, shoreMap:{value:null}, printMap:{value:null}
  }
  const hits = Array.from({length:most}, () => new THREE.Vector4(0,0,1,0))
  const soles = Array.from({length:4}, () => new THREE.Vector4(0,0,0,0))
  // Webbed feet: where, which way, and how long.
  const webs = Array.from({length:4}, () => new THREE.Vector4(0,0,0,0))
  // Whatever stands in the water: four legs, then rocks, and then the boat, which only the
  // later kinds of foam know about.
  const stands = Array.from({length:most+6}, () => new THREE.Vector4(0,0,0,0))
  const slots = {seaTime:uniforms.seaTime, flood, ...surge.uniforms, dt:{value:0}, hits:{value:hits}, soles:{value:soles}, webs:{value:webs}, stands:{value:stands}}
  let used = 0, memory = null
  const remembered = renderer => memory ??= strand(renderer,slots,{strip,cell,wide,tall})
  return {
    uniforms, soles, stands,
    /* What it is drawn with, where it is drawn. */
    material:renderer => remembered(renderer).material,
    /* A bird's foot comes down on the sand. */
    web(x, z, yaw, size) { webs.find(web => web.w <= 0)?.set(x,z,yaw,size) },
    /* Shove the surface down at a point. */
    push(x, z, radius, force) {
      const s = offshore(x,z)
      if (s < strip.from || s > strip.to || used >= most) return
      hits[used++].set(s,z,Math.max(radius,cell*1.6),force)
    },
    render(renderer, dt, middle = 0, reach = strip.along) {
      const {step} = remembered(renderer)
      slots.dt.value = dt
      // Only the stretch in view is worth working out. The rest waits.
      const from = clamp(Math.floor((middle-reach+strip.along)/cell),0,tall), to = clamp(Math.ceil((middle+reach+strip.along)/cell),0,tall)
      step(from,Math.max(1,to-from))
      ;[uniforms.shoreMap.value,uniforms.printMap.value] = memory.maps
      for (let i = 0; i < used; i++) hits[i].w = 0
      used = 0
      for (const sole of soles) sole.w = 0
      for (const web of webs) web.w = 0
    }
  }
}


/* The water itself, and everything that gets wet in it. */
export function sea(scene, sky, shore, sparks, coarse) {
  let seed = 9091
  const swell = ocean(() => (seed = seed*16807%2147483647)/2147483647)
  const uniforms = {
    ...sky, ...shore.uniforms, ...swell.uniforms, ...foam.uniforms,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)
  }
  const laid = {
    transparent:true,
    // Colour is laid over what is below. Alpha marks puddles for the last pass,
    // so deep water wipes the mark and a thin film lets it through.
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.OneFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor
  }
  const material = inside.wears(foam.wears(brineMaterial(laid,uniforms,scene,strip)))

  // Fine across the beach, coarse out at sea, and cut into lengths so that only
  // the stretch on screen is drawn.
  const across = [-9]
  while (across.at(-1) < 44) across.push(across.at(-1)+Math.min(1.1,(coarse ? .15 : .1)+Math.max(0,across.at(-1)-4)*.035))
  const step = coarse ? .42 : .3, length = 11
  const inshore = new Map(), beyond = new Map()
  function lay(span, from, length, step, list) {
    const position = [], bed = [], fresh = [], index = [], rows = Math.round(length/step)
    for (let j = 0; j <= rows; j++) for (let i = 0; i < span.length; i++) {
      const z = from+length*j/rows, x = shoreline(z)-span[i]
      position.push(x,0,z)
      bed.push(height(x,z))
      fresh.push(bank(x,z) < .1 ? levelAt(x,z) : -9)
      if (j < rows && i < span.length-1) {
        const a = j*span.length+i, b = a+span.length
        index.push(a,a+1,b,b,a+1,b+1)
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    geometry.setAttribute('bed',new THREE.Float32BufferAttribute(bed,1))
    geometry.setAttribute('fresh',new THREE.Float32BufferAttribute(fresh,1))
    geometry.setIndex(index)
    list.set(span[0]+','+from,geometry)
  }
  const split = across.findIndex(s => s > 18)
  for (const span of [across.slice(0,split+1),across.slice(split)]) for (let from = -44; from < 44; from += length) lay(span,from,length,step,inshore)
  // The rest of it, as far as the haze, for whoever looks out from the shore.
  const open = [across.at(-1),49,56,65,77,92,112]
  for (const from of [-122,44]) {
    lay(across.filter((_,i) => i%3 === 0 || i === across.length-1),from < 0 ? -70 : from,26,1,beyond)
    lay([-9,-6,-3,0,3,6,10,15,21,28,36,...open],from < 0 ? from : 70,52,4,beyond)
  }
  lay(open,-96,192,4,beyond)
  const [meshes,outer] = [inshore,beyond].map(list => {
    const group = new THREE.Group()
    rows(scene,list,material,{room:2-tide,parent:group,order:1,shadow:false})
    scene.add(group)
    return group
  })

  const pale = new THREE.Color()
  const shade = (light = 1) => pale.copy(sky.direct.value).multiplyScalar(.34).add(sky.ambient.value).multiplyScalar(light).clone()
  const between = (a,b) => a+Math.random()*(b-a)
  // Never the same waves to begin with.
  let time = 40+Math.random()*600
  function drops(x, z, amount, out, up, dx = 0, dz = 0) {
    const y = height(x,z)+Math.max(.03,water(x,z,time))
    for (let i = 0; i < amount; i++) {
      const angle = Math.random()*Math.PI*2, pace = out*between(.35,1)
      sparks.droplet(x+Math.cos(angle)*.1,y,z+Math.sin(angle)*.1,Math.cos(angle)*pace+dx,up*between(.4,1),Math.sin(angle)*pace+dz,shade(between(.85,1.15)))
    }
  }
  const splash = splashing(sparks,shade)
  const landed = sparks.landed
  sparks.landed = (x,z) => { landed?.(x,z); if (water(x,z,time) > .01) shore.push(x,z,.09,.5) }
  let feet = [], waded = 0, count = null, reached = 1
  const falls = []
  const boils = []

  return {
    uniforms,
    // Running even when nobody is close enough to the water to see it.
    always:false,
    /* Whether anybody can see all the way out. */
    far:false,
    get time() { return time },
    /* How far up the last wave got, which is how far the sand is still wet. */
    get reached() { return reached },
    water:(x,z) => water(x,z,time),
    /* Now, or so many seconds from now. */
    wash:(z, later = 0) => wash(z,time+later),
    /* Which way the wash is carrying things here, up the sand or back. */
    drag:(x,z) => {
      const s = seaward(x,z)
      if (s > 1.8) return .16+.5*(breaker(s,z,time) > .1 ? 1 : 0)
      return (wash(z,time)-wash(z,time-.05))/.05*(1-THREE.MathUtils.smoothstep(s,-.2,1.8))
    },
    push:shore.push, web:shore.web, drops, flow:surge.flow,
    /* The graphics card does the swell from here on, where it can. */
    hand:swell.hand,
    /* Rocks and such, which stay where they are. */
    around(things, boat) { surge.rocks(things); boat.forEach(({x,z,r},i) => shore.stands[i+most+4].set(offshore(x,z),z,r,-1)); things.slice(0,most).forEach(({x,z,r},i) => shore.stands[i+4].set(offshore(x,z),z,r,1)) },
    get waded() { return waded },
    wade(positions) { feet = positions.map(position => ({position,at:position.clone(),down:true,pace:0,dx:0,dz:0})) },

    /* A shot out over the water: it tears a line of spray along the surface. */
    shock(from, direction, length, leaves) {
      const spots = []
      for (let s = .5; s < Math.min(length,26); s += .17) {
        const x = from.x+direction.x*s, z = from.z+direction.z*s
        const over = water(x,z,time)
        // From up the hill it can pass far overhead, and the sea never knows.
        if (over > .015 && above(from,direction,s)-over < 3.4) spots.push({x,z,s})
      }
      if (!spots.length) return
      const first = spots[0].s
      surge.strike(from,direction,first,spots.at(-1).s,time)
      boils.push({spots,age:0,due:0})
      for (const {x,z} of spots) leaves?.burst(x,z,3)
      for (const {x,z,s} of spots) falls.push({x,z,wait:(s-first)*.02,dx:direction.x,dz:direction.z,tall:.45+.55*Math.min(1,(s-first)*.6)})
      return spots
    },

    /* The open water. Only asked for while somebody can see it. */
    roll() { swell.update(time) },

    update(dt, player, yaw) {
      const near = this.always || player.x < -4
      meshes.visible = near
      outer.visible = this.far
      if (!near) return
      time += dt
      shore.uniforms.seaTime.value = time
      surge.update(dt,time)
      const {n,force} = breaking(player.z,time)
      if (n !== count) { if (count !== null) this.broke?.(force,{x:waterline(player.z)-2.4,y:tide+flood.value,z:player.z}); count = n }
      reached = Math.max(wash(player.z,time),reached-dt*.12)

      let made = 0
      for (let i = falls.length-1; i >= 0; i--) {
        const fall = falls[i]
        if ((fall.wait -= dt) > 0 || made > 3) continue
        made++
        falls.splice(i,1)
        const {x,z,dx,dz,tall} = fall
        shore.push(x,z,.2,1)
        const y = height(x,z)+water(x,z,time)
        for (let n = 0; n < (coarse ? 6 : 10); n++) {
          const side = Math.random()+Math.random()-1, up = (6.4-3.8*Math.abs(side))*(.3+.7*Math.sqrt(Math.random()))*tall, slip = between(.5,1.4)
          sparks.droplet(x+between(-.07,.07),y,z+between(-.07,.07),-dz*side*2.1+dx*slip,up,dx*side*2.1+dz*slip,shade(between(.75,1.4)),1.7,.03+.06*Math.random()**2)
        }
        for (let n = 0; n < 2; n++) sparks.steam(x+between(-.17,.17),y+between(.1,.9),z+between(-.17,.17),shade(1.1),between(.08,.16))
      }
      for (let i = boils.length-1; i >= 0; i--) {
        const boil = boils[i]
        boil.age += dt
        boil.due += dt*Math.min(18,boil.spots.length*.7)*Math.exp(-boil.age*.8)
        for (; boil.due > 1; boil.due--) {
          const {x,z} = boil.spots[Math.floor(Math.random()*boil.spots.length)]
          sparks.steam(x+between(-.3,.3),height(x,z)+water(x,z,time)+.05,z+between(-.3,.3),shade(1.05),between(.14,.26))
        }
        if (boil.age > 4.5) boils.splice(i,1)
      }

      splash.update(dt,shore.push)
      waded = 0
      feet.forEach((foot,i) => {
        const {position,at} = foot
        const s = offshore(position.x,position.z), stand = shore.stands[i]
        stand.w = 0
        if (s < strip.from || s > strip.to) { foot.down = true; at.copy(position); return }
        const up = position.y-height(position.x,position.z)-.185, over = water(position.x,position.z,time)
        const down = up < .03
        if (over > .03 && up < over) stand.set(s,position.z,.17,.85)
        const pace = Math.hypot(position.x-at.x,position.z-at.z)/dt
        if (down && over < .012) shore.soles[i].set(position.x,position.z,yaw,foot.down ? .12 : 1)
        if (over > .012 && up < over) {
          // In it: the leg shoulders water aside, and a step makes a splash.
          if (down && !foot.down) {
            const force = pressed(foot.pace*.25,over)
            shore.push(position.x,position.z,.11+.3*Math.min(.45,over),(1.2+3*force)*between(.75,1.25))
            splash.at(position.x,position.y-up-.185+over+.02,position.z,{force,depth:over,dx:foot.dx,dz:foot.dz})
          } else if (pace > .5) shore.push(position.x,position.z,.15,Math.min(3.4,pace*.8)*dt*16)
        } else if (foot.wet && up >= over && s > -4) {
          // Coming out it drips.
          if (over > .03) splash.drip(position.x,position.y-.12,position.z,3)
        }
        foot.wet = over > .012 && up < over
        if (foot.wet) waded = Math.max(waded,over)
        if (!down) { foot.pace = Math.max(pace,foot.pace*.8); if (pace > .5) { foot.dx = (position.x-at.x)/dt; foot.dz = (position.z-at.z)/dt } }
        foot.down = down
        at.copy(position)
      })
    }
  }
}
