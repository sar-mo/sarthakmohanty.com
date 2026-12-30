import * as THREE from 'three'
import { depthAt, pools, pond, run, stepped, surface, wet as wetness } from './terrain.js'
import { pressed, splashing } from './splash.js'
import { picture } from '../drawing/picture.js'

export const columns = 104
export const rows = 68
// Half of what the world has. Waves this small would be gone before anyone saw them.
const gravity = 4.6
// Steps a second. The finest cells under the deepest water would bear half as many.
const beat = 60
const inside = (x,z,reach = 1.06) => wetness(x,z) < reach && !stepped(x,z)
// The puddles, then stretches of the stream: the pond, the ford, and between.
const sheet = (x,rx,rz) => ({x,z:run(x),rx,rz,stream:true,cell:.07})
export const waters = [...pools.map(pool => ({...pool,cell:.045})),{...pond,stream:true,cell:.07},sheet(-.2,3.3,2.1),sheet(-6.2,2.9,2.1),sheet(6.6,3.4,2.1),sheet(-17.4,3.64,2.4)]

/*
 * Each puddle, and each stretch of the stream, is a small sheet of simulated water. Things push it, and the
 * waves spread, cross, and die out by themselves. They run quick over deep water and
 * slow over shallow, so toward an edge they bunch up and swing round to face it.
 * A sheet that is not in the picture lies still, and nothing stirs it.
 */
