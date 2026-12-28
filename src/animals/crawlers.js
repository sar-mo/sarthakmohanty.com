import * as THREE from 'three'
import { height, path, run, breadth } from '../world/terrain.js'
import { gathered } from '../plants/flora.js'
import { mirrored, patterned, sheer } from './spider.js'
import { solid } from '../drawing/stencil.js'

const {clamp, smoothstep, lerp} = THREE.MathUtils
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
const between = (a,b) => a+Math.random()*(b-a)
const turnTo = new THREE.Quaternion()
const flat = (a, x, z) => Math.hypot(a.x-x,a.z-z)
const gem = (x, y, z, detail = 1) => new THREE.OctahedronGeometry(1,detail).scale(x,y,z)
const slab = (r, tall, sides) => new THREE.CylinderGeometry(r*.86,r,tall,sides).toNonIndexed()
// A thin blade from one place to another, for legs too small to have joints.
function sliver(points, wide) {
  const list = []
  for (let i = 1; i < points.length; i++) {
    const [ax,ay,az] = points[i-1], [bx,by,bz] = points[i]
    list.push(ax,ay,az-wide, bx,by,bz, ax,ay,az+wide, ax,ay,az+wide, bx,by,bz, ax,ay,az-wide)
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(list,3))
  shape.computeVertexNormals()
  return shape
}

/*
 * One colony, by the trail. Something falls; a scout happens on it, runs home,
 * and brings the others. They carry it off in bits, and the last of it together.
 */
