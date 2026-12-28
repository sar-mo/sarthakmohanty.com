import * as THREE from 'three'
import { flood, height, seaward, shoreline, tide, waterline } from './terrain.js'
import { breaker, wash } from './shore.js'

/*
 * Waves that something made, on top of the ones the sea brings. Real water on a
 * coarse grid: it falls downhill, carries on past level, and goes faster where
 * it is deep. The breakers count as depth, so a wave speeds up and stretches
 * as it climbs one, piles up in the shallows, and is thrown back by a rock.
 *
 * A shot also flattens whatever wave it goes through. The gap it leaves is
 * carried in with that wave, closing slowly, all the way up the sand.
 */
const cell = .25, wide = 104, tall = 240, west = -39, north = -30
const gravity = 7
const count = wide*tall
// Every fourth cell is enough to know how high the breakers stand.
const every = 4, across = wide/every+1, down = tall/every+1

const clamp = (v, a, b) => Math.max(a,Math.min(b,v))
const level = new Float32Array(count), east = new Float32Array(count), south = new Float32Array(count)
const calm = new Float32Array(count), press = new Float32Array(count), depth = new Float32Array(count), bed = new Float32Array(count), hold = new Float32Array(count)
const pace = new Float32Array(count), solid = new Uint8Array(count), swell = new Float32Array(across*down)
const lap = new Float32Array(tall), rush = new Float32Array(tall), dent = new Float32Array(tall)
const data = new Uint16Array(count*4)
const map = new THREE.DataTexture(data,wide,tall,THREE.RGBAFormat,THREE.HalfFloatType)
map.minFilter = map.magFilter = THREE.LinearFilter
map.needsUpdate = true

for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) {
  const k = j*wide+i
  bed[k] = height(west+(i+.5)*cell,north+(j+.5)*cell)
  // How fast the breakers come in here; see travel() in shore.js.
  const out = Math.max(0,shoreline(north+(j+.5)*cell)-west-(i+.5)*cell)
  pace[k] = 1/(.7+.5*Math.exp(-out/5))
  // The far edges soak a wave up, or it would come back off nothing.
  const rim = Math.min(i,j,tall-1-j)
  hold[k] = .22+7*Math.max(0,1-rim/14)**2
}

// Read between the cells, as the graphics card does.
function between(all, x, z) {
  const u = clamp((x-west)/cell-.5,0,wide-1.001), v = clamp((z-north)/cell-.5,0,tall-1.001)
  const i = Math.floor(u), j = Math.floor(v), a = u-i, b = v-j, k = j*wide+i
  return (all[k]*(1-a)+all[k+1]*a)*(1-b)+(all[k+wide]*(1-a)+all[k+wide+1]*a)*b
}

const shots = []
let awake = false, turn = 0, rested = 0
// The water itself settles long before the gaps have been carried in.
let still = false
// The rows with anything going on in them. The rest are left alone.
let top = tall, low = 0

