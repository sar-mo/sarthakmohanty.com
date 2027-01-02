import * as THREE from 'three'
import { between, flat, wrap } from '../sums.js'
import { bank, breadth, falls, height, level, path, run, steps } from '../world/terrain.js'
import { picture } from '../drawing/picture.js'
import { boulders } from '../plants/meadow.js'
import { keep, recall } from '../keep.js'
import { eye, joined, shaded, skin } from './finch.js'

const {clamp, lerp, smoothstep} = THREE.MathUtils
const pick = list => list[Math.floor(Math.random()*list.length)]
const ease = (rate,dt) => 1-Math.exp(-rate*dt)

const tone = new THREE.Color()
function patches() {
  const position = [], color = []
  return {
    face(shade, ...points) { tone.set(shade); for (const p of points) { position.push(...p); color.push(tone.r,tone.g,tone.b) } },
    done:() => shaded(position,color)
  }
}
/* Each side of each length has one flat colour, counted from the top round to the belly. */
const loft = (rings, sides, paint) => skin(rings,sides,(x,y,z,i,k) => paint(i,Math.min(k+1,sides-1-k),k))
/* A wing held straight out along x, front edge toward +z: rows of [x, y, front,
   middle, back]. Pale underneath. */
function wing(rows, side, paint) {
  const {face,done} = patches()
  const at = ([x,y,...z],j) => [x*side,y+(j === 1 ? .012 : 0),z[j]]
  const both = (shade,a,b,c) => side > 0 ? face(shade,a,b,c) : face(shade,a,c,b)
  for (let i = 0; i+1 < rows.length; i++) {
    const [a,b,c] = [0,1,2].map(j => at(rows[i],j)), [d,e,f] = [0,1,2].map(j => at(rows[i+1],j))
    both(paint(i,0),a,d,b); both(paint(i,0),b,d,e)
    both(paint(i,1),b,e,c); both(paint(i,1),c,e,f)
    both('#cdb897',a,c,d); both('#cdb897',c,f,d)
  }
  return done()
}
const shin = loft([[0,0,.011,.011],[1,0,.008,.008]],3,() => '#c2662a').rotateX(Math.PI/2)
// Webbed: three toes and the skin between them.
const web = (() => {
  const {face,done} = patches()
  const heel = [0,.012,-.012], toes = [[-.036,0,.052],[-.017,.001,.05],[0,0,.066],[.017,.001,.05],[.036,0,.052]]
  toes.slice(1).forEach((toe,i) => {
    const shade = i%3 ? '#d9762c' : '#c9682a'
    face(shade,heel,toes[i],toe)
    face(shade,heel,toe,toes[i])
  })
  // Three raised toes, with the thinner web dipping between them.
  for (const i of [0,2,4]) {
    const [x,,z] = toes[i]
    face('#ed913d',heel,[x-.004,.002,z],[x+.004,.002,z])
  }
  return done()
})()

/* A head with its eyes in, a little above the dark line. */
const faced = (rings, paint, [x,y,z,r]) => joined([loft(rings,8,paint),...[1,-1].map(s => eye(s,x,y,z,r,{turn:.24,rim:'#80643f'}))])

/* The hen: streaky browns, a dark line through the eye, orange on the bill. */
const hen = {
  tall:.168, sat:.086, draft:.045, wide:.105, hip:[.05,-.055,-.015], neck:[0,.035,.15], head:[0,.135,.012], shoulder:[.088,.03,.1], tailAt:[0,.052,-.205], foot:1,
  body:loft([[-.225,.05,.05,.02],[-.165,.028,.085,.052],[-.06,.004,.115,.084],[.05,-.004,.116,.088],[.135,.008,.092,.078],[.19,.034,.045,.042],[.205,.045,0,0]],8,
    (i,round,k) => [['#6b4c34','#9c7348','#875f3d'],['#a87d4f','#805b3b','#b98d58'],['#c49a62','#a1774a','#d0a870'],['#d8b783','#b98d58','#c9a26a']][Math.min(3,round)][(i*2+k)%3]),
  tail:loft([[-.115,.024,.018,.003],[-.085,.024,.042,.008],[0,0,.052,.022]],5,(i,round) => round > 1 ? '#e0cba4' : i ? '#77553a' : '#c9ac7e'),
  throat:loft([[-.03,-.004,.05,.05],[.035,.004,.052,.054],[.09,.002,.038,.04],[.15,0,.035,.036]],6,(i,round) => round > 1 ? '#cdaf82' : i > 1 ? '#a8855a' : '#a87d4f').rotateX(-Math.PI/2),
  skull:faced([[-.058,.012,0,0],[-.045,.012,.026,.028],[-.008,.016,.041,.043],[.034,.006,.031,.031],[.052,-.002,.018,.017],[.054,-.003,.019,.013],[.088,-.012,.02,.006],[.112,-.013,.015,.004],[.114,-.013,0,0]],
    (i,round) => i > 3 ? round < 1 && i < 6 ? '#8a5a30' : '#dc8434' : ['#4a3222','#cfae7e','#2e211b','#e2caa0'][Math.min(3,round)],[.0355,.018,.014,.0085]),
  wings:[1,-1].map(side => wing([[0,0,.055,0,-.055],[.1,.006,.07,.005,-.075],[.125,.006,.07,-.03,-.075],[.185,.004,.062,-.03,-.07],[.29,-.006,.03,-.02,-.05],[.345,-.012,-.02,-.03,-.04]],side,
    (i,j) => j ? ['#77553a','#e6d8bd','#55539e','#6b4c34','#523a2a'][i] : ['#a87f4c','#b98d58','#8f6843','#a1774a','#63452f'][i]))
}
/* A few days old: yellow below, brown above, and a line through the eye. */
const chick = {
  tall:.075, sat:.043, draft:.024, wide:.05, hip:[.022,-.022,-.004], neck:[0,.018,.05], head:[0,.045,.006], shoulder:[.042,.016,.03], foot:.48,
  body:loft([[-.1,.022,0,0],[-.078,.016,.03,.026],[-.025,0,.052,.046],[.035,0,.049,.044],[.075,.014,.026,.024],[.08,.014,0,0]],6,
    (i,round) => {
      if (round === 0) return i === 1 ? '#8a6636' : '#77562f'
      if (round === 1) return i === 1 || i > 2 ? '#f0c950' : '#c79a45'
      return '#ffe48a'
    }),
  throat:loft([[-.012,0,.03,.03],[.045,0,.025,.026]],5,(i,round) => round > 1 ? '#ffdc74' : '#d2a449').rotateX(-Math.PI/2),
  skull:faced([[-.034,.004,0,0],[-.026,.005,.02,.021],[.001,.009,.034,.034],[.026,.001,.02,.02],[.032,-.003,.013,.009],[.057,-.008,.012,.004],[.058,-.008,0,0]],
    (i,round) => i > 2 ? '#a3744c' : ['#77542e','#ffd55e','#3a2a1e','#ffe48a'][Math.min(3,round)],[.0275,.010,.013,.0075]),
  wings:[1,-1].map(side => wing([[0,0,.018,0,-.02],[.03,.002,.02,0,-.022],[.062,0,.004,-.006,-.014]],side,(i,j) => j ? '#d9b04c' : '#8a6535'))
}

// Drawn a little over life size, or the grass and the big pixels swallow them.
for (const [kind,size,stride] of [[hen,1.75,.15],[chick,2.05,.062]]) {
  for (const name of ['tall','sat','draft','wide','foot']) kind[name] *= size
  for (const name of ['hip','neck','head','shoulder','tailAt']) if (kind[name]) kind[name] = kind[name].map(v => v*size)
  for (const shape of [kind.body,kind.throat,kind.skull,kind.tail,...kind.wings]) shape?.scale(size,size,size)
  kind.stride = stride*size
}

const down = new THREE.Vector3(0,-1,0), hip = new THREE.Vector3(), leg = new THREE.Vector3()
const spread = new THREE.Quaternion(), roll = new THREE.Quaternion(), along = new THREE.Vector3(0,0,1)
// Closed, the tip points back along the flank and the front edge down.
const folded = [1,-1].map(side => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
  ...side > 0 ? [new THREE.Vector3(-.1,.1,-.99),new THREE.Vector3(.8,.6,-.02),new THREE.Vector3(.6,-.79,-.14)]
    : [new THREE.Vector3(-.1,-.1,.99),new THREE.Vector3(-.8,.6,-.02),new THREE.Vector3(-.6,-.79,-.14)])).normalize())

/* One bird's parts, and how they hang together in a given pose. */
function makeBird(zoo, young) {
  const kind = young ? chick : hen
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group()
  root.add(body)
  body.add(zoo.part(kind.body),neck)
  neck.position.set(...kind.neck)
  const throat = zoo.part(kind.throat)
  neck.add(throat,head)
  head.add(zoo.part(kind.skull))
  body.rotation.order = neck.rotation.order = head.rotation.order = 'YXZ'
  const tail = kind.tail && zoo.part(kind.tail)
  if (tail) { tail.position.set(...kind.tailAt); body.add(tail) }
  const wings = kind.wings.map((shape,i) => {
    const part = zoo.part(shape), [x,y,z] = kind.shoulder
    part.position.set(i ? -x : x,y,z)
    body.add(part)
    return part
  })
  const legs = [1,-1].map(side => {
    const bone = zoo.part(shin), foot = zoo.part(web)
    foot.rotation.order = 'YXZ'
    foot.scale.setScalar(kind.foot)
    root.add(bone,foot)
    return {side,bone,foot,at:new THREE.Vector3(side*kind.hip[0],0,0),yaw:0,tilt:0,t:1,hang:0}
  })
  zoo.add(root)
  const pose = {pitch:0,roll:0,twist:0,neck:.3,turn:0,crane:1,nod:0,look:0,cock:0,open:0,beat:0,wag:0,fan:0,puff:0,limp:0,sit:0,rise:0}
  return {
    kind, body, legs, pose, at:root.position,
    show(yaw) {
      const p = pose
      body.position.y = p.rise
      body.rotation.set(p.pitch,yaw+p.twist,p.roll)
      body.scale.set(1+p.puff,1+p.puff,1)
      neck.rotation.set(p.neck,p.turn,0)
      throat.scale.set(1,p.crane,1)
      head.position.set(0,kind.head[1]*p.crane,kind.head[2])
      head.rotation.set(p.nod-p.neck-p.pitch*Math.cos(p.turn),p.look,p.cock)
      if (tail) { tail.rotation.set(-p.fan*.5,p.wag,0); tail.scale.x = 1+p.fan }
      wings.forEach((part,i) => {
        const side = i ? -1 : 1
        // One wing can be let out alone.
        const open = Math.max(p.open,side*p.limp)
        part.quaternion.copy(folded[i]).slerp(spread,open).premultiply(roll.setFromAxisAngle(along,side*(p.beat*open-(open-p.open)*.45)))
        part.scale.x = .82+.33*open
      })
      body.updateMatrix()
      for (const {side,bone,foot,at,yaw:way,tilt} of legs) {
        hip.set(side*kind.hip[0],kind.hip[1],kind.hip[2]).applyMatrix4(body.matrix)
        leg.copy(at).sub(root.position)
        const ankle = .008*kind.foot
        leg.y += ankle
        leg.sub(hip)
        // A dangling foot can only reach so far down a ledge. Keep the
        // footprint in world space, even while the weight shifts above it.
        if (young && leg.y < -kind.tall*1.15) leg.y = -kind.tall*1.15
        foot.position.copy(hip).add(leg)
        foot.position.y -= ankle
        foot.rotation.set(tilt,way,0)
        const long = leg.length()
        bone.position.copy(hip)
        bone.scale.set(kind.foot,long,kind.foot)
        bone.quaternion.setFromUnitVectors(down,leg.divideScalar(long || 1))
      }
    }
  }
}

