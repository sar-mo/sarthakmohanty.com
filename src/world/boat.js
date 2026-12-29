import * as THREE from 'three'
import { facets } from '../drawing/facets.js'
import { bank, breadth, heading, height, level, pond, run, steps, surface } from './terrain.js'

const {clamp, smoothstep} = THREE.MathUtils
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
// Half of how much room it takes up on the water.
const wide = .2
// The wide places, where the stream tends to turn back on itself: how big an eddy there is,
// how hard it pulls, and how often there is one.
const bays = [{x:2.7,size:.55,force:.8,odds:1},{x:-4.4,size:.5,force:.7,odds:.6},{x:pond.x+.4,size:.8,force:.8,odds:.7}]

/* An oak leaf that has dried into the shape of a boat: lobes for ribs, its edges and
   both ends curled up, and the stalk standing over the bow. */
function leaf() {
  const ribs = [[-.4,.02,.24],[-.31,.12,.15],[-.23,.09,.09],[-.12,.2,.045],[-.03,.13,.02],[.08,.22,.02],[.17,.13,.045],[.26,.14,.1],[.35,.05,.18],[.41,.015,.27]]
  const {paint, quad, done} = facets()
  const across = ([z,w,y]) => [[-w,y+.03+w*.62,z],[-w*.55,y+w*.12,z],[0,y,z],[w*.55,y+w*.12,z],[w,y+.03+w*.62,z]]
  const tones = ['#f0a63a','#d9702a','#e2822f','#f5bd55']
  ribs.slice(1).forEach((rib,i) => {
    const a = across(ribs[i]), b = across(rib)
    for (let k = 0; k < 4; k++) paint(tones[k]).quad(a[k],a[k+1],b[k+1],b[k],{both:true})
  })
  const stalk = [[.4,.26],[.47,.36],[.5,.47],[.47,.56]]
  stalk.slice(1).forEach(([z,y],i) => {
    const [from,up] = stalk[i], t = .016
    paint('#8a4a2a').quad([-t,up,from],[t,up,from],[t,y,z],[-t,y,z],{both:true}).quad([0,up,from-t],[0,up,from+t],[0,y,z+t],[0,y,z-t],{both:true})
  })
  return done()
}

/*
 * After rain a leaf comes down the stream. Nobody steers it: it goes where the water
 * goes, turns in the eddies, is pressed against a stone at the ford until something
 * loosens it, and ends up at sea. Whoever is watching may help, and nobody has to.
 */