export const surge = {
  uniforms:{surgeMap:{value:map}, surging:{value:0}},
  get awake() { return awake },
  rocks(things) {
    for (const {x,z,r} of things) for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) {
      if (Math.hypot(west+(i+.5)*cell-x,north+(j+.5)*cell-z) < r) solid[j*wide+i] = 1
    }
  },
  /* A line of water struck hard, starting from one end. */
  strike(from, direction, first, last, time) {
    const asleep = !awake || still
    awake = true
    still = false
    rested = 0
    const a = from.z+direction.z*first, b = from.z+direction.z*last
    top = Math.min(top,clamp(Math.floor((Math.min(a,b)-1.8-north)/cell),0,tall-1))
    low = Math.max(low,clamp(Math.ceil((Math.max(a,b)+1.8-north)/cell),0,tall-1))
    if (asleep) sound(time,true)
    shots.push({x:from.x+direction.x*first,z:from.z+direction.z*first,dx:direction.x,dz:direction.z,long:last-first,age:0})
  },
  /* How far these waves lift the water here. */
  at(x, z) {
    if (!awake) return 0
    return between(level,x,z)
  },
  /* How much of the sea's own wave is missing here, from 0 to 1. */
  gap(x, z) {
    if (!awake) return 0
    return between(calm,x,z)
  },
  /* Which way they are carrying the water, for whatever floats on it. */
  flow(x, z, into) {
    const i = Math.round((x-west)/cell-.5), j = Math.round((z-north)/cell-.5)
    into.x = into.z = 0
    if (awake && i >= 0 && j >= 0 && i < wide && j < tall) { into.x = east[j*wide+i]; into.z = south[j*wide+i] }
    return into
  },
  /* How much further up the sand they push the water's edge. */
  lap(z) {
    if (!awake) return 0
    const v = clamp((z-north)/cell-.5,0,tall-1.001), j = Math.floor(v)
    return lap[j]*(1-v+j)+lap[j+1]*(v-j)
  },
  update(dt, time) {
    if (!awake || dt <= 0) return
    if (!still) sound(time)
    const steps = Math.ceil(dt/.02)
    for (let n = 0; n < steps; n++) step(dt/steps)
    rested += dt
    let most = 0, high = 0, grow = false, sink = false
    for (let j = top; j <= low; j++) {
      let here = 0
      for (let k = j*wide; k < (j+1)*wide; k++) {
        const up = Math.abs(level[k]), a = Math.max(up,calm[k]*.05)
        if (up > high) high = up
        if (a > here) here = a
      }
      // They spread a few rows a frame at most.
      if (here > .001) { if (j < top+6) grow = true; if (j > low-6) sink = true }
      if (here > most) most = here
    }
    if (grow) top = Math.max(0,top-6)
    if (sink) low = Math.min(tall-1,low+6)
    for (let j = top; j <= low; j++) {
      const i = clamp(Math.floor((waterline(north+(j+.5)*cell)-.7-west)/cell),0,wide-1)
      // A wave that lost its middle does not reach as far there.
      dent[j] = Math.max(calm[j*wide+i],dent[j]*Math.exp(-dt*.35))
      const want = clamp(level[j*wide+i]*7,0,1.5)-.8*dent[j]*wash(north+(j+.5)*cell,time), was = lap[j]
      lap[j] += (want-was)*(1-Math.exp(-dt*(want > was ? 5 : 1.1)))
      rush[j] = (lap[j]-was)/dt
      if (Math.abs(lap[j]) > most) most = Math.abs(lap[j])
    }
    if (!still && high < .001 && !shots.length) {
      still = true
      for (const all of [level,east,south]) all.fill(0)
    }
    if (most < .008 && !shots.length) {
      awake = false
      top = tall
      low = 0
      for (const all of [level,east,south,lap,rush,calm,dent]) all.fill(0)
    }
    write()
    this.uniforms.surging.value = awake ? 1 : 0
  }
}

/* How deep it is everywhere now, breakers and all, a third at a time. */
function sound(time, all) {
  turn = (turn+1)%3
  for (let j = 0; j < down; j++) if (all || j%3 === turn) for (let i = 0; i < across; i++) {
    const x = west+i*every*cell, z = north+j*every*cell, s = seaward(x,z)
    swell[j*across+i] = s > 0 && s < 20 ? breaker(s,z,time) : 0
  }
  const rest = tide+flood.value
  for (let j = top; j <= low; j++) {
    const v = j/every, b = Math.floor(v), f = v-b
    for (let i = 0; i < wide; i++) {
      const a = i>>2, g = (i&3)/every, k = j*wide+i, q = b*across+a
      const up = (swell[q]*(1-g)+swell[q+1]*g)*(1-f)+(swell[q+across]*(1-g)+swell[q+across+1]*g)*f
      depth[k] = Math.max(0,rest+up-bed[k])
    }
  }
}

// The gap goes in at the pace of the wave it was cut from.
function carry(dt) {
  const fade = Math.exp(-dt*.1)
  for (let j = Math.max(0,top); j <= Math.min(tall-1,low); j++) for (let k = j*wide+wide-1; k > j*wide; k--) {
    if (calm[k] < .002 && calm[k-1] < .002) { calm[k] = 0; continue }
    calm[k] = (calm[k]+(calm[k-1]-calm[k])*pace[k]*dt/cell)*fade
  }
}

