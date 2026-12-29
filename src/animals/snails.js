import * as THREE from 'three'
import { bank, breadth, height, path, pools, run, sand, wet } from '../world/terrain.js'
import { boulderSpots } from '../plants/meadow.js'
import { inPlot, tilled } from '../plants/plot.js'
import { gathered } from '../plants/flora.js'
import { hoop, skin, solid, stick } from './shellwork.js'

/*
 * Snails. While it is dry each is shut up tight somewhere off the ground, and only a
 * shell to look at. Once the ground is wet they come down, and every one of them wants
 * something: a toadstool, a cabbage, a drink from a puddle, or a cool side of a rock.
 * It takes them a while, and they leave a silver line to show for it.
 */
const {clamp, smoothstep, lerp} = THREE.MathUtils
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
const between = (a, b) => a+Math.random()*(b-a)
const flat = (a, b) => Math.hypot(a.x-b.x,a.z-b.z)
// The way toward the viewer, on the ground.
const front = .32
const pace = .125

/* The shell: a tube that grows as it winds. It has to read as a spiral when it is a
   dozen pixels wide, so there are few turns, and a dark line between them. */
function coil() {
  const rings = 24, sides = 6, points = [], faces = []
  for (let i = 0; i <= rings; i++) {
    const t = i/rings, a = .5+t*2.05*2*Math.PI, grow = Math.exp((t-1)*1.9), tube = .088*grow, out = .094*grow
    points.push(Array.from({length:sides},(_,k) => {
      const b = k/sides*2*Math.PI, r = out+Math.cos(b)*tube
      return [Math.sin(b)*tube*1.05,Math.cos(a)*r,Math.sin(a)*r]
    }))
  }
  for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) {
    const l = (k+1)%sides, a = points[i][k], b = points[i][l], c = points[i+1][k], d = points[i+1][l]
    faces.push([a,c,b,i,k],[b,c,d,i,k])
  }
  for (let k = 1; k+1 < sides; k++) faces.push([points[rings][0],points[rings][k],points[rings][k+1],rings,9])
  return solid(faces,(i,k) => k === 9 ? '#6d4436' : k === 2 || k === 3 ? '#7d4636' : k === 0 || k === 5 ? '#f0b46a' : i%6 === 5 ? '#e2a05c' : '#ffdca0')
}
const flesh = '#dccaa8', pale = '#f3e6c8', shadowed = '#a98f78'
// Low and long behind, broad under the shell, and a head at the end of it that lifts.
const foot = () => skin([hoop(6,.34,.012,.012,.01),hoop(6,.2,.02,.06,.03,.02),hoop(6,.02,.03,.078,.05,.03),hoop(6,-.14,.03,.062,.05,.03)],(i,j,at,way) => way.y > .5 ? flesh : at.y < .02 ? pale : shadowed)
const head = () => skin([hoop(6,.06,-.01,.05,.04),hoop(6,-.06,.035,.052,.046),hoop(6,-.14,.05,.045,.042),hoop(6,-.18,.04,.022,.02)],(i,j,at,way) => way.y > .2 ? pale : flesh)