export function boat({zoo, life, puddles, sea, robot, wind}) {
  const {weather} = life
  const between = (a,b) => a+Math.random()*(b-a)
  const root = new THREE.Group(), at = root.position, going = new THREE.Vector3(), flow = new THREE.Vector3()
  root.rotation.order = 'YXZ'
  root.add(zoo.part(leaf()))
  root.visible = false
  at.y = -50
  zoo.add(root)
  const eddy = {x:0, z:0, own:0, size:1, force:0, pull:0, age:0, lasts:0}
  let phase = 'none', age = 0, spin = 0, whirl = 0, turned = 0, tilt = 0, up = 0, rising = 0, wake = 0, bay = 0, idle = 0, over = 0, grip = 3.2, reached = 99
  // What it is lying against, for how long, how fast it holds, and how often that has happened.
  let held = null, since = 0, slippery = 0, snags = 0
  let seen = weather.count, left = 0, due = 0
  const ripples = []

  // Water neither piles up nor goes missing, so it runs along the lines of this, faster
  // where they are closer together: in the narrows, and round the stones.
  function lines(x, z, stones) {
    const s = clamp((z-run(x))/Math.hypot(1,heading(x))/breadth(x),-1,1)
    let v = 1.05*(1+.55*Math.exp(-(((x-pond.x)/2.4)**2)))*(.8+.3*weather.brim.value)*(s-s*s*s/3)
    if (eddy.pull) {
      const d = ((x-eddy.x)**2+(z-eddy.z)**2)/eddy.size**2
      // Inside it the rest of the stream hardly matters.
      if (d < 9) { const k = Math.exp(-d); v += (eddy.own-v)*Math.abs(eddy.pull/eddy.force)*Math.min(1,1.7*k)+eddy.pull*k*(1-s**4) }
    }
    if (stones && Math.abs(x) < 3) for (const stone of steps) {
      const d = Math.hypot(x-stone.x,z-stone.z)-stone.r
      if (d < .3) { const own = lines(stone.x,stone.z); v = own+(v-own)*smoothstep(d,0,.3) }
    }
    return v
  }
  const current = (x, z, stones, target) => target.set(-(lines(x,z+.04,stones)-lines(x,z-.04,stones))/.08,0,(lines(x+.04,z,stones)-lines(x-.04,z,stones))/.08)

  function begin(x = 27, z) {
    if (phase !== 'none') return false
    at.set(x,0,z ?? run(x)+between(-.3,.3)*breadth(x))
    current(at.x,at.z,false,going)
    phase = 'afloat'
    age = spin = whirl = turned = up = rising = snags = slippery = bay = idle = over = eddy.pull = eddy.lasts = 0
    reached = 99
    held = null
    ripples.length = 0
    root.rotation.set(0,Math.atan2(going.x,going.z)+between(-.6,.6),0)
    return true
  }
  /* A ripple sets out from there. It arrives later, and weaker, the further it has to go. */
  function nudge(from, force) {
    if (phase === 'none') return
    const dx = at.x-from.x, dz = at.z-from.z, d = Math.hypot(dx,dz) || 1
    if (d < 5) ripples.push({x:dx/d, z:dz/d, force:force/(1+.35*d), wait:Math.max(0,d-.4)/1.6})
  }
  function shoved({x, z, force}) {
    tilt += .5*Math.min(1,force)
    // Too feeble, and it only rocks.
    if (held && force < .42) return
    if (held) slippery = 1.6
    held = null
    going.x += x*force*1.5
    going.z += z*force*1.5
    spin += between(-3,3)*force
    if (force > .9) rising = Math.max(rising,force)
  }
  // Coming past one of the wide places, it may find the water going round, for a while.
  function swirl(dt) {
    const next = bays[bay]
    if (next && at.x < next.x+next.size*.5) {
      bay++
      if (Math.random() < next.odds) {
        const side = at.z > run(at.x) ? 1 : -1
        Object.assign(eddy,{x:at.x-next.size*.35, z:at.z-side*next.size*.4, size:next.size, force:-side*next.force, pull:0, age:0, lasts:between(3.4,5)})
        eddy.own = lines(eddy.x,eddy.z)
      }
    }
    eddy.age += dt
    eddy.pull = eddy.force*smoothstep(eddy.age,0,.25)*(1-smoothstep(eddy.age,eddy.lasts-.9,eddy.lasts))
  }
  // Anything round and solid that it is up against.
  function against(x, z, r, stone) {
    const dx = at.x-x, dz = at.z-z, d = Math.hypot(dx,dz) || .01, gap = d-r-wide
    if (gap > 0) return
    const nx = dx/d, nz = dz/d, into = going.x*nx+going.z*nz
    at.x -= nx*gap
    at.z -= nz*gap
    if (into < 0) { going.x -= 1.15*into*nx; going.z -= 1.15*into*nz }
    if (!stone || slippery > 0 || up > .05) return
    // Pressed on harder than it is pushed past, it stays. Each time it is worn a little smoother.
    current(x+nx*(r+.35),z+nz*(r+.35),false,flow)
    const press = -(flow.x*nx+flow.z*nz), past = Math.abs(flow.x*nz-flow.z*nx)
    if (press > .2 && past < press*(snags ? .2 : 1.5)) { held = stone; since = 0; snags++; going.set(0,0,0) }
  }

  life.add({kind:'leaf', at, size:.3, startled(from, force, by) { if (!by || by === 'shot') nudge(from,by ? force*1.4 : force*2.2) }})

  return {
    at, going, begin, nudge,
    // A visitor can put the leaf in, but cannot take it away mid-voyage.
    launch(x, z) {
      if (phase !== 'none' || x < -16 || bank(x,z) > -wide || steps.some(s => Math.hypot(x-s.x,z-s.z) < s.r+wide)) return
      return begin(x,z)
    },
    /* 'none', 'afloat', or 'out' at sea. */
    get phase() { return phase },
    get stuck() { return !!held },
    /* How long it has been going round in circles, and how far round it has gone. */
    get whirl() { return whirl },
    get heading() { return root.rotation.y },
    /* Still worth running after, from the near side of the stream. */
    get ready() { return phase === 'afloat' && at.x < 11.5 && at.x > -5 },
    /* Somebody saw it off. That will do for this shower. */
    seenOff() { left = 0 },
    update(dt, time) {
      if (weather.count !== seen && weather.phase === 'clearing') { seen = weather.count; left = 3; due = between(12,18) }
      if (phase === 'none') {
        if (left > 0 && weather.rain.value < .05 && weather.brim.value > .12 && (due -= dt) < 0) { left--; due = between(50,80); begin() }
        return
      }
      age += dt
      slippery -= dt
      const {x, z} = at, s = Math.abs(z-run(x))/Math.hypot(1,heading(x))/breadth(x)
      for (let i = ripples.length-1; i >= 0; i--) if ((ripples[i].wait -= dt) < 0) shoved(ripples.splice(i,1)[0])
      if (phase === 'afloat' && x < -19.4) { phase = 'out'; age = 0 }
      if (phase === 'out') {
        // Past the surf, a little up and down with it, and away.
        flow.set(-.62+.3*Math.sin(time*1.1),0,-.16+.12*Math.sin(time*.43))
        held = null
      } else {
        swirl(dt)
        // Wedged where there is no way round, it is lifted across on the next bit of swell.
        if (held || eddy.pull || x < reached-.15) { idle = 0; reached = x } else if ((idle += dt) > 1.6) { idle = 0; over = 1.5 }
        over = Math.max(over-dt,over > 0 && steps.some(one => Math.hypot(x-one.x,z-one.z) < one.r+wide) ? .02 : -1)
        current(x,z,over < 0,flow)
        // What goes round also goes down a little, and draws in whatever floats on it.
        const k = Math.abs(eddy.pull)*Math.exp(-(((x-eddy.x)**2+(z-eddy.z)**2)/eddy.size**2))
        flow.x += (eddy.x-x)*k*4.5
        flow.z += (eddy.z-z)*k*4.5
        grip = 3.2+5*k
      }
      // The simulated water pushes it downhill, like anything that floats.
      const wave = puddles.level(x,z)
      if (!held) {
        going.x += (puddles.level(x-.12,z)-puddles.level(x+.12,z))*22*dt
        going.z += (puddles.level(x,z-.12)-puddles.level(x,z+.12))*22*dt
        const gust = wind.at(at)
        if (gust > .1) { going.x += wind.direction.x*gust*dt*1.4; going.z += wind.direction.z*gust*dt*1.4 }
        going.lerp(flow,1-Math.exp(-grip*dt))
        at.x += going.x*dt
        at.z += going.z*dt
        if (phase === 'afloat') {
          if (over < 0) for (const stone of steps) against(stone.x,stone.z,stone.r,stone)
          for (const foot of robot.feet) if (foot.y < at.y+.3) against(foot.x,foot.z,.16)
          for (const one of life.all) if (one.kind === 'duck' || one.kind === 'duckling') against(one.at.x,one.at.z,one.size*.45)
          // The shallows turn it back before the bank does.
          const out = bank(at.x,at.z)+wide+.06
          if (out > 0) { const side = Math.sign(at.z-run(at.x)); at.z -= side*out; if (going.z*side > 0) going.z *= .3 }
        }
      } else if ((since += dt) > 17) {
        // Sooner or later there is always a bit more water.
        held = null
        slippery = 2
        going.set(.35,0,at.z > run(at.x) ? .5 : -.5)
      }
      // Half of how much the water itself is turning, and bow first when it is not.
      const e = .14
      const curl = held ? 0 : ((lines(x+e,z)+lines(x-e,z)+lines(x,z+e)+lines(x,z-e)-4*lines(x,z))/(e*e))
      const fast = Math.hypot(going.x,going.z), course = Math.atan2(going.x,going.z), calm = Math.abs(curl) < 3 ? 1 : .1
      const turn = phase === 'out' ? 0 : clamp(-curl*.5,-5.5,5.5)
      spin += (turn*(1-calm*.6)+calm*fast*1.9*Math.sin(course-root.rotation.y)-spin)*(1-Math.exp(-3.4*dt))
      if (held) spin = .9*Math.sin(time*5.5)*Math.exp(-since*.12)
      const before = root.rotation.y
      root.rotation.y = wrap(before+spin*dt)
      const near = !held && Math.abs(eddy.pull) > .2 && Math.hypot(x-eddy.x,z-eddy.z) < eddy.size*1.5
      turned = near ? turned+Math.abs(spin)*dt : 0
      whirl = near && Math.abs(spin) > 1.5 ? whirl+dt : Math.max(0,whirl-2*dt)
      // Thrown clear of the water, or only rocking on it.
      if (up > 0 || rising > 0) {
        up += rising*dt
        rising -= 7*dt
        if (up <= 0) { up = rising = 0; puddles.push(at.x,at.z,.16,1.6); puddles.splash(at.x,at.z,6) }
      }
      tilt *= Math.exp(-1.3*dt)
      const afloat = phase === 'out' ? Math.max(surface(at.x,at.z),height(at.x,at.z)+sea.water(at.x,at.z)) : surface(at.x,at.z)
      at.y = age < .1 && phase === 'afloat' ? afloat : at.y+(afloat+wave+.012+up+(over > 0 ? .15 : 0)-at.y)*(1-Math.exp(-(phase === 'out' || over > 0 ? 7 : 22)*dt))
      root.rotation.x = .05*Math.sin(time*2.3)+tilt*.5*Math.sin(time*9)-(held ? .13 : 0)
      root.rotation.z = .07*Math.sin(time*1.7+1)+tilt*Math.sin(time*8)
      // It draws a line behind it, and the water piles up against it where it is stuck.
      if ((wake -= dt*(held ? .5 : fast)) < 0) { wake = .17; puddles.push(at.x,at.z,.13,held ? .25 : .3+.25*s) }
      if (phase === 'out' && at.x < -20 && at.x > -23 && Math.random() < dt*2) sea.push(at.x,at.z,.1,.4)
      const size = Math.min(1,phase === 'out' ? (32-age)/9 : .05+age*1.4)
      root.scale.setScalar(Math.max(.001,size))
      root.visible = true
      if (size <= 0) { phase = 'none'; root.visible = false; at.y = -50 }
    }
  }
}
