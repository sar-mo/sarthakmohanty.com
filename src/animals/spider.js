import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { height } from '../world/terrain.js'
import { skyShader } from '../world/sky.js'
import { either } from '../nodes/trial.js'
import { silkNodes } from '../nodes/spider.js'
import { webSpan } from '../plants/plot.js'

const {clamp, smoothstep, lerp} = THREE.MathUtils
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
const between = (a,b) => a+Math.random()*(b-a)

// Few enough that the gaps still show from where we stand.
const radii = 10, turns = 4
// Where everything is in the list of knots: on the wood, the corners of the
// frame, where each radius meets it, the hub, a small ring round it, the spiral.
const corner = 4, rim = 8, hub = rim+radii, ring = hub+1, coil = ring+radii
const tail = coil+radii*turns, spare = tail+1, spares = 44, knots = spare+spares
// What a thread is for.
const FRAME = 0, RADIUS = 1, COLLAR = 2, SPIRAL = 3
const beads = 14

/* Colour a shape one face at a time, by where the face is. */
export function patterned(geometry, tone) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  const at = flat.attributes.position, list = new Float32Array(at.count*3), color = new THREE.Color()
  for (let i = 0; i < at.count; i += 3) {
    const mid = axis => (at.array[i*3+axis]+at.array[i*3+3+axis]+at.array[i*3+6+axis])/3
    color.set(tone(mid(0),mid(1),mid(2)))
    for (let k = 0; k < 3; k++) color.toArray(list,(i+k)*3)
  }
  flat.setAttribute('color',new THREE.BufferAttribute(list,3))
  flat.computeVertexNormals()
  return flat
}

/* The other wing of a pair: the same shape turned over, for the left side. */
export function mirrored(geometry) {
  const other = geometry.clone().scale(-1,1,1)
  for (const {array} of Object.values(other.attributes)) for (let i = 0; i < array.length; i += 9) for (let k = 3; k < 6; k++) {
    const kept = array[i+k]
    array[i+k] = array[i+k+3]
    array[i+k+3] = kept
  }
  return other
}
/* Something thin, seen from both sides. */
export const sheer = geometry => mergeGeometries([geometry,mirrored(geometry).scale(-1,1,1)])

/* An orb-weaver, nose toward -z and its back toward +y. */
function weaver(zoo) {
  const belly = new THREE.SphereGeometry(1,9,7)
  const at = belly.attributes.position
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i)
    // Broad shoulders in front, drawn to a point at the spinnerets.
    const wide = (.056+.012*smoothstep(-z,-.6,.6))*(1-.32*smoothstep(z,.25,1))
    at.setXYZ(i,x*wide,y*.046+.006*(1-z*z),z*.066)
  }
  const abdomen = patterned(belly,(x,y,z) => {
    if (y < -.008) return '#4a3226'
    const side = Math.abs(x)
    // A pale leaf shape down the middle, with a dark scalloped border.
    if (side < .014+.012*Math.max(0,Math.sin(z*95+.5)) && y > .02) return '#fbeecb'
    if (side > .036 || Math.sin(z*95+2.4) > .8) return '#6a3a22'
    return '#d8862c'
  })
  const chest = patterned(new THREE.SphereGeometry(1,7,5).scale(.036,.026,.048),(x,y,z) => Math.abs(x) < .012 && z > -.02 ? '#d9b98a' : '#8a5a38')
  const limb = (thick,thin,bands) => patterned(new THREE.CylinderGeometry(thin,thick,1,4,bands.length).rotateX(-Math.PI/2).translate(0,0,-.5),
    (x,y,z) => bands[clamp(Math.floor(-z*bands.length),0,bands.length-1)])
  const thigh = limb(.0135,.012,['#a8672f','#a8672f','#6e4326'])
  const shin = limb(.012,.006,['#c08a4c','#a8672f','#6e4326'])
  const palp = limb(.008,.006,['#c99a5c','#5a3723'])
  const root = new THREE.Group(), body = new THREE.Group()
  root.add(body)
  const back = zoo.part(abdomen), front = zoo.part(chest)
  back.position.set(0,.022,.088)
  front.position.z = -.004
  body.add(back,front)
  const palps = [-1,1].map(side => {
    const part = zoo.part(palp)
    part.position.set(side*.014,-.004,-.046)
    part.rotation.y = -side*.28
    part.scale.z = .034
    body.add(part)
    return part
  })
  // Front pair longest, third pair shortest, as in all of its family.
  const legs = []
  for (const side of [-1,1]) for (const [i,[turn,far,a,b]] of [[.36,.235,.125,.15],[.86,.215,.115,.135],[1.75,.14,.075,.09],[2.52,.215,.11,.13]].entries()) {
    const upper = zoo.part(thigh), lower = zoo.part(shin)
    root.add(upper,lower)
    const s = Math.sin(turn)*side, c = Math.cos(turn)
    legs.push({side, i, upper, lower, a, b, hip:new THREE.Vector3(s*.026,0,-c*.032), rest:[s*far,c*far], group:(i+(side > 0 ? 1 : 0))%2,
      at:[0,0], from:[0,0], to:[0,0], step:1})
  }
  zoo.add(root)
  return {root, body, back, palps, legs}
}

const silk = `
  attribute vec3 from, to;
  // How much of it shows, how wet, its luck, and how stout. Beads are -1.
  attribute vec4 trait;
  uniform float grain, clock;
  uniform vec3 eye;
  varying vec4 tint;
  varying vec3 spot;
  ${skyShader}
  void main() {
    gl_Position = vec4(2.,2.,2.,1.);
    tint = vec4(0.);
    spot = vec3(0.);
    if (trait.x < .01) return;
    vec3 along = to-from, mid = (from+to)*.5;
    float l = length(along);
    bool bead = trait.w < 0.;
    if (l < .0005 && !bead) return;
    float lit = shadowAt(mid)*mix(.35,1.,cloudLight(mid));
    if (position.z < .5) {
      if (bead) return;
      // Always about one pixel of the picture wide, and fainter instead of finer.
      vec4 a = viewMatrix*vec4(from,1.), b = viewMatrix*vec4(to,1.);
      vec2 way = normalize(b.xy-a.xy+vec2(1e-5,0.));
      vec4 p = mix(a,b,position.x);
      p.xy += (vec2(-way.y,way.x)*position.y+way*(position.x-.5)*.4)*grain*.52;
      gl_Position = projectionMatrix*p;
      // A thread shines only while it lies square between the eye and the sun,
      // so single ones light up and go out as the web turns in the air.
      float slant = dot(along/l,normalize(normalize(eye)+toSun));
      float glint = exp(-slant*slant*90.)*lit;
      vec3 color = vec3(.86,.85,.82)*(ambient*1.05+direct*lit*.85);
      color += direct*glint*(.6+.5*trait.z);
      color += vec3(.5,.56,.6)*trait.y*dawn*.5;
      color += vec3(1.,.62,.34)*lampLight(mid)*1.6+vec3(1.,.4,.1)*fireLight(mid);
      // Where the picture is too coarse to part them, together they would make a sheet.
      float room = trait.w < 1. ? min(1.,.02/grain) : min(1.,.026/grain);
      tint = vec4(color,trait.w*(.34*room+.45*glint+.1*trait.y*room)*trait.x);
    } else {
      // Three small drops to a thread at most, each forming in its own time.
      float n = position.z-1., luck = fract(trait.z*7.31+n*.377);
      float full = bead ? 1. : smoothstep(luck*.8,luck*.8+.2,trait.y);
      if (full < .02 || bead && n > .5 || !bead && fract(luck*17.3) > .008/grain) return;
      vec3 at = bead ? from : mix(from,to,(n+.5+.5*(luck-.5))/3.);
      at.y -= grain*.18;
      vec4 p = viewMatrix*vec4(at,1.);
      p.xy += position.xy*(bead ? max(trait.y,grain*.5)*vec2(1.,1.12) : vec2(grain*(.42+.36*luck*luck)*full));
      p.z += .012;
      gl_Position = projectionMatrix*p;
      spot = vec3(position.xy,1.);
      // Each one finds the sun for a moment as the web stirs, then loses it.
      float wink = pow(.5+.5*sin(clock*(.35+.5*luck)+trait.z*61.+n*2.4+(at.x-at.z)*9.),14.)*lit;
      vec3 color = mix(vec3(.6,.72,.8),vec3(.92,.93,.9),luck)*(ambient*1.15+direct*lit*.5)+vec3(1.,.94,.88)*wink;
      tint = vec4(color,trait.x*full*(bead ? .85 : .42+.5*wink));
    }
  }`

