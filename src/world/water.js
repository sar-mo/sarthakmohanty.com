import * as THREE from 'three'
import { pools, pond, run, stepped, surface, tread as height, wet as wetness } from './terrain.js'
import { above } from './burn.js'

const columns = 72
const rows = 48
const speed = 1.15
const inside = (x,z,reach = 1.06) => wetness(x,z) < reach && !stepped(x,z)
// The puddles, then stretches of the stream: the pond, the ford, and between.
const sheet = (x,rx,rz) => ({x,z:run(x),rx,rz,stream:true,cell:.1})
const waters = [...pools.map(pool => ({...pool,cell:.064})),{...pond,stream:true,cell:.1},sheet(-.2,3.3,2.1),sheet(-6.2,2.9,2.1),sheet(6.6,3.4,2.1)]

/*
 * Each puddle, and each stretch of the stream, is a small sheet of simulated water. Things push it, and the
 * waves spread, cross, and die out in the shallows by themselves.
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
    const keep = new Float32Array(count)
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
      const x = (i+.5-columns/2)*cell, z = (j+.5-rows/2)*cell
      const q = pool.stream ? Math.max(stepped(x+pool.x,z+pool.z) ? 2 : 0,.96+(wetness(x+pool.x,z+pool.z)-1)*.7,Math.abs(x)/3.6*1.12) : Math.hypot(x/pool.rx,z/pool.rz)
      const edge = i && j && i < columns-1 && j < rows-1
      keep[j*columns+i] = edge ? Math.exp(-(1.5+38*THREE.MathUtils.smoothstep(q,.86,1.22))/120) : 0
    }
    return {pool,index,keep,level:new Float32Array(count),rise:new Float32Array(count),active:0}
  })
  const rolling = new Map(stones.map(stone => [stone,{wet:null,at:stone.position.clone()}]))
  const pale = new THREE.Color()
  const falls = []
  const boils = []
  let feet = []
  let spare = 0

  // Shove the surface down at a point; what leaves the middle rims the edge.
  function push(x, z, radius, force) {
    for (const sheet of sheets) {
      const {pool,rise} = sheet, {cell} = pool
      const cx = (x-pool.x)/cell+columns/2-.5
      const cz = (z-pool.z)/cell+rows/2-.5
      const reach = radius*2.6/cell
      if (cx < -reach || cz < -reach || cx > columns+reach || cz > rows+reach) continue
      for (let j = Math.max(1,Math.ceil(cz-reach)); j < Math.min(rows-1,cz+reach); j++) {
        for (let i = Math.max(1,Math.ceil(cx-reach)); i < Math.min(columns-1,cx+reach); i++) {
          const s = ((i-cx)**2+(j-cz)**2)*cell*cell/(radius*radius)
          rise[j*columns+i] -= force*(1-s)*Math.exp(-s)
        }
      }
      sheet.active = 4
    }
  }
  function step(sheet) {
    const {level,rise,keep,pool:{cell}} = sheet
    const pull = speed*speed/(cell*cell)/120
    for (let j = 1; j < rows-1; j++) for (let i = 1, k = j*columns+1; i < columns-1; i++, k++) {
      const bend = level[k-1]+level[k+1]+level[k-columns]+level[k+columns]-4*level[k]
      rise[k] = (rise[k]+bend*pull)*keep[k]
    }
    for (let k = columns; k < count-columns; k++) {
      // A touch of smoothing keeps it from ever turning jagged.
      const bend = rise[k-1]+rise[k+1]+rise[k-columns]+rise[k+columns]-4*rise[k]
      level[k] = (level[k]+(rise[k]+bend*.06)/120)*keep[k]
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
    wade(positions) { feet = positions.map(position => ({position,at:position.clone(),down:true})) },

    /* A shot overhead: the puddle is torn open and thrown into the air. */
    shock(from, direction, length) {
      for (const pool of waters) {
        const middle = (pool.x-from.x)*direction.x+(pool.z-from.z)*direction.z
        if (above(from,direction,Math.max(0,middle)) > 3.4) continue
        const spots = []
        for (let s = Math.max(.5,middle-2); s < Math.min(length,middle+2); s += .13) {
          const x = from.x+direction.x*s
          const z = from.z+direction.z*s
          if (inside(x,z,.95) && Math.abs(x-pool.x) < pool.rx) spots.push({x,z,s})
        }
        if (!spots.length) {
          // A near miss still slaps the surface.
          const s = THREE.MathUtils.clamp(middle,0,length)
          const x = from.x+direction.x*s
          const z = from.z+direction.z*s
          if (Math.hypot(pool.x-x,pool.z-z) < pool.rx+1) push(pool.x+(x-pool.x)*.6,pool.z+(z-pool.z)*.6,.3,1.1)
          continue
        }
        const first = spots[0].s
        this.torn?.(pool)
        boils.push({spots,age:0,due:0})
        for (const {x,z,s} of spots) falls.push({x,z,wait:(s-first)*.035,dx:direction.x,dz:direction.z,edge:Math.min(1,.45+Math.min(s-first,spots.at(-1).s-s)*1.2)})
      }
    },

    update(dt, time, pace) {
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
        const {position,at} = foot
        const down = position.y-height(position.x,position.z) < .21
        const moved = Math.hypot(position.x-at.x,position.z-at.z)
        if (down && moved > .06) {
          if (inside(position.x,position.z)) {
            const force = Math.min(1,.25+pace*.14)
            push(position.x,position.z,.16,1.5+2.6*force)
            if (force > .4) drops(position.x,position.z,2+force*7,.9*force,2.3*force)
          }
          at.copy(position)
        } else if (!down && foot.down && inside(at.x,at.z)) push(at.x,at.z,.14,-1.2)
        foot.down = down
      }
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

      spare = Math.min(spare+dt*120,8)
      const steps = Math.floor(spare)
      spare -= steps
      let changed = false
      for (const sheet of sheets) {
        if (sheet.active <= 0) continue
        sheet.active -= dt
        if (sheet.active <= 0) { sheet.level.fill(0); sheet.rise.fill(0) }
        for (let n = 0; n < steps; n++) step(sheet)
        // Ease to flat at the end so it never snaps.
        const fade = Math.min(1,Math.max(0,sheet.active)/1.2)
        const offset = sheet.index*count
        for (let k = 0; k < count; k++) data[offset+k] = THREE.DataUtils.toHalfFloat(THREE.MathUtils.clamp(sheet.level[k]*fade,-1,1))
        changed = true
      }
      if (changed) map.needsUpdate = true
    }
  }
}

export const waterShader = `
  uniform sampler2D waves;
  const vec3 sheets[${waters.length}] = vec3[](${waters.map(p => `vec3(${[p.x,p.z,p.cell].map(v => v.toFixed(3)).join(',')})`).join(',')});
  float levelAt(vec2 p) {
    for (int i = 0; i < ${waters.length}; i++) {
      vec2 g = (p-sheets[i].xy)/(vec2(${columns}.,${rows}.)*sheets[i].z)+.5;
      if (all(greaterThan(g,vec2(.01))) && all(lessThan(g,vec2(.99)))) return textureLod(waves,vec2(g.x,(g.y+float(i))/${waters.length}.),0.).r;
    }
    return 0.;
  }
  vec2 slopeAt(vec2 p) {
    vec2 slope = vec2(levelAt(p+vec2(.05,0.))-levelAt(p-vec2(.05,0.)),levelAt(p+vec2(0.,.05))-levelAt(p-vec2(0.,.05)))/.1;
    return slope/(1.+1.4*length(slope));
  }
`