export function snails({scene, zoo, flora, life, robot, sky, oak, garden, rocks, trail, obstacles, coarse, say}) {
  // What stands in the way of somebody this small. Fences do not.
  const stops = [...obstacles,...garden?.obstacles ?? []]
  const clear = (x, z, room = .1) => wet(x,z) > 1.04+.3*life.weather.brim.value && bank(x,z) > .25 && sand(x,z) < .3 && stops.every(stop => stop.gap(x,z)+.8 > room)

  // The flat stones by the stream, where one of them lives.
  const x0 = -.4, z0 = run(x0)-breadth(x0)-.55
  const slabs = [[0,0,.36,.075,'#a8a196'],[.52,.02,.27,.055,'#97928c'],[-.46,-.12,.25,.05,'#b1a796']].map(([x,z,r,tall,color],i) => {
    const at = {x:x0+x,z:z0+z,r,tall}
    flora?.add(gathered([{geometry:new THREE.CylinderGeometry(r*.86,r,tall*2+.1,8).toNonIndexed().translate(0,-.05,0),color}]),{x:at.x,z:at.z,spin:i*1.3})
    return at
  })
  const ground = (x, z) => {
    let y = height(x,z)+.1*tilled(x,z)
    if (Math.hypot(x-x0,z-z0) < 1) for (const slab of slabs) y = Math.max(y,height(slab.x,slab.z)+slab.tall-.6*Math.max(0,flat(slab,{x,z})-slab.r*.84))
    return y
  }

  /* ---- Where they sit out the dry ---- */
  // A home is a way up something: places and which way is out at each, from the ground
  // to where it stops. All on the side the viewer sees.
  const homes = []
  const home = points => {
    for (let i = 1, s = points[0].s = 0; i < points.length; i++) points[i].s = s += points[i].at.distanceTo(points[i-1].at)
    homes.push({points, long:points.at(-1).s, x:points[0].at.x, z:points[0].at.z})
  }
  const ray = new THREE.Raycaster(), from = new THREE.Vector3(), way = new THREE.Vector3(), up = new THREE.Vector3(0,1,0)
  function face([x,z,size], angle, tall) {
    const points = [], low = height(x,z)
    way.set(-Math.sin(angle),0,-Math.cos(angle))
    for (let y = .06; y <= tall; y += .12) {
      ray.set(from.set(x,low+y,z).addScaledVector(way,-size*2.4),way)
      const [hit] = ray.intersectObjects(rocks,false)
      if (!hit || points.length && hit.point.distanceTo(points.at(-1).at) > .5) return null
      points.push({at:hit.point.clone(), out:hit.face.normal.clone().transformDirection(hit.object.matrixWorld)})
    }
    // A step out from the bottom of it, where there is ground.
    const base = points[0].at.clone().addScaledVector(way,-.22)
    return clear(base.x,base.z,.02) ? [{at:base.setY(ground(base.x,base.z)),out:up.clone()},...points] : null
  }
  for (const spot of rocks ? boulderSpots.slice(0,9) : []) for (let i = 0, found = 0; i < 9 && found < 2; i++) {
    const points = face(spot,front+between(-1,1),between(1,1.5))
    if (points) { home(points); found++ }
  }
  // Something upright and thin.
  const pole = (x, z, r, tall, angle = front) => {
    const out = new THREE.Vector3(Math.sin(angle),0,Math.cos(angle)), y = ground(x,z), at = (d, h) => new THREE.Vector3(x+out.x*d,y+h,z+out.z*d)
    home([{at:at(r+.2,0),out:up},{at:at(r,.08),out},{at:at(r,tall),out}])
  }
  const first = homes.length
  if (garden) {
    pole(garden.scarecrow.at.x+.13,garden.scarecrow.at.z,.16,.6)
    for (const flower of garden.seedheads) pole(flower.group.position.x,flower.group.position.z,.05,.85)
  }
  for (const slab of slabs) {
    const y = height(slab.x,slab.z), at = (d, h) => new THREE.Vector3(slab.x-d*.3,y+h,slab.z-d)
    home([{at:at(slab.r+.12,0),out:up},{at:at(slab.r*.86,slab.tall),out:up},{at:at(0,slab.tall),out:up}])
  }

  /* ---- What they want ---- */
  // By the rock's foot, as near to its shady side as can still be seen.
  function shaded([x,z,size]) {
    const sun = sky.toSun.value, cool = Math.atan2(-sun.x,-sun.z), angle = front+clamp(wrap(cool-front),-1.5,1.5)
    for (let r = size*.7; r < size*2; r += .06) {
      const px = x+Math.sin(angle)*r, pz = z+Math.cos(angle)*r
      if (clear(px,pz,.12)) return {x:px,z:pz}
    }
    return null
  }
  // Up to something round, from whichever side it is coming but not from behind.
  const beside = (thing, far, snail) => {
    const angle = front+clamp(wrap(Math.atan2(snail.at.x-thing.x,snail.at.z-thing.z)-front),-1.35,1.35)
    return {x:thing.x+Math.sin(angle)*far,z:thing.z+Math.cos(angle)*far}
  }
  function wish(snail) {
    const list = []
    const add = (kind, key, spot, at, much = 1) => {
      if (!spot || life.holder(key) && life.holder(key) !== snail) return
      const d = flat(spot,snail.at)
      if (d < .5 || d > 11) return
      // Not across the stream, nor beside somebody who is there already.
      for (let t = .1; t < 1; t += .1) if (bank(lerp(snail.at.x,spot.x,t),lerp(snail.at.z,spot.z,t)) < .25) return
      if (all.some(other => other !== snail && flat(other.want ?? other.at,spot) < .7)) return
      list.push({kind, key, x:spot.x, z:spot.z, at, score:much*between(.3,1)*(kind === snail.had ? .12 : 1)/(1+(d/5)**2)})
    }
    for (const cap of oak?.toadstools ?? []) if (cap.size > .9) add('toadstool',cap,beside(cap,.3,snail),cap,.8)
    for (const crop of garden?.crops ?? []) if (crop.kind !== 'carrot' && crop.left > .4 && !crop.pulling) add('crop',crop,beside(crop.at,.2+.27*crop.size,snail),crop.at,.5)
    if (life.weather.brim.value > .2) for (const pool of pools) {
      const a = between(0,6.3), q = 1.1+.3*life.weather.brim.value, spot = {x:pool.x+Math.cos(a)*pool.rx*q,z:pool.z+Math.sin(a)*pool.rz*q}
      if (clear(spot.x,spot.z)) add('puddle',{},spot,pool,1.3)
    }
    if (life.weather.rain.value < .05 && life.now.night < .5) for (const rock of boulderSpots) add('shade',rock,shaded(rock),{x:rock[0],z:rock[1]},1)
    return list.sort((a,b) => b.score-a.score)[0] ?? null
  }
  const nearest = snail => homes.filter(one => !life.holder(one) || life.holder(one) === snail).sort((a,b) => flat(a,snail.at)-flat(b,snail.at))[0]
  function want(snail, next) {
    if (snail.want) life.leave(snail.want.key,snail)
    snail.want = next
    snail.stay = snail.lost = 0
    snail.close = Infinity
    if (next) life.claim(next.key,snail)
  }

  /* ---- The snails themselves ---- */
  const shapes = {shell:coil(), foot:foot(), head:head(), stem:stick(1,.021,.016,pale,4), eye:new THREE.OctahedronGeometry(.032)}
  const tones = ['#ffffff','#ffc9b4','#fff0b0','#f2c0c8','#ffe0c4']
  // One on a rock on each side of the trail, one on the scarecrow, one by the stream, and one that got further.
  const starts = [homes.findIndex(one => flat(one,{x:-5.5,z:5.8}) < 3.5),homes.findIndex(one => flat(one,{x:8,z:8}) < 3.5),garden ? first : -1,homes.length-3,homes.findIndex(one => flat(one,{x:-7,z:-3}) < 3.5)]
  const all = starts.slice(0,coarse ? 4 : 5).filter(i => homes[i]).map((start,n) => {
    const root = new THREE.Group(), neck = new THREE.Group(), body = zoo.part(shapes.foot), shell = zoo.part(shapes.shell,tones[n])
    root.add(body,neck,shell)
    neck.add(zoo.part(shapes.head))
    const horns = [-1,1].map(side => {
      const hinge = new THREE.Group(), stem = zoo.part(shapes.stem), eye = zoo.part(shapes.eye,'#3a2a34')
      hinge.position.set(side*.026,.075,-.135)
      hinge.add(stem,eye)
      neck.add(hinge)
      return {hinge,stem,eye,side,out:0}
    })
    root.scale.setScalar([1.45,1.35,1.2,1.15,1.38][n])
    zoo.add(root)
    const snail = {kind:'snail', size:.3, at:root.position, root, neck, body, shell, horns, home:homes[start], climb:homes[start].long, turn:between(-3,3), out:0, alarm:0, shut:true, normal:new THREE.Vector3(0,1,0),
      had:'', want:null, stay:0, lost:0, close:Infinity, steer:0, seen:0, held:0, hurry:0, wave:0, touch:null, beat:between(0,6), luck:between(0,9), last:new THREE.Vector3(), slow:0, going:0,
      get free() { return snail.climb === null && snail.out > .9 && snail.alarm <= 0 && !snail.shut },
      get doing() { return snail.shut ? 'shut' : snail.alarm > 0 ? 'hiding' : snail.climb !== null ? 'climbing' : snail.stay > 0 ? snail.want?.kind ?? 'resting' : `to the ${snail.want?.kind ?? '…'}` },
      startled(at, force, by) {
        if (by === 'hello') { snail.seen = 2; return }
        if (force < .1) return
        if (snail.alarm <= 0 && snail.out > .5 && flat(robot.at,snail.at) < 7) say?.tiny?.('tap',snail.at,.5)
        snail.alarm = Math.max(snail.alarm,1.2+Math.min(2,force)*1.6)
        snail.touch = null
      },
      // Both up as high as they go, and then one down, and the other.
      reply() { if (!snail.free) return 0; snail.wave = 1.9; snail.held = 2.2; return 1.9 },
      visited(near) { snail.seen = 1; if (near) snail.held = .7 },
      /* Somebody's foot, at a point. It has a feel, with one eye. */
      greet(point) { if (!snail.free) return false; snail.touch = {point, t:0}; snail.held = 3; return true },
      get touched() { return snail.touch?.t > 1.25 },
      /* Whoever is walking beside it is not going to wait for ever. */
      hasten() { snail.hurry = 1.5; snail.seen = 1; snail.held = 0 }
    }
    life.claim(snail.home,snail)
    life.add(snail)
    return snail
  })

  /* ---- What they leave behind ---- */
  // One strip of silver, a piece at a time, shared by all. Only the new pieces are sent.
  const limit = coarse ? 220 : 340, lasts = 75, strip = new THREE.InstancedBufferGeometry()
  strip.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0, 1,0,0, -1,1,0, 1,1,0],3))
  strip.setIndex([0,2,1,1,2,3])
  const attribute = (name, wide) => { const one = new THREE.InstancedBufferAttribute(new Float32Array(limit*wide).fill(-999),wide).setUsage(THREE.DynamicDrawUsage); strip.setAttribute(name,one); return one }
  const starting = attribute('starting',4), ending = attribute('ending',4), across = attribute('across',3), now = {value:0}
  strip.instanceCount = limit
  const slime = new THREE.Mesh(strip,new THREE.ShaderMaterial({
    uniforms:{...sky,now}, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`
      attribute vec4 starting, ending;
      attribute vec3 across;
      uniform float now;
      varying float old;
      varying vec3 at;
      void main() {
        old = (now-mix(starting.w,ending.w,position.y))/${lasts}.;
        at = mix(starting.xyz,ending.xyz,position.y)+across*position.x;
        gl_Position = old > 1. ? vec4(2.,2.,2.,1.) : projectionMatrix*viewMatrix*vec4(at,1.);
      }`,
    fragmentShader:`
      uniform vec3 ambient, direct;
      varying float old;
      varying vec3 at;
      void main() {
        // It dries in patches, and what is left of it glints in patches too.
        float patchy = .5+.5*sin(at.x*23.+sin(at.z*19.)*2.), left = 1.-smoothstep(.3+.4*patchy,.55+.45*patchy,old);
        gl_FragColor = vec4((ambient*1.1+direct*.6)*vec3(.86,.95,1.05)*(.85+.3*patchy),.5*left);
      }`
  }))
  slime.frustumCulled = false
  slime.renderOrder = 1
  scene.add(slime)
  let next = 0
  const line = new THREE.Vector3(), side = new THREE.Vector3(), ahead = new THREE.Vector3(), basis = new THREE.Matrix4(), turnTo = new THREE.Quaternion()
  function smear(snail) {
    const {at,last,normal} = snail, d = at.distanceTo(last)
    if (d < .12) return
    if (d < .5) {
      side.crossVectors(line.subVectors(at,last),normal).setLength(.034*snail.root.scale.x)
      starting.setXYZW(next,last.x+normal.x*.025,last.y+normal.y*.025,last.z+normal.z*.025,Math.max(snail.since ?? 0,now.value-2))
      ending.setXYZW(next,at.x+normal.x*.025,at.y+normal.y*.025,at.z+normal.z*.025,now.value)
      across.setXYZ(next,side.x,side.y,side.z)
      for (const one of [starting,ending,across]) { one.addUpdateRange(next*one.itemSize,one.itemSize); one.needsUpdate = true }
      next = (next+1)%limit
    }
    last.copy(at)
    snail.since = now.value
  }

  /* ---- Getting about ---- */
  // The most direct way that is open, and rather the way it was going.
  function route(snail, goal) {
    const {at} = snail, direct = Math.atan2(goal.x-at.x,goal.z-at.z), reach = Math.min(.8,flat(goal,at))
    let best = direct, least = Infinity
    for (const off of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.6,-2.6]) {
      const angle = direct+off, cost = Math.abs(off)+.4*Math.abs(wrap(angle-snail.steer))
      if (cost >= least) continue
      let open = true
      const dx = Math.sin(angle), dz = Math.cos(angle)
      for (let d = .2; d <= reach && open; d += .2) open = clear(at.x+dx*d,at.z+dz*d,.06)
      if (open) { best = angle; least = cost }
    }
    return best
  }
  let damp = 0
  function think(snail) {
    const {at} = snail
    // It is let out by the wet, and by a heavy dew, and wants to be back before that is gone.
    if (snail.shut) { if (damp > .3 && snail.alarm <= 0 && Math.random() < .12) snail.shut = false; return }
    for (const foot of robot.feet) if (flat(foot,at) < (snail.seen > 0 ? .3 : .7) && robot.pace > .12) snail.startled(foot,.6,'foot')
    if (life.near(at,.75,['bird','duck'])) snail.startled(at,.5,'beak')
    if (snail.climb !== null) return
    const late = damp < .22
    // Too late for that. It shuts where it is.
    if (damp < .07 && snail.want?.kind !== 'home') { want(snail,null); snail.shut = true; return }
    if (late && snail.want?.kind !== 'home') {
      const spot = nearest(snail)
      if (spot) want(snail,{kind:'home',key:spot,x:spot.x,z:spot.z})
    }
    if (!snail.want) { want(snail,wish(snail)); if (!snail.want) { snail.stay = 4; return } }
    const d = flat(snail.want,at)
    if (d < snail.close-.05) { snail.close = d; snail.lost = 0 }
    // Something is in the way that it cannot get round.
    else if (snail.stay <= 0 && snail.held <= 0 && snail.alarm <= 0 && (snail.lost += .25) > 14) { want(snail,null); return }
    snail.steer = route(snail,snail.want)
  }
  function crawl(snail, dt) {
    const {at,normal} = snail
    const keen = snail.out > .8 && snail.alarm <= 0 && !snail.shut && snail.held <= 0
    let speed = 0
    if (snail.climb !== null) {
      const {points,long} = snail.home, rising = damp < .22
      if (keen) speed = pace*.8
      snail.climb = clamp(snail.climb+(rising ? speed : -speed)*dt,0,long)
      let i = 1
      while (i < points.length-1 && points[i].s < snail.climb) i++
      const a = points[i-1], b = points[i], t = (snail.climb-a.s)/(b.s-a.s)
      at.lerpVectors(a.at,b.at,t)
      normal.lerpVectors(a.out,b.out,smoothstep(t,0,1)).normalize()
      ahead.subVectors(b.at,a.at).multiplyScalar(rising || snail.shut ? 1 : -1).normalize()
      if (rising && snail.climb >= long) snail.shut = true
      else if (!rising && snail.climb <= 0 && !snail.shut) {
        snail.climb = null
        snail.turn = Math.atan2(at.x-points[1].at.x,at.z-points[1].at.z)
        life.leave(snail.home,snail)
      }
    } else {
      if (keen && snail.stay > 0) {
        // At it. When it has had enough it knows what it wants next.
        const about = snail.want?.at
        if (about) snail.turn += clamp(wrap(Math.atan2(about.x-at.x,about.z-at.z)-snail.turn),-dt*.6,dt*.6)
        if ((snail.stay -= dt) <= 0) { snail.had = snail.want?.kind ?? ''; want(snail,null) }
      } else if (keen && snail.want) {
        const off = wrap(snail.steer+.22*Math.sin(snail.beat*2.3)-snail.turn)
        snail.turn += clamp(off,-dt*.8,dt*.8)
        speed = pace*(snail.hurry > 0 ? 1.6 : 1)*(Math.abs(off) > 1 ? .35 : 1)
        if (flat(snail.want,at) < .09) {
          if (snail.want.kind === 'home') {
            snail.home = snail.want.key
            snail.want = null
            snail.climb = 0
          } else snail.stay = between(12,26)
        }
      } else if (snail.touch) snail.turn += clamp(wrap(Math.atan2(snail.touch.point.x-at.x,snail.touch.point.z-at.z)-snail.turn),-dt*.8,dt*.8)
      at.x += Math.sin(snail.turn)*speed*dt
      at.z += Math.cos(snail.turn)*speed*dt
      at.y = ground(at.x,at.z)
      const e = .09
      normal.set(ground(at.x-e,at.z)-ground(at.x+e,at.z),2*e,ground(at.x,at.z-e)-ground(at.x,at.z+e)).normalize()
      ahead.set(Math.sin(snail.turn),0,Math.cos(snail.turn))
    }
    snail.going = speed
    snail.beat += speed*dt*9
    if (speed) {
      smear(snail)
      // The grass lies down for it, or nobody would ever know it was in there.
      if ((snail.slow += dt) > .5 && snail.climb === null) { snail.slow = 0; trail.stamp(at.x+ahead.x*.15,at.z+ahead.z*.15,.42,.8) }
    }
    side.crossVectors(normal,ahead).normalize()
    ahead.crossVectors(side,normal)
    turnTo.setFromRotationMatrix(basis.makeBasis(side.negate(),normal,ahead.negate()))
  }
  function pose(snail, dt, time) {
    const {root,neck,body,shell,horns,at} = snail
    root.quaternion.slerp(turnTo,1-Math.exp(-6*dt))
    // In at once. Out again a little at a time: first the foot, then an eye, then the other.
    const open = snail.shut || snail.alarm > 0 ? 0 : 1
    snail.out = clamp(snail.out+clamp(open-snail.out,-dt*7,dt*.5),0,1)
    const k = smoothstep(snail.out,.05,.75), wave = Math.sin(snail.beat*7), busy = snail.stay > 0 && snail.held <= 0
    body.visible = neck.children[0].visible = k > .03
    const long = 1+.09*wave*(snail.going ? 1 : .25)
    body.scale.set(.5+.5*k,.4+.6*k,(.2+.8*k)*long)
    // Eating is a small nod, over and over.
    const reach = snail.touch ? smoothstep(snail.touch.t,.2,.9)*(1-smoothstep(snail.touch.t,2.1,2.6)) : 0
    const tall = snail.wave > 0 ? Math.sin(Math.min(1,(1.9-snail.wave)*2)*Math.PI/2)*smoothstep(snail.wave,0,.3) : 0
    neck.position.set(0,.03+.05*tall,-.01-.12*k*long-.05*reach)
    neck.scale.setScalar(.2+.8*k)
    let look = .28*Math.sin(time*.7+snail.luck)*(snail.going ? .5 : 1)
    if (snail.seen > 0 && snail.climb === null) look = clamp(wrap(Math.atan2(robot.at.x-at.x,robot.at.z-at.z)-snail.turn),-.7,.7)
    snail.look = lerp(snail.look ?? 0,look,1-Math.exp(-3*dt))
    neck.rotation.set((busy ? -.25+.16*Math.sin(time*5+snail.luck) : .1)+.35*tall+.1*reach,snail.look*k,0,'YXZ')
    // It rides upright on the back and is dragged along a little behind. With nobody in it, it lies on its side.
    const lying = 1-smoothstep(snail.out,0,.4)
    shell.position.set(0,lerp(.19,.1,lying),.05+.02*wave*k)
    shell.rotation.set(.12*k-.05*wave*k,0,lerp(.26+.07*Math.sin(snail.beat*3.5),1.25,lying))
    horns.forEach((horn,i) => {
      // The second one needs a while longer to be sure.
      const ready = snail.out > (i ? .98 : .8) && (i === 0 || horns[0].out > .95)
      horn.out = clamp(horn.out+(ready ? dt*(i ? .75 : 1.3) : -dt*9),0,1)
      let l = .2*(1+.12*Math.sin(time*1.3+i*2.2+snail.luck)+.3*tall)
      // Each dips in turn.
      if (snail.wave > 0) l *= 1-.65*Math.max(0,Math.sin((1.9-snail.wave)*6.6+i*Math.PI))*smoothstep(snail.wave,0,.4)
      let out = 0
      if (snail.touch && i === 0) {
        // Out, a touch, back in a hurry, and out again.
        const {t} = snail.touch
        out = smoothstep(t,.6,1.15)*(1-smoothstep(t,1.3,1.4))
        l *= 1+.6*out-.75*smoothstep(t,1.3,1.4)*(1-smoothstep(t,1.7,2.2))
      }
      l = Math.max(.004,l*horn.out)
      horn.hinge.visible = horn.out > .05
      horn.stem.visible = horn.eye.visible = horn.hinge.visible
      horn.stem.scale.y = l
      horn.eye.position.y = l
      horn.hinge.rotation.set(-.5+.12*Math.sin(time*1.1+i*1.9)-.8*out,0,-horn.side*(.42-.3*out)+.1*Math.sin(time*.9+i))
    })
  }

  let due = 0, drawn = false
  return {
    all, homes, ground,
    /* One out on the bare trail, for whoever is about to walk into it. */
    crossing(from, reach = 9) {
      return all.find(snail => snail.free && snail.stay <= 0 && snail.want && Math.abs(snail.at.x-path(snail.at.z)) < 1.5 && flat(snail.at,from) < reach) ?? null
    },
    update(dt, time) {
      now.value += dt
      const {weather} = life, asleep = all.every(snail => snail.shut && snail.out <= 0 && snail.alarm <= 0)
      damp = Math.max(weather.wet.value,weather.rain.value > .05 ? 1 : 0,clamp((life.now.dawn-.2)*1.5,0,1))
      slime.visible = now.value-lasts < Math.max(...all.map(snail => snail.since ?? -999))
      due += dt
      const thinking = due > .25
      if (thinking) due = 0
      // Shut, and dry: there is nothing to work out until that changes.
      if (asleep && drawn && damp < .3) return
      drawn = true
      for (const snail of all) {
        for (const what of ['alarm','seen','held','hurry','wave']) snail[what] = Math.max(0,snail[what]-dt)
        if (snail.touch && (snail.touch.t += dt) > 2.7) snail.touch = null
        if (thinking) think(snail)
        // Far off it carries on, but nobody has to see how.
        const near = flat(robot.at,snail.at) < 18
        crawl(snail,dt)
        if (near || snail.out < 1) pose(snail,dt,time)
      }
    }
  }
}