export function water(sky, sparks, stones) {
  const count = columns*rows
  const data = new Uint16Array(count*waters.length)
  const map = new THREE.DataTexture(data,columns,rows*waters.length,THREE.RedFormat,THREE.HalfFloatType)
  map.minFilter = map.magFilter = THREE.LinearFilter
  map.needsUpdate = true
  const sheets = waters.map((pool,index) => {
    const {cell} = pool
    // Deep in the middle; the edges soak waves up instead of bouncing them.
    const keep = new Float32Array(count), pull = new Float32Array(count)
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
      const x = (i+.5-columns/2)*cell, z = (j+.5-rows/2)*cell
      const q = pool.stream ? Math.max(stepped(x+pool.x,z+pool.z) ? 2 : 0,.96+(wetness(x+pool.x,z+pool.z)-1)*.7,Math.abs(x)/3.64*1.12) : Math.hypot(x/pool.rx,z/pool.rz)
      const edge = i && j && i < columns-1 && j < rows-1
      const deep = q < 1.3 ? depthAt(x+pool.x,z+pool.z) : 0
      pull[j*columns+i] = gravity*Math.max(.012,Math.min(.5,deep))/(cell*cell)/beat
      // A film of water holds on to its bed, and nothing travels far in it.
      keep[j*columns+i] = edge ? Math.exp(-(1+7*Math.exp(-deep/.035)+38*THREE.MathUtils.smoothstep(q,.9,1.22))/beat) : 0
    }
    // Most of the sheet is dry land. Only what lies between these, row by row, is worth a look.
    const first = new Uint8Array(rows).fill(columns), last = new Uint8Array(rows)
    for (let j = 1; j < rows-1; j++) for (let i = 1; i < columns-1; i++) if (keep[j*columns+i] > .8) { first[j] = Math.min(first[j],i); last[j] = i }
    // A little larger than it is, so that it moves by the time it comes in.
    const box = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(pool.x,0,pool.z),new THREE.Vector3(columns*cell+2,6,rows*cell+2))
    return {pool,index,box,keep,pull,first,last,level:new Float32Array(count),rise:new Float32Array(count),active:0,seen:true}
  })
  const rolling = new Map(stones.map(stone => [stone,{wet:null,at:stone.position.clone()}]))
  const pale = new THREE.Color()
  const falls = []
  const boils = []
  // How deep each leg is in it, and how long it goes on dripping.
  const legs = new Map()
  let feet = []
  let spare = 0

  // Shove the surface down at a point; what leaves the middle rims the edge.
  // Deep water gives a wide slow swell, and a film of it only a tight little ring.
  function push(x, z, radius, force) {
    const deep = Math.min(.5,depthAt(x,z))
    radius = Math.max(.075,radius*(.6+1.7*deep))
    force *= .4+2.4*Math.min(.3,deep)
    for (const sheet of sheets) {
      if (!sheet.seen) continue
      const {pool,rise,first,last} = sheet, {cell} = pool
      const cx = (x-pool.x)/cell+columns/2-.5
      const cz = (z-pool.z)/cell+rows/2-.5
      const reach = radius*2.6/cell
      if (cx < -reach || cz < -reach || cx > columns+reach || cz > rows+reach) continue
      for (let j = Math.max(1,Math.ceil(cz-reach)); j < Math.min(rows-1,cz+reach); j++) {
        for (let i = Math.max(first[j],Math.ceil(cx-reach)); i <= Math.min(last[j],cx+reach); i++) {
          const s = ((i-cx)**2+(j-cz)**2)*cell*cell/(radius*radius)
          rise[j*columns+i] -= force*(1-s)*Math.exp(-s)
        }
      }
      sheet.active = 4
    }
  }
  function step(sheet) {
    const {level,rise,keep,pull,first,last} = sheet
    for (let j = 1; j < rows-1; j++) for (let k = j*columns+first[j], end = j*columns+last[j]; k <= end; k++) {
      const bend = level[k-1]+level[k+1]+level[k-columns]+level[k+columns]-4*level[k]
      rise[k] = (rise[k]+bend*pull[k])*keep[k]
    }
    for (let j = 1; j < rows-1; j++) for (let k = j*columns+first[j], end = j*columns+last[j]; k <= end; k++) {
      // A touch of smoothing keeps it from ever turning jagged.
      const bend = rise[k-1]+rise[k+1]+rise[k-columns]+rise[k+columns]-4*rise[k]
      level[k] = (level[k]+(rise[k]+bend*.06)/beat)*keep[k]
    }
  }

  const shade = (light = 1) => pale.copy(sky.direct.value).multiplyScalar(.28).add(sky.ambient.value).multiplyScalar(light).clone()
  function drops(x, z, amount, out, up) {
    const y = surface(x,z)+.03
    for (let i = 0; i < amount; i++) {
      const angle = Math.random()*Math.PI*2
      const pace = out*(.35+.65*Math.random())
      sparks.droplet(x+Math.cos(angle)*.1,y,z+Math.sin(angle)*.1,Math.cos(angle)*pace,up*(.4+.6*Math.random()),Math.sin(angle)*pace,shade(.85+.3*Math.random()))
    }
  }
  const splash = splashing(sparks,shade)
  sparks.landed = (x,z) => { if (inside(x,z,1)) push(x,z,.07,.4) }

  return {
    map, push,
    /* How far the surface stands above or below flat here, for what floats. */
    level(x, z) {
      for (const {pool,level,active} of sheets) {
        if (active <= 0) continue
        const i = Math.floor((x-pool.x)/pool.cell+columns/2), j = Math.floor((z-pool.z)/pool.cell+rows/2)
        if (i > 0 && j > 0 && i < columns-1 && j < rows-1) return level[j*columns+i]*Math.min(1,active/1.2)
      }
      return 0
    },
    /* Whether there is a puddle here. */
    holds:(x, z) => inside(x,z,1),
    /* Something slapped the surface. */
    splash(x, z, amount) { drops(x,z,amount,1.3,2.6) },
    /* Somebody jumped in: a ring of it goes up all round, from 0 to 1. */
    heave(x, z, force) {
      const y = surface(x,z)+.04, count = 16+240*force*force
      for (let i = 0; i < count; i++) {
        // Thrown out in tongues, not evenly: the longest reach furthest and are thinnest.
        const a = Math.random()*Math.PI*2, tongue = .55+.45*Math.sin(a*5+x)*Math.sin(a*3+z), k = Math.sqrt(Math.random())
        const r = .4+.6*force+.3*Math.random(), out = (.6+1.1*force)*(.3+.7*k)*tongue, up = (1.7+5*force+1.7*force*force)*(.35+.65*k)*tongue
        sparks.droplet(x+Math.cos(a)*r,y,z+Math.sin(a)*r,Math.cos(a)*out,up,Math.sin(a)*out,shade(1.05+.75*Math.random()),1.7,(.055+.09*Math.random()**2)*(.7+.5*force+.35*force*force)*(1.2-.5*k))
      }
      for (let i = 0; i < 6*force; i++) { const a = i*1.1; push(x+Math.cos(a)*.6,z+Math.sin(a)*.6,.16,1.6*force) }
    },
    wade(them) { feet = them; for (const foot of feet) legs.set(foot,{deep:0,drips:0,still:Math.random()}) },
    /* How deep his legs are in it, at the deepest. */
    get waded() { return feet.reduce((most,foot) => Math.max(most,legs.get(foot).deep),0) },

    /* A shot overhead: the puddle is torn open and thrown into the air. */
    shock(beam) {
      for (const pool of waters) {
        const [middle] = beam.past(pool)
        if (beam.over(Math.max(0,middle)) > 3.4) continue
        const spots = []
        for (let s = Math.max(.5,middle-2); s < Math.min(beam.length,middle+2); s += .13) {
          const {x,z} = beam.at(s)
          if (inside(x,z,.95) && Math.abs(x-pool.x) < pool.rx) spots.push({x,z,s})
        }
        if (!spots.length) {
          // A near miss still slaps the surface.
          const {x,z} = beam.at(beam.nearest(pool))
          if (Math.hypot(pool.x-x,pool.z-z) < pool.rx+1) push(pool.x+(x-pool.x)*.6,pool.z+(z-pool.z)*.6,.3,1.1)
          continue
        }
        const first = spots[0].s
        this.torn?.(pool)
        boils.push({spots,age:0,due:0})
        for (const {x,z,s} of spots) falls.push({x,z,wait:(s-first)*.035,dx:beam.way.x,dz:beam.way.z,edge:Math.min(1,.45+Math.min(s-first,spots.at(-1).s-s)*1.2)})
      }
    },

    update(dt, time) {
      // The sheet of spray runs along the beam's path.
      for (let i = falls.length-1; i >= 0; i--) {
        const fall = falls[i]
        fall.wait -= dt
        if (fall.wait > 0) continue
        falls.splice(i,1)
        const {x,z,dx,dz,edge} = fall
        push(x,z,.2,2)
        const y = surface(x,z)+.03
        for (let n = 0; n < 20; n++) {
          // Mostly straight up, thinning into a fan on either side.
          const side = (Math.random()+Math.random()-1)
          const up = (7.6-4.6*Math.abs(side))*(.3+.7*Math.sqrt(Math.random()))*edge
          const slip = .5+Math.random()*.9
          sparks.droplet(x+(Math.random()-.5)*.14,y,z+(Math.random()-.5)*.14,
            -dz*side*2.3+dx*slip,up,dx*side*2.3+dz*slip,shade(.75+.75*Math.random()**2),1.7,.03+.06*Math.random()**2)
        }
        for (let n = 0; n < 5; n++) sparks.steam(x+(Math.random()-.5)*.35,y+.1+Math.random()*.9,z+(Math.random()-.5)*.35,shade(1.1),.05+.07*Math.random())
      }

      // The bed it laid bare keeps steaming until the water is back over it.
      for (let i = boils.length-1; i >= 0; i--) {
        const boil = boils[i]
        boil.age += dt
        boil.due += dt*Math.min(16,boil.spots.length*1.3)*Math.exp(-boil.age*.42)
        for (; boil.due > 1; boil.due--) {
          const {x,z} = boil.spots[Math.floor(Math.random()*boil.spots.length)]
          sparks.steam(x+(Math.random()-.5)*.5,surface(x,z)+.08,z+(Math.random()-.5)*.5,shade(1.05),.15+.11*Math.random())
        }
        if (boil.age > 6) boils.splice(i,1)
      }

      for (const foot of feet) {
        const {x,z,going} = foot, leg = legs.get(foot), sole = foot.y-.185, was = leg.deep
        const moving = Math.min(12,Math.hypot(going.x,going.z))
        const deep = inside(x,z,1) ? depthAt(x,z) : 0, top = surface(x,z), wet = deep > .004 && sole < top+.012
        if (wet && foot.landed) {
          // In it goes, as hard as he is going.
          const force = pressed(foot.quick*.25,deep)
          push(x,z,.14+.06*force,(1.6+3.6*force)*(.85+.3*Math.random()))
          splash.at(x,top+.02,z,{force,depth:deep,dx:foot.came.x,dz:foot.came.z})
        } else if (wet && moving > .35) {
          // The leg shoulders water aside in front and leaves a hollow behind.
          const much = Math.min(3,moving)*dt*9, ax = going.x/moving*.13, az = going.z/moving*.13
          push(x+ax,z+az,.11,-much)
          push(x-ax,z-az,.12,much)
        } else if (wet && (leg.still -= dt) < 0) {
          // Nobody stands quite still, and water tells on them.
          leg.still = .7+Math.random()*1.6
          push(x,z,.1,.35+.35*Math.random())
        } else if (!wet && was) {
          push(x-going.x*dt,z-going.z*dt,.13,-1.3)
          leg.drips = .6+9*Math.min(.25,was)
        }
        leg.deep = wet ? deep : 0
        if (leg.drips > 0 && !wet && (leg.drips -= dt) > 0 && Math.random() < dt*20*Math.min(1,leg.drips)) splash.drip(x,sole+.05,z,1)
      }
      splash.update(dt,push)
      for (const [stone,state] of rolling) {
        const {position,velocity} = stone
        const wet = Boolean(stone.slot < 0 && stone.lift < .05 && inside(position.x,position.z))
        const quick = velocity.length()
        if (wet && state.wet === false) {
          push(position.x,position.z,.14,Math.min(3.6,1+quick*.8))
          if (quick > .7) drops(position.x,position.z,2+quick*2,.4+quick*.15,1+quick*.3)
        } else if (wet && quick > .08) {
          // It shoulders water aside ahead and leaves a hollow behind.
          push(position.x,position.z,.12,quick*dt*14)
          push(state.at.x,state.at.z,.12,-quick*dt*10)
        }
        state.at.copy(position)
        state.wet = wet
      }

      spare = Math.min(spare+dt*beat,4)
      const steps = Math.floor(spare)
      spare -= steps
      let changed = false
      for (const sheet of sheets) {
        sheet.seen = picture.meets(sheet.box)
        if (sheet.active <= 0) continue
        sheet.active = sheet.seen ? sheet.active-dt : 0
        if (sheet.active <= 0) { sheet.level.fill(0); sheet.rise.fill(0) }
        for (let n = 0; n < steps; n++) step(sheet)
        // Ease to flat at the end so it never snaps.
        const fade = Math.min(1,Math.max(0,sheet.active)/1.2)
        const offset = sheet.index*count
        if (!steps && sheet.active > 0) continue
        for (let j = 1; j < rows-1; j++) for (let k = j*columns+sheet.first[j], end = j*columns+sheet.last[j]; k <= end; k++) data[offset+k] = THREE.DataUtils.toHalfFloat(THREE.MathUtils.clamp(sheet.level[k]*fade,-1,1))
        changed = true
      }
      if (changed) map.needsUpdate = true
    }
  }
}