/* How each thing they do looks: t is seconds into it, w is the pose to go to. */
const poses = {
  idle(b, t, w) { w.look = b.glance },
  alarm(b, t, w) { w.neck = -.08; w.crane = 1.3; w.nod = -.04; w.look = b.glance*1.3; w.quick = 16 },
  call(b, t, w) { w.neck = .02; w.crane = 1.22; w.nod = -.1+(Math.sin(t*1.7) > -.2 ? .22*Math.max(0,Math.sin(t*11)) : 0); w.look = b.glance; w.quick = 18 },
  dabble(b, t, w) { w.neck = 1.85; w.pitch += .17; w.nod = .85+.12*Math.sin(t*23); w.look = .5*Math.sin(t*1.3+b.seed) },
  // The bill goes under first, and the rest follows it over.
  upend(b, t, w) {
    const over = smoothstep(t,.22,.8)*smoothstep(b.left,0,.3)
    w.neck = lerp(1.7,1,over); w.nod = lerp(.8,1.9,over); w.crane = 1.1
    w.pitch += 1.32*over+.07*Math.sin(t*3.1)*over; w.roll += .1*Math.sin(t*2.3+b.seed)*over; w.fan = .5*over
    w.wag = .25*Math.sin(t*9)*over; w.rise = -b.kind.draft*.7*over; w.quick = 7
  },
  peck(b, t, w) {
    const beat = t*2.6+b.seed, tap = Math.max(0,Math.sin(beat*2.2)), low = Math.sin(beat*.42) > -.55
    if (low) { w.neck = 1.95+.2*tap; w.crane = 1.1+.12*tap; w.pitch += .34; w.nod = 1.15; w.look = .3*Math.sin(beat*.6) }
    else { w.neck = .4; w.look = b.glance }
    w.quick = 11
  },
  // Down for a billful, then up to let it run back.
  drink(b, t, w) {
    const k = t%2.1
    if (k < .75) { w.neck = 1.9; w.nod = .75; w.pitch += .22 }
    else if (k < 1.75) { w.neck = .05; w.crane = 1.15; w.nod = -.62+.05*Math.sin(t*26) }
  },
  preen(b, t, w) {
    const [turn,neck,nod,crane,lift] = b.itch
    w.turn = turn*b.side; w.neck = neck; w.nod = nod+.13*Math.sin(t*21); w.crane = crane+.05*Math.sin(t*5); w.limp = lift*b.side
    w.look = .12*Math.sin(t*13); w.roll -= .08*b.side; w.puff = .04; w.quick = 6
  },
  shake(b, t, w) {
    const much = Math.sin(Math.min(1,t/.85)*Math.PI)
    w.roll += .34*Math.sin(t*40)*much; w.open = .13*much; w.beat = .5*Math.sin(t*40); w.neck = .45; w.look = -.4*Math.sin(t*40-.9)*much
    w.wag = .6*Math.sin(t*34-1.4); w.fan = .6*much; w.puff = .1*much; w.quick = 60
  },
  // Up on her toes, or half out of the water, for a good stretch of the wings.
  flap(b, t, w) {
    const much = smoothstep(t,.1,.4)*smoothstep(b.left,0,.35)
    w.pitch += .12*(1-smoothstep(t,0,.12))-.72*much; w.neck = lerp(.4,.75,much); w.crane = 1.1; w.open = much; w.beat = .15+.8*Math.sin(t*21)*much
    w.rise = .25*b.kind.tall*much; w.fan = much; w.quick = 15
  },
  wag(b, t, w) { w.wag = .6*Math.sin(t*24)*smoothstep(b.left,0,.4); w.fan = .3; w.look = b.glance; w.quick = 20 },
  rest(b, t, w) { w.sit = 1; w.neck = -.32; w.crane = .52; w.look = b.glance*.8; w.puff = .05+.008*Math.sin(t*1.9+b.seed); w.quick = 3 },
  sleep(b, t, w) { w.sit = 1; w.turn = 2.75*b.side; w.neck = .92; w.crane = .68; w.nod = .85; w.puff = .06+.014*Math.sin(t*1.5+b.seed); w.quick = 2.2 },
  // A wing that only seems broken, and a body that can hardly drag it.
  lure(b, t, w) {
    w.sit = .55; w.limp = b.side; w.beat = .1+.55*Math.sin(t*19)*Math.max(.15,Math.sin(t*4.3)); w.roll -= b.side*(.2+.1*Math.sin(t*6.1)); w.fan = 1
    w.neck = .75; w.crane = 1.1; w.look = b.glance; w.quick = 10
  },
  rush(b, t, w) { w.open = 1; w.beat = .12+.8*Math.sin(t*31+b.seed); w.neck = .85; w.crane = 1.12; w.pitch -= .24; w.rise = .22*b.kind.tall; w.fan = .7; w.quick = 22 },
  hiss(b, t, w) { w.neck = 1.2; w.crane = 1.25; w.nod = .05+.04*Math.sin(t*17); w.open = .2; w.beat = .5; w.fan = .8; w.puff = .06; w.quick = 11 },
  hide(b, t, w) { w.sit = 1; w.neck = .9; w.crane = .7; w.nod = .1; w.quick = 14 },
  peer(b, t, w) { w.neck = .02; w.crane = 1.3; w.nod = -.5; w.cock = .35*Math.sin(t*1.9+b.seed); w.look = b.glance*.3 }
}
const itches = [[2.65,.95,.8,.75,0],[1.7,1.45,.9,.85,.16],[.5,1.95,1.5,.8,0],[2.2,1.25,1.1,.8,.3],[2.9,.8,.6,.85,0]]
const calm = {pitch:0,roll:0,neck:.3,turn:0,crane:1,nod:.04,look:0,cock:0,open:0,wag:0,fan:0,puff:0,limp:0,sit:0,rise:0,beat:0,quick:8}
const fields = Object.keys(calm).filter(name => name !== 'beat' && name !== 'quick')
const want = {...calm}

// The slabs of the ford lie in two lines across the stream. She swims through the middle of both.
const gates = [[2,4],[1,3]].map(([a,b]) => ({x:(steps[a].x+steps[b].x)/2, z:(steps[a].z+steps[b].z)/2}))
const ford = path(run(-.2))
const lane = (x, side) => run(x)+side*breadth(x)

/*
 * A duck and her ducklings. What she does follows from what they need: food,
 * rest, clean feathers, warmth, somewhere new. The ducklings do as she does,
 * each in its own way: one is bold, one clings, and the last is always late.
 */