/*
 * The web is a net of small weights and threads that only ever pull, so sagging
 * under dew, bellying in the wind and hanging in rags need no rules of their
 * own. The spider eats what is left of a broken one and spins it again in the
 * order they all do: a bridge, a frame, the radii, then the spiral inward.
 */
export function spider(world) {
  const {scene, zoo, life, sky, wind, sparks, robot} = world
  const [right,left] = webSpan
  const span = Math.hypot(right.x-left.x,right.z-left.z)
  const U = new THREE.Vector3(right.x-left.x,0,right.z-left.z).normalize()
  const N = new THREE.Vector3(-U.z,0,U.x)
  // Out from the wood by the thickness of a rail.
  const origin = new THREE.Vector3(left.x,left.y,left.z).addScaledVector(N,.15)
  const rise = (right.y-left.y)/span
  const inWorld = (u, v, target, out = 0) => target.set(origin.x+U.x*u+N.x*out,origin.y+v+rise*u,origin.z+U.z*u+N.z*out)

  // --- the plan of a whole web, never the same twice ---
  const plan = new Float32Array(knots*2)
  const lay = (i, u, v) => { plan[i*2] = u; plan[i*2+1] = v }
  const heart = [.585,.55]
  const pins = [[1.2,.8],[.045,.9],[.045,.13],[1.17,.1]], set = [-.16,-.09,-.09,0]
  const corners = [[1.06,.83],[.13,.88],[.12,.17],[1.03,.16]]
  const angles = new Array(radii).fill(0)
  let threads, spoke, collar, winding, sides, guys
  // Where a line from the hub meets the frame.
  function edge(angle) {
    const dx = Math.cos(angle), dy = Math.sin(angle)
    for (let i = 0; i < 4; i++) {
      const [ax,ay] = corners[i], [bx,by] = corners[(i+1)%4], ex = bx-ax, ey = by-ay, d = dx*ey-dy*ex
      const t = ((ax-heart[0])*ey-(ay-heart[1])*ex)/d, s = ((ax-heart[0])*dy-(ay-heart[1])*dx)/d
      if (t > 0 && s >= 0 && s <= 1) return {far:t, side:i, s}
    }
  }
  function draft() {
    threads = []
    const thread = (a, b, kind, r, slack) => threads.push({a,b,kind,r,rest:Math.hypot(plan[a*2]-plan[b*2],plan[a*2+1]-plan[b*2+1])*slack})-1
    heart[0] = .585+between(-.025,.025)
    heart[1] = .555+between(-.015,.02)
    pins.forEach((p,i) => lay(i,...p))
    corners.forEach((p,i) => lay(corner+i,...p))
    lay(hub,...heart)
    const meets = []
    const start = between(0,.3)
    for (let r = 0; r < radii; r++) {
      const angle = angles[r] = start+(r+between(-.17,.17))/radii*2*Math.PI, met = edge(angle)
      const outer = Math.min(.435,met.far*.93), dx = Math.cos(angle), dy = Math.sin(angle)
      meets.push({r,...met})
      lay(rim+r,heart[0]+dx*met.far,heart[1]+dy*met.far)
      lay(ring+r,heart[0]+dx*.042,heart[1]+dy*.042)
      for (let k = 0; k < turns; k++) {
        const s = .125+(outer-.125)*(k+r/radii)/(turns-.05)+between(-.007,.007)
        lay(coil+r*turns+k,heart[0]+dx*s,heart[1]+dy*s)
      }
    }
    spoke = angles.map((_,r) => {
      const line = [hub,ring+r,...Array.from({length:turns},(_,k) => coil+r*turns+k),rim+r]
      return line.slice(1).map((b,i) => thread(line[i],b,RADIUS,r,1.004))
    })
    collar = angles.map((_,r) => thread(ring+r,ring+(r+1)%radii,COLLAR,r,1))
    // From the outside in, the way it is spun.
    winding = []
    for (let k = turns-1; k >= 0; k--) for (let r = radii-1; r >= 0; r--) {
      const last = r === radii-1
      if (last && k === turns-1) continue
      winding.push({k,r,id:thread(coil+r*turns+k,last ? coil+k+1 : coil+(r+1)*turns+k,SPIRAL,r,1.035)})
    }
    // The frame, a side at a time: corner, the ends of its radii, corner.
    sides = corners.map((_,i) => {
      const line = [corner+i,...meets.filter(m => m.side === i).sort((a,b) => a.s-b.s).map(m => rim+m.r),corner+(i+1)%4]
      return {line, ids:line.slice(1).map((b,j) => thread(line[j],b,FRAME,-1,1.002))}
    })
    guys = pins.map((_,i) => thread(i,corner+i,FRAME,-1,.98))
  }
  draft()
  const total = threads.length, drawn = total, count = total+1
  // The threads as they are: which knots they join now, and how long they are.
  const A = Uint16Array.from({length:count},(_,i) => threads[i]?.a ?? tail), B = Uint16Array.from({length:count},(_,i) => threads[i]?.b ?? tail)
  const rest = Float32Array.from({length:count},(_,i) => threads[i]?.rest ?? 1), kind = Uint8Array.from({length:count},(_,i) => threads[i]?.kind ?? FRAME)
  // 0 not there, 1 holding, 2 broken and hanging from one end.
  const held = new Uint8Array(count).fill(1), shown = new Float32Array(count).fill(1), dewy = new Float32Array(count)
  held[drawn] = shown[drawn] = 0

  // --- the net ---
  const P = new Float32Array(knots*3), Q = new Float32Array(knots*3), live = new Uint8Array(knots), load = new Float32Array(knots)
  const spot = new THREE.Vector3(), other = new THREE.Vector3(), push = new THREE.Vector3()
  function put(i, x, y, z) { P[i*3] = Q[i*3] = x; P[i*3+1] = Q[i*3+1] = y; P[i*3+2] = Q[i*3+2] = z }
  function planned(i, lift) {
    inWorld(plan[i*2],plan[i*2+1],spot,set[i])
    if (lift && i > 3) spot.add(lift)
    put(i,spot.x,spot.y,spot.z)
  }
  for (let i = 0; i < tail; i++) { planned(i); live[i] = 1 }
  let nextSpare = 0
  const jolt = (i, x, y, z) => { Q[i*3] -= x; Q[i*3+1] -= y; Q[i*3+2] -= z }

  const mesh = new THREE.InstancedBufferGeometry()
  const quad = [], index = []
  for (let n = 0; n < 4; n++) {
    const f = quad.length/3
    quad.push(...(n ? [-1,-1,n, 1,-1,n, 1,1,n, -1,1,n] : [0,-1,0, 1,-1,0, 1,1,0, 0,1,0]))
    index.push(f,f+1,f+2,f,f+2,f+3)
  }
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(quad,3))
  mesh.setIndex(index)
  const all = count+beads
  const stream = wide => new THREE.InstancedBufferAttribute(new Float32Array(all*wide),wide).setUsage(THREE.DynamicDrawUsage)
  const from = stream(3), to = stream(3), trait = stream(4)
  mesh.setAttribute('from',from); mesh.setAttribute('to',to); mesh.setAttribute('trait',trait)
  mesh.instanceCount = all
  const stout = [1.25,1.2,.9,.72]
  for (let i = 0; i < all; i++) { trait.array[i*4+2] = Math.random(); trait.array[i*4+3] = i < count ? stout[kind[i]]*between(.92,1.08) : -1 }
  // The line it hangs by has to be seen.
  trait.array[drawn*4+3] = 1.9
  const clock = {value:0}, grain = {value:.03}
  const net = new THREE.Mesh(mesh,either('silk',new THREE.ShaderMaterial({
    uniforms:{...sky,clock,grain,eye:{value:world.view.clone()}}, vertexShader:silk,
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    // Leaves alpha alone: puddles are marked there.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    fragmentShader:`varying vec4 tint; varying vec3 spot;
      void main() { gl_FragColor = vec4(tint.rgb,tint.a*(1.-spot.z*smoothstep(.55,1.,length(spot.xy)))); }`
  }),silkNodes))
  net.frustumCulled = false
  net.renderOrder = 2
  scene.add(net)

  const middle = inWorld(...heart,new THREE.Vector3())
  let blown = 0, quiver = 0, stepping = 0
  function simulate(time) {
    // The same air the grass is in, near enough: long swells and a shiver.
    const squall = wind.at(middle)
    const breath = .5+.5*Math.sin(time*.43+Math.sin(time*.171)*2.3)
    blown += (.25+.75*breath*breath+squall*9-blown)*.05
    quiver *= .985
    const h2 = 1/3600, wet = life.weather.rain.value
    for (let i = 4; i < knots; i++) {
      if (!live[i] || i === tail) continue
      const j = i*3, x = P[j], y = P[j+1], z = P[j+2]
      const wave = Math.sin(time*(2.1+squall*9)+x*3.4+y*5.1)+.6*Math.sin(time*(5.3+squall*13)-x*7.7+y*3.3)
      const n = blown*(-.75+.62*wave)+quiver*Math.sin(time*47+i*1.7)*9
      const u = blown*(.45+.2*wave)
      const keep = i > tail ? .955 : .945
      P[j] = x+(x-Q[j])*keep+(N.x*n+U.x*u)*h2
      P[j+1] = y+(y-Q[j+1])*keep-(.9+load[i]+wet*2)*h2
      P[j+2] = z+(z-Q[j+2])*keep+(N.z*n+U.z*u)*h2
      Q[j] = x; Q[j+1] = y; Q[j+2] = z
    }
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < total; i++) {
      if (!held[i]) continue
      const a = A[i]*3, b = B[i]*3, dx = P[b]-P[a], dy = P[b+1]-P[a+1], dz = P[b+2]-P[a+2], d = Math.sqrt(dx*dx+dy*dy+dz*dz)
      if (d <= rest[i]) continue
      // The spiral stretches; what carries it does not.
      const s = (d-rest[i])/d*(kind[i] === SPIRAL ? .3 : .92)
      const wa = a < 12 ? 0 : 1, wb = b < 12 ? 0 : 1, w = s/(wa+wb || 1)
      P[a] += dx*w*wa; P[a+1] += dy*w*wa; P[a+2] += dz*w*wa
      P[b] -= dx*w*wb; P[b+1] -= dy*w*wb; P[b+2] -= dz*w*wb
    }
  }

  // --- breaking ---
  let torn = 0, sprung = false, broken = false
  function reckon() {
    let whole = 0
    sprung = false
    for (let i = 0; i < total; i++) { if (held[i] === 1) whole++; else if (kind[i] === FRAME) sprung = true }
    torn = 1-whole/total
  }
  function snap(i) {
    held[i] = 2
    // It hangs on by one end; the other goes wherever the air takes it.
    if (Math.random() < .5 && B[i] > 7 || A[i] >= spare) { const a = A[i]; A[i] = B[i]; B[i] = a }
    const end = spare+nextSpare++%spares, a = A[i]*3, b = B[i]*3
    // The oldest rag gives up its loose end to this one.
    for (let k = 0; k < total; k++) if (k !== i && (B[k] === end || A[k] === end)) held[k] = 0
    live[end] = 1
    const s = between(.55,.95)
    put(end,lerp(P[a],P[b],s),lerp(P[a+1],P[b+1],s),lerp(P[a+2],P[b+2],s))
    B[i] = end
    rest[i] *= s*between(1,1.7)
    dewy[i] *= .3
  }
  const pearl = new THREE.Color('#dfe9ee')
  const spill = (i, size = .035) => sparks?.droplet(P[i*3],P[i*3+1],P[i*3+2],between(-.15,.15),between(-.1,.2),between(-.15,.15),pearl,1.2,size)
  let spilt = 0
  /* Shaken: the drops let go, some of them where you can see it. */
  function rattle(force) {
    quiver = Math.min(1.4,quiver+force)
    for (const bead of drops) if (bead.on && Math.random() < force) shed(bead)
    for (let i = 0; i < total; i++) {
      if (!held[i] || dewy[i] < .05 || Math.random() > force*1.3) continue
      if (near && dewy[i] > .3 && spilt < 14 && Math.random() < .2) { spilt++; spill(A[i]) }
      dewy[i] *= between(0,.45)
    }
  }
  /* Something goes through it: at a place in the world, .2 a nick, 1 most of it. */
  function tear(at, force = .5) {
    const {x,y,z} = at ?? inWorld(heart[0]+between(-.25,.25),heart[1]+between(-.25,.2),other)
    const reach = .07+.3*force
    for (let i = 0; i < total; i++) {
      if (held[i] !== 1) continue
      const a = A[i]*3, b = B[i]*3
      const d = Math.hypot((P[a]+P[b])/2-x,(P[a+1]+P[b+1])/2-y,(P[a+2]+P[b+2])/2-z)
      if (d > reach*between(.7,1.25) || kind[i] === FRAME && Math.random() > force*.6) continue
      if (Math.random() < (kind[i] === SPIRAL ? .8 : .55)) snap(i)
    }
    // The rest springs back, and the shock runs out to the posts.
    for (let i = 8; i < knots; i++) {
      const j = i*3, kick = .035*force*Math.max(0,1-Math.hypot(P[j]-x,P[j+1]-y,P[j+2]-z)/(reach*2.2))
      if (kick && i !== tail) jolt(i,-N.x*kick,0,-N.z*kick)
    }
    rattle(.25+force*.6)
    broken = true
    reckon()
  }

  // --- dew ---
  // Small drops belong to their thread. Where there is enough of it a bead
  // forms, slides down, takes in the drops it meets, hangs, and lets go.
  const drops = Array.from({length:beads},() => ({on:false,i:0,t:0,v:0,size:0,hang:0,life:9,at:new THREE.Vector3()}))
  let settled = false
  function shed(bead) {
    bead.on = false
    if (near) sparks?.droplet(bead.at.x,bead.at.y-.02,bead.at.z,0,-.05,0,pearl,1.4,bead.size*1.9)
    // Rid of the weight, the thread springs up.
    for (const i of [A[bead.i],B[bead.i]]) if (i > 7) jolt(i,0,bead.size*.16,0)
  }
  function slide(dt) {
    for (const bead of drops) {
      if (!bead.on) continue
      const {i} = bead
      if (!held[i]) { shed(bead); continue }
      const a = A[i]*3, b = B[i]*3, dy = P[b+1]-P[a+1], l = Math.hypot(P[b]-P[a],dy,P[b+2]-P[a+2]) || .001
      // It creeps, sticks, and then runs all at once.
      bead.v += (-dy/l*(bead.size-.014)*22-bead.v)*(1-Math.exp(-3*dt))
      if (Math.abs(dy/l) < .22) bead.v *= Math.exp(-6*dt)
      bead.t += bead.v*dt/l
      bead.size = Math.min(.04,bead.size+dewy[i]*dt*Math.min(.02,Math.abs(bead.v)*.2))
      dewy[i] *= Math.exp(-dt*Math.abs(bead.v)*14)
      if (bead.t < 0 || bead.t > 1) {
        // On to whichever thread goes down steepest from here.
        const here = bead.t < 0 ? A[i] : B[i]
        bead.t = clamp(bead.t,0,1)
        let best = -1, most = .3
        for (let k = 0; k < total; k++) {
          if (k === i || !held[k] || A[k] !== here && B[k] !== here) continue
          const p = here*3, q = (A[k] === here ? B[k] : A[k])*3, drop = P[p+1]-P[q+1], d = Math.hypot(P[p]-P[q],drop,P[p+2]-P[q+2]) || 1
          if (drop/d > most) { most = drop/d; best = k }
        }
        if (best >= 0) { bead.i = best; bead.t = A[best] === here ? .001 : .999; bead.v = 0 }
        else bead.hang += dt
      }
      const c = A[bead.i]*3, d = B[bead.i]*3, t = bead.t
      bead.at.set(lerp(P[c],P[d],t),lerp(P[c+1],P[d+1],t)-bead.size*.4,lerp(P[c+2],P[d+2],t))
      if (Math.abs(bead.v) < .004) bead.hang += dt
      // Two that touch are one.
      for (const next of drops) if (next !== bead && next.on && next.at.distanceToSquared(bead.at) < (bead.size+next.size)**2*.8) {
        bead.size = Math.min(.042,Math.cbrt(bead.size**3+next.size**3))
        next.on = false
        bead.hang = Math.max(0,bead.hang-3)
      }
      if (bead.hang > bead.life || bead.size > .038) shed(bead)
    }
  }
  function condense(dt) {
    const dawn = life.now.dawn, rain = life.weather.rain.value
    const most = Math.max(clamp((dawn-.12)*1.5,0,1),clamp(rain*1.2,0,1))
    // It gathers slowly, and goes a little at a time once the sun is up.
    for (let i = 0; i < total; i++) dewy[i] = settled ? held[i] ? dewy[i]+clamp(most-dewy[i],-dt*.03,dt*(rain > .1 ? .05 : .006)) : 0 : most*between(.75,1.05)
    settled = true
    for (let i = 4; i < tail; i++) if (i !== guest.knot) load[i] = 0
    for (let i = 0; i < total; i++) if (held[i]) {
      if (A[i] !== guest.knot) load[A[i]] += dewy[i]*.16
      if (B[i] !== guest.knot) load[B[i]] += dewy[i]*.16
    }
    for (const bead of drops) if (bead.on) load[bead.t < .5 ? A[bead.i] : B[bead.i]] += bead.size*25
    if (most > .25 && Math.random() < dt*(.6+rain*4)) {
      const bead = drops.find(bead => !bead.on), i = Math.floor(Math.random()*total)
      if (bead && held[i] && dewy[i] > .4) Object.assign(bead,{on:true,i,t:Math.random(),v:0,size:between(.013,.018),hang:0,life:between(4,16)})
    }
    spilt = Math.max(0,spilt-dt*8)
  }

  // --- the spider ---
  const she = weaver(zoo)
  const place = [...heart], pace = [0,0], nook = [.075,.8]
  // What it needs: food, and to be left alone. Both change slowly.
  const mood = {hunger:between(.3,.7), nerves:.2}
  let facing = -Math.PI/2, wantFacing = facing, speed = 0, tuck = 0, dip = 0, calm = 0, resting = between(8,20), looking = between(1.5,3), renewal = between(150,330)
  let state = 'hub', resume = false, pause = 0, jobs = [], done = 0, trailing = -1, out = 0, threat = 0, spared = 0, ripping = 0, gusted = false
  const lift = new THREE.Vector3(), spin = new THREE.Vector3(), pluck = {leg:null,t:1}
  const setOff = next => { state = next; speed = 0 }
  // The spoke closest to a place, for feet to find.
  function footing(u, v, target) {
    const dx = u-heart[0], dy = v-heart[1], far = Math.hypot(dx,dy)
    target[0] = u; target[1] = v
    if (tuck > .5 || far < .05 || far > .46) return
    const turn = Math.atan2(dy,dx)
    let best = -1, off = 9
    for (let r = 0; r < radii; r++) {
      if (held[spoke[r][1]] !== 1) continue
      const d = Math.abs(wrap(angles[r]-turn))
      if (d < off) { off = d; best = r }
    }
    if (best < 0 || off*far > .075) return
    target[0] = heart[0]+Math.cos(angles[best])*far
    target[1] = heart[1]+Math.sin(angles[best])*far
  }
  // How far the net has moved from the plan, about here.
  function carried(target) {
    let best = -1, close = .02
    for (let i = 4; i < tail; i++) {
      if (!live[i]) continue
      const d = (plan[i*2]-place[0])**2+(plan[i*2+1]-place[1])**2
      if (d < close) { close = d; best = i }
    }
    if (best < 0) return target.set(0,0,0)
    inWorld(plan[best*2],plan[best*2+1],spot)
    return target.set(P[best*3]-spot.x,P[best*3+1]-spot.y,P[best*3+2]-spot.z).clampLength(0,.12)
  }
  /* Go somewhere on the web. True once there. */
  function walk(dt, u, v, quick) {
    const dx = u-place[0], dy = v-place[1], d = Math.hypot(dx,dy)
    if (d < .006) { speed = pace[0] = pace[1] = 0; return true }
    const turn = Math.atan2(dy,dx)
    if (d > .03) wantFacing = turn
    // Turns before it goes, and slows for the last of it.
    const ready = d > .03 ? 1-.8*smoothstep(Math.abs(wrap(turn-facing)),.5,1.6) : 1
    speed += (quick*ready*Math.min(1,.35+d*7)-speed)*(1-Math.exp(-14*dt))
    const s = Math.min(d,speed*dt)
    pace[0] = dx/d*speed; pace[1] = dy/d*speed
    place[0] += dx/d*s; place[1] += dy/d*s
    return false
  }
  /* Tug at the thread a front foot is on. The whole line answers. */
  function strum(turn, force) {
    let best = 0
    for (let r = 1; r < radii; r++) if (Math.abs(wrap(angles[r]-turn)) < Math.abs(wrap(angles[best]-turn))) best = r
    for (const i of spoke[best]) if (held[i] === 1 && B[i] < tail) jolt(B[i],N.x*force,-force*.3,N.z*force)
    let near = null, off = 9
    for (const leg of she.legs) {
      const d = leg.i > 1 ? 9 : Math.abs(wrap(Math.atan2(leg.at[1]-place[1],leg.at[0]-place[0])-turn))
      if (d < off) { off = d; near = leg }
    }
    if (near) { pluck.leg = near; pluck.t = 0 }
  }

  // --- spinning ---
  const at2 = i => [plan[i*2],plan[i*2+1]]
  const onSpoke = (r, s) => [heart[0]+Math.cos(angles[r])*s,heart[1]+Math.sin(angles[r])*s]
  // Everything there is to do to replace a web, as a list of short walks.
  function schedule() {
    draft()
    jobs = []
    done = 0
    broken = false
    // Brisker than life: something new to see every second or two.
    const add = (to, {quick = .42, wait = 0, ...more} = {}) => jobs.push({to,quick:quick*1.75,wait:wait*.55,...more})
    // Eats the old one first, a mouthful at each stop. Silk is dear.
    const mouthfuls = [[.34,[3,4]],[.2,[1,2]],[.1,[0]]]
    for (let r = 0; r < radii; r++) for (const [s,ks] of r%2 ? [...mouthfuls].reverse() : mouthfuls) add(onSpoke(r,s),{eat:r,ks,quick:.55,wait:between(.05,.15)})
    add(at2(corner+1),{eat:-1,wait:.8})
    // The bridge goes across the top, along the rail.
    const chain = (line, ids, more) => line.slice(1).forEach((b,i) => add(at2(b),{from:line[i],lay:[ids[i]],...more}))
    add(at2(1),{fresh:true,wait:.5})
    add(at2(corner+1),{from:1,lay:[guys[1]],test:true})
    chain([...sides[0].line].reverse(),[...sides[0].ids].reverse(),{quick:.5})
    add(at2(0),{from:corner,lay:[guys[0]],wait:.5,test:true})
    add(at2(corner+1),{quick:.7})
    for (const i of [1,2,3]) {
      chain(sides[i].line,sides[i].ids,{quick:.5})
      if (i === 3) break
      add(at2(i+1),{from:corner+i+1,lay:[guys[i+1]],wait:.4,test:true})
      add(at2(corner+i+1))
    }
    // The first two radii are one line straight down the middle.
    const nearest = turn => angles.reduce((best,a,r) => Math.abs(wrap(a-turn)) < Math.abs(wrap(angles[best]-turn)) ? r : best,0)
    const first = nearest(Math.PI/2), second = nearest(-Math.PI/2)
    add(at2(corner),{quick:.6})
    add(at2(rim+first),{wait:.3})
    add([...heart],{from:rim+first,lay:[...spoke[first]].reverse(),quick:.4,wait:.3})
    add(at2(rim+second),{from:hub,lay:spoke[second],quick:.4,wait:.3,test:true})
    add([...heart])
    // The rest go wherever the pull is least even: now one side, now the other.
    const spun = [first,second], apart = (a, b) => Math.abs(wrap(angles[a]-angles[b]))
    while (spun.length < radii) {
      let best = -1, most = -1
      for (let r = 0; r < radii; r++) {
        if (spun.includes(r)) continue
        const gap = Math.min(...spun.map(s => apart(s,r)))+.25*apart(spun.at(-1),r)
        if (gap > most) { most = gap; best = r }
      }
      const beside = spun.reduce((near,s) => apart(s,best) < apart(near,best) ? s : near)
      // Out along a neighbour, a few steps along the frame, make fast, and home.
      add(at2(rim+beside),{from:hub,quick:.62})
      add(at2(rim+best),{from:hub,lay:spoke[best],quick:.5,wait:.25,test:true})
      add([...heart],{quick:.75,wait:.08})
      spun.push(best)
    }
    for (let r = 0; r <= radii; r++) add(at2(ring+r%radii),{from:r ? ring+r-1 : undefined,lay:r ? [collar[r-1]] : undefined,quick:.2})
    // Out again in a wide circle, then the sticky thread from the outside in.
    for (let r = 0; r < radii*1.5; r += 2) add(onSpoke(r%radii,.1+.3*r/(radii*1.5)),{quick:.55})
    add(at2(coil+radii*turns-1),{wait:.3})
    for (const {k,r,id} of winding) add(at2(coil+r*turns+k),{from:threads[id].b,lay:[id],quick:.36,wait:between(.08,.2)})
    add([...heart],{quick:.4,wait:1})
  }
  // Put a thread where the plan has it, from here to there.
  function fasten(i) {
    const {a,b} = threads[i]
    for (const end of [a,b]) if (!live[end]) { planned(end,lift); live[end] = 1 }
    A[i] = a; B[i] = b
    rest[i] = threads[i].rest
    held[i] = shown[i] = 1
    kind[i] = threads[i].kind
    dewy[i] = 0
  }
  function work(dt) {
    const job = jobs[done]
    if (!job) { trailing = -1; reckon(); return false }
    if (pause > 0) { if ((pause -= dt) <= 0) done++; return true }
    trailing = job.from ?? -1
    if (!walk(dt,job.to[0],job.to[1],job.quick)) return true
    if (job.eat !== undefined) {
      for (let i = 0; i < total; i++) {
        const {r,a} = threads[i], k = a >= coil ? (a-coil)%turns : 0
        if (held[i] && (job.eat < 0 || r === job.eat && job.ks.includes(k))) held[i] = 0
      }
      mood.hunger = Math.max(0,mood.hunger-.001)
      dip = .5
    }
    if (job.fresh) { live.fill(0); held.fill(0); for (let i = 0; i < 4; i++) { live[i] = 1; planned(i) }; broken = false; reckon() }
    if (job.lay) { for (const i of job.lay) fasten(i); trailing = -1; dip = 1; reckon() }
    // Leans on it to see that it holds.
    if (job.test) for (let i = corner; i < tail; i++) if (live[i] && Math.hypot(plan[i*2]-place[0],plan[i*2+1]-place[1]) < .2) jolt(i,0,-.006,0)
    pause = Math.max(.001,job.wait)
    return true
  }

  // --- what flies in ---
  const wing = sheer(patterned(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.012, .062,.004,.02, .03,.002,.05],3)),() => '#c9ccd2'))
  const wings = [wing,mirrored(wing)]
  const gem = (x,y,z) => new THREE.OctahedronGeometry(1,1).scale(x,y,z)
  const blade = new THREE.BufferGeometry()
  blade.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.08, .042,.01,0, 0,-.006,.02, 0,0,-.08, 0,-.006,.02, -.042,.01,0, .042,.01,0, 0,.004,.085, 0,-.006,.02, -.042,.01,0, 0,-.006,.02, 0,.004,.085],3))
  const guest = (() => {
    const root = new THREE.Group()
    const bodies = {
      fly:zoo.part(patterned(gem(.02,.019,.036),(x,y,z) => z < -.02 ? '#6b2f2a' : '#2b2a33')),
      beetle:zoo.part(patterned(gem(.04,.034,.062),(x,y,z) => z < -.035 ? '#2a211d' : '#6d4a22')),
      leaf:zoo.part(sheer(patterned(blade,x => x > 0 ? '#c4552a' : '#dd7a35'))),
      parcel:zoo.part(patterned(gem(.026,.024,.044),(x,y,z) => Math.sin(z*160) > .5 ? '#cfc6b2' : '#efe8d6'))
    }
    const pair = wings.map(shape => { const part = zoo.part(shape); root.add(part); return part })
    root.add(...Object.values(bodies))
    root.visible = false
    zoo.add(root)
    return {root,bodies,wings:pair,at:root.position,kind:'fly',phase:'away',timer:0,wait:between(14,40),knot:-1,velocity:new THREE.Vector3(),wrapped:0,until:0,loop:0}
  })()
  function dress(what, size = 1) {
    for (const [name,part] of Object.entries(guest.bodies)) part.visible = name === what
    const wide = what === 'beetle' ? 1.7 : 1
    guest.wings.forEach(part => { part.visible = what === 'fly' || what === 'beetle'; part.scale.setScalar(wide) })
    guest.root.scale.setScalar(size*1.35)
  }
  function invite(what) {
    // Something sticky has to be there to hold it.
    const open = winding.filter(({id}) => held[id] === 1)
    if (guest.phase !== 'away' || open.length < 30) return false
    const {k,r} = open[Math.floor(Math.random()*open.length)]
    Object.assign(guest,{kind:what,knot:coil+r*turns+k,phase:'fly',timer:0,wrapped:0,loop:between(0,9)})
    dress(what)
    // From out of the picture; a leaf comes down the wind.
    if (what === 'leaf') guest.at.copy(middle).addScaledVector(wind.direction,-9).add(spot.set(0,1.6,0))
    else inWorld(Math.random() < .5 ? 10 : -9,between(1.2,2.2),guest.at,between(1.5,5))
    guest.velocity.set(0,0,0)
    guest.root.visible = true
    return true
  }
  function release() {
    if (guest.knot >= 0) load[guest.knot] = 0
    guest.knot = -1
  }
  function letFall() {
    release()
    guest.phase = 'falling'
    guest.timer = 0
    guest.velocity.set(between(-.1,.1),0,.15)
  }
  function visit(dt, time) {
    const g = guest
    if (g.phase === 'away') {
      if ((g.wait -= dt) > 0 || !near) return
      const windy = wind.at(middle) > .3
      g.wait = between(28,70)
      if (windy) invite('leaf')
      else if (life.weather.rain.value < .1 && life.now.night < .7) invite(Math.random() < .27 ? 'beetle' : 'fly')
      return
    }
    g.timer += dt
    const flying = g.phase === 'fly' || g.phase === 'free'
    if (g.kind !== 'leaf') g.wings.forEach((part,i) => {
      const beat = flying ? Math.sin(time*90)*.9 : g.phase === 'stuck' && Math.sin(time*3.1+Math.sin(time*7)) > .1 ? Math.sin(time*110)*.5 : .12
      part.rotation.z = (i ? -1 : 1)*beat
    })
    const n = g.knot*3
    if (g.phase === 'fly') {
      if (!live[g.knot]) { g.phase = 'free'; g.timer = 0; return }
      push.set(P[n],P[n+1],P[n+2]).addScaledVector(N,.02).sub(g.at)
      const d = push.length(), quick = g.kind === 'leaf' ? 5 : g.kind === 'beetle' ? 1.7 : 1.35
      if (d < .05) {
        // The net takes up its speed, gives, and holds.
        g.phase = 'stuck'
        g.timer = 0
        load[g.knot] = {beetle:14,leaf:5,fly:4}[g.kind]
        jolt(g.knot,g.velocity.x*.022,g.velocity.y*.022,g.velocity.z*.022)
        rattle(g.kind === 'fly' ? .12 : .4)
        g.until = g.kind === 'beetle' ? between(3.5,6) : 99
        return
      }
      push.multiplyScalar(quick/d)
      // It has no idea there is anything there: loops about on the way.
      const loose = smoothstep(d,.3,2.2)*(g.kind === 'leaf' ? .5 : 1.25)
      push.x += Math.sin(time*2.3+g.loop)*loose; push.y += Math.sin(time*3.7+g.loop*2)*loose*.8; push.z += Math.cos(time*1.9+g.loop*3)*loose
      g.velocity.lerp(push,1-Math.exp(-5*dt))
      g.at.addScaledVector(g.velocity,dt)
      const tumble = g.kind === 'leaf' ? time : 0
      g.root.rotation.set(tumble*4,Math.atan2(-g.velocity.x,-g.velocity.z),tumble*3)
    } else if (g.phase === 'free') {
      push.set(U.x*1.2+Math.sin(time*2)*.8,.7,U.z+1.1)
      g.velocity.lerp(push.multiplyScalar(1.5),1-Math.exp(-3*dt))
      g.at.addScaledVector(g.velocity,dt)
      g.root.rotation.set(0,Math.atan2(-g.velocity.x,-g.velocity.z),0)
      if (g.timer > 11) { g.phase = 'away'; g.root.visible = false; release() }
    } else if (g.phase === 'falling') {
      const ground = height(g.at.x,g.at.z)+.03
      if (g.at.y > ground) {
        g.velocity.y = Math.max(-1.1,g.velocity.y-3*dt)
        g.at.addScaledVector(g.velocity,dt)
        g.root.rotation.x += dt*2
      } else if (g.timer > 30 && !near || g.timer > 90) { g.phase = 'away'; g.root.visible = false }
    } else if (g.phase === 'stuck' || g.phase === 'stored') {
      if (!live[g.knot]) { if (g.wrapped > .4) letFall(); else { g.phase = 'free'; g.timer = 0 }; return }
      if (g.phase === 'stuck' && g.kind !== 'leaf' && Math.random() < dt*(g.kind === 'beetle' ? 9 : 5)*(1-g.wrapped)) {
        const kick = g.kind === 'beetle' ? .02 : .007
        jolt(g.knot,between(-kick,kick),between(-kick,kick),between(-kick,kick))
        quiver = Math.max(quiver,g.kind === 'beetle' ? .22 : .07)
      }
      g.at.set(P[n],P[n+1],P[n+2]).addScaledVector(N,.012)
      g.root.rotation.set(Math.PI/2+.4,.3+.25*Math.sin(time*9)*(1-g.wrapped)+g.wrapped*50,0)
      if (g.phase === 'stuck' && g.timer > g.until) {
        tear(g.at,.42)
        release()
        g.phase = 'free'
        g.timer = 0
      }
    } else {
      // Held by the spider, in front of its jaws.
      spot.set(0,-.006,-.075).applyQuaternion(she.root.quaternion).add(she.root.position)
      g.at.lerp(spot,1-Math.exp(-10*dt))
      g.root.quaternion.copy(she.root.quaternion)
    }
  }

  // --- what it does ---
  /* Off to the corner under the rail, or straight down on a line. */
  function flee(sudden) {
    calm = between(2.5,5)+mood.nerves*6
    if (state === 'nook' || state === 'flee' || state === 'drop') return
    mood.nerves = Math.min(1,mood.nerves+.18)
    if (guest.phase === 'carried' || guest.phase === 'eaten') letFall()
    if (state === 'spin') resume = true
    trailing = -1
    const atHub = Math.hypot(place[0]-heart[0],place[1]-heart[1]) < .1
    setOff(sudden && atHub && live[hub] && Math.random() < .6 ? 'drop' : 'flee')
    pace[0] = pace[1] = 0
  }
  function think(dt) {
    const dx = robot.at.x-middle.x, dz = robot.at.z-middle.z, d = Math.hypot(dx,dz)
    const bird = life.near(middle,1.7,['bird','duck','gull'])
    mood.hunger = Math.min(1,mood.hunger+dt/400)
    mood.nerves = Math.max(0,mood.nerves-dt/240)
    threat = Math.max(0,threat-dt*.4)
    if (d < 1.45 || d < 2.5 && robot.pace > 1.6 || bird) threat = 1
    if (life.weather.rain.value > .25) threat = 1
    if (threat > .6) flee()
    // Something big brushing past. The rails keep most of it out, not all.
    const across = Math.abs(dx*N.x+dz*N.z), along = dx*U.x+dz*U.z
    spared -= dt
    if (Math.abs(along) < 1.25 && across < 1.5 && robot.pace > .5) {
      quiver = Math.max(quiver,.25*Math.min(1,robot.pace/3))
      if (across < 1.12 && robot.pace > .8 && spared < 0) {
        tear(inWorld(heart[0]+clamp(along,-.35,.35),heart[1]+between(-.1,.25),other),clamp(.35+robot.pace*.13,.4,1))
        spared = 3
      }
    }
    if (bird && spared < 0 && Math.hypot(bird.at.x-middle.x,bird.at.y-middle.y,bird.at.z-middle.z) < .55) { tear(bird.at,.4); spared = 6 }
    // A strong gust finds the weak places, about every other time.
    if (wind.at(middle) > .6) {
      rattle(dt*.6)
      if (!gusted) { gusted = true; if (Math.random() < .55) ripping = between(.5,2) }
    } else if (!wind.blowing) gusted = false
    if (ripping > 0 && (ripping -= dt) <= 0) tear(null,between(.6,.95))
  }
  function act(dt, time) {
    if (state === 'drop') {
      // Hangs there on its safety line with its legs drawn in, then climbs up.
      out += (.05-out)*(1-Math.exp(-5*dt))
      trailing = hub
      if (calm > 0) {
        tuck += (.75-tuck)*(1-Math.exp(-9*dt))
        speed = Math.min(2.4,speed+7*dt)
        place[1] += (heart[1]-.4-place[1])*(1-Math.exp(-speed*3*dt))
        wantFacing = -Math.PI/2
        if (threat <= 0) calm -= dt
        return
      }
      tuck = Math.max(0,tuck-dt*2)
      if (!live[hub] || walk(dt,heart[0],heart[1],.16+.1*Math.max(0,Math.sin(time*5)))) { trailing = -1; setOff(resume ? 'spin' : 'home'); resume = false }
      return
    }
    out += (0-out)*(1-Math.exp(-6*dt))
    if (state === 'flee' || state === 'nook') {
      tuck += ((Math.hypot(place[0]-nook[0],place[1]-nook[1]) < .12 ? 1 : 0)-tuck)*(1-Math.exp(-6*dt))
      if (state === 'flee') { if (walk(dt,...nook,1.25)) { setOff('nook'); wantFacing = -Math.PI/2+.5 }; return }
      if (threat > 0 || (calm -= dt) > 0) return
      setOff(resume ? 'spin' : 'home')
      resume = false
      return
    }
    tuck += (0-tuck)*(1-Math.exp(-4*dt))
    if (state === 'spin') {
      if (broken && done > radii*3) schedule()
      else if (!work(dt)) setOff('home')
    } else if (state === 'hunt') {
      if (guest.phase !== 'stuck') return setOff('home')
      const n = guest.knot, shy = guest.kind === 'beetle' ? .2 : .06
      const dx = plan[n*2]-place[0], dy = plan[n*2+1]-place[1], l = Math.hypot(dx,dy)
      // Turns, and plucks the threads that way to feel what is on them.
      if (pause > 0) {
        wantFacing = Math.atan2(dy,dx)
        if (pause > .45 && pause-dt <= .45) strum(wantFacing,.007)
        pause -= dt
        return
      }
      if (l > shy+.02) { walk(dt,plan[n*2]-dx/l*shy,plan[n*2+1]-dy/l*shy,.8+.5*mood.hunger); return }
      speed = pace[0] = pace[1] = 0
      wantFacing = Math.atan2(dy,dx)
      if (guest.kind === 'beetle') return
      if (guest.kind === 'leaf') {
        // Not food. It tugs, cuts it out, and lets it go.
        if ((resting += dt)%1.3 < dt) { dip = 1; jolt(n,N.x*.008,0,N.z*.008) }
        if (resting > 3) { letFall(); setOff('home') }
        return
      }
      guest.wrapped += dt/3.5
      guest.until = 999
      dip = .5+.5*Math.sin(time*11)
      if (guest.wrapped > .45) dress('parcel')
      if (guest.wrapped < 1) return
      // Hungry, it eats now. If not, the parcel hangs there for later.
      if (mood.hunger < .3) { guest.phase = 'stored'; setOff('home') }
      else { release(); guest.phase = 'carried'; setOff('carry') }
    } else if (state === 'carry') {
      if (walk(dt,...heart,.3)) { setOff('eat'); guest.phase = 'eaten'; guest.timer = 0; wantFacing = -Math.PI/2 }
    } else if (state === 'eat') {
      mood.hunger = Math.max(0,mood.hunger-dt/40)
      dress('parcel',1-.45*Math.min(1,guest.timer/30))
      if (guest.timer > 30) { letFall(); setOff('hub'); resting = between(20,60) }
    } else if (torn > .1 || sprung) {
      if ((looking -= dt) > 0) { if (looking%2.4 < dt) strum(facing+between(-1,1),.006); return }
      looking = between(1.5,3)
      schedule()
      pause = 0
      setOff('spin')
    } else if (state === 'home') {
      if (walk(dt,...heart,.45)) { setOff('hub'); wantFacing = -Math.PI/2+between(-.12,.12) }
    } else if (guest.phase === 'stuck') {
      setOff('hunt')
      pause = between(.8,1.5)-.4*mood.hunger
      resting = 0
    } else if (guest.phase === 'stored' && mood.hunger > .5) {
      const n = guest.knot
      if (walk(dt,plan[n*2],plan[n*2+1]+.06,.4)) { release(); guest.phase = 'carried'; setOff('carry') }
    } else if (life.now.night > .6 && (renewal -= dt) < 0) {
      // Every night, whole or not, it takes in the old web and makes another.
      renewal = 1500
      schedule()
      pause = 0
      setOff('spin')
    } else if ((resting -= dt) < 0) {
      // Head down at the hub, a foot on every thread. Now and then it checks one.
      resting = between(4,14)
      if (Math.random() < .55) strum(-Math.PI/2+between(-1.1,1.1),.008)
      else wantFacing = -Math.PI/2+between(-.3,.3)
    }
  }

  const basis = new THREE.Matrix4(), ahead = new THREE.Vector3(), across = new THREE.Vector3(), knee = new THREE.Vector3(), foot = new THREE.Vector3(), way = new THREE.Vector3()
  const nose = new THREE.Vector3(0,0,-1), want = [0,0], up = [0,0]
  function pose(dt, time) {
    if (state === 'drop') way.set(U.x,0,U.z).multiplyScalar(.12*blown*Math.sin(time*2.6)*(heart[1]-place[1]))
    else carried(way)
    lift.lerp(way,1-Math.exp(-12*dt))
    facing += wrap(wantFacing-facing)*(1-Math.exp(-(speed > .5 ? 14 : 7)*dt))
    dip = Math.max(0,dip-dt*4)
    pluck.t = Math.min(1,pluck.t+dt*3.2)
    const c = Math.cos(facing), s = Math.sin(facing)
    ahead.set(U.x*c,s,U.z*c)
    across.crossVectors(ahead,N).normalize()
    she.root.quaternion.setFromRotationMatrix(basis.makeBasis(across,N,way.copy(ahead).negate()))
    inWorld(...place,she.root.position,.036-.012*tuck+out).add(lift)
    she.body.position.y = Math.sin(time*1.7)*.0012-.006*tuck
    she.back.rotation.x = -.16-.4*dip+.05*Math.sin(time*9)*Math.min(1,speed*3)
    she.palps.forEach((part,i) => { part.rotation.x = -.25+.2*Math.sin(time*(state === 'hub' ? 1.3 : 7)+i*2) })
    up[0] = up[1] = 0
    for (const leg of she.legs) if (leg.step < 1) up[leg.group]++
    const small = 1-.5*tuck
    for (const leg of she.legs) {
      // Where it would like to be: a little ahead of where the body is going.
      const x = leg.rest[0]*small, y = leg.rest[1]*small
      const u = place[0]+c*y+s*x+pace[0]*.05, v = place[1]+s*y-c*x+pace[1]*.05
      const off = Math.hypot(leg.at[0]-u,leg.at[1]-v)
      if (state === 'drop') { leg.at[0] += (u-leg.at[0])*Math.min(1,20*dt); leg.at[1] += (v-leg.at[1])*Math.min(1,20*dt); leg.step = 1 }
      else if (leg.step >= 1 && off > .052 && (!up[1-leg.group] || off > .13)) {
        footing(u+pace[0]*.05,v+pace[1]*.05,want)
        // Not worth moving for a hair.
        if (Math.hypot(want[0]-leg.at[0],want[1]-leg.at[1]) > .02) {
          leg.from[0] = leg.at[0]; leg.from[1] = leg.at[1]; leg.to[0] = want[0]; leg.to[1] = want[1]
          leg.step = 0
          up[leg.group]++
        }
      }
      let high = 0
      if (leg.step < 1) {
        leg.step = Math.min(1,leg.step+dt/(speed > .6 ? .06 : .11))
        const t = leg.step*leg.step*(3-2*leg.step)
        leg.at[0] = lerp(leg.from[0],leg.to[0],t); leg.at[1] = lerp(leg.from[1],leg.to[1],t)
        high = Math.sin(Math.PI*leg.step)*.03
      }
      if (leg === pluck.leg) high += Math.sin(Math.PI*pluck.t)*.045
      // In the spider's own terms: across, up, and back.
      const dx = leg.at[0]-place[0], dy = leg.at[1]-place[1]
      foot.set(s*dx-c*dy,-.034+high+.012*tuck,-(c*dx+s*dy))
      // The hind legs draw the thread out, turn and turn about.
      if (leg.i === 3 && trailing >= 0) {
        const pull = .5+.5*Math.sin(time*7+(leg.side > 0 ? Math.PI : 0))
        foot.lerp(way.set(leg.side*.02,-.005,.19+.03*pull),state === 'drop' ? (leg.side > 0 ? .9 : .2) : .35+.6*pull)
      }
      way.subVectors(foot,leg.hip)
      const most = (leg.a+leg.b)*.985, far = way.length()
      if (far > most) foot.copy(leg.hip).add(way.multiplyScalar(most/far))
      const d = clamp(far,Math.abs(leg.a-leg.b)+.004,most)
      const along = clamp((leg.a*leg.a-leg.b*leg.b+d*d)/(2*d),-leg.a,leg.a), bend = Math.sqrt(Math.max(0,leg.a*leg.a-along*along))
      way.normalize()
      // The knee goes up, away from the web.
      knee.set(0,1,0).addScaledVector(way,-way.y).normalize().multiplyScalar(bend).addScaledVector(way,along).add(leg.hip)
      leg.upper.position.copy(leg.hip)
      leg.upper.quaternion.setFromUnitVectors(nose,way.subVectors(knee,leg.hip).normalize())
      leg.upper.scale.z = leg.a
      leg.lower.position.copy(knee)
      leg.lower.scale.z = Math.max(.02,way.subVectors(foot,knee).length())
      leg.lower.quaternion.setFromUnitVectors(nose,way.normalize())
    }
    // Where the silk comes out.
    spin.set(0,-.012,.155).applyQuaternion(she.root.quaternion).add(she.root.position)
  }

  life.add({kind:'spider', at:she.root.position, size:.2, mood, get shown() { return she.root.visible },
    get doing() { return state }, startled(from, force, by) {
    const dx = from.x-middle.x, dz = from.z-middle.z, d = Math.hypot(dx,dz)
    if (by === 'shot' && d < 1.3) tear(inWorld(heart[0]+clamp(dx*U.x+dz*U.z,-.35,.35),heart[1]+.05,other),d < .7 ? 1.3 : .7)
    else if (force > .2) quiver = Math.min(1,quiver+force*.3)
    if (force > .45) { threat = 1; flee(true) }
  }})

  let near = true, thought = 0
  function draw(dt, time) {
    clock.value = time
    if (sparks) grain.value = (life.now.far ? Math.max(.5,robot.at.distanceTo(middle)) : 1)/sparks.scale.value
    const f = from.array, t = to.array, w = trait.array
    put(tail,spin.x,spin.y,spin.z)
    A[drawn] = Math.max(0,trailing)
    held[drawn] = trailing >= 0 && live[trailing] ? 1 : 0
    for (let i = 0; i < count; i++) {
      const goal = held[i] ? held[i] === 2 ? .85 : 1 : 0
      shown[i] = i === drawn ? goal : shown[i]+clamp(goal-shown[i],-dt*2.2,1)
      w[i*4] = shown[i]
      w[i*4+1] = dewy[i]
      if (shown[i] < .01) continue
      const a = A[i]*3, b = B[i]*3, j = i*3
      f[j] = P[a]; f[j+1] = P[a+1]; f[j+2] = P[a+2]
      t[j] = P[b]; t[j+1] = P[b+1]; t[j+2] = P[b+2]
    }
    for (let n = 0; n < beads; n++) {
      const bead = drops[n], i = count+n
      w[i*4] = bead.on ? 1 : 0
      w[i*4+1] = bead.size
      f[i*3] = t[i*3] = bead.at.x; f[i*3+1] = t[i*3+1] = bead.at.y; f[i*3+2] = t[i*3+2] = bead.at.z
    }
    from.needsUpdate = to.needsUpdate = trait.needsUpdate = true
  }

  return {
    /* Where the web is, and how much of it is broken, from 0 to 1. */
    web:{at:middle, get torn() { return torn }},
    /* How many metres there are to a pixel, which is how wide a thread is. */
    grain,
    tear, invite, flee, shake:rattle, guest,
    get doing() { return state },
    get step() { return done+'/'+jobs.length },
    update(dt, time) {
      near = Math.hypot(robot.at.x-middle.x,robot.at.z-middle.z) < Math.max(15,life.now.far)
      net.visible = she.root.visible = near
      if ((thought += dt) > (near ? .1 : .5)) {
        think(thought)
        condense(thought)
        // Nobody watching: the same work, in coarser steps.
        if (!near) for (let i = 0; i < 4; i++) { act(thought/4,time); visit(thought/4,time) }
        thought = 0
      }
      if (!near) return
      stepping = Math.min(.05,stepping+dt)
      for (; stepping > 1/60; stepping -= 1/60) simulate(time)
      visit(dt,time)
      act(dt,time)
      slide(dt)
      pose(dt,time)
      draw(dt,time)
    }
  }
}