function ants({scene, zoo, flora, life, robot, coarse, trail}) {
  const many = coarse ? 16 : 24, scouts = 4
  const nest = {x:path(1.7)-.82,z:1.7}, larder = {x:path(4.35)+.42,z:4.35}
  nest.y = height(nest.x,nest.z)
  const soil = gathered([
    {geometry:new THREE.CylinderGeometry(.055,.24,.1,9,1,true).translate(0,.04,0),color:'#8a6646'},
    {geometry:new THREE.CylinderGeometry(.055,.03,.05,7,1,true).translate(0,.065,0),color:'#4d3626'},
    {geometry:new THREE.CircleGeometry(.05,7).rotateX(-Math.PI/2).translate(0,.05,0),color:'#1f1612'}
  ])
  flora?.add(soil,{x:nest.x,z:nest.z,spin:.4})

  // The line itself, which bends round whatever is put down on it.
  const joints = 26, line = Array.from({length:joints},(_,i) => {
    const t = i/(joints-1), bow = Math.sin(t*Math.PI)*.13+Math.sin(t*9)*.045
    const dx = larder.x-nest.x, dz = larder.z-nest.z, l = Math.hypot(dx,dz)
    return {x:lerp(nest.x,larder.x,t)-dz/l*bow, z:lerp(nest.z,larder.z,t)+dx/l*bow, nx:-dz/l, nz:dx/l, off:0}
  })
  const long = Math.hypot(larder.x-nest.x,larder.z-nest.z)
  const spot = {x:0,z:0}
  function onLine(s, side) {
    const t = clamp(s,0,.9999)*(joints-1), i = Math.floor(t), a = line[i], b = line[i+1], k = t-i, off = lerp(a.off,b.off,k)+side
    spot.x = lerp(a.x,b.x,k)+a.nx*off
    spot.z = lerp(a.z,b.z,k)+a.nz*off
    return spot
  }
  // A stone lies across the way. They go over it.
  const step = {...onLine(.55,.03),r:.21,tall:.075}
  flora?.add(gathered([{geometry:slab(step.r,step.tall*2,7),color:'#a39c92'}]),{x:step.x,z:step.z,spin:.8})
  const ground = (x, z) => height(x,z)+Math.max(step.tall*smoothstep(step.r+.03-flat(step,x,z),0,.05),.085*smoothstep(.24-flat(nest,x,z),0,.18))

  // One shape with six legs, elbowed feelers, and room for a load.
  const parts = [], limb = []
  const add = (geometry, color, swing = 0, held = 0) => { const n = (geometry.index ?? geometry.attributes.position).count; parts.push({geometry,color}); for (let i = 0; i < n; i++) limb.push(swing,held) }
  add(gem(.016,.015,.018),'#3a2119')
  parts[0].geometry.translate(0,.024,-.043)
  add(gem(.0105,.012,.02).translate(0,.022,-.012),'#5a2f1f')
  add(gem(.005,.008,.005,0).translate(0,.021,.012),'#5a2f1f')
  add(gem(.02,.019,.028).translate(0,.025,.038),'#2b1a17')
  for (const side of [-1,1]) {
    for (const [i,[from,out,to]] of [[-.02,.044,-.042],[-.011,.05,-.004],[-.002,.048,.044]].entries())
      add(sliver([[side*.007,.02,from],[side*out*.55,.034,lerp(from,to,.5)],[side*out,.001,to]],.0042),'#3a2119',(i+(side > 0 ? 1 : 0))%2 ? 1 : -1)
    add(sliver([[side*.006,.03,-.054],[side*.02,.036,-.066],[side*.012,.022,-.088]],.0026),'#3a2119')
  }
  add(new THREE.CircleGeometry(.036,5).scale(.75,1,1).rotateX(-.5).translate(.004,.064,-.055),'#ffffff',0,1)
  add(new THREE.CircleGeometry(.036,5).scale(.75,1,1).rotateY(Math.PI).rotateX(-.5).translate(.004,.064,-.055),'#ffffff',0,1)
  const shape = gathered(parts)
  shape.deleteAttribute('sway')
  shape.setAttribute('limb',new THREE.Float32BufferAttribute(limb,2))
  const gait = new THREE.InstancedBufferAttribute(new Float32Array(many*2),2).setUsage(THREE.DynamicDrawUsage)
  shape.setAttribute('gait',gait)
  const material = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.6,side:THREE.DoubleSide,...solid})
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute vec2 limb, gait;\n'+shader.vertexShader
      // Only the load takes the colour of what it came from.
      .replace('#include <color_vertex>','#include <color_vertex>\nif (limb.y < .5) vColor.rgb = color.rgb;')
      .replace('#include <begin_vertex>',`
        vec3 transformed = position;
        float reach = min(1.,abs(position.x)*24.)*abs(limb.x), swing = sin(gait.x)*limb.x;
        transformed.z += reach*swing*.015;
        transformed.y += reach*max(0.,cos(gait.x)*limb.x)*.011;
        if (limb.y > .5) transformed = mix(vec3(0.,.03,-.04),transformed,gait.y);`)
  }
  const mesh = new THREE.InstancedMesh(shape,material,many)
  mesh.receiveShadow = true
  mesh.frustumCulled = false
  const tones = ['#e8857a','#f0c795','#c9d27a'].map(tone => new THREE.Color(tone))
  for (let i = 0; i < many; i++) mesh.setColorAt(i,tones[0])
  scene.add(mesh)

  const crew = Array.from({length:many},(_,i) => ({i, travel:0, x:nest.x, z:nest.z, turn:between(-3,3), s:0, way:1, side:0, lane:between(.012,.045), pace:between(.23,.31), beat:between(0,6),
    load:0, home:true, wait:between(0,3), lost:0, greet:0, shy:between(0,3), roam:between(-3,3), scout:i < scouts}))
  // What they are after: petals and leaves that came down, or a beetle's shell.
  const bits = {
    petal:sheer(patterned(new THREE.CircleGeometry(.17,7).scale(.8,1.1,1).rotateX(-Math.PI/2),(x,y,z) => z > .05 ? '#f4c9a0' : '#e8857a')),
    leaf:sheer(patterned(new THREE.CircleGeometry(.17,6).scale(.62,1.25,1).rotateX(-Math.PI/2),x => x > 0 ? '#c9a24e' : '#b98a3c'))
  }
  // Cupped, so it stands off the ground.
  for (const shape of Object.values(bits)) { const at = shape.attributes.position; for (let i = 0; i < at.count; i++) at.setY(i,.018+Math.hypot(at.getX(i),at.getZ(i))**2*1.9); shape.computeVertexNormals() }
  const prize = {root:new THREE.Group(), looks:{}, phase:'none', left:0, wait:4, x:0, z:0, fall:0, turn:0, s:1, tone:0}
  for (const [name,shape] of Object.entries(bits)) prize.root.add(prize.looks[name] = zoo.part(shape))
  prize.root.visible = false
  zoo.add(prize.root)
  let known = 0, bother = 0, near = true, thinking = 0
  const shelter = () => life.weather.rain.value > .12 || life.weather.wet.value > .5 || life.now.night > .75

  function drop() {
    const kind = Math.random() < .6 ? 'petal' : 'leaf'
    for (const [name,part] of Object.entries(prize.looks)) part.visible = name === kind
    Object.assign(prize,{phase:'falling',left:1,tone:kind === 'petal' ? 0 : 1,x:larder.x+between(-.08,.08),z:larder.z+between(-.08,.08),fall:2.6,turn:between(0,6),s:1})
    prize.root.visible = true
  }
  function scatter(x, z, reach) {
    for (const ant of crew) {
      if (ant.home || flat(ant,x,z) > reach) continue
      ant.lost = between(1.2,2.8)
      ant.roam = Math.atan2(ant.x-x,ant.z-z)+between(-.7,.7)
    }
    bother = 1
  }
  function think(dt) {
    bother = Math.max(0,bother-dt*.5)
    // Round a foot, and round the robot when it has lain down here.
    for (const joint of line) {
      let want = 0
      for (const foot of robot.feet) {
        if (foot.y-height(foot.x,foot.z) > .5) continue
        const dx = joint.x-foot.x, dz = joint.z-foot.z, along = dx*joint.nz-dz*joint.nx, over = dx*joint.nx+dz*joint.nz
        const room = Math.sqrt(Math.max(0,.4*.4-along*along))
        if (room > Math.abs(over+joint.off) || room > Math.abs(over)) want = over > 0 ? room-over : -room-over
      }
      joint.off += (want-joint.off)*(1-Math.exp(-(want ? 7 : .9)*dt))
    }
    for (let i = 1; i < joints-1; i++) line[i].off = lerp(line[i].off,(line[i-1].off+line[i+1].off)/2,.35)
    for (const foot of robot.feet) if (robot.pace > .25 && foot.y-height(foot.x,foot.z) < .3 && flat(foot,(nest.x+larder.x)/2,(nest.z+larder.z)/2) < long/2+.6) scatter(foot.x,foot.z,.5)
    const bird = life.near(self.at,2,['bird','duck'])
    if (bird && bird.at.y-height(bird.at.x,bird.at.z) < .25) scatter(bird.at.x,bird.at.z,.45)
    // Meeting head on, they stop and feel each other over, now and then.
    for (let i = 0; i < many; i++) for (let j = i+1; j < many; j++) {
      const a = crew[i], b = crew[j]
      if (a.home || b.home || a.way === b.way || a.shy > 0 || b.shy > 0 || a.lost > 0 || b.lost > 0 || flat(a,b.x,b.z) > .11) continue
      a.greet = b.greet = between(.35,.6)
      a.shy = b.shy = between(2,6)
      a.turn = Math.atan2(a.x-b.x,a.z-b.z)
      b.turn = a.turn+Math.PI
    }
    const hidden = shelter()
    if (prize.phase === 'none' && (prize.wait -= dt) < 0 && !hidden) { drop(); prize.wait = between(7,14) }
    if (hidden) known = 0
    else if (prize.phase === 'lying' && prize.left < .34) { prize.phase = 'lifting'; prize.wait = 9 }
  }
  function move(dt) {
    const hidden = shelter()
    const team = prize.phase === 'lifting' || prize.phase === 'hauled'
    let hands = 0, gone = 0
    for (const ant of crew) {
      ant.shy -= dt
      if (ant.home) {
        ant.load = 0
        // Scouts always go. The rest wait to be told.
        const called = known > 0 ? prize.phase === 'lying' || team && ant.i < 9 : ant.scout && prize.phase !== 'hauled'
        if (hidden || !called || (ant.wait -= dt) > 0) continue
        Object.assign(ant,{home:false,s:.02,way:1,lost:0,x:nest.x+between(-.03,.03),z:nest.z+between(-.03,.03),roam:between(-3,3),out:0})
        ant.wait = between(.3,1)+ant.i*between(.3,.6)
      }
      if (ant.greet > 0) { ant.greet -= dt; ant.beat += dt*4; ant.going = 0; continue }
      let tx, tz, quick = ant.pace*(1+.12*Math.sin(ant.beat*.13+ant.i))
      const mate = team && known > 0 && ant.i < 6 && !hidden
      if (ant.lost > 0) {
        ant.lost -= dt
        ant.roam += between(-7,7)*dt
        tx = ant.x+Math.sin(ant.roam); tz = ant.z+Math.cos(ant.roam)
        quick *= 1.9
        if (ant.lost <= 0) ant.s = nearest(ant)
      } else if (mate) {
        // A place each round the edge, and all together.
        const a = ant.i/6*2*Math.PI+prize.turn, r = .105
        tx = prize.x+Math.sin(a)*r; tz = prize.z+Math.cos(a)*r
        const d = flat(ant,tx,tz)
        if (d < .04) { hands++; ant.beat += dt*13; ant.turn += wrap(Math.atan2(ant.x-prize.x,ant.z-prize.z)-ant.turn)*Math.min(1,9*dt); ant.x = tx; ant.z = tz; ant.going = 1; continue }
        if (d > .4 && prize.phase === 'lifting') { ant.way = 1; ant.s = Math.min(1,ant.s+quick*dt/long); const p = onLine(ant.s+.04,ant.lane); tx = p.x; tz = p.z }
        else quick *= 1.6
      } else if (known <= 0 && ant.scout && !hidden && ant.way > 0) {
        // Nobody knows anything yet: it casts about, this way and that.
        ant.out += dt
        ant.roam += Math.sin(ant.beat*.21+ant.i*2)*2.6*dt
        const pull = smoothstep(flat(ant,larder.x,larder.z),.35,2.6)
        ant.roam += wrap(Math.atan2(larder.x-ant.x,larder.z-ant.z)-ant.roam)*pull*1.1*dt
        tx = ant.x+Math.sin(ant.roam); tz = ant.z+Math.cos(ant.roam)
        if (prize.phase === 'lying' && flat(ant,prize.x,prize.z) < .22) { ant.way = -1; ant.s = nearest(ant); ant.news = true; ant.load = 1; ant.shy = 9 }
        else if (ant.out > 26) { ant.way = -1; ant.s = nearest(ant) }
      } else {
        if (hidden || known <= 0 && ant.way > 0) ant.way = -1
        // A scout with news runs.
        if (ant.news) quick *= 1.55
        ant.s += ant.way*quick*dt/long
        const p = onLine(ant.s+ant.way*.045,ant.lane*ant.way+.012*Math.sin(ant.beat*.17+ant.i*3))
        tx = p.x; tz = p.z
        if (ant.way > 0 && flat(ant,prize.x,prize.z) < .16 && prize.phase === 'lying') {
          ant.way = -1
          ant.load = 1
          ant.greet = between(.4,.9)
          prize.left -= .05
        } else if (ant.way > 0 && ant.s > 1.02) ant.way = -1
      }
      const dx = tx-ant.x, dz = tz-ant.z, off = wrap(Math.atan2(-dx,-dz)-ant.turn)
      ant.turn += off*(1-Math.exp(-11*dt))
      const s = quick*dt*(1-.6*smoothstep(Math.abs(off),.6,2))
      ant.x -= Math.sin(ant.turn)*s
      ant.z -= Math.cos(ant.turn)*s
      ant.beat += s*150
      // Count distance walked, including detours round a foot.
      ant.travel += s
      if (ant.travel >= .12) {
        ant.travel -= .12
        trail?.walk(ant.x,ant.z,ant.load ? .00048 : .0003)
      }
      if (ant.way < 0 && flat(ant,nest.x,nest.z) < .05) {
        ant.home = true
        if (ant.news) { ant.news = false; known = prize.phase === 'lying' ? 60 : 0; if (known) crew.forEach((other,i) => { if (other.home) other.wait = i*.3+between(0,.25) }) }
        ant.wait = known > 0 ? between(.1,2) : between(1,5)
      }
    }
    for (const ant of crew) if (ant.home) gone++
    known -= dt
    if (prize.phase === 'falling') {
      // Down in swings, like anything flat.
      prize.fall = Math.max(0,prize.fall-dt*.85)
      const sway = Math.sin(prize.fall*4.2)*Math.min(.35,prize.fall)
      prize.root.position.set(prize.x+sway,ground(prize.x,prize.z)+prize.fall,prize.z+sway*.3)
      prize.root.rotation.set(sway*.8,prize.turn+prize.fall*.8,-sway*1.6)
      if (prize.fall <= 0) prize.phase = 'lying'
    } else if (prize.phase !== 'none') {
      if (prize.phase === 'lifting') { if (hands >= 5) prize.phase = 'hauled'; else if (known <= 0) known = 5 }
      if (prize.phase === 'hauled') {
        known = 5
        if (hands >= 3) prize.s -= .13*dt/long*(1+.5*Math.sin(prize.s*90))
        prize.turn += Math.sin(prize.s*47)*.35*dt
        const p = onLine(prize.s,0), k = 1-Math.exp(-4*dt)
        prize.x += (p.x-prize.x)*k; prize.z += (p.z-prize.z)*k
        if (prize.s < .035) prize.left -= dt*.16
      }
      const up = prize.phase === 'hauled' ? .03 : 0
      prize.root.position.set(prize.x,ground(prize.x,prize.z)+up,prize.z)
      prize.root.rotation.set(up*3*Math.sin(prize.s*130),prize.turn,up*3*Math.cos(prize.s*110))
      // Smaller by every bite; the last of it goes down the hole.
      prize.root.scale.setScalar(Math.max(.01,prize.phase === 'hauled' ? Math.min(1,prize.left/.34)*.74 : .55+.45*prize.left))
      if (prize.left <= 0) { prize.phase = 'none'; prize.root.visible = false; known = 0; prize.wait = between(6,14); for (const ant of crew) if (!ant.home) { ant.way = -1; ant.s = nearest(ant) } }
      if (hidden && prize.phase === 'hauled' && gone > many-3) prize.phase = 'lying'
    }
    if (prize.phase === 'falling') prize.root.scale.setScalar(1)
  }
  function nearest(ant) {
    let best = 0, close = 9
    for (let i = 0; i < joints; i++) { const d = flat(line[i],ant.x,ant.z); if (d < close) { close = d; best = i } }
    return best/(joints-1)
  }
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(0,0,0,'YXZ'), at = new THREE.Vector3(), size = new THREE.Vector3()
  function draw() {
    const dyed = mesh.instanceColor
    for (const ant of crew) {
      const y = ground(ant.x,ant.z), c = Math.sin(ant.turn), s = Math.cos(ant.turn)
      // Nose up over the edge of the stone and down the far side.
      euler.set(ant.home ? 0 : clamp(Math.atan2(ground(ant.x-c*.04,ant.z-s*.04)-ground(ant.x+c*.04,ant.z+s*.04),.08),-.9,.9),ant.turn,0)
      size.setScalar(ant.home ? 0 : 1.12*smoothstep(flat(ant,nest.x,nest.z),.0,.07))
      mesh.setMatrixAt(ant.i,matrix.compose(at.set(ant.x,y,ant.z),turn.setFromEuler(euler),size))
      gait.array[ant.i*2] = ant.beat
      gait.array[ant.i*2+1] = ant.load
      tones[prize.tone].toArray(dyed.array,ant.i*3)
    }
    mesh.instanceMatrix.needsUpdate = gait.needsUpdate = dyed.needsUpdate = true
  }
  const self = life.add({kind:'ant', at:new THREE.Vector3((nest.x+larder.x)/2,nest.y,(nest.z+larder.z)/2), size:.05, get doing() { return prize.phase }, startled(from, force, by) {
    if (force > .5) scatter(from.x,from.z,by === 'shot' ? 2.5 : .6+force*.4)
  }})
  return {
    crew, prize, nest, line, scatter,
    get known() { return known },
    update(dt) {
      near = flat(robot.at,self.at.x,self.at.z) < 13
      mesh.visible = near
      if ((thinking += dt) > .1) { think(thinking); if (!near) move(Math.min(.2,thinking)); thinking = 0 }
      if (!near) return
      move(dt)
      draw()
    }
  }
}

