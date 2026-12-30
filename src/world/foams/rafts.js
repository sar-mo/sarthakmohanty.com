import * as THREE from 'three'
import { breadth, coastShader, falls, floodShader, height, levelAt, run, seaward, shoreline, tide, waterline } from '../terrain.js'
import { crests, shoreShader } from '../shore.js'
import { surge, surgeShader } from '../surge.js'
import { off, wake } from '../streambed.js'
import { patMaterial } from './pats.js'
import { spray } from './spray.js'
import { skyShader } from '../sky.js'
import { field } from '../../drawing/stencil.js'

/*
 * Foam as things afloat: some hundreds of pats of it, each cut in a few flat faces. A
 * breaker rolls them up tall along its crest and leaves them behind. They settle, come
 * apart, ride in on the wash, are left lying on the sand, and go one by one.
 */
const step = .3, rows = Math.ceil(96/step)+1, none = -9
const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep
const between = (a,b) => a+Math.random()*(b-a)

// A dollop with six sides, so that two can lie flat against each other: a skirt, a shoulder and a low crown.
function pat() {
  const sides = 6, at = [], index = []
  for (const [ring,[r,y]] of [[1,0],[.9,.5],[.52,.88]].entries()) for (let i = 0; i < sides; i++) {
    const a = (i+ring*.5)/sides*Math.PI*2, own = ring*sides+i, next = ring*sides+(i+1)%sides
    at.push(Math.cos(a)*r,y,Math.sin(a)*r)
    index.push(own,own+sides < sides*3 ? own+sides : sides*3,next)
    if (ring < 2) index.push(own+sides,next+sides,next)
  }
  at.push(0,1,0)
  return {at,index}
}