function step(dt) {
  if (still) { carry(dt); return }
  press.fill(0,top*wide,(low+1)*wide)
  const tired = Math.max(0,rested-5)*.22, y0 = Math.max(1,top), y1 = Math.min(tall-1,low+1)
  for (let n = shots.length-1; n >= 0; n--) {
    const shot = shots[n]
    shot.age += dt
    if (shot.age > 2.2) { shots.splice(n,1); continue }
    const ex = shot.x+shot.dx*shot.long, ez = shot.z+shot.dz*shot.long, reach = 1.5
    const i0 = clamp(Math.floor((Math.min(shot.x,ex)-reach-west)/cell),0,wide), i1 = clamp(Math.ceil((Math.max(shot.x,ex)+reach-west)/cell),0,wide)
    const j0 = clamp(Math.floor((Math.min(shot.z,ez)-reach-north)/cell),0,tall), j1 = clamp(Math.ceil((Math.max(shot.z,ez)+reach-north)/cell),0,tall)
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const x = west+(i+.5)*cell-shot.x, z = north+(j+.5)*cell-shot.z
      const s = clamp(x*shot.dx+z*shot.dz,0,shot.long), d = Math.hypot(x-s*shot.dx,z-s*shot.dz)
      if (d > reach) continue
      // The blow, and then the curtain of water it threw up coming back down.
      const t = shot.age-s*.02
      const blow = (t > 0 && t < .24 ? 1 : 0)+.5*Math.exp(-(((t-1)/.16)**2))
      if (t > 0 && t < .3) { const cut = Math.exp(-d*d*1.5)*Math.min(1,.4+s*.5); if (cut > calm[j*wide+i]) calm[j*wide+i] = cut }
      press[j*wide+i] += blow*3.1*Math.min(1,.4+s*.5)*Math.min(1,depth[j*wide+i]/.75)*Math.exp(-d*d*4)
    }
  }
  carry(dt)
  const pull = gravity*dt/cell
  for (let j = y0; j < y1; j++) for (let i = 1; i < wide-1; i++) {
    const k = j*wide+i
    const slow = 1/(1+dt*(hold[k]+tired+(depth[k] < .3 ? 5*(.3-depth[k]) : 0)))
    const top = level[k]+press[k]
    east[k] = solid[k] || solid[k-1] ? 0 : (east[k]-pull*(top-level[k-1]-press[k-1]))*slow
    south[k] = solid[k] || solid[k-wide] ? 0 : (south[k]-pull*(top-level[k-wide]-press[k-wide]))*slow
  }
  // Water goes at the depth it is coming from, so there is always enough of it.
  const share = dt/cell
  for (let j = y0; j < y1; j++) for (let i = 1; i < wide-1; i++) {
    const k = j*wide+i, e = east[k], s = south[k]
    if (e) { const from = e > 0 ? k-1 : k, much = e*share*Math.max(0,depth[from]+level[from]*.7); level[k] += much; level[k-1] -= much }
    if (s) { const from = s > 0 ? k-wide : k, much = s*share*Math.max(0,depth[from]+level[from]*.7); level[k] += much; level[k-wide] -= much }
  }
  // Anything as small as the grid is the grid's doing and not the water's.
  const blur = dt*.8
  for (let j = y0; j < y1; j++) for (let i = 1; i < wide-1; i++) {
    const k = j*wide+i
    if (depth[k] < .02 || solid[k]) continue
    for (let by = 1; by <= wide; by += wide-1) if (depth[k+by] >= .02 && !solid[k+by]) {
      const over = (level[k]-level[k+by])*blur
      level[k] -= over; level[k+by] += over
    }
  }
  for (let k = y0*wide; k < y1*wide; k++) {
    if (!level[k]) continue
    const d = depth[k]
    level[k] /= 1+tired*dt
    // It cannot stand taller than the water will hold up, nor dig past the bed.
    level[k] = d < .02 ? level[k]*Math.exp(-dt*14) : clamp(level[k],-.85*d,.75*d+.05)
  }
}

const half = THREE.DataUtils.toHalfFloat
function write() {
  if (!awake) { data.fill(0); map.needsUpdate = true; return }
  for (let j = top; j <= low; j++) {
    const far = half(lap[j]), fast = half(rush[j])
    for (let i = 0; i < wide; i++) {
      const k = j*wide+i
      data[k*4] = level[k] ? half(level[k]) : 0
      data[k*4+1] = far
      data[k*4+2] = fast
      data[k*4+3] = calm[k] ? half(calm[k]) : 0
    }
  }
  map.needsUpdate = true
}

export const surgeShader = `
  uniform sampler2D surgeMap;
  uniform float surging;
  // x: how far the water is lifted, y: how much further it runs up the sand,
  // z: how fast that is changing.
  vec3 surgeAt(vec2 p) {
    if (surging < .5) return vec3(0.);
    return textureLod(surgeMap,clamp((p-vec2(${west}.,${north}.))/vec2(${wide*cell}.,${tall*cell}.),0.,1.),0.).xyz;
  }
  // The sea's own waves, less whatever a shot has knocked out of them.
  vec3 wavesAt(float s, vec2 p, float t) {
    vec3 wave = breakerAt(s,p.y,t);
    if (surging > .5) wave.xz *= 1.-textureLod(surgeMap,clamp((p-vec2(${west}.,${north}.))/vec2(${wide*cell}.,${tall*cell}.),0.,1.),0.).w;
    return wave;
  }
  vec2 surgeSlope(vec2 p) {
    if (surging < .5) return vec2(0.);
    const float e = .27;
    return vec2(surgeAt(p+vec2(e,0.)).x-surgeAt(p-vec2(e,0.)).x,surgeAt(p+vec2(0.,e)).x-surgeAt(p-vec2(0.,e)).x)/(2.*e);
  }
`