export function ducks(world) {
  const {zoo, life, robot, coarse, puddles, sparks, sky, trail, wind, flock, view} = world
  const natures = [{brave:1,cling:.2},{brave:.1,cling:1},{brave:.6,cling:.4},{brave:.4,cling:.6},{brave:.7,cling:.1}]
  if (coarse) natures.splice(3,1)
  let clock = 0, tame = recall('ducks',.15), told = tame, shown = true
  let still = 0, near = 99, closest = null
  const splash = new THREE.Color()

  const bird = young => Object.assign(makeBird(zoo,young),{
    young, yaw:between(-3,3), spin:0, v:0, tx:0, tz:0, speed:0, face:null, act:'idle', t:0, left:1, glance:0, glanceIn:0, side:1, itch:itches[0], itchIn:0,
    seed:Math.random()*9, afloat:0, drop:0, odo:0, paddle:Math.random()*6, tilt:0, on:null, slope:0, lean:0, mode:'near', wait:0, rush:0, gust:0, best:Infinity, stuck:0, turn:0
  })
  const mother = bird(false)
  Object.assign(mother,{
    hunger:.6,weary:.1,grubby:.3,chill:0,restless:.2,
    doing:'swimming',queue:[],step:null,mood:'calm',moodFor:0,
    lured:-99,passed:-99,drunk:-999,drifted:-65,
    pause:0,waitIn:0,before:new THREE.Vector3()
  })
  const brood = natures.map((nature,i) => Object.assign(bird(true),nature,{i,s:0,space:.27,hush:0,tired:Math.random()*.5,rides:between(120,400)}))
  const late = brood.at(-1), family = [mother,...brood]

  function act(b, name, left = 1) {
    if (b.act !== name) { b.act = name; b.t = 0; if (Math.random() < .5) b.side = -b.side }
    b.left = left
  }
  const go = (b, x, z, speed) => { b.tx = x; b.tz = z; b.speed = speed; b.face = null }
  const stop = (b, face = null) => { b.speed = 0; b.face = face }
  // For how long it has got no nearer to where it is going. Whoever only has far to go is not stuck.
  function stuck(b, left, dt) {
    if (left < b.best-.1) { b.best = left; b.stuck = 0 } else b.stuck += dt
    return b.stuck
  }
  const afresh = b => { b.best = Infinity; b.stuck = b.turn = 0 }
  const toward = (b, x, z) => Math.atan2(x-b.at.x,z-b.at.z)
  // Broadside to whoever is watching, whichever way is the shorter turn.
  const sideOn = () => { const a = Math.atan2(view.x,view.z); return wrap(a+(Math.sin(mother.yaw-a) > 0 ? 1.35 : -1.35)) }
  // Look at something, as far round as a neck will go.
  const watch = (b, at, hold = .6) => { b.glance = clamp(wrap(toward(b,at.x,at.z)-b.yaw),-1.9,1.9); b.glanceIn = hold }
  const dry = (x, z) => bank(x,z) > 0
  function spray(b, n, out, up) {
    if (!shown) return
    const {x,z} = b.at, y = level(x)+.03
    splash.copy(sky.direct.value).multiplyScalar(.28).add(sky.ambient.value)
    for (let i = 0; i < n; i++) {
      const a = Math.random()*6.28, much = between(.3,1)
      sparks.droplet(x+Math.cos(a)*b.kind.wide,y,z+Math.sin(a)*b.kind.wide,Math.cos(a)*out*much,up*between(.4,1),Math.sin(a)*out*much,splash.clone(),.9,between(.02,.04))
    }
  }

  // ---- getting about ----
  const round = [
    ...steps.map(s => ({x:s.x,z:s.z,r:s.r,slab:s})),
    ...boulders.filter(s => s.r > .08).map(s => ({x:s.x,z:s.z,r:s.r*.95}))
  ].filter(s => s.x < 6)
  const legs = Array.from({length:4},() => ({x:0,z:0,r:.27}))
  function around(b, solid) {
    if (solid.slab && (solid.slab === b.on || b.mode === 'slip')) return
    const dx = b.at.x-solid.x, dz = b.at.z-solid.z, reach = solid.r+b.kind.wide
    if (Math.abs(dx) > reach || Math.abs(dz) > reach) return
    const d = Math.hypot(dx,dz) || .001
    if (d < reach) { b.at.x += dx/d*(reach-d); b.at.z += dz/d*(reach-d); }
  }
  // Which way to head so as not to swim into what lies ahead. With a `turn` it keeps to that side
  // until it is past all of it. Otherwise it could go to and fro between two stones for ever.
  function clear(b, way, far) {
    let turn = 0
    const look = solid => {
      if (solid.slab && solid.slab === b.on) return
      const dx = solid.x-b.at.x, dz = solid.z-b.at.z, d = Math.hypot(dx,dz)
      if (d > solid.r+.55 || d > far+solid.r*.5) return
      const off = wrap(Math.atan2(dx,dz)-way-(b.turn && turn))
      const wide = Math.asin(Math.min(1,(solid.r+b.kind.wide*1.15)/Math.max(d,.01)))
      if (b.turn) { if (Math.abs(off) < wide-.001) turn += off+b.turn*wide }
      else if (Math.abs(off) < wide) {
        const t = (off > 0 ? -1 : 1)*(wide-Math.abs(off))
        if (Math.abs(t) > Math.abs(turn)) turn = t
      }
    }
    for (let n = b.turn ? 4 : 1; n > 0; n--) { round.forEach(look); legs.forEach(look) }
    return way+turn
  }
  const ground = (b, x, z) => b.on && Math.hypot(x-b.on.x,z-b.on.z) < b.on.r+.07 ? b.on.top : height(x,z)
  function support(b, x, z, tall) {
    const stand = ground(b,x,z)+tall, float = bank(x,z) < .5 ? level(x)+b.kind.draft : -9, k = .03
    const h = Math.max(k-Math.abs(stand-float),0)/k
    b.lift = float-stand
    return Math.max(stand,float)+h*h*k*.25
  }

  // The step above the pond. Down it they simply go, tails up, the small ones after some
  // thought. Up is another matter: she can beat her wings and be over, and whoever has none
  // to speak of climbs out, walks round and gets in again.
  const sill = falls[0].x, bankside = x => run(x)-(breadth(x)+.36)*1.06
  const way = {x:0,z:0}
  function weir(b, dt) {
    const {at,young} = b, past = at.x-sill, wet = b.afloat > .5
    way.x = b.tx; way.z = b.tz
    if (past > 1.3 || past < -.9) b.dared = 0
    if (b.sliding) {
      at.x -= 1.15*dt
      if (past < -.12) {
        b.sliding = false
        b.over = false
        spray(b,young ? 6 : 14,.6,1.3)
        ripple(b,young ? .12 : .18,young ? 2 : 3)
        b.bend = .16*b.side
      }
      return 1
    }
    if (b.leaping) {
      at.x += 1.5*dt; at.z += (run(at.x)-at.z)*2*dt
      if (b.hop > 0) return 1
      b.leaping = false
      act(b,past > .1 ? 'wag' : 'idle',.6)
    }
    if (!b.speed || b.mode === 'slip' || Math.abs(past) > 1.8 || Math.abs(bank(at.x,at.z)) > 1.4 || bank(b.tx,b.tz) > .9) {
      b.round = false
      return 1
    }
    if (b.tx < at.x-.05) {
      b.round = false
      if (!wet || past > .62 || past < .02) return 1
      // It looks a long way down from up here.
      if (young && !b.dared) { b.dared = clock+(b.brave > .8 ? .15 : between(.3,1.3)); watch(b,mother.at,.5) }
      if (young && clock < b.dared && !b.rush) return 0
      if (past < .36) b.sliding = true
      return 1
    }
    if (b.tx < sill+.12 || past > .5) { if (past > .5) b.round = false; return 1 }
    if (!young) {
      if (wet && past > -.62 && past < .15 && !(b.hop > 0)) {
        b.leaping = true
        act(b,'flap',2)
        jump(b,2.3)
        spray(b,14,.7,1.7)
        ripple(b,.18,3)
      }
      return 1
    }
    b.round ||= past > -1.25
    if (!b.round) return 1
    // Out of the water first, then along the bank: straight across it would be in again at once.
    const ashore = !wet && at.z < run(at.x)
    way.x = ashore ? Math.min(at.x+.4,sill+.85) : sill-.85; way.z = bankside(way.x)
    if (ashore && past > .35) { b.round = false; b.over = true }
    return 1.25
  }

  function move(b, dt) {
    const nerve = weir(b,dt)
    const {at,kind,young} = b, wet = b.afloat > .5
    const turnRate = (young ? 6 : 3.2)*(wet ? .75 : 1)*(b.dash > 0 ? 4 : b.rush ? 1.6 : 1)
    const dx = way.x-at.x, dz = way.z-at.z, dist = Math.hypot(dx,dz)
    let v = 0, err = b.face === null ? 0 : wrap(b.face-b.yaw)
    if (b.speed && dist > .02) {
      err = wrap(clear(b,Math.atan2(dx,dz),dist)-b.yaw)
      v = nerve*b.speed*Math.min(1,dist/(young ? .16 : .3)+.08)*Math.max(wet ? .12 : 0,Math.cos(err))**1.4
    }
    // Hard work against the stream where it is narrow, easy going down it.
    const hurry = wet ? clamp(.75/breadth(at.x),.2,1) : 0
    v *= 1-.3*hurry*Math.sin(b.yaw)
    b.spin += (clamp(err*7,-turnRate,turnRate)-b.spin)*ease(b.dash > 0 ? 30 : young ? 16 : 10,dt)
    b.yaw = wrap(b.yaw+b.spin*dt)
    b.v += (v-b.v)*ease(b.dash > 0 ? 14 : wet ? 2.4 : 8,dt)
    b.paddle += dt*(wet ? 3+Math.min(24,b.v*(young ? 22 : 13))+Math.abs(b.spin)*2 : 0)
    const go = b.v*(wet ? 1+.13/(1+2*b.v)*Math.sin(b.paddle*2) : 1)*dt, sin = Math.sin(b.yaw), cos = Math.cos(b.yaw)
    at.x += sin*go; at.z += cos*go
    if (wet && !b.speed) { at.x -= .03*hurry*dt; at.z -= .03*hurry*dt*(run(at.x+.1)-run(at.x))*10 }
    const gust = wind.at(at)
    b.gust = gust
    if (gust > .1 && wet) { at.x += wind.direction.x*gust*.12*dt; at.z += wind.direction.z*gust*.12*dt }
    for (const solid of round) around(b,solid)
    for (const leg of legs) around(b,leg)

    // The ground, or the water, a little ahead and behind sets how the body lies.
    const p = b.pose, tall = lerp(kind.tall,kind.sat,p.sit), l = kind.wide*1.3
    const front = support(b,at.x+sin*l,at.z+cos*l,tall), back = support(b,at.x-sin*l,at.z-cos*l,tall)
    const left = support(b,at.x+cos*l*.7,at.z-sin*l*.7,tall), right = support(b,at.x-cos*l*.7,at.z+sin*l*.7,tall)
    const mid = support(b,at.x,at.z,tall)
    const was = b.afloat
    b.afloat = smoothstep(b.lift,-.02,.025)
    b.slope += (clamp(Math.atan2(back-front,2*l),-.6,.6)-b.slope)*ease(9,dt)
    b.lean += (clamp(Math.atan2(left-right,1.4*l),-.4,.4)-b.lean)*ease(9,dt)
    // Falling is quicker than climbing.
    if (b.hop > 0) {
      b.hop -= dt
      at.y += (b.vy-2.75*dt)*dt
      b.vy -= 5.5*dt
      if (b.vy < 0 && at.y < mid) {
        at.y = mid; b.hop = 0
        if (b.afloat > .5) { spray(b,young ? 4 : 9,.5,1.1); ripple(b,.12,1.2) }
      }
    }
    else at.y += (mid-at.y)*ease(at.y > mid ? 16 : 12,dt)
    if (was > .5 && b.afloat <= .5) b.drop = between(.5,1.6)

    if (b.afloat > .5) wake(b,dt)
    step(b,dt,sin,cos)
  }
  const jump = (b, up) => { b.hop = 2; b.vy = up }

  function ripple(b, radius, force) { if (shown) puddles.push(b.at.x,b.at.z,radius,force) }
  // Water she has shouldered aside runs out to both sides and falls behind.
  const swells = Array.from({length:36},() => ({x:0,z:0,dx:0,dz:0,left:0}))
  let next = 0
  function wake(b, dt) {
    b.odo += b.v*dt
    if (!shown) return
    if (b.odo < (b.young ? .13 : .1)) {
      if (Math.random() < dt*.5) ripple(b,b.young ? .08 : .13,b.act === 'dabble' || b.act === 'upend' ? 1.8 : .8)
      return
    }
    b.odo = 0
    const sin = Math.sin(b.yaw), cos = Math.cos(b.yaw), k = b.kind.wide
    if (b.young) return puddles.push(b.at.x+sin*.05,b.at.z+cos*.05,.09,Math.min(2.6,1+2*b.v))
    puddles.push(b.at.x+sin*.18,b.at.z+cos*.18,.13,-Math.min(3.5,.6+4*b.v))
    puddles.push(b.at.x-sin*.2,b.at.z-cos*.2,.14,Math.min(3.5,.6+4*b.v))
    for (const side of [1,-1]) {
      const w = swells[next = (next+1)%swells.length], out = b.v*.42
      w.x = b.at.x+cos*side*k+sin*.08; w.z = b.at.z-sin*side*k+cos*.08
      w.dx = cos*side*out; w.dz = -sin*side*out
      w.left = 1.3
      w.force = Math.min(.75,b.v*1.3)
    }
  }
  let swellIn = 0
  function spreadWake(dt) {
    const push = (swellIn += dt) > .066
    if (push) swellIn = 0
    for (const w of swells) if (w.left > 0) {
      w.left -= dt; w.x += w.dx*dt; w.z += w.dz*dt
      if (push && shown) puddles.push(w.x,w.z,.1,-w.force*w.left*1.6)
    }
  }

  /* Feet stay where they are put until the body has left them behind. */
  function step(b, dt, sin, cos) {
    const {kind,at,young} = b, wet = b.afloat > .5, [hx,,hz] = kind.hip
    const long = kind.stride*(.75+.5*Math.min(1.6,b.v/(young ? .5 : .4)))
    let up = 0
    for (const [i,leg] of b.legs.entries()) {
      if (young && (b.hop > 0 || b.mode === 'slip' && b.on)) {
        // Fold the feet on rising, then reach down together just before contact.
        const plant = b.hop > 0 ? smoothstep(-b.vy,.05,.65) : 1
        const x = leg.side*hx, z = hz-(1-plant)*.045
        leg.at.set(at.x+cos*x+sin*z,at.y-lerp(kind.sat,kind.tall,plant),at.z-sin*x+cos*z)
        if (b.on && flat(leg.at,b.on) < b.on.r) leg.at.y = Math.max(leg.at.y,Math.min(at.y-kind.sat,b.on.top))
        leg.yaw = b.yaw; leg.tilt = .7*(1-plant); leg.t = 1
        continue
      }
      if (wet || b.hop > 0) {
        // One foot after the other, webs shut on the way forward.
        const a = b.paddle+i*Math.PI, reach = Math.min(1,.25+b.v*2+Math.abs(b.spin)*.3+(b.act === 'upend' || b.act === 'rush' ? .8 : 0))
        foot.set(leg.side*hx*1.15,-kind.sat*.95+Math.max(0,Math.cos(a))*.3*kind.sat*reach,hz+Math.sin(a)*kind.tall*.42*reach)
        foot.applyEuler(b.body.rotation).add(at)
        leg.at.lerp(foot,ease(b.wasWet ? 40 : 14,dt))
        leg.yaw = b.yaw; leg.tilt = .5+b.pose.pitch-.8*Math.cos(a)*reach; leg.t = 1
        continue
      }
      const hxw = leg.side*hx*1.15, ox = at.x+cos*hxw+sin*hz, oz = at.z-sin*hxw+cos*hz
      if (b.wasWet) {
        // Out of the water the feet reach down for the ground, one and then the other.
        leg.t = 0
        leg.fx = leg.at.x; leg.fy = leg.at.y; leg.fz = leg.at.z
        leg.fyaw = leg.yaw
        leg.turn = 0
        leg.hang = leg.tilt
        leg.dur = young ? .08+i*.05 : .14+i*.1
        leg.tx = ox+sin*b.v*leg.dur; leg.tz = oz+cos*b.v*leg.dur
        leg.ty = ground(b,leg.tx,leg.tz)
      } else if (b.airborne) leg.at.y = ground(b,leg.at.x,leg.at.z)
      if (leg.t < 1) {
        leg.t = Math.min(1,leg.t+dt/leg.dur)
        const t = leg.t, s = t*t*(3-2*t), lift = Math.sin(t*Math.PI)
        leg.at.x = lerp(leg.fx,leg.tx,s); leg.at.z = lerp(leg.fz,leg.tz,s)
        leg.at.y = lerp(leg.fy,leg.ty,s)+(leg.hang ? 0 : lift*(young ? .023 : .05))
        leg.yaw = leg.fyaw+leg.turn*s
        leg.tilt = lift*(.34-.6*t)+leg.hang*(1-s)
        up = leg.side*lift
        if (t === 1) {
          leg.tilt = leg.hang = 0
          const {x,z} = leg.at
          if (dry(x,z)) { trail.stamp(x,z,young ? .11 : .2,young ? .45 : .7,sin,cos); trail.walk(x,z,young ? .009 : .032) }
          else if (shown) puddles.push(x,z,.06,young ? .4 : .8)
        }
        continue
      }
      const rx = leg.at.x-ox, rz = leg.at.z-oz, off = rx*rx+rz*rz, other = b.legs[1-i]
      const due = b.v > .04
        ? -(rx*sin+rz*cos) > long*.5 || off > long*long*.64
        : off > long*long*.04 || Math.abs(wrap(leg.yaw-b.yaw)) > .5
      if (due && other.t >= 1) {
        leg.t = 0; leg.fx = leg.at.x; leg.fz = leg.at.z; leg.fy = leg.at.y; leg.fyaw = leg.yaw
        leg.dur = b.v > .04 ? clamp(long/(2*b.v)*.85,.06,young ? .13 : .24) : young ? .11 : .2
        // Pick a landing once. The body may turn away while the web is up.
        const ahead = b.v > .04 ? b.v*leg.dur+long*.46 : 0
        leg.tx = ox+sin*ahead; leg.tz = oz+cos*ahead
        leg.ty = ground(b,leg.tx,leg.tz)
        leg.turn = wrap(b.yaw+leg.side*.12-leg.fyaw)
      }
    }
    b.airborne = b.hop > 0 || young && b.mode === 'slip' && !!b.on
    b.wasWet = wet
    // Her weight goes over the foot that is down.
    b.tilt += ((wet ? 0 : up*Math.min(1,.4+b.v*2))-b.tilt)*ease(young ? 20 : 11,dt)
  }
  const foot = new THREE.Vector3()

  function posture(b, dt) {
    const p = b.pose, w = Object.assign(want,calm), wet = b.afloat
    b.t += dt; b.left -= dt
    if ((b.glanceIn -= dt) < 0) { b.glance = Math.random() < .3 ? 0 : between(-1.1,1.1); b.glanceIn = between(.35,2.6) }
    if ((b.itchIn -= dt) < 0) { b.itch = pick(itches); b.itchIn = between(.6,1.4) }
    const rock = wet*(.35+b.gust)
    w.pitch = b.slope+.05*Math.sin(clock*1.7+b.seed)*rock; w.roll = b.lean+.09*Math.sin(clock*1.26+b.seed*2)*rock
    if (wet > .5) { w.neck = .22; w.crane = .88 }
    else if (b.v > .1) { w.neck = .3+.12*b.tilt*b.tilt; w.pitch += .03 }
    const now = b.rush && b.act === 'idle' ? 'rush' : b.act
    poses[now](b,b.t,w)
    // Feathers lift in a gust, and everyone sits lower.
    if (b.gust > .15) {
      w.puff += .07*b.gust*(1+Math.sin(clock*31+b.seed))
      w.roll += .05*Math.sin(clock*17+b.seed)
      w.fan += .3*b.gust
      w.crane *= .85
    }
    if (b === mother && b.chill > .2) w.puff += .05
    w.roll += b.tilt*(b.young ? .19 : .16)
    w.rise += Math.abs(b.tilt)*b.kind.tall*.06
    const k = ease(w.quick,dt)
    for (const name of fields) p[name] += (w[name]-p[name])*k
    // Wings halfway through a beat when it thinks of something else come down from there.
    if (b.did !== now) { b.held = p.beat-w.beat; b.did = now }
    b.held *= Math.exp(-13*dt)
    p.beat = w.beat+b.held
    p.twist = -b.tilt*.13+(wet > .5 ? .035*Math.sin(b.paddle)*Math.min(1,b.v*3) : 0)
    if (b.bend) { p.roll += b.bend; b.bend *= Math.exp(-5*dt) }
    b.show(b.yaw)
  }

  // ---- the way she went ----
  const crumbs = new Float32Array(2*160)
  let laid = 0
  const crumb = (s, out) => {
    const k = Math.max(0,Math.min(laid-1,Math.max(laid-160,Math.floor(s))))%160
    out.x = crumbs[k*2]; out.z = crumbs[k*2+1]
    return out
  }
  const spot = {x:0,z:0}
  function lay() {
    crumb(laid-1,spot)
    if (laid && Math.hypot(spot.x-mother.at.x,spot.z-mother.at.z) < .06) return
    const k = laid%160
    crumbs[k*2] = mother.at.x; crumbs[k*2+1] = mother.at.z; laid++
  }
  // Pick up her trail where it passes closest, the later part for choice.
  function rejoin(b) {
    let best = 99
    for (let s = laid-1; s > Math.max(0,laid-150); s -= 2) {
      const d = flat(crumb(s,spot),b.at)+(laid-s)*.004
      if (d < best) { best = d; b.s = s }
    }
  }

  // ---- places ----
  // Low, open spots just out of the water on the far side, where the view is clear.
  const rests = []
  for (let x = -15; x < -7.6; x += .35) for (const e of [.22,.36]) {
    const slope = Math.hypot(1,(run(x+.1)-run(x-.1))*5), z = run(x)-(breadth(x)+e)*slope
    if (round.every(s => Math.hypot(s.x-x,s.z-z) > s.r+.42)) rests.push({x,z})
  }
  const scares = []
  const uneasy = (x, z) => scares.some(s => clock-s.when < 150 && Math.hypot(s.x-x,s.z-z) < 3)
  const safe = list => {
    const ok = list.filter(s => !uneasy(s.x,s.z) && flat(s,robot.at) > 1.4+2*(1-tame))
    return ok.length ? pick(ok) : null
  }
  const open = (from = -12.7, to = -9.2) => {
    let x, z, n = 0
    do {
      x = between(from,to)
      z = lane(x,between(-.65,.25))
    } while (n++ < 12 && (uneasy(x,z) || flat({x,z},robot.at) < 1.6 || round.some(s => Math.hypot(s.x-x,s.z-z) < s.r+.3)))
    return {x,z}
  }

  // Along the water if it is any distance, and through the gates at the ford.
  const aim = {x:0,z:0}
  function route(b, x, z, side = 0) {
    const {at} = b, dir = Math.sign(x-at.x) || 1, ahead = thing => (thing.x-at.x)*dir
    const gate = (dir > 0 ? gates : gates.toReversed()).find(gate => ahead(gate) > .1 && ahead(gate) < 1.6 && (x-gate.x)*dir > .25)
    if (Math.abs(x-at.x) < .9) { aim.x = x; aim.z = z }
    else if (gate) { aim.x = gate.x; aim.z = gate.z }
    else { const e = bank(at.x,at.z); aim.x = at.x+dir*(e > .1 ? .35 : .7); aim.z = lane(aim.x,side*.45) }
    return aim
  }

  // ---- her ----
  // What she is doing goes on until the next thing begins, or the little ones would be up in between.
  const over = () => { if (mother.step) mother.step.over = true }
  const plan = (...steps) => { mother.queue = steps; over() }
  Object.defineProperties(mother,{
    /* With all of them under her. */
    brooding:{get:() => mother.mood === 'calm' && Boolean(mother.step?.brood)},
    /* On her way somewhere, so that they had better come. */
    away:{get() {
      const {mood, step, at} = mother
      return mood === 'lead' || mood === 'home' || mood === 'calm' && Boolean(step) && !step.act && Math.hypot(step.x-at.x,step.z-at.z) > .9
    }}
  })
  const goTo = ({x,z}, speed = .42) => ({x,z,speed})
  const doIt = (name, from, to = from) => ({act:name,left:between(from,to)})
  function forage(n) {
    const list = []
    for (let i = 0; i < n; i++) {
      list.push(doIt(Math.random() < .55 ? 'dabble' : 'upend',1.6,2.8),doIt('idle',.4,1))
      if (Math.random() < .3) list.push(doIt('wag',.7))
      if (Math.random() < .45) list.push(goTo(open(),.4))
    }
    return list
  }
  const land = () => dry(mother.at.x,mother.at.z)
  const options = {
    forage:() => land() ? .5*mother.hunger : 1.1*mother.hunger,
    graze:() => land() ? .8*mother.hunger : 0,
    rest:() => Math.max(mother.weary,mother.chill*1.2)*(1-.5*life.weather.rain.value),
    preen:() => mother.grubby*.9,
    roam:() => mother.restless*(1-life.now.night)*(1-mother.chill*.5),
    visit:() => tame > .5 && still > 12 &&
      robot.at.x > -16 && robot.at.x < 4.5 && Math.abs(bank(robot.at.x,robot.at.z)) < 2.4 ? .35+.5*mother.restless : 0,
    // Somebody stands quietly by the pond. She will not come up to him yet, but past him she might.
    past:() => tame <= .5 && still > 5 && !land() && clock-mother.passed > 60 &&
      robot.at.x > -15.5 && robot.at.x < -7 && Math.abs(bank(robot.at.x,robot.at.z)) < 3 && flat(mother.at,robot.at) < 9 ? 1.6 : 0,
    drink:() => life.now.dawn > .3 && life.now.hour < 10 && clock-mother.drunk > 240 ? 2 : 0,
    // Something better a little further along, and she forgets for a moment that she has five.
    drift:() => clock-mother.drifted > (flat(mother.at,robot.at) < 8 ? 45 : 95) &&
      life.now.night < .3 && life.weather.rain.value < .1 && brood.every(b => b.mode === 'near') ? 4 : 0,
    sleep:() => life.now.night > .55 ? 3 : 0
  }
  const plans = {
    forage() { plan(goTo(open()),...forage(2+Math.floor(Math.random()*3))) },
    graze() { plan(doIt('peck',2,3.5),doIt('idle',.5,1),doIt('peck',1.5,3)) },
    rest() {
      const bed = safe(rests)
      if (bed) plan(goTo(bed),doIt('preen',1.5,3),{act:'rest',left:between(7,12)*(1+mother.chill),brood:true},doIt('flap',1.5),doIt('wag',.8))
      else plan(doIt('idle',3))
    },
    preen() { plan(doIt('preen',2,3.5),doIt('flap',1.5),doIt('wag',.8),doIt('preen',1.5,2.5)) },
    roam() {
      const to = Math.abs(mother.at.x+11) > 3 ? open() : pick([open(.9,2.4),open(.9,2.4),open(-16.6,-15.2)])
      plan(goTo(to,.5),...forage(1))
    },
    past() {
      mother.passed = clock
      const {x,z} = robot.at, on = mother.at.x < x ? 1 : -1, side = z > run(x) ? -.35 : .35
      const by = dx => { const to = clamp(x+dx*on,-13,-8.8); return {x:to,z:lane(to,side)} }
      plan(goTo(by(-.6),.45),doIt('idle',.8,1.5),goTo(by(2.2),.4),...forage(1))
    },
    drift() {
      mother.drifted = clock
      mother.waitIn = clock+24
      const x = mother.at.x > -11.8 ? between(-16.2,-15.4) : between(-8.4,-7.6)
      for (const b of brood) {
        b.mode = 'stray'
        b.thing = distraction(b)
        b.wait = between(15,22)
        b.rush = 0
        act(b,'idle',9)
      }
      plan(goTo({x,z:lane(x,between(-.5,.2))},.5),...forage(3))
    },
    // Close by whoever has kept quiet for long enough.
    visit() {
      const a = between(0,6.28), r = between(1.15,1.5), x = robot.at.x+Math.cos(a)*r, z = robot.at.z+Math.sin(a)*r
      if (bank(x,z) < .6) plan(goTo({x,z},.35),doIt('peer',1.2,2),doIt(dry(x,z) ? 'peck' : 'dabble',2,3),doIt('preen',1.5,3),doIt('peer',1,2))
      else plan(doIt('idle',.3))
    },
    drink() {
      const x = clamp(mother.at.x,-12.6,-9.4)
      mother.drunk = clock
      plan(goTo({x,z:lane(x,-.72)},.35),doIt('idle',.6),doIt('drink',4.2),doIt('flap',1.5),doIt('wag',.8))
    },
    sleep() {
      const bed = mother.brooding || Math.random() < .3 ? null : safe(rests)
      if (mother.brooding) plan({act:'sleep',left:between(40,90),brood:true},{act:'rest',left:between(3,6),brood:true,count:true})
      else plan(goTo(bed ?? open(-11.8,-10.2),.35),doIt('idle',1,2),doIt('preen',3,6),{act:'rest',left:4,brood:true,count:true},{act:'sleep',left:between(40,90),brood:true})
    }
  }
  function choose() {
    if (clock < guest) return plan(doIt(land() ? 'peck' : 'dabble',1.2,2.2),doIt('peer',.8,1.6),doIt('wag',.7))
    let best = 'forage', most = -1
    for (const [name,worth] of Object.entries(options)) {
      const v = worth()*(name === mother.doing && name !== 'sleep' ? .35 : 1)*between(.7,1.3)
      if (v > most) { most = v; best = name }
    }
    mother.doing = best
    plans[best]()
  }
  const eats = {dabble:.03,upend:.045,peck:.03}
  function needs(dt) {
    const {hour,night} = life.now, cool = Math.max(night,smoothstep(hour,16.8,19),hour < 8.5 ? .7 : 0)
    mother.hunger = clamp(mother.hunger+dt*(1/150-(eats[mother.act] ?? 0)),0,1)
    mother.weary = clamp(mother.weary+dt*(mother.brooding ? -1/22 : 1/260),0,1)
    mother.grubby = clamp(mother.grubby+dt*(mother.act === 'preen' ? -.07 : 1/170),0,1)
    mother.chill = clamp(mother.chill+dt*(mother.brooding ? -1/45 : cool/110-.004),0,1)
    mother.restless = clamp(mother.restless+dt*(mother.away ? -1/25 : 1/45),0,1)
  }

  function carryOn(dt) {
    let s = mother.step
    if (!s || s.over) {
      s = mother.queue.shift()
      while (s && clock < guest && (!s.act || s.brood)) s = mother.queue.shift()
      if (!s) return choose()
      mother.step = s
      s.age = 0
      afresh(mother)
      if (s.act) {
        act(mother,s.act,s.left)
        stop(mother,['preen','flap','rest','shake','upend','dabble','drink'].includes(s.act) ? sideOn() : null)
      } else act(mother,'idle',9)
      if (s.act === 'flap') copy('flap',1.2,.5)
      if (s.act === 'drink') copy('drink',3.2,.95)
    }
    s.age += dt
    if (s.act) {
      if (s.count) watch(mother,brood[Math.floor(s.age*1.1)%brood.length].at,.2)
      if (s.act === 'flap' && mother.afloat > .5 && s.age > .4 && s.age < 1.1 && Math.random() < dt*20) {
        spray(mother,2,.7,1)
        ripple(mother,.16,1)
      }
      if (s.age > s.left) over()
      return
    }
    const d = Math.hypot(s.x-mother.at.x,s.z-mother.at.z)
    // Someone is missing: stop, turn and look, and give it a while.
    if (mother.pause > 0) {
      mother.pause -= dt
      stop(mother)
      if (mother.act !== 'call') act(mother,'call',9)
      watch(mother,late.at,.2)
      if (flat(late.at,mother.at) < 1.1) mother.pause = Math.min(mother.pause,.4)
      if (mother.pause <= 0) { act(mother,'idle',9); mother.waitIn = clock+between(7,14) }
      return
    }
    if (mother.away && (mother.at.x < -8 || mother.at.x > -2) && late.mode !== 'line' &&
      flat(late.at,mother.at) > 1.9 && clock > mother.waitIn && Math.random() < dt*1.2) mother.pause = between(3,5)
    const to = route(mother,s.x,s.z,-.8)
    // The narrow part lies behind tall grass, where there is nothing to stop for.
    go(mother,to.x,to.z,s.speed*(land() ? .8 : mother.at.x > -8 && mother.at.x < -2.2 ? 1.6 : 1))
    // Something is in the way, and there are other places to be.
    if (d < .14 || stuck(mother,d,dt) > 5) { over(); stop(mother) }
  }
  // Whatever she does, some of them have to try too.
  function copy(name, left, chance) {
    for (const b of brood) if (b.mode === 'near' && Math.random() < chance) {
      b.mimic = name
      b.mimicFor = left
      b.wait = between(.2,1.6)
    }
  }

  // ---- somebody else's mother ----
  // Whoever has been left behind, and finds him right there, takes him for the one to follow.
  // It never happens under her eyes, and nobody crosses the meadow for it. It runs by itself
  // from there: she always finds out, and always comes for them, whatever he does meanwhile.
  const troop = {on:false, staged:false, list:[], beside:0, last:-99, t:0, until:0, lost:0, middle:new THREE.Vector3()}
  const heels = new Float32Array(2*240)
  let trod = 0
  const heel = (s, out) => {
    const k = Math.max(0,Math.min(trod-1,Math.max(trod-240,Math.floor(s))))%240
    out.x = heels[k*2]; out.z = heels[k*2+1]
    return out
  }
  const left = () => mother.mood !== 'calm' || life.now.night > .5 ? []
    : brood.filter(b => ['near','line','stray','realise','come'].includes(b.mode) && flat(b.at,mother.at) > 2.2)
  // `staged` is when he plays along.
  function adopt(staged) {
    const alone = left().sort((a,b) => flat(a.at,robot.at)-flat(b.at,robot.at))
    const list = alone.filter(b => flat(b.at,robot.at) < (staged ? 3.6 : 3))
    if (!list.length) return false
    // Where one goes, the ones beside it go too.
    for (const one of list) for (const b of alone) if (!list.includes(b) && flat(b.at,one.at) < 2.2) list.push(b)
    Object.assign(troop,{on:true,staged,list,last:clock,beside:0,t:0,until:staged ? 18 : 11,lost:0,round:null})
    trod = 0
    list.forEach((b,i) => {
      Object.assign(b,{mode:'adopt',rank:i,s:0,mimic:null,on:null,rush:0,hush:.35+i*.28})
      stop(b); act(b,'alarm',2); watch(b,robot.at,2)
    })
    // Wherever she was going, she gets there before she looks round.
    mother.bound = mother.step && !mother.step.act ? {x:mother.step.x,z:mother.step.z} : null
    mood('blind')
    return true
  }
  function parade(dt) {
    troop.t += dt
    troop.middle.set(0,0,0)
    for (const b of troop.list) troop.middle.addScaledVector(b.at,1/troop.list.length)
    if (mother.mood === 'home') return
    // If somebody takes him away from there, they go after him.
    if (robot.mind?.with !== outing) troop.round = null
    // Evenly spaced, however fast he goes.
    if (trod) heel(trod-1,spot); else { spot.x = robot.at.x; spot.z = robot.at.z }
    const gone = Math.hypot(spot.x-robot.at.x,spot.z-robot.at.z), {x,z} = spot
    for (let i = trod ? 1 : 0; i <= gone/.08; i++) {
      const k = trod%240, t = gone ? i*.08/gone : 0
      heels[k*2] = x+(robot.at.x-x)*t
      heels[k*2+1] = z+(robot.at.z-z)*t
      trod++
    }
    // Nobody with legs that short keeps up with a gallop.
    const far = flat(troop.list[0].at,robot.at)
    // She notices sooner the further off they are.
    if (flat(troop.middle,mother.at) > (troop.staged ? 12 : 8)) troop.until = Math.min(troop.until,troop.t)
    if (!troop.staged) { troop.lost = far > 8 ? troop.lost+dt : 0; if (troop.lost > 2.5) troop.until = 0; return }
    troop.lost = robot.pace > 3.4 || far > 5.5 ? troop.lost+dt : 0
    if (troop.lost > 1.4 || robot.mind?.with !== outing) troop.until = Math.min(troop.until,troop.t+(troop.lost > 1.4 ? 0 : 3))
  }
  // One behind the other, exactly where he went.
  function heelward(b, dt) {
    // The grass is taller than they are. They tread it down between them, and more so on the
    // side it is seen from, or nobody would know they were there.
    if (shown && b.afloat < .5 && (b.tread = (b.tread ?? 0)-dt) < 0) { b.tread = .14; trail.stamp(b.at.x+.12,b.at.z+.34,.72,1) }
    const {at} = b, behind = 1.05+.42*b.rank, limit = trod-1-behind/.08
    let x, z, gap
    if (troop.round !== null) {
      // He has turned to face them. A half circle, and everybody can see.
      const a = troop.round+(b.rank-2)*.36, r = 1.62+.16*(b.rank%2)
      x = robot.at.x+Math.sin(a)*r; z = robot.at.z+Math.cos(a)*r; gap = flat(at,{x,z})
    } else if (limit < 1) {
      // He has not gone anywhere yet. They gather round.
      const d = flat(at,robot.at), a = Math.atan2(at.x-robot.at.x,at.z-robot.at.z)+(b.rank%2 ? .3 : -.3)*(d > 1.5 ? 1 : 0)
      x = robot.at.x+Math.sin(a)*behind; z = robot.at.z+Math.cos(a)*behind; gap = Math.max(0,d-behind)
    } else {
      if (b.s < trod-230 || flat(heel(b.s,spot),at) > 1.6) {
        let best = 99
        for (let s = Math.max(0,trod-230); s < limit; s += 2) {
          const d = flat(heel(s,spot),at)-(s-trod)*.012
          if (d < best) { best = d; b.s = s }
        }
      }
      // They look a little way ahead, further the faster they go, and never turn back for a
      // footprint they have run past.
      const ahead = .24+.1*b.v
      while (b.s < limit && (flat(heel(b.s,spot),at) < ahead || flat(heel(b.s+1,spot),at) < flat(heel(b.s,spot),at))) b.s++
      heel(b.s,spot)
      const sway = .05*Math.sin(clock*2.2+b.seed)
      x = spot.x+sway*Math.cos(b.yaw); z = spot.z-sway*Math.sin(b.yaw)
      gap = Math.max(0,limit-b.s)*.08+flat(spot,at)
    }
    // Once they have stopped it takes a little more to set them off again.
    const speed = gap < (b.speed ? .14 : .3) ? 0 : clamp(gap*1.5+robot.pace*.75,.25,troop.staged ? 2.5 : 3)
    b.rush = speed > 1.3 && b.afloat < .5 ? 1 : 0
    if (speed) { if (b.act !== 'idle') act(b,'idle',9); return go(b,x,z,speed) }
    // He has stopped. What now?
    stop(b,toward(b,robot.at.x,robot.at.z))
    if (b.mimic) { if ((b.wait -= dt) < 0) { act(b,b.mimic,b.mimicFor); b.mimic = null } }
    else if (b.act === 'idle' || b.left < 0) act(b,Math.random() < .7 ? 'peer' : 'wag',between(.7,1.6))
  }

  // ---- danger ----
  const danger = {x:0,z:0}, haven = {x:-11,z:lane(-11,0)}
  // Whatever belongs to the one is gone with it, and so is what she was in the middle of.
  function mood(name) {
    Object.assign(mother,{mood:name,moodFor:0,pause:0,ease:0,called:false})
    afresh(mother)
    if (name !== 'calm') { mother.queue = []; mother.step = null }
  }
  function refuge() {
    let most = -99
    for (let x = -16.5; x < 3.6; x += .8) {
      const z = lane(x,0), blocked = (danger.x-mother.at.x)*(x-danger.x) > 0 && Math.abs(bank(danger.x,danger.z)) < 2
      const v = Math.min(7,Math.hypot(x-danger.x,z-danger.z))-.55*Math.abs(x-mother.at.x)-(blocked ? 4 : 0)-(Math.abs(x+11) < 2 ? 0 : .6)
      if (v > most) { most = v; haven.x = x; haven.z = z }
    }
  }
  function scatter(from) {
    for (const b of brood) {
      b.dash = 0
      if (b.mode === 'ride') jump(b,.6)
      const a = Math.atan2(b.at.x-from.x,b.at.z-from.z)+between(-1.1,1.1), l = between(.7,1.7)
      b.mode = b.cling > .9 ? 'cling' : 'scatter'; b.wait = between(.9,1.9); b.on = null
      let x = b.at.x+Math.sin(a)*l, z = b.at.z+Math.cos(a)*l
      if (bank(x,z) > .5) z = lane(x,between(-.7,.7))
      b.rush = 1; act(b,'idle',9); go(b,x,z,1.15)
    }
  }
  // Somebody being friendly gets a look, no more.
  const noticed = from => { if (mother.mood === 'calm') watch(mother,{x:from.x,z:from.z},2) }
  function startled(from, force, by) {
    danger.x = from.x; danger.z = from.z
    if (troop.on && force <= .4) return
    // The nearer it went by, the longer she remembers.
    if (by === 'shot') tame = Math.max(0,tame-.2*Math.min(1,force))
    if (force > .4) flee()
    else if (force > .12 && mother.mood === 'calm') { mood('alarm'); mother.alarmFor = between(.8,1.6) }
  }
  // Out of the way first, each by itself, on the shortest way there. What to make of it comes after.
  function dodge(b, way, room) {
    if (b.mode === 'ride') return
    if (!(b.dash > 0)) { jump(b,b.young ? .75 : .5); b.hush = 0; b.on = null; act(b,'idle',9) }
    b.dash = .3
    go(b,b.at.x+way.x*(room+.3),b.at.z+way.z*(room+.3),Math.max(2.2,room*3))
    b.rush = 1
    if (b === mother && mother.mood === 'calm') { mood('alarm'); mother.alarmFor = between(1,1.8) }
  }
  function dashing(b, dt) {
    if (!(b.dash > 0)) return false
    if ((b.dash -= dt) > 0) return true
    b.rush = 0; stop(b)
    return false
  }
  // One flaps, and then they all have to.
  const game = () => mother.mood === 'calm' && !mother.brooding && mother.act !== 'sleep' && !mother.away
  // Somebody is on his way over. No going anywhere, and no sitting down, just now.
  let guest = -9
  const visited = () => { guest = clock+1 }
  const bears = pace => lerp(3,.95,tame)+pace*(1-.45*tame)
  function reply() {
    if (!game()) return 0
    plan(doIt('flap',1.3),doIt('wag',.8),doIt('peer',1,1.6))
    brood.forEach((b,i) => { if (b.mode === 'near') { b.mimic = 'flap'; b.mimicFor = 1.1; b.wait = .25+i*.16 } })
    return 1.7
  }
  function flee() {
    if (mother.mood === 'rush' && mother.moodFor < 1.2) return
    troop.on = false
    mood('rush')
    scares.push({x:mother.at.x,z:mother.at.z,when:clock}); if (scares.length > 5) scares.shift()
    refuge(); scatter(danger)
    mother.rush = 1; mother.rushFor = between(1.3,2.1); act(mother,'idle',9)
    life.startle(mother.at,4,mother.life,.45)
  }
  const calling = () => brood.forEach(b => {
    if (b.mode !== 'ride') { b.mode = 'come'; b.wait = b.hush = between(0,b === late ? 1.8 : .6); b.on = null }
  })

  function sense() {
    if (troop.on) return
    // She cannot see to the ones she has left behind. They only wonder at him, if he is close
    // and in no hurry, and then somebody has to be the first to go along.
    const alone = left()
    if (clock-troop.last > 45 && robot.pace < 2.2 && alone.some(b => flat(b.at,robot.at) < 3)) {
      if ((troop.beside += .2) > .9 && robot.mind?.with !== outing && adopt(false)) return
    } else troop.beside = 0
    // With her mind on something else she only minds what comes near herself.
    const heedless = clock-mother.drifted < 25
    near = 99
    closest = null
    for (const b of family) {
      const d = alone.includes(b) || heedless && flat(b.at,mother.at) > .9 ? 99 : flat(b.at,robot.at)
      if (d < near) { near = d; closest = b }
    }
    const pace = robot.pace
    // The faster he comes the sooner they go, tame or not.
    const bolt = 1.5+.4*Math.min(pace,6.5)
    const keepOff = bears(pace)*(heedless ? .55 : clock-mother.passed < 25 ? .75 : 1)
    if (mother.mood === 'calm' && near < keepOff) {
      danger.x = robot.at.x; danger.z = robot.at.z
      if (pace > 1.5 && near < bolt) flee()
      else { mood('alarm'); mother.alarmFor = between(.7,1.3) }
    } else if (mother.mood !== 'calm' && mother.mood !== 'rush') {
      danger.x = robot.at.x; danger.z = robot.at.z
      if (pace > 1.8 && near < bolt-.4 && mother.moodFor > (pace > 4 ? .15 : .5)) flee()
    }
    mother.safe = near > keepOff+.8
    if (mother.mood === 'calm') neighbours()
  }
  const foes = ['gull','crab']
  let foe = null, foeIn = 0
  // Other animals: gulls are not to be trusted, rabbits have right of way, and
  // anything small and slow might be food.
  function neighbours() {
    if (clock < foeIn) return
    for (const b of brood) {
      foe = life.near(b.at,1.7,foes)
      if (foe && (foe.at.y ?? 0) < b.at.y+1.2) { mood('chase'); foeIn = clock+45; return }
    }
    foe = null
    const guest = life.near(mother.at,1.5,['rabbit','bird'])
    if (guest) {
      foeIn = clock+between(12,25)
      watch(mother,guest.at,2)
      if (guest.kind === 'rabbit' && land() && !mother.brooding) plan(doIt('alarm',1.2,2.2),doIt('idle',1),goTo(open()))
      return
    }
    const morsel = life.near(mother.at,1.1,['worm','ant'])
    if (morsel && mother.hunger > .3 && !mother.brooding && !mother.away && bank(morsel.at.x,morsel.at.z) < 1.2) {
      foeIn = clock+between(20,40)
      const a = toward(mother,morsel.at.x,morsel.at.z)
      plan(goTo({x:morsel.at.x-Math.sin(a)*.24,z:morsel.at.z-Math.cos(a)*.24},.3),doIt('peck',2,3.5),doIt('wag',.7))
      mother.morsel = morsel
    }
  }

  function lead(dt) {
    mother.moodFor += dt
    const t = mother.moodFor, {at} = mother
    switch (mother.mood) {
      case 'alarm':
        stop(mother)
        if (mother.act !== 'alarm') {
          act(mother,'alarm',9)
          for (const b of brood) if (b.mode !== 'ride') { b.hush = between(.4,1); act(b,'alarm',2) }
        }
        watch(mother,danger,.2)
        if (t < mother.alarmFor) return
        if (mother.safe) { mood('calm'); act(mother,'idle',1); return }
        // Too near the little ones, and it has not gone away: play hurt.
        if (closest !== mother && near < 2.3 && tame < .75 && clock-mother.lured > 50) {
          mood('lure')
          mother.lured = clock
          act(mother,'lure',9)
          for (const b of brood) { b.mode = 'hide'; b.wait = 5 }
          return
        }
        refuge(); calling(); mood('lead'); act(mother,'call',9)
        return
      case 'lead': {
        // Herself between them and it, all the way to open water.
        let x = 0, z = 0
        for (const b of brood) { x += b.at.x/brood.length; z += b.at.z/brood.length }
        const d = Math.hypot(danger.x-x,danger.z-z) || 1
        x += (danger.x-x)/d*.5; z += (danger.z-z)/d*.5
        if (Math.random() < dt*.7) refuge()
        const gathered = brood.every(b => flat(b.at,at) < 1.3)
        const to = gathered || t > 5 ? route(mother,haven.x,haven.z) : route(mother,x,z)
        if (mother.act !== 'idle' && t > .8) act(mother,'idle',9)
        go(mother,to.x,to.z,near < 1.6 ? .8 : .55)
        watch(mother,danger,.2)
        mother.ease = mother.safe ? mother.ease+dt : 0
        if (mother.ease > 2 || t > 30) { mood('calm'); plan(doIt('idle',1,2),doIt('wag',.8)) }
        return
      }
      case 'lure': {
        // Off to the side away from the brood, always just out of reach.
        let bx = 0
        for (const b of brood) bx += b.at.x/brood.length
        const x = clamp(at.x+(at.x > bx ? 1 : -1)*1.2,-16.8,3.5), surge = Math.max(0,Math.sin(t*4.3))
        go(mother,x,lane(x,-.45),.25+.5*surge+(flat(at,robot.at) < 1.3 ? .3 : 0))
        // The wing on the side that shows.
        mother.side = Math.sin(mother.yaw) > 0 ? -1 : 1
        if (mother.afloat > .5 && Math.random() < dt*14*surge) { spray(mother,2,.7,1); ripple(mother,.13,1.4) }
        watch(mother,danger,.2)
        if (t > 8 || flat(at,danger) > 5 || t > 3 && Math.abs(x-at.x) < .3) {
          act(mother,'shake',.9)
          stop(mother)
          mood('recover')
        }
        return
      }
      case 'recover':
        if (t < 1) return
        refuge(); calling(); mood('lead'); act(mother,'call',9)
        return
      case 'rush': {
        const to = route(mother,haven.x,haven.z)
        go(mother,to.x,to.z,1.9)
        if (mother.afloat > .5 && Math.random() < dt*26) { spray(mother,3,.8,1.3); ripple(mother,.13,1.6) }
        if (t > mother.rushFor || Math.hypot(haven.x-at.x,haven.z-at.z) < .4) {
          mother.rush = 0
          stop(mother)
          mood('gather')
          act(mother,'call',9)
        }
        return
      }
      case 'gather':
        stop(mother,t > .5 ? toward(mother,late.at.x,late.at.z) : null)
        watch(mother,brood[Math.floor(t*1.4)%brood.length].at,.2)
        if (t > 1.1 && !mother.called) { calling(); mother.called = true }
        if (t > 2 && brood.every(b => flat(b.at,at) < .9) || t > 14) {
          mood('calm')
          plan(doIt('idle',1,2),doIt('flap',1.5),doIt('wag',.8),doIt('preen',2,5))
        }
        return
      case 'chase':
        if (!foe || t > 5 || flat(foe.at,at) > 3.2) {
          mood('calm')
          act(mother,'idle',1)
          plan(doIt('alarm',.8,1.4),doIt('shake',.9),doIt('wag',.8))
          return
        }
        if (mother.act !== 'hiss') act(mother,'hiss',9)
        go(mother,foe.at.x,foe.at.z,.85)
        if (flat(foe.at,at) < .75) { life.startle(at,1.4,mother.life,1.2); mother.moodFor = Math.max(t,4) }
        return
      // Head down, tail up, and none the wiser.
      case 'blind':
        if (mother.bound && flat(mother.bound,at) > .3 && stuck(mother,flat(mother.bound,at),dt) < 5) {
          const to = route(mother,mother.bound.x,mother.bound.z)
          act(mother,'idle',.1)
          go(mother,to.x,to.z,.5)
          return
        }
        stop(mother,sideOn())
        if (mother.left < 0 || !['upend','dabble','peck'].includes(mother.act)) {
          const next = land() ? 'peck' : mother.act === 'upend' ? 'dabble' : 'upend'
          act(mother,next,between(1.6,2.6))
        }
        if (troop.t > troop.until) { mood('miss'); act(mother,'alarm',2) }
        return
      // Where are they? And where are they?!
      case 'miss':
        if (mother.glanceIn < .1) { mother.glance = mother.glance > 0 ? -1.4 : 1.4; mother.glanceIn = .42 }
        if (t > 1.1 && mother.act === 'alarm') act(mother,'call',9)
        if (t > 1.7) { mood('fetch'); mother.rush = 1; act(mother,'idle',9) }
        return
      case 'fetch': {
        // To him if he waits for her, and otherwise to them.
        const to = robot.pace < .6 && flat(robot.at,troop.middle) < 4 ? robot.at : troop.middle, d = flat(to,at)
        go(mother,to.x,to.z,clamp(d*1.3,.6,2.1))
        if (mother.afloat > .5 && Math.random() < dt*20) spray(mother,2,.8,1.2)
        // He may be too fast for her. From far off she only calls.
        if (d < 1.45 || stuck(mother,d,dt) > 5) {
          mother.rush = 0
          mood('scold')
          act(mother,d < 2 ? 'hiss' : 'call',9)
        }
        return
      }
      case 'scold':
        stop(mother,toward(mother,robot.at.x,robot.at.z))
        watch(mother,robot.at,.2)
        if (t > 1 && mother.act === 'hiss') act(mother,'flap',1.1)
        if (t > 2.1 && mother.act !== 'call') act(mother,'call',9)
        if (t > 2.8) {
          // Home, all of you. The last one has another look first.
          mood('home')
          act(mother,'idle',9)
          haven.x = clamp(at.x,-13,2.2); haven.z = lane(haven.x,0)
          brood.forEach(b => {
            b.mode = 'line'
            rejoin(b)
            b.rush = 0
            b.strayIn = clock+40
            act(b,'idle',9)
            b.hush = b === late ? 2.6 : .15+.2*b.i
            if (b === late) { act(b,'peer',9); stop(b,toward(b,robot.at.x,robot.at.z)) }
          })
        }
        return
      case 'home': {
        const d = flat(haven,at)
        go(mother,haven.x,haven.z,.62)
        for (const b of brood) if (b.mode === 'line' && b.s < laid-140) rejoin(b)
        if (d < .3 || stuck(mother,d,dt) > 5) {
          troop.on = false
          mood('calm')
          plan(doIt('idle',1),doIt('flap',1.4),doIt('wag',.8),doIt('preen',2,4))
        }
        return
      }
      default: carryOn(dt)
    }
  }

  // ---- them ----
  const beds = [[.165,.06],[-.165,.03],[.15,-.15],[-.165,-.17],[.03,-.34]]
  const flutter = (fly, b) => fly && !fly.fear && flat(fly.position,b.at) < 1.6 && fly.position.y-b.at.y < 1.2
  function follow(b, dt) {
    const {at} = b, front = b.i ? brood[b.i-1] : null
    // Each keeps behind the one ahead, but not behind one that has strayed.
    const inLine = front && front.mode === 'line' && flat(front.at,mother.at) < 2.2
    const limit = inLine ? front.s-b.space/.06 : laid-(.64+.4*b.i*(1-b.cling*.4))/.06
    if (Math.random() < dt*.25) b.space = between(.35,.6)*(1.2-.4*b.cling)
    // She went over the step, and the little ones round it: that part of her way is done with.
    while (b.s < limit && (flat(crumb(b.s,spot),at) < .16 || b.over && spot.x < sill+.4 && mother.at.x > sill)) b.s++
    crumb(b.s,spot)
    const gap = Math.max(0,limit-b.s)*.06+flat(spot,at), sway = .05*Math.sin(clock*1.3+b.seed)
    const speed = gap < .1 ? 0 : clamp(gap*1.5+mother.v*.6,.18,b.late > 0 ? 1.15 : .8)
    b.rush = speed > .75 ? 1 : 0
    if (speed) go(b,spot.x+sway*Math.cos(b.yaw),spot.z-sway*Math.sin(b.yaw),speed)
    else stop(b)
    b.late = gap > 1 ? 1 : gap < .25 ? 0 : b.late
  }
  // Something on the way that is much more interesting than keeping up.
  function distraction(b) {
    const fly = flock.flock.find(fly => flutter(fly,b))
    if (fly) return {fly,x:fly.position.x,z:fly.position.z}
    const reach = thing => { const d = flat(thing,b.at); return d < 1.5 && d > .3 && bank(thing.x,thing.z) < .8 }
    const flower = world.flowers.find(flower => flower.health > .8 && reach(flower))
    if (flower && Math.random() < .7) return {flower,x:flower.x,z:flower.z}
    const stone = round.find(reach)
    if (stone) return {x:stone.x,z:stone.z,r:stone.r}
    return {x:b.at.x+between(-.6,.6),z:lane(b.at.x,between(-.9,.9))}
  }
  function loose(b, dt) {
    const {at} = b, away = flat(at,mother.at), reach = lerp(1.45,.5,b.cling)*(mother.brooding ? .7 : 1)
    b.rush = 0
    const left = Math.hypot(b.tx-at.x,b.tz-at.z)
    if (b.speed && (left < .06 || stuck(b,left,dt) > 1)) { stop(b); b.wait = 0 }
    if (away > reach+.6 && b.wait > .4 && !b.speed) b.wait = .3
    if ((b.wait -= dt) > 0) return
    if (b.mimic) { act(b,b.mimic,b.mimicFor); stop(b); b.wait = b.mimicFor; b.mimic = null; return }
    const wet = b.afloat > .5, fly = b.brave > .5 && flock.flock.find(fly => flutter(fly,b))
    if (fly && Math.random() < .5) { b.mode = 'catch'; b.thing = fly; b.wait = between(2,4); act(b,'idle',9); return }
    if (b.brave > .8 && mother.doing === 'visit' && near < 2.4 && Math.random() < .5) {
      b.mode = 'inspect'
      b.wait = between(5,8)
      act(b,'idle',9)
      return
    }
    if (away < reach && Math.random() < .62) {
      stop(b)
      const name = b.tired > .8 && !wet ? 'rest'
        : pick(wet ? ['dabble','dabble','upend','idle','preen','drink'] : ['peck','peck','idle','preen','rest','flap'])
      b.wait = name === 'flap' ? 1.2 : between(.9,2.2)
      if (name === 'rest') b.tired = 0
      act(b,name,b.wait)
      return
    }
    // Somewhere else near her, on her side of the water's edge.
    const a = between(0,6.28), r = between(.36,reach), x = mother.at.x+Math.sin(a)*r, z = mother.at.z+Math.cos(a)*r, e = bank(x,z)
    if (land() ? e > .8 : e > -.12) { b.wait = .1; return }
    act(b,'idle',9)
    go(b,x,z,Math.random() < .2 ? .7 : between(.2,.38))
    afresh(b)
    b.wait = 5
  }

  const back = new THREE.Vector3()
  function mind(b, dt) {
    const {at} = b
    b.tired = Math.min(1,b.tired+dt/200)
    if (b.mode !== b.was) { b.was = b.mode; afresh(b) }
    if (b.hush > 0) { b.hush -= dt; stop(b); if (b.hush <= 0) act(b,'idle',9); return }
    const travelling = mother.away && (mother.mood === 'calm' || mother.mood === 'lead')
    if (b.mode === 'near') {
      // They notice at different times that she has gone.
      if (travelling && flat(at,mother.at) > .45) {
        b.notice = (b.notice ?? between(.1,b === late ? 1.6 : .7))-dt
        if (b.notice < 0) {
          b.notice = undefined
          b.mode = 'line'
          b.strayIn = clock+(b === late ? between(.4,2.5) : between(2,9))
          act(b,'idle',9)
          rejoin(b)
        }
      } else if (mother.brooding && mother.t > .5+b.i*.7) { b.mode = 'tuck'; act(b,'idle',9) }
      else if (b.cling > .9 && mother.afloat > .5 && !mother.away && mother.mood === 'calm' && mother.act === 'idle' &&
        clock > b.rides && b.afloat > .5) {
        b.mode = 'board'
        b.wait = 6
      }
    }
    switch (b.mode) {
      case 'near': return loose(b,dt)
      case 'adopt': if (troop.on) return heelward(b,dt); b.mode = 'come'; return
      case 'line':
        if (!mother.away) { b.mode = flat(at,mother.at) < 2.5 ? 'near' : 'come'; b.wait = 0; b.rush = 0; return }
        if (mother.mood === 'calm' && clock > b.strayIn && flat(at,mother.at) < 2) {
          b.strayIn = clock+(b === late ? between(6,14) : between(12,30))
          if (b === late) {
            b.thing = distraction(b)
            b.mode = 'stray'
            b.wait = between(2.4,4)
            b.rush = 0
            act(b,'idle',9)
            return
          }
          const slab = b.brave > .5 && b.afloat > .5 && steps.find(s => flat(s,at) < 1)
          if (slab) { b.mode = 'slab'; b.slab = slab; b.wait = 5; return }
        }
        if (b.i && b.i !== brood.length-1 && Math.abs(at.x-ford) < 1.2 && b.brave > .5) b.strayIn = Math.min(b.strayIn,clock)
        return follow(b,dt)
      case 'stray': {
        const {fly,flower,r = 0} = b.thing
        if (fly) { b.thing.x = fly.position.x; b.thing.z = fly.position.z }
        const {x,z} = b.thing, d = flat(b.thing,at), arrived = d < .13+r || stuck(b,d,dt) > 1
        if (arrived || b.speed === 0) {
          stop(b,toward(b,x,z))
          if (b.act === 'idle') act(b,fly ? 'peer' : dry(at.x,at.z) ? 'peck' : 'dabble',9)
          if (flower && Math.random() < dt*1.6) flower.nudge(between(-.5,.5),between(-.5,.5))
        } else if (bank(x,z) < .9) go(b,x,z,.3)
        else stop(b)
        b.wait -= dt
        // There is always something else.
        if (arrived && b.wait > 3 && Math.random() < dt*.3) { b.thing = distraction(b); afresh(b); act(b,'idle',9) }
        if (mother.pause > 0) b.wait = Math.min(b.wait,1.4)
        // Where did everybody go?
        if (b.wait < 0) { b.mode = 'realise'; b.wait = between(.45,.75); act(b,'alarm',2); stop(b) }
        return
      }
      case 'realise':
        watch(b,mother.at,.2)
        b.face = toward(b,mother.at.x,mother.at.z)
        if ((b.wait -= dt) < 0) { b.mode = 'come'; b.wait = 0; act(b,'idle',9) }
        return
      case 'come':
      case 'cling': {
        // Straight to her, by water if it is far. Each keeps to its own side, but there may be a stone there, so in the end to her.
        const d = flat(at,mother.at), beside = d > 1 ? .34 : 0
        const to = route(b,mother.at.x+Math.sin(b.seed)*beside,mother.at.z+Math.cos(b.seed)*beside)
        b.rush = d > .8 ? 1 : 0
        // What she has gone herself does not count, either way. And round the step is no nearer at first.
        b.best += d-flat(at,mother.before)
        const held = stuck(b,d,b.round ? 0 : dt)
        // So there are stones in the way: round one side of them, and if that is no good either, round the other.
        b.turn = held < 1 ? 0 : held%8 < 4 ? 1 : -1
        if (b.rush && b.afloat > .5 && Math.random() < dt*12) spray(b,1,.5,.9)
        go(b,to.x,to.z,clamp(d*1.3,.3,b.mode === 'cling' ? 1.4 : 1.15))
        if (d < (held > 2 ? 1.3 : .5) && mother.mood !== 'rush') {
          b.rush = 0
          stop(b)
          b.wait = .3
          b.mode = travelling ? 'line' : 'near'
          if (travelling) rejoin(b)
        }
        return
      }
      case 'scatter':
        if (Math.hypot(b.tx-at.x,b.tz-at.z) < .1) stop(b)
        if ((b.wait -= dt) < 0) { b.rush = 0; b.mode = 'hide'; b.wait = between(2,4) }
        return
      case 'hide':
        stop(b); b.rush = 0
        if (b.act !== 'hide') act(b,'hide',9)
        if ((b.wait -= dt) < 0) { b.mode = 'come'; act(b,'idle',9) }
        return
      case 'catch': {
        const fly = b.thing, d = flat(fly.position,at)
        if ((b.wait -= dt) < 0 || d > 2 || flat(at,mother.at) > 2.4 || bank(fly.position.x,fly.position.z) > .9) {
          b.mode = 'come'
          return
        }
        go(b,fly.position.x,fly.position.z,.75)
        watch(b,fly.position,.2)
        if (d < .22 && !(b.hop > 0)) { jump(b,1.15); flock.shoo(fly,at); b.mode = 'come' }
        return
      }
      case 'inspect': {
        // Right up to the big foot, a good look, a peck, and off again.
        let toe = null
        for (const f of robot.feet) if (!toe || flat(f,at) < flat(toe,at)) toe = f
        if (!toe || (b.wait -= dt) < 0 || robot.pace > .25) { b.mode = 'come'; act(b,'idle',9); return }
        if (flat(toe,at) > .34) { const a = toward(b,toe.x,toe.z); go(b,toe.x-Math.sin(a)*.28,toe.z-Math.cos(a)*.28,.26) }
        else {
          stop(b,toward(b,toe.x,toe.z))
          if (b.act === 'idle') act(b,'peer',9)
          if (b.wait < 1.6 && b.act === 'peer') act(b,'peck',3)
        }
        return
      }
      case 'slab':
        if ((b.wait -= dt) < 0 && !b.on) { b.mode = 'come'; return }
        go(b,b.slab.x,b.slab.z,.42)
        if (!b.on && flat(b.slab,at) < b.slab.r+.12) {
          b.on = b.slab
          const rise = b.on.top+b.kind.tall-at.y
          jump(b,Math.sqrt(11*(Math.max(0,rise)+.055)))
          b.wait = between(1.2,2.6)
        }
        // Wet stone. It goes from under the feet.
        if (b.on && flat(b.slab,at) < .1) { stop(b); if (b.act === 'idle') act(b,'peer',9) }
        if (b.on && b.wait < 0) {
          const a = b.yaw+between(-.8,.8)
          b.mode = 'slip'; b.wait = .95; b.sx = Math.sin(a); b.sz = Math.cos(a)
          b.bend = .9*b.side; stop(b); act(b,'rush',9)
        }
        return
      case 'slip':
        at.x += b.sx*.9*dt; at.z += b.sz*.9*dt
        if (b.on && flat(b.on,at) > b.on.r) { b.on = null; jump(b,.35) }
        if ((b.wait -= dt) < 0) { b.on = null; act(b,'shake',.85); stop(b); b.hush = .9; b.mode = 'come' }
        return
      case 'tuck': {
        if (!mother.brooding) { b.mode = 'near'; b.wait = between(0,2.5); act(b,'idle',9); return }
        const [x,z] = beds[b.i], sin = Math.sin(mother.yaw), cos = Math.cos(mother.yaw), wet = mother.afloat > .5 ? 1.5 : 1
        const hx = mother.at.x+(cos*x+sin*z)*wet, hz = mother.at.z+(cos*z-sin*x)*wet, d = Math.hypot(hx-at.x,hz-at.z)
        if (d > .05 && b.act === 'idle' || d > .2) {
          if (b.act !== 'idle') act(b,'idle',9)
          go(b,hx,hz,clamp(d*1.6,.16,.5))
          return
        }
        stop(b,mother.yaw+Math.sign(x)*.7)
        if (b.act === 'idle') {
          act(b,'rest',between(1.5,4))
          if (b === late) for (const o of brood) if (o !== b && o.mode === 'tuck' && Math.random() < .6) act(o,'wag',.7)
        } else if (b.left < 0) {
          if (life.now.night > .5) act(b,pick(['sleep','sleep','rest']),between(5,14))
          else act(b,pick(['rest','preen','peer','flap','wag']),between(1,2.6))
        }
        return
      }
      case 'board':
        go(b,mother.at.x,mother.at.z,.4)
        if ((b.wait -= dt) < 0 || mother.away) { b.mode = 'near'; b.rides = clock+60; return }
        if (flat(at,mother.at) < .25) {
          b.mode = 'ride'
          b.wait = between(20,45)
          b.up = 0
          b.from = at.clone()
          act(b,'rest',99)
        }
        return
      case 'ride': {
        const fair = mother.afloat > .5 && ['idle','dabble','call','alarm','preen'].includes(mother.act) && !mother.rush
        if ((b.wait -= dt) < 0 || !fair) {
          b.mode = 'near'
          b.wait = 1
          b.rides = clock+between(200,500)
          jump(b,.7)
          act(b,'idle',2)
          b.yaw = wrap(mother.yaw+1.4*b.side)
          b.v = .5
        }
      }
    }
  }
  // On her back, going where she goes.
  function carried(b, dt) {
    b.up = Math.min(1,b.up+dt*2.2)
    const s = b.up*b.up*(3-2*b.up)
    back.set(0,.15,-.07).applyEuler(mother.body.rotation).add(mother.at)
    b.at.lerpVectors(b.from,back,s)
    b.at.y += Math.sin(b.up*Math.PI)*.09
    b.yaw += wrap(mother.yaw-b.yaw)*ease(6,dt)
    b.v = b.speed = 0; b.slope = mother.pose.pitch; b.lean = mother.pose.roll; b.afloat = 0; b.gust = mother.gust
    for (const leg of b.legs) {
      leg.t = 1
      leg.at.set(leg.side*.02,-.035,0).applyEuler(b.body.rotation).add(b.at)
      leg.yaw = b.yaw
      leg.tilt = 0
    }
  }

  // Nobody stands on anybody.
  function room() {
    for (let i = 0; i < family.length; i++) for (let j = i+1; j < family.length; j++) {
      const a = family[i], b = family[j]
      if (a.mode === 'ride' || b.mode === 'ride' || b.mode === 'board' || b.mode === 'tuck' && !i) continue
      const dx = b.at.x-a.at.x, dz = b.at.z-a.at.z, d = Math.hypot(dx,dz) || .01, reach = i ? .14 : .24
      if (d >= reach) continue
      const push = (reach-d)*.2/d
      b.at.x += dx*push; b.at.z += dz*push
      if (i) { a.at.x -= dx*push; a.at.z -= dz*push }
    }
  }

  // Already at home when anyone arrives.
  const home = open(-11.8,-10.2)
  for (const b of family) {
    b.at.set(home.x+(b.young ? between(-.6,.6) : 0),0,home.z+(b.young ? between(-.5,.5) : 0))
    b.at.y = support(b,b.at.x,b.at.z,b.kind.tall)
    for (const leg of b.legs) leg.at.set(b.at.x,ground(b,b.at.x,b.at.z),b.at.z)
    b.life = life.add({
      mind:family,kind:b.young ? 'duckling' : 'duck',at:b.at,size:b.young ? .17 : .44,
      startled,noticed,bears,visited,reply,dodge:(way, room) => dodge(b,way,room),
      get game() { return game() && (!b.young || b.mode === 'near') },
      get free() { return this.game && !this.asleep && (b.young || !['roam','past','rest','sleep'].includes(mother.doing)) },
      get doing() { return b.young ? b.mode : mother.doing },
      get asleep() { return b.act === 'sleep' }
    })
  }

  /* The game of following him. */
  const outing = {
    /* They have been left to themselves, not far from him, and she is further off than they are. */
    get ready() {
      const near = Math.min(12,flat(mother.at,robot.at)), lost = left().filter(b => b.mode === 'stray')
      return lost.length > 2 && lost.some(b => flat(b.at,robot.at) < near)
    },
    get on() { return troop.on },
    get left() { return left() },
    get tail() { return troop.list.at(-1) },
    get middle() { return troop.middle },
    get mood() { return mother.mood },
    begin:() => adopt(true),
    /* They are busy, and she goes on ahead. */
    wait() { for (const b of left()) b.wait = Math.max(b.wait,1.5) },
    /* She looks up. */
    call() { troop.until = Math.min(troop.until,troop.t) },
    /* Round him, on whichever side they are. */
    gather() { troop.round = Math.atan2(troop.middle.x-robot.at.x,troop.middle.z-robot.at.z) },
    /* What he does, they do. */
    copy(name, left) {
      for (const b of brood) if (b.mode === 'adopt') { b.mimic = name; b.mimicFor = left; b.wait = .1+b.rank*.13 }
    }
  }
  let since = 0, senseIn = 0
  return {
    mother,
    troop:outing,
    update(dt) {
      // Out of sight they live on in bigger steps.
      since += dt
      shown = picture.sees(mother.at) || brood.some(b => picture.sees(b.at))
      if (!shown && since < .09) return
      dt = Math.min(since,.1); since = 0
      clock += dt
      still = robot.pace < .15 ? still+dt : 0
      robot.feet.forEach((f,i) => { if (legs[i]) { legs[i].x = f.x; legs[i].z = f.z } })
      if ((senseIn -= dt) < 0) {
        senseIn = .2
        needs(.2)
        // Some of them may be a long way from her, and right behind him.
        if (family.some(b => flat(b.at,robot.at) < 9)) {
          const trust = still > 1 ? .2/110 : robot.pace > 2 && near < 3 ? -.01 : 0
          tame = clamp(tame+trust,0,1)
        }
        if (Math.abs(tame-told) > .05) {
          told = tame
          keep('ducks',told)
        }
        sense()
      }
      if (troop.on) parade(dt)
      if (!dashing(mother,dt)) lead(dt)
      if (mother.act === 'peck' && mother.morsel) { life.startle(mother.morsel.at,.3,mother.life,.8); mother.morsel = null }
      lay()
      for (const b of brood) if (!dashing(b,dt)) mind(b,dt)
      mother.before.copy(mother.at)
      for (const b of family) {
        // Ashore, the water has to go somewhere.
        if (b.drop > 0 && b.afloat < .5 && (b.drop -= dt) <= 0 && b.act === 'idle' && !b.rush) {
          act(b,'shake',.85)
          spray(b,b.young ? 3 : 8,.8,.9)
          b.hush = b.young ? .85 : 0
        }
        if (b.act === 'shake' && b.left < 0 || b.young && b.act === 'wag' && b.left < 0) act(b,'idle',9)
        if (b.mode === 'ride') carried(b,dt)
        else move(b,dt)
      }
      room()
      spreadWake(dt)
      for (const b of family) posture(b,dt)
    }
  }
}