function afloat({renderer, scene, sky, sea, shore, brook, sparks, coarse}) {
  const count = coarse ? 460 : 1300
  const shape = new THREE.InstancedBufferGeometry()
  const {at, index} = pat()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(at,3))
  shape.setIndex(index)
  const lies = new THREE.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(THREE.DynamicDrawUsage)
  const looks = new THREE.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(THREE.DynamicDrawUsage)
  shape.setAttribute('lies',lies)
  shape.setAttribute('looks',looks)
  shape.instanceCount = 0
  let material = new THREE.ShaderMaterial({
    fog:true, ...field, side:THREE.DoubleSide,
    uniforms:{...sky,...shore.uniforms,...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)},
    vertexShader:`
      #include <fog_pars_vertex>
      // Where it is, how wide and which way round. How tall, how pale, whether in the stream,
      // and how high what is under it.
      attribute vec4 lies, looks;
      uniform float seaTime;
      varying vec3 at;
      varying float pale;
      ${coastShader}
      ${floodShader}
      ${shoreShader}
      ${surgeShader}
      void main() {
        vec2 p = lies.xy;
        float s = seaward(p), y, own = lies.w*7.;
        if (looks.z > .5) y = looks.w;
        else {
          vec3 wave = s > -.5 ? wavesAt(s,p,seaTime) : vec3(0.);
          vec3 surge = surgeAt(p);
          float over = washAt(p.y,seaTime)+surge.y+s, bed = looks.w;
          y = max(${tide}+flood+wave.x+surge.x*smoothstep(0.,.8,s),bed+(over > 0. ? .025+.055*smoothstep(0.,1.2,over) : 0.));
          float lean = max(0.,wave.x);
          p.x += lean*(.3+.75*lean*(1.-smoothstep(3.,7.,s))*smoothstep(1.2,3.,s))*smoothstep(0.,1.2,s);
        }
        // No two are cut alike.
        float a = atan(position.z,position.x);
        vec2 q = position.xz*(1.+.1*sin(a*2.+own)+.1*sin(a*3.+own*2.3))*lies.z*vec2(1.25,.85);
        q = mat2(cos(lies.w),sin(lies.w),-sin(lies.w),cos(lies.w))*q;
        at = vec3(p.x+q.x,y+.004+position.y*looks.x*(1.+.25*sin(a+own)),p.y+q.y);
        pale = looks.y;
        vec4 mvPosition = viewMatrix*vec4(at,1.);
        gl_Position = projectionMatrix*mvPosition;
        // The sheet of water is only as exact as its mesh. A little closer to the eye, and
        // they are never under it.
        vec4 closer = projectionMatrix*(mvPosition+vec4(isOrthographic ? vec3(0.,0.,.13) : -.13*normalize(mvPosition.xyz),0.));
        gl_Position.z = closer.z/closer.w*gl_Position.w;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec3 at;
      varying float pale;
      ${skyShader}
      void main() {
        vec3 normal = normalize(cross(dFdx(at),dFdy(at)));
        if (dot(normal,isOrthographic ? vec3(.2723,.5083,.8170) : cameraPosition-at) < 0.) normal = -normal;
        float lit = shadowAt(at)*mix(.35,1.,cloudLight(at));
        float tone = pale+.34*dot(normal,toSun)+.3*normal.y;
        vec3 white = mix(vec3(.5,.69,.75),vec3(.9,.92,.87),floor(clamp(tone,0.,.99)*4.)/3.)*(ambient*.95+direct*lit*.72);
        white += (white*2.1+.02)*vec3(.75,.85,.2)*flyLight(at);
        white += (white*1.6+.03)*vec3(1.,.62,.34)*lampLight(at)*2.;
        white += (white+.03)*vec3(1.,.4,.12)*fireLight(at)*mix(.8,1.6,night);
        gl_FragColor = vec4(white,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes it, to compare.
  const trial = renderer.isWebGPURenderer ? '' : new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    window.pats = {old:material,neu:patMaterial(material.uniforms,scene)}
    if (!trial) material = window.pats.neu
  }
  const mesh = new THREE.Mesh(shape,material)
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  scene.add(mesh)

  // How things are along the coast now: how far up the water is, which way it goes, and
  // where a crest is coming over.
  const edge = new Float32Array(rows).fill(NaN), going = new Float32Array(rows), crest = new Float32Array(rows).fill(none), force = new Float32Array(rows)
  const read = (all, z) => { const v = clamp((z+48)/step,0,rows-1.001), j = Math.floor(v), f = v-j; return all[j]*(1-f)+all[j+1]*f }
  const pats = [], shove = {x:0,z:0}, throws = spray({sparks,sky})

  // In the stream it is born below the steps and round the stones.
  const {wakeMap, bores} = brook.uniforms, {data, width, height:tall} = wakeMap.value.image, springs = []
  let next = 0, turn = 0
  for (let k = 0; k < data.length; k++) if (data[k] > 150) springs.push([wake.from+(k%width+.5)/width*wake.long,(Math.floor(k/width)+.5)/tall*wake.wide*2-wake.wide])

  function make(x, z, size, high, more) {
    const made = {x,z,size,high,turn:between(0,6.28),spin:between(-.4,.4),dx:0,dz:0,age:0,under:none, lasts:3+8*Math.random()**1.7, own:between(.62,1.12),pale:between(.18,.42),brook:0,grown:0,gone:0,drift:between(0,9),...more}
    // When there are too many, somebody has to give up a place.
    if (pats.length < count) pats.push(made)
    else pats[next = (next+7)%count] = made
  }

  function born(dt, from, to, time, later) {
    const a = Math.max(0,Math.floor((from+48)/step)), b = Math.min(rows-1,Math.ceil((to+48)/step))
    for (let j = 0; j < rows; j++) {
      crest[j] = none
      if (j < a || j > b) { edge[j] = NaN; going[j] = 0; continue }
      const z = j*step-48, now = sea.wash(z,later)
      going[j] = edge[j] === edge[j] ? clamp((now-edge[j])/dt,-4,4) : 0
      edge[j] = now
      crests(z,time,(s,strong) => { if (crest[j] === none || strong > force[j]) { crest[j] = s; force[j] = strong } })
      if (crest[j] === none) continue
      // It goes over where it is tall enough, first here and then there.
      const s = crest[j], strong = force[j]*(1-.9*surge.gap(waterline(z)-s,z)), over = smooth(strong,.14,.55)*smooth(3.5,2.2,s)*smooth(s,.15,.6)
      for (let n = over*dt*step*(coarse ? 19 : 38); n > 0; n--) {
        if (Math.random() > n) break
        const at = z+between(-.5,.5)*step, size = (coarse ? 1.12 : 1)*(.045+.155*Math.random()**3.6)*(.75+.5*strong)
        make(waterline(at)-s-between(-.12,.34),at,size,size*between(.7,1.15),{dx:between(.3,.9),dz:between(-.15,.15)})
      }
      // The front of the wash pushes small ones along.
      if (going[j] > .35 && Math.random() < dt*step*7*going[j]) make(waterline(z)+now-between(.03,.2),z+between(-.5,.5)*step,between(.04,.09),between(.03,.05),{dx:going[j]})
    }
    for (const stand of shore.stands) if (stand.w && stand.y > from && stand.y < to) {
      const x = shoreline(stand.y)-stand.x, s = seaward(x,stand.y)
      if (s+read(edge,stand.y) < .1 || Math.random() > dt*(1.5+7*Math.abs(read(going,stand.y))+(Math.abs(read(crest,stand.y)-s) < .6 ? 22 : 0))) continue
      const angle = between(0,6.28), far = stand.z+between(.02,.12)
      make(x+Math.cos(angle)*far,stand.y+Math.sin(angle)*far,between(.05,.13),between(.04,.09))
    }
    // A shot leaves its waves white where they are steep.
    if (surge.awake) for (let n = 0; n < 60; n++) {
      const z = between(from,to), x = waterline(z)-between(0,16)
      if (surge.at(x,z) > .24 && Math.random() < dt*22) make(x,z,between(.04,.13),between(.06,.13),{lasts:between(1.5,5)})
    }
  }
  // Below each step, round the stones, and with every wave that runs in at the mouth.
  function wells(dt, from, to) {
    for (const {x,drop} of falls) if (x > from && x < to) for (let n = dt*(10+26*drop); n > 0; n--) {
      if (Math.random() > n) break
      const wide = breadth(x), size = between(.03,.075)+.05*drop*Math.random()
      make(x-between(.02,.35),between(-.85,.85)*wide,size,size*1.2,{brook:1,lasts:between(1.5,5)})
    }
    for (let n = dt*(to-from)*1.6; n > 0; n--) {
      if (Math.random() > n) break
      const [x,side] = springs[Math.floor(Math.random()*springs.length)]
      if (x > from && x < to && Math.abs(side) < breadth(x)-.03) make(x,side,between(.025,.06),between(.02,.04),{brook:1,lasts:between(1,3.5)})
    }
    for (const {x,y} of bores.value) if (y > .12 && Math.random() < dt*26*y) make(x-between(0,.2),between(-.8,.8)*breadth(x),between(.04,.1),between(.05,.1),{brook:1,lasts:between(1.5,4)})
  }

  // They nudge each other apart, and those that nearly touch stay together.
  const wide = 64, heads = new Int32Array(wide*wide), after = new Int32Array(count)
  const home = (x, z) => (Math.floor(x*2.6)&wide-1)*wide+(Math.floor(z*2.6)&wide-1)
  const side = Math.PI/3
  function gather(dt) {
    turn = (turn+1)%4
    heads.fill(-1)
    for (let i = 0; i < pats.length; i++) { const one = pats[i], k = home(one.x,one.z); after[i] = heads[k]; heads[k] = i }
    // A quarter of them at a time.
    const pull = Math.min(1,dt*20)
    for (let i = turn; i < pats.length; i += 4) {
      const one = pats[i]
      if (one.still) continue
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let j = heads[home(one.x+a*.385,one.z+b*.385)]; j >= 0; j = after[j]) {
        const other = pats[j]
        if (j === i || other.brook !== one.brook) continue
        const dx = one.x-other.x, dz = one.z-other.z, d = Math.hypot(dx,dz), touch = (one.size+other.size)*.86
        if (d > touch*1.5 || d < .001) continue
        const by = (d < touch ? (touch-d)*.5 : -.05*(d-touch))*pull*other.size/(one.size+other.size)/d
        one.x += dx*by
        one.z += dz*by
        // Pressed together, they turn a flat side to each other.
        if (d < touch*1.1) { const off = Math.atan2(dz,dx)-one.turn-Math.PI/2; one.turn += (off-Math.round(off/side)*side)*pull*.3; one.spin *= .97 }
      }
    }
  }

  let inWay = []
  function go(one, dt, time) {
    one.age += dt
    one.grown = Math.min(1,one.grown+dt*6)
    one.high += (one.size*.24-one.high)*(1-Math.exp(-dt*(one.still ? 2.4 : 1.1)))
    if (one.brook) {
      const w = breadth(one.x), side = one.z/w, pace = clamp(.55/w,.13,.8)*(1.15-.7*side*side)*(1+.5*sky.brim.value)
      one.x -= pace*dt
      one.z = clamp(one.z+(breadth(one.x)-w)*side+.06*Math.sin(time*.9+one.drift+one.x*3)*dt,-w*.96,w*.96)
      one.turn += one.spin*dt
      // At the mouth the sea takes it.
      if (one.x < -19.4) { const at = off(one.x,one.z); one.x = at.x; one.z = at.z; one.brook = 0 }
      return
    }
    const s = seaward(one.x,one.z), over = s+read(edge,one.z), v = read(going,one.z)
    one.still = over < .01
    if (one.still) { one.dx = one.dz = 0; one.age += dt*.6; return }
    // Going back the water runs out from under it where it is shallow, here more than there.
    let want = v*(1-smooth(s,-.4,1.8))*(v < 0 ? smooth(over,.02,.5)*(.75+.35*Math.sin(one.z*4.1+one.drift*.3)) : 1)
    const j = Math.round((one.z+48)/step), front = crest[j]
    if (front !== none && s < front+.35 && s > front-.5) want += .95*force[j]*smooth(s,.1,1.4)
    // The last of the water leaves them in a line.
    if (v > -.25) want += .32*smooth(over,.9,.06)
    one.dx += (want*one.own+.05*Math.sin(time*.4+one.z*1.9)-one.dx)*(1-Math.exp(-dt*7))
    one.dz += (.07*Math.sin(one.x*2.3+time*.37)+.05*Math.sin(one.x*4.7-one.z)-one.dz)*(1-Math.exp(-dt*3))
    if (surge.awake) { sea.flow(one.x,one.z,shove); one.dx += shove.x*dt*5; one.dz += shove.z*dt*5 }
    // His legs, and the rocks.
    for (const {x,z,r} of inWay) {
      const dz = one.z-z, near = r+one.size*.6
      if (Math.abs(dz) > near) continue
      const dx = one.x-x, d = Math.hypot(dx,dz)
      if (d < near && d > .001) { one.x += dx/d*(near-d); one.z += dz/d*(near-d) }
    }
    one.x += one.dx*dt
    one.z += one.dz*dt
    one.turn += (one.spin+one.dx*.4*Math.sin(one.drift))*dt
  }

  let from = 0, to = 0, left = 0, right = 0, near = false, coast = false, last = -99
  function live(dt, later) {
    const time = sea.time+later
    if (coast) born(dt,from,to,time,later)
    if (near) wells(dt,left,right)
    gather(dt)
    for (let i = pats.length-1; i >= 0; i--) {
      const one = pats[i]
      go(one,dt,time)
      const out = one.brook ? !near || one.x < left-2 || one.x > right+2 : one.z < from-1 || one.z > to+1
      // It comes apart before it goes.
      if (one.size > .1 && one.age > 1.3 && Math.random() < dt*.42) {
        one.size *= .74
        const a = one.turn, by = one.size*.8
        make(one.x+Math.cos(a)*by,one.z+Math.sin(a)*by,one.size*.86,one.high*.9,{dx:one.dx,dz:one.dz+.05,age:one.age,lasts:one.lasts+between(-1,2),grown:1,brook:one.brook,pale:clamp(one.pale+between(-.08,.08),.1,.45)})
      }
      if (one.age > one.lasts) one.gone += dt*7
      if (out || one.gone >= 1) { pats[i] = pats[pats.length-1]; pats.pop() }
    }
  }
  return {
    clear() { scene.remove(mesh); shape.dispose(); material.dispose() },
    render(renderer, dt, {z}, reach) {
      from = z-reach
      to = z+reach
      coast = true
      throws(dt,from,to,sea.time)
    },
    brook(renderer, dt, {x, z}, reach) {
      near = Math.abs(z-run(x)) < 16
      left = x-reach
      right = x+reach
      inWay = shore.stands.filter(({w}) => w).map(({x:out,y:z,z:r}) => ({x:shoreline(z)-out,z,r}))
      // Just chosen, or long out of sight: then it is as if they had been there all along.
      if (coast && sea.time-last > 1.5) { edge.fill(NaN); for (let k = 80; k > 0; k--) live(.1,-dt-.1*(k-1)) }
      live(dt,0)
      if (coast) last = sea.time
      coast = false
      let shown = 0
      for (const one of pats) {
        const size = one.size*one.grown*(1+.7*one.gone)*(one.gone > .6 ? (1-one.gone)*2.5 : 1), at = one.brook ? off(one.x,one.z) : one
        // The ground under it changes little from one moment to the next.
        if (one.under === none || !one.still && shown%4 === turn) one.under = one.brook ? levelAt(at.x,at.z) : seaward(at.x,at.z) < 1.5 ? height(at.x,at.z) : none+1
        lies.setXYZW(shown,at.x,at.z,size,one.turn)
        looks.setXYZW(shown++,Math.max(.022,one.high*one.grown*(1-one.gone)),one.pale,one.brook,one.under)
      }
      shape.instanceCount = shown
      mesh.visible = shown > 0
      lies.needsUpdate = looks.needsUpdate = true
    }
  }
}

export const rafts = {
  shader:`
  #define FOAM_KEPT
  // They lie on the water, not in it. It only holds itself up in a bead where it ends.
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    float bead = .012+.06*soft(vec2(p.y*2.6,3.));
    return s < .4 && edge > .12 && s+edge < bead ? vec3(1.,1.,0.) : vec3(0.);
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return vec3(0.); }
  vec2 foamOnSand(vec2 p, float amount) { return vec2(0.); }
  `,
  makes:afloat
}