/*
 * A snail on the flat stones by the stream. Out while it is dewy, dusky or wet,
 * and shut up in its shell on top of a stone once the day dries out.
 */
function snail({scene, zoo, flora, life, robot, sky}) {
  const x0 = -.4, z0 = run(x0)-breadth(x0)-.55
  const stones = [[0,0,.36,.075],[.52,.02,.27,.055],[-.46,-.12,.25,.05]].map(([x,z,r,tall],i) => {
    const at = {x:x0+x,z:z0+z,r,tall}
    at.y = height(at.x,at.z)
    flora?.add(gathered([{geometry:slab(r,tall*2+.1,8).translate(0,-.05,0),color:['#a8a196','#97928c','#b1a796'][i]}]),{x:at.x,z:at.z,spin:i*1.3})
    return at
  })
  const ground = (x, z) => stones.reduce((y,s) => Math.max(y,s.y+s.tall-.6*Math.max(0,Math.hypot(x-s.x,z-s.z)-s.r*.84)),height(x,z))

  // The shell: a tube that grows as it winds, each turn against the last.
  const rings = 27, sides = 7, about = 2.6*2*Math.PI, points = [], faces = []
  for (let i = 0; i <= rings; i++) {
    const t = i/rings, a = t*about, grow = Math.exp((t-1)*2.35), tube = .066*grow, out = .078*grow
    for (let k = 0; k < sides; k++) {
      const b = k/sides*2*Math.PI, r = out+Math.cos(b)*tube
      points.push(new THREE.Vector3((1-grow)*.05+Math.sin(b)*tube*.92-.015,Math.cos(a)*r,Math.sin(a)*r))
    }
  }
  const band = []
  for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) {
    const a = points[i*sides+k], b = points[i*sides+(k+1)%sides], c = points[(i+1)*sides+k], d = points[(i+1)*sides+(k+1)%sides]
    for (const p of [a,c,b,b,c,d]) faces.push(p.x,p.y,p.z)
    // A dark band winds round with it, and growth lines cross it.
    const tone = k === 1 || k === 6 ? '#6b4128' : i%5 === 4 ? '#c89c62' : k === 0 ? '#f0dcb0' : '#dcb67c'
    band.push(tone,tone)
  }
  const spiral = new THREE.BufferGeometry()
  spiral.setAttribute('position',new THREE.Float32BufferAttribute(faces,3))
  let face = 0
  const shellShape = patterned(spiral,() => band[face++])
  const slug = (front, back, wide, tall) => {
    const shape = gem(1,1,1)
    const at = shape.attributes.position
    for (let i = 0; i < at.count; i++) at.setXYZ(i,at.getX(i)*wide,Math.max(0,at.getY(i))*tall+.004,at.getZ(i) < 0 ? at.getZ(i)*front : at.getZ(i)*back)
    return patterned(shape,(x,y,z) => y < .012 ? '#c9b08c' : z < -.03 ? '#94785a' : '#a88c6a')
  }
  const root = new THREE.Group(), neck = new THREE.Group()
  const shell = zoo.part(shellShape), foot = zoo.part(slug(.09,.17,.042,.045)), head = zoo.part(slug(.075,.05,.031,.052))
  root.add(foot,neck,shell)
  neck.position.z = -.07
  neck.add(head)
  const stalk = patterned(new THREE.CylinderGeometry(.005,.0085,1,4).translate(0,.5,0),(x,y) => '#a88c6a')
  const eye = gem(.0105,.0105,.0105,0)
  const horns = [[.016,.095,.5,.32],[-.016,.095,.5,-.32],[.013,.035,1.5,.45],[-.013,.035,1.5,-.45]].map(([x,l,lean,open],i) => {
    const hinge = new THREE.Group(), stem = zoo.part(stalk), knob = i < 2 ? zoo.part(eye,'#33262a') : null
    hinge.position.set(x,i < 2 ? .046 : .022,-.048)
    hinge.add(stem)
    if (knob) hinge.add(knob)
    neck.add(hinge)
    return {hinge,stem,knob,l,lean,open,out:0}
  })
  zoo.add(root)

  // What it leaves behind, silver while it is wet.
  const length = 46, mark = new Float32Array(length*2*3), age = new Float32Array(length*2).fill(1), index = []
  for (let i = 0; i < length-1; i++) index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  const strip = new THREE.BufferGeometry()
  strip.setAttribute('position',new THREE.BufferAttribute(mark,3).setUsage(THREE.DynamicDrawUsage))
  strip.setAttribute('age',new THREE.BufferAttribute(age,1).setUsage(THREE.DynamicDrawUsage))
  strip.setIndex(index)
  const slime = new THREE.Mesh(strip,new THREE.ShaderMaterial({uniforms:{ambient:sky.ambient,direct:sky.direct},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:'attribute float age; varying float old; varying vec3 at; void main() { old = age; at = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform vec3 ambient, direct; varying float old; varying vec3 at;
      void main() {
        // It dries in patches, from the far end.
        float patchy = .5+.5*sin(at.x*61.+sin(at.z*47.)*2.);
        gl_FragColor = vec4((ambient*1.2+direct*.7)*vec3(.8,.88,.95),.36*(1.-smoothstep(.35+.4*patchy,.6+.4*patchy,old)));
      }`}))
  slime.frustumCulled = false
  slime.renderOrder = 1
  scene.add(slime)
  const track = [], normal = new THREE.Vector3(), front = new THREE.Vector3(), side = new THREE.Vector3(), basis = new THREE.Matrix4()
  const at = root.position
  let turn = between(-3,3), out = 0, alarm = 0, stop = 0, goal = 0, beat = 0, wake = 0, near = true, was = {x:9,z:9}
  at.set(stones[0].x,0,stones[0].z)
  at.y = ground(at.x,at.z)
  const choose = () => { let next; do next = Math.floor(Math.random()*3); while (next === goal); goal = next }
  life.add({kind:'snail', at, size:.15, get doing() { return out < .1 ? 'sealed' : alarm > 0 ? 'hiding' : 'gliding' }, get asleep() { return out < .1 }, startled(from, force) { if (force > .25) alarm = Math.max(alarm,2+force*3) }})
  return {
    at,
    get out() { return out },
    update(dt, time) {
      near = flat(robot.at,at.x,at.z) < 13
      root.visible = near
      slime.visible = near && track.length > 1
      if (!near) return
      const {dawn,night} = life.now, damp = Math.max(dawn*1.3,sky.dusk.value*.9,night*.9,life.weather.wet.value*1.5,life.weather.rain.value*2)
      wake += ((damp > .3 ? 1 : 0)-wake)*Math.min(1,dt*.5)
      // Feet, beaks and shadows: in at once, out again a little at a time.
      for (const foot of robot.feet) if (flat(foot,at.x,at.z) < .75 && robot.pace > .15) alarm = Math.max(alarm,3)
      if (life.near(at,.7,['bird','duck'])) alarm = Math.max(alarm,3)
      alarm -= dt
      const want = alarm > 0 ? .12 : wake
      out += clamp(want-out,-dt*5,dt*.45)
      const asleep = wake < .4
      const target = stones[asleep ? 0 : goal], dx = target.x-at.x, dz = target.z-at.z, d = Math.hypot(dx,dz)
      let speed = 0
      if (out > .85 && !(asleep && d < .06)) {
        if (stop > 0) stop -= dt
        else if (d < .07) { stop = between(1.5,4); choose() }
        else {
          turn += clamp(wrap(Math.atan2(-dx,-dz)-turn),-dt*.9,dt*.9)
          speed = .055*(1+.25*Math.sin(time*2.4))*(Math.abs(wrap(Math.atan2(-dx,-dz)-turn)) > 1 ? .4 : 1)
        }
      }
      at.x -= Math.sin(turn)*speed*dt
      at.z -= Math.cos(turn)*speed*dt
      at.y = ground(at.x,at.z)
      const e = .06
      normal.set(ground(at.x-e,at.z)-ground(at.x+e,at.z),2*e,ground(at.x,at.z-e)-ground(at.x,at.z+e)).normalize()
      front.set(-Math.sin(turn),0,-Math.cos(turn))
      side.crossVectors(front,normal).normalize()
      front.crossVectors(normal,side)
      root.quaternion.slerp(turnTo.setFromRotationMatrix(basis.makeBasis(side,normal,front.negate())),1-Math.exp(-5*dt))
      beat += speed*dt
      const body = Math.max(.02,smoothstep(out,.05,.8)), reach = 1+.06*Math.sin(beat*70)
      foot.scale.set(.6+.4*body,.5+.5*body,(.25+.75*body)*reach)
      neck.position.z = -.012-.062*body*reach
      neck.scale.setScalar(.15+.85*body)
      neck.rotation.set(stop > 0 ? .12*Math.sin(time*2.1) : 0,.3*Math.sin(time*.8)*(stop > 0 ? 1.5 : .5)*body,0)
      // The shell rides high, sways, and comes down when there is no one in it.
      shell.position.set(0,.07+.034*body,.035)
      shell.rotation.set(-.12*body-.04*Math.sin(beat*70),0,.1+.05*Math.sin(beat*35))
      horns.forEach((horn,i) => {
        const goal = out > .7 ? 1 : 0
        horn.out += clamp(goal-horn.out,-dt*7,dt*(.8-.12*i))
        // Each feels about on its own, and shrinks from what it touches.
        const l = Math.max(.004,horn.l*smoothstep(horn.out,0,1)*(1-.35*Math.max(0,Math.sin(time*.7+i*2.3)-.8)*5))
        horn.stem.scale.y = l
        if (horn.knob) horn.knob.position.y = l
        horn.hinge.rotation.set(-horn.lean+.16*Math.sin(time*1.1+i*1.9),0,-horn.open+.14*Math.sin(time*.9+i))
      })
      if (speed && Math.hypot(at.x-was.x,at.z-was.z) > .045) {
        was.x = at.x; was.z = at.z
        track.unshift({x:at.x+Math.sin(turn)*.1,z:at.z+Math.cos(turn)*.1,sx:Math.cos(turn)*.013,sz:-Math.sin(turn)*.013,old:0})
        if (track.length > length) track.pop()
      }
      if (!track.length) return
      const drying = dt/(damp > .3 ? 60 : 22)
      for (let i = 0; i < length; i++) {
        const p = track[Math.min(i,track.length-1)]
        if (i < track.length) p.old += drying
        for (const s of [0,1]) {
          const k = i*2+s, x = p.x+p.sx*(s*2-1), z = p.z+p.sz*(s*2-1)
          mark[k*3] = x; mark[k*3+1] = ground(x,z)+.012; mark[k*3+2] = z
          age[k] = i < track.length-1 ? p.old : 1
        }
      }
      strip.attributes.position.needsUpdate = strip.attributes.age.needsUpdate = true
    }
  }
}

/*
 * Ladybirds live on the flowers: up a stem, round the bloom, wings out, and
 * across to another. They will not fly in the cold or the wet.
 */
function ladybirds({zoo, life, robot, flowers, wind, obstacles, coarse}) {
  const shield = patterned(gem(.032,.02,.05).translate(0,.01,0),(x,y,z) => z < -.026 ? (Math.abs(x) > .009 ? '#efe2c8' : '#231a1c') : '#2b1f20')
  // Half a dome, hinged at the front, with its spots where they belong.
  const half = new THREE.SphereGeometry(1,8,5,Math.PI/2,Math.PI,0,Math.PI/2).scale(.048,.05,.056)
  const spots = [[.022,-.018],[.032,.012],[.014,.03]]
  const shell = sheer(patterned(half,(x,y,z) => spots.some(([a,b]) => Math.hypot(Math.abs(x)-a,z-b) < .0125) ? '#2a1a1c' : '#cf5a30').translate(0,.004,.034))
  const wing = sheer(patterned(new THREE.ShapeGeometry(new THREE.Shape([[0,0],[.03,.02],[.13,.012],[.15,-.02],[.1,-.045],[.03,-.03]].map(p => new THREE.Vector2(...p)))).rotateX(-Math.PI/2),() => '#d8cfc4'))
  const shells = [shell,mirrored(shell)], panes = [wing,mirrored(wing)]
  // Not the coral ones, nor any that a rock stands on or in front of: nobody
  // would see them there.
  const clear = (x, z) => obstacles.every(rock => rock.gap(x,z) > -.55)
  const tall = flowers.filter(f => f.length > .56 && f.color !== '#e98e6c' && clear(f.x,f.z) && clear(f.x+.35,f.z+1.1))
  const height0 = new THREE.Vector3(), push = new THREE.Vector3()
  const pick = (from, near, far) => {
    let best = null
    for (let i = 0; i < 40; i++) {
      const f = tall[Math.floor(Math.random()*tall.length)], d = flat(f,from.x,from.z)
      if (d > near && d < far && f.health > .9 && !life.holder(f)) { best = f; break }
    }
    return best
  }
  const all = Array.from({length:coarse ? 2 : 3},(_,n) => {
    const root = new THREE.Group(), body = zoo.part(shield)
    root.add(body)
    const cases = [1,-1].map(side => { const hinge = new THREE.Group(), part = zoo.part(shells[side > 0 ? 0 : 1]); hinge.position.set(0,.004,-.03); hinge.add(part); root.add(hinge); return hinge })
    const wings = [1,-1].map(side => { const hinge = new THREE.Group(), part = zoo.part(panes[side > 0 ? 0 : 1]); hinge.position.set(side*.012,.03,-.012); hinge.add(part); root.add(hinge); return {hinge,part} })
    zoo.add(root)
    const flower = pick({x:n*6,z:4},0,12) ?? tall[n]
    const bug = {root,cases,wings,flower,state:'climb',up:between(.2,.7),round:between(0,6),open:0,spread:0,timer:between(2,7),velocity:new THREE.Vector3(),next:null,at:root.position,seed:between(0,9)}
    life.claim(flower,bug)
    life.add({kind:'ladybird',at:root.position,size:.05,get doing() { return bug.state },startled(from, force) { if (force > .35 && bug.state !== 'fly') bug.scared = force > .8 ? 2 : 1 }})
    return bug
  })
  const cold = () => life.now.night > .5 || life.now.dawn > .35 || life.weather.rain.value > .1
  function takeOff(bug) {
    bug.next = pick(bug.at,1.2,6) ?? pick(bug.at,0,30)
    if (!bug.next) return
    life.leave(bug.flower,bug)
    life.claim(bug.next,bug)
    // The stem springs back.
    bug.flower.nudge(between(-.9,.9),between(-.9,.9))
    bug.velocity.set(between(-.3,.3),.9,between(-.3,.3))
    bug.state = 'fly'
  }
  return {
    all,
    update(dt, time) {
      for (const bug of all) {
        const {root,at,flower} = bug, seen = flat(robot.at,at.x,at.z) < 13
        root.visible = seen
        // Left behind, it turns up again near by, out of sight.
        if (!seen) {
          if (Math.random() < dt*.2) { const f = pick(robot.at,9.5,12.5); if (f) { life.leave(bug.state === 'fly' ? bug.next : flower,bug); life.claim(f,bug); bug.flower = f; bug.state = 'climb'; bug.up = .3; f.top(at) } }
          continue
        }
        bug.timer -= dt
        let open = 0, spread = 0
        if (bug.state === 'fly') {
          open = spread = 1
          bug.next.top(push).sub(at)
          push.y += .07+Math.min(.7,Math.hypot(push.x,push.z)*.35)
          const d = push.length()
          if (d < .1) { bug.flower = bug.next; bug.state = 'top'; bug.up = 1; bug.timer = between(2,5); bug.flower.nudge(bug.velocity.x*1.2,bug.velocity.z*1.2) }
          else {
            // Heavy for its wings: it wallows.
            push.multiplyScalar(Math.min(1.5,.5+d*1.4)/d)
            push.x += .45*Math.sin(time*3.1+bug.seed); push.y += .3*Math.sin(time*4.7+bug.seed); push.z += .45*Math.cos(time*2.7+bug.seed)
            push.addScaledVector(wind.direction,wind.at(at)*3)
            bug.velocity.lerp(push,1-Math.exp(-4*dt))
            at.addScaledVector(bug.velocity,dt)
            root.rotation.set(.35,Math.atan2(-bug.velocity.x,-bug.velocity.z),.15*Math.sin(time*3.1),'YXZ')
          }
        } else {
          for (const foot of robot.feet) if (flat(foot,flower.x,flower.z) < .55 && robot.pace > .4) bug.scared = 1
          if (flower.health < .8) bug.scared = 2
          const chill = cold()
          if (bug.state === 'climb') {
            // Up, with rests, winding a little round the stem.
            const goal = chill ? .62 : 1, going = Math.sin(time*1.3+bug.seed*3) > -.45 ? 1 : 0
            bug.up += clamp(goal-bug.up,-dt*.12,dt*.24)*going
            bug.round += dt*.35*going
            if (bug.up > .985 && !chill) { bug.state = 'top'; bug.timer = between(1.5,4) }
          } else {
            bug.round += dt*(bug.state === 'top' ? .9*Math.max(0,Math.sin(time*.9+bug.seed)) : 0)
            if (bug.state === 'top' && bug.timer < 0) { bug.state = 'ready'; bug.timer = .95 }
            if (bug.state === 'ready') {
              // Cases up, wings unfolded, a moment to be sure, and off. If it is
              // too cold for that it thinks again and folds them away.
              open = 1
              spread = bug.timer < .6 ? 1 : 0
              if (bug.timer < 0) { if (chill) { bug.state = 'climb'; bug.up = .97 } else takeOff(bug) }
            }
          }
          if (bug.scared) {
            if (bug.scared > 1 && !chill) { takeOff(bug); bug.open = bug.spread = .7 }
            else if (bug.state !== 'ready') { bug.state = 'ready'; bug.timer = .5 }
            bug.scared = 0
          }
          if (bug.state !== 'fly') {
            flower.top(push)
            const c = Math.sin(bug.round), s = Math.cos(bug.round), u = bug.up, on = smoothstep(u,.9,1)
            const y0 = height0.set(flower.x,flower.y,flower.z)
            at.lerpVectors(y0,push,Math.min(u,1))
            at.x += c*lerp(.03,.045,on); at.z += s*lerp(.03,.045,on); at.y += on*.086
            // Nose up on the stem, level on the bloom.
            root.rotation.set(lerp(1.45,-.12,on),bug.round+lerp(0,Math.PI/2,on),0,'YXZ')
          }
        }
        bug.open += (open-bug.open)*(1-Math.exp(-13*dt))
        bug.spread += (spread-bug.spread)*(1-Math.exp(-11*dt))
        bug.cases.forEach((hinge,i) => { const s = i ? 1 : -1; hinge.rotation.set(.75*bug.open,s*-.95*bug.open,s*.35*bug.open) })
        const beat = bug.state === 'fly' ? Math.sin(time*82+bug.seed)*.85 : 0
        bug.wings.forEach(({hinge,part},i) => { const s = i ? -1 : 1; hinge.rotation.set(0,s*(-1.25+1.25*bug.spread),s*(.15*bug.spread+beat)); part.visible = bug.open > .25; hinge.scale.setScalar(.35+.65*bug.spread) })
      }
    }
  }
}

/*
 * Pill bugs under a stone by the trail. They keep to whichever side is in the
 * shade, so they go round it with the day, and shut into a ball when touched.
 */
function pillbugs({zoo, flora, life, robot, sky, trail}) {
  const stone = {x:path(-1.5)+.85,z:-1.5,r:.3}
  stone.y = height(stone.x,stone.z)
  flora?.add(gathered([
    {geometry:slab(stone.r,.17,7).translate(0,.1,0),color:'#8f8a88'},
    {geometry:slab(.13,.1,6).translate(-.33,.02,.2),color:'#a39a8d'}
  ]),{x:stone.x,z:stone.z,spin:.5,tilt:.07})
  const plates = 9, long = .185, gap = long/plates
  const girth = Array.from({length:plates},(_,i) => .052*Math.sin((i+1.1)/(plates+1.2)*Math.PI)**.45)
  const arch = (r, i) =>  patterned(new THREE.CylinderGeometry(r*1.02,r*.9,gap*1.35,7,1,true,Math.PI/2,Math.PI).rotateX(-Math.PI/2).rotateZ(Math.PI),(x,y) => i%2 ? y > r*.6 ? '#7d7a86' : '#5b5964' : y > r*.6 ? '#8d8a94' : '#66636f')
  const shapes = girth.map(arch)
  // Closed at both ends, or it would be a tunnel.
  const cap = patterned(gem(.034,.03,.014),() => '#4b4954')
  const walkers = [0,1].map(odd => {
    const parts = []
    for (let i = 0; i < 7; i++) for (const side of [-1,1]) if ((i+(side > 0 ? 1 : 0))%2 === odd) parts.push({geometry:sliver([[side*.034,.022,(i-3)*.02],[side*.058,.001,(i-3)*.021]],.0045),color:'#b9ab98'})
    return gathered(parts)
  })
  const feelers = gathered([-1,1].map(side => ({geometry:sliver([[side*.012,.02,-.085],[side*.034,.03,-.112],[side*.046,.012,-.13]],.0035),color:'#6d6875'})))
  const axis = new THREE.Vector3(), turn = new THREE.Quaternion(), upright = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0)
  const all = Array.from({length:3},(_,n) => {
    const root = new THREE.Group(), ball = new THREE.Group(), legs = walkers.map(shape => zoo.part(shape)), horns = zoo.part(feelers)
    const segments = shapes.map(shape => { const part = zoo.part(shape); ball.add(part); return part })
    const ends = [zoo.part(cap),zoo.part(cap)]
    ball.add(...ends)
    root.add(ball,...legs,horns)
    zoo.add(root)
    const a = n*2.1, bug = {root,ball,legs,horns,segments,ends,at:root.position,turn:between(-3,3),curl:0,shut:0,vx:0,vz:0,beat:between(0,9),home:between(-.6,.6),goal:{x:stone.x,z:stone.z},timer:0,pace:between(.1,.14),calm:0}
    bug.at.set(stone.x+Math.sin(a)*.55,0,stone.z+Math.cos(a)*.55)
    life.add({kind:'pillbug',at:bug.at,size:.08,get doing() { return bug.shut > 0 ? 'rolled up' : 'walking' },startled(from, force) { if (force > .3) shut(bug,from,force) }})
    return bug
  })
  function shut(bug, from, force) {
    if (bug.shut <= 0) {
      const dx = bug.at.x-from.x, dz = bug.at.z-from.z, l = Math.hypot(dx,dz) || 1
      bug.vx = dx/l*.55*Math.min(1,force); bug.vz = dz/l*.55*Math.min(1,force)
    }
    bug.shut = between(2.5,4.5)
  }
  return {
    all, stone, shut,
    update(dt, time) {
      const near = flat(robot.at,stone.x,stone.z) < 13
      for (const bug of all) bug.root.visible = near
      if (!near) return
      // Away from the sun, by day; anywhere it likes after dark or in the wet.
      const {x:sx,z:sz} = sky.toSun.value, shade = Math.atan2(-sx,-sz), free = Math.max(life.now.night,life.weather.wet.value) > .5
      for (const bug of all) {
        const {at} = bug
        for (const foot of robot.feet) if (flat(foot,at.x,at.z) < .42 && foot.y-height(foot.x,foot.z) < .35) shut(bug,foot,.8)
        const e = .08, gx = (height(at.x+e,at.z)-height(at.x-e,at.z))/(2*e), gz = (height(at.x,at.z+e)-height(at.x,at.z-e))/(2*e)
        bug.shut -= dt
        const curling = bug.shut > 0
        bug.curl += clamp((curling ? 1 : 0)-bug.curl,-dt*1.3,dt*5.5)
        let speed = 0
        if (curling && bug.curl > .8) {
          // A ball goes the way balls go: on, and down, and slower.
          bug.vx = (bug.vx-gx*3.2*dt)*Math.exp(-1.5*dt)
          bug.vz = (bug.vz-gz*3.2*dt)*Math.exp(-1.5*dt)
          // The litter stops it in the end.
          if (Math.hypot(bug.vx,bug.vz) < .035) bug.vx = bug.vz = 0
          const out = flat(at,stone.x,stone.z)
          if (out < stone.r+.08) { bug.vx += (at.x-stone.x)/out*dt*3; bug.vz += (at.z-stone.z)/out*dt*3 }
          at.x += bug.vx*dt; at.z += bug.vz*dt
          const v = Math.hypot(bug.vx,bug.vz)
          if (v > .001) bug.ball.quaternion.premultiply(turn.setFromAxisAngle(axis.set(bug.vz/v,0,-bug.vx/v),v*dt/.065))
        } else if (bug.curl < .1) {
          bug.timer -= dt
          if (bug.timer < 0) {
            bug.timer = between(3,8)
            const a = free ? between(-3.1,3.1) : shade+bug.home+between(-.5,.5), r = stone.r+between(.1,free ? .9 : .42)
            bug.goal.x = stone.x+Math.sin(a)*r; bug.goal.z = stone.z+Math.cos(a)*r
          }
          let dx = bug.goal.x-at.x, dz = bug.goal.z-at.z
          const d = Math.hypot(dx,dz), rx = at.x-stone.x, rz = at.z-stone.z, r = Math.hypot(rx,rz)
          if (d > .05) {
            // Round the stone, not through it, and round each other.
            const crowd = smoothstep(stone.r+.22-r,0,.16)*1.3, hand = Math.sign(rx*dz-rz*dx) || 1
            dx = dx/d+(rx/r-rz/r*hand)*crowd; dz = dz/d+(rz/r+rx/r*hand)*crowd
            for (const other of all) if (other !== bug) { const q = flat(at,other.at.x,other.at.z); if (q < .2) { dx += (at.x-other.at.x)/q*1.2; dz += (at.z-other.at.z)/q*1.2 } }
            bug.turn += clamp(wrap(Math.atan2(-dx,-dz)-bug.turn),-2.6*dt,2.6*dt)
            speed = bug.pace*(Math.sin(time*.8+bug.home*9) > -.7 ? 1 : .1)
            at.x -= Math.sin(bug.turn)*speed*dt; at.z -= Math.cos(bug.turn)*speed*dt
            if (Math.random() < dt*.5) trail?.walk(at.x,at.z,.0015)
          }
        }
        const c = smoothstep(bug.curl,0,1)
        at.y = height(at.x,at.z)
        bug.root.rotation.set(-Math.atan(-Math.sin(bug.turn)*gx-Math.cos(bug.turn)*gz)*-1,bug.turn,0,'YXZ')
        // Uncurling, it finds its feet again.
        if (!curling || bug.curl < .8) bug.ball.quaternion.slerp(upright,1-Math.exp(-6*dt))
        else if (bug.root.rotation.y) { bug.root.rotation.set(0,0,0) }
        // Shut, the plates draw together inside and fan out to meet outside.
        const drawn = 1-.6*c, bend = Math.max(.001,c*2*Math.PI*.95/(long*drawn)), radius = 1/bend
        bug.ball.position.y = lerp(.012,.055,c)
        const place = (part, s) => { const a = s*drawn*bend; part.position.set(0,-(1-Math.cos(a))*radius+radius*smoothstep(c,.3,1),Math.sin(a)*radius); part.rotation.x = a }
        bug.segments.forEach((part,i) => { place(part,(i-(plates-1)/2)*gap); const full = lerp(1,.054/girth[i],c); part.scale.set(full,full,1+c) })
        bug.ends.forEach((part,i) => {
          // Head and tail tuck in and close the sides.
          const s = i ? 1 : -1
          place(part,s*long*.47)
          part.position.lerp(axis.set(s*.03,0,0),c)
          part.rotation.set(part.rotation.x*(1-c),c*Math.PI/2,0)
          part.scale.set(1+.15*c,1+.3*c,1)
        })
        bug.beat += speed*dt*170
        bug.legs.forEach((part,i) => { part.visible = c < .5; part.rotation.y = .1*Math.sin(bug.beat+i*Math.PI); part.position.y = .004*Math.max(0,Math.cos(bug.beat+i*Math.PI)) })
        bug.horns.visible = c < .5
        bug.horns.rotation.y = .16*Math.sin(time*5+bug.home*9)
      }
    }
  }
}

/* The smallest animals. Each keeps to its own few feet of ground. */
export function crawlers(world) {
  const kinds = {ants:ants(world), snail:snail(world), ladybirds:ladybirds(world), pillbugs:pillbugs(world)}
  const all = Object.values(kinds)
  return {...kinds, update(dt, time) { for (const kind of all) kind.update(dt,time) }}
}
