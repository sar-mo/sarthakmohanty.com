import * as THREE from 'three'
import { between, wrap } from '../sums.js'
import { height, path } from '../world/terrain.js'
import { picture } from '../drawing/picture.js'
import { roomAt } from '../world/solids.js'
import { gathered } from '../plants/flora.js'
import { patterned, sheer } from './pieces.js'
import { antShape, ladybirdShapes, pillbugShapes } from './tinyshapes.js'
import { solid } from '../drawing/stencil.js'
import { antNodes } from '../nodes/crawlers.js'

const {clamp, smoothstep, lerp} = THREE.MathUtils
const flat = (a, x, z) => Math.hypot(a.x-x,a.z-z)
const slab = (r, tall, sides) => new THREE.CylinderGeometry(r*.86,r,tall,sides).toNonIndexed()
/*
 * One colony, by the trail. Something falls; a scout happens on it, runs home,
 * and brings the others. They carry it off in bits, and the last of it together.
 */
function ants({scene, zoo, flora, life, robot, coarse, trail}) {
  const many = coarse ? 16 : 24, scouts = 4, big = 1.4
  const nest = {x:path(1.7)-.82,z:1.7}, larder = {x:path(4.35)+.42,z:4.35}
  nest.y = height(nest.x,nest.z)
  const soil = gathered([
    {geometry:new THREE.CylinderGeometry(.055,.24,.1,9,1,true).translate(0,.04,0),color:'#8a6646'},
    {geometry:new THREE.CylinderGeometry(.055,.03,.05,7,1,true).translate(0,.065,0),color:'#4d3626'},
    {geometry:new THREE.CircleGeometry(.05,7).rotateX(-Math.PI/2).translate(0,.05,0),color:'#1f1612'}
  ])
  flora.add(soil,{x:nest.x,z:nest.z,spin:.4})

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
  flora.add(gathered([{geometry:slab(step.r,step.tall*2,7),color:'#a39c92'}]),{x:step.x,z:step.z,spin:.8})
  const ground = (x, z) => height(x,z)+Math.max(step.tall*smoothstep(step.r+.03-flat(step,x,z),0,.05),.085*smoothstep(.24-flat(nest,x,z),0,.18))

  const shape = antShape()
  const gait = new THREE.InstancedBufferAttribute(new Float32Array(many*3),3).setUsage(THREE.DynamicDrawUsage)
  shape.setAttribute('gait',gait)
  const material = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.6,side:THREE.DoubleSide,...solid})
  const mesh = new THREE.InstancedMesh(shape,antNodes(material),many)
  mesh.receiveShadow = true
  mesh.frustumCulled = false
  // All of them carry bits of the same thing.
  const tones = {petal:new THREE.Color('#e8857a'), leaf:new THREE.Color('#f0c795')}
  const dye = tone => { for (let i = 0; i < many; i++) mesh.setColorAt(i,tone); mesh.instanceColor.needsUpdate = true }
  dye(tones.petal)
  scene.add(mesh)

  const crew = Array.from({length:many},(_,i) => ({i, travel:0, x:nest.x, z:nest.z, turn:between(-3,3), s:0, way:1, lane:between(.025,.085), pace:between(.23,.31), beat:between(0,6),
    load:0, feel:0, look:0, home:true, wait:between(0,3), lost:0, dash:0, greet:0, shy:between(0,3), roam:between(-3,3), scout:i < scouts}))
  // What they are after: petals and leaves that came down, or a beetle's shell.
  const bits = {
    petal:sheer(patterned(new THREE.CircleGeometry(.17,7).scale(.8,1.1,1).rotateX(-Math.PI/2),(x,y,z) => z > .05 ? '#f4c9a0' : '#e8857a')),
    leaf:sheer(patterned(new THREE.CircleGeometry(.17,6).scale(.62,1.25,1).rotateX(-Math.PI/2),x => x > 0 ? '#c9a24e' : '#b98a3c'))
  }
  // Cupped, so it stands off the ground.
  for (const shape of Object.values(bits)) {
    const at = shape.attributes.position
    for (let i = 0; i < at.count; i++) at.setY(i,.018+Math.hypot(at.getX(i),at.getZ(i))**2*1.9)
    shape.computeVertexNormals()
  }
  const prize = {root:new THREE.Group(), looks:{}, phase:'none', left:0, wait:4, x:0, z:0, fall:0, turn:0, s:1}
  for (const [name,shape] of Object.entries(bits)) {
    prize.looks[name] = zoo.part(shape)
    prize.root.add(prize.looks[name])
  }
  prize.root.visible = false
  zoo.add(prize.root)
  let known = 0, bother = 0, near = true, thinking = 0
  const shelter = () => life.weather.rain.value > .12 || life.weather.wet.value > .5 || life.now.night > .75

  // Whether there is anything to see of one, and what it does when it is spoken to.
  const about = ant => near && !ant.home && flat(ant,nest.x,nest.z) > .12
  const wonder = ant => {
    if (ant.home || ant.lost > 0) return 0
    ant.look = 1.7
    return ant.look
  }

  function drop() {
    const kind = Math.random() < .6 ? 'petal' : 'leaf'
    for (const [name,part] of Object.entries(prize.looks)) part.visible = name === kind
    Object.assign(prize,{phase:'falling',left:1,x:larder.x+between(-.08,.08),z:larder.z+between(-.08,.08),fall:2.6,turn:between(0,6),s:1})
    prize.root.visible = true
    prize.root.scale.setScalar(1)
    dye(tones[kind])
  }
  function scatter(x, z, reach) {
    for (const ant of crew) {
      if (ant.home || flat(ant,x,z) > reach) continue
      ant.lost = between(1.2,2.8)
      ant.roam = Math.atan2(ant.x-x,ant.z-z)+between(-.7,.7)
    }
    bother = 1
  }
  // All of them that are in the line of it, not only the few that are heard of.
  function dodge(beam) {
    for (const ant of crew) {
      const [along,aside] = beam.past(ant)
      if (ant.home || along < 0 || along > beam.length+.8 || Math.abs(aside) > 1.05) continue
      const side = Math.sign(aside) || 1, x = -beam.way.z*side, z = beam.way.x*side
      // Once it is on its way it keeps to that, unless he has swung round to the other side of it.
      if (!(ant.lost > 0 && ant.dash > 0 && Math.sin(ant.roam)*x+Math.cos(ant.roam)*z > 0)) ant.roam = Math.atan2(x,z)+between(-.3,.3)
      ant.lost = between(1.2,2.4); ant.dash = .25; ant.look = ant.greet = 0
    }
    bother = 1
  }
  function think(dt) {
    bother = Math.max(0,bother-dt*.5)
    // Round a foot, and round the robot when it has lain down here.
    for (const joint of line) {
      let want = 0
      for (const foot of robot.feet) {
        if (foot.up > .315) continue
        const dx = joint.x-foot.x, dz = joint.z-foot.z, along = dx*joint.nz-dz*joint.nx, over = dx*joint.nx+dz*joint.nz
        const room = Math.sqrt(Math.max(0,.4*.4-along*along))
        if (room > Math.abs(over+joint.off) || room > Math.abs(over)) want = over > 0 ? room-over : -room-over
      }
      joint.off += (want-joint.off)*(1-Math.exp(-(want ? 7 : .9)*dt))
    }
    for (let i = 1; i < joints-1; i++) line[i].off = lerp(line[i].off,(line[i-1].off+line[i+1].off)/2,.35)
    for (const foot of robot.feet) if (robot.pace > .25 && foot.up < .115 && flat(foot,(nest.x+larder.x)/2,(nest.z+larder.z)/2) < long/2+.6) scatter(foot.x,foot.z,.5)
    const bird = life.near(middle,2,['bird','duck'])
    if (bird && bird.at.y-height(bird.at.x,bird.at.z) < .25) scatter(bird.at.x,bird.at.z,.45)
    // Meeting head on, they stop and feel each other over, now and then.
    for (let i = 0; i < many; i++) for (let j = i+1; j < many; j++) {
      const a = crew[i], b = crew[j]
      if (a.home || b.home || a.way === b.way || a.shy > 0 || b.shy > 0 || a.lost > 0 || b.lost > 0 || flat(a,b.x,b.z) > .19) continue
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
      // Somebody large is there. It stops, turns, and holds its feelers up to it.
      ant.feel += ((ant.look > 0 ? 1 : ant.greet > 0 ? .4 : 0)-ant.feel)*(1-Math.exp(-9*dt))
      if ((ant.look -= dt) > 0) {
        ant.turn += wrap(Math.atan2(ant.x-robot.at.x,ant.z-robot.at.z)-ant.turn)*(1-Math.exp(-4*dt))
        ant.beat += dt*7
        continue
      }
      if (ant.greet > 0) { ant.greet -= dt; ant.beat += dt*4; continue }
      let tx, tz, quick = ant.pace*(1+.12*Math.sin(ant.beat*.13+ant.i))
      const mate = team && known > 0 && ant.i < 6 && !hidden
      if (ant.lost > 0) {
        ant.lost -= dt
        ant.dash -= dt
        ant.roam += between(-7,7)*dt*(ant.dash > 0 ? .3 : 1)
        tx = ant.x+Math.sin(ant.roam); tz = ant.z+Math.cos(ant.roam)
        quick = ant.dash > 0 ? 2.2 : quick*1.9
        if (ant.lost <= 0) ant.s = nearest(ant)
      } else if (mate) {
        // A place each round the edge, and all together.
        const a = ant.i/6*2*Math.PI+prize.turn, r = .125
        tx = prize.x+Math.sin(a)*r; tz = prize.z+Math.cos(a)*r
        const d = flat(ant,tx,tz)
        if (d < .04) {
          hands++
          ant.beat += dt*13
          ant.turn += wrap(Math.atan2(ant.x-prize.x,ant.z-prize.z)-ant.turn)*Math.min(1,9*dt)
          ant.x = tx; ant.z = tz
          continue
        }
        if (d > .4 && prize.phase === 'lifting') {
          ant.way = 1
          ant.s = Math.min(1,ant.s+quick*dt/long)
          const p = onLine(ant.s+.04,ant.lane)
          tx = p.x; tz = p.z
        } else quick *= 1.6
      } else if (known <= 0 && ant.scout && !hidden && ant.way > 0) {
        // Nobody knows anything yet: it casts about, this way and that.
        ant.out += dt
        ant.roam += Math.sin(ant.beat*.21+ant.i*2)*2.6*dt
        const pull = smoothstep(flat(ant,larder.x,larder.z),.35,2.6)
        ant.roam += wrap(Math.atan2(larder.x-ant.x,larder.z-ant.z)-ant.roam)*pull*1.1*dt
        tx = ant.x+Math.sin(ant.roam); tz = ant.z+Math.cos(ant.roam)
        if (prize.phase === 'lying' && flat(ant,prize.x,prize.z) < .22) {
          ant.way = -1
          ant.s = nearest(ant)
          ant.news = true
          ant.load = 1
          ant.shy = 9
        } else if (ant.out > 26) { ant.way = -1; ant.s = nearest(ant) }
      } else {
        if (hidden || known <= 0 && ant.way > 0) ant.way = -1
        // A scout with news runs.
        if (ant.news) quick *= 1.55
        ant.s += ant.way*quick*dt/long
        // The last bit leads in at the door. Each keeps to its own lane until then, or it would go round and round beside it.
        const p = ant.way < 0 && ant.s < .05 ? nest : onLine(ant.s+ant.way*.045,ant.lane*ant.way+.012*Math.sin(ant.beat*.17+ant.i*3))
        tx = p.x; tz = p.z
        if (ant.way > 0 && flat(ant,prize.x,prize.z) < .16 && prize.phase === 'lying') {
          ant.way = -1
          ant.load = 1
          ant.greet = between(.4,.9)
          prize.left -= .05
        } else if (ant.way > 0 && ant.s > 1.02) ant.way = -1
      }
      const dx = tx-ant.x, dz = tz-ant.z, off = wrap(Math.atan2(-dx,-dz)-ant.turn)
      ant.turn += off*(1-Math.exp(-(ant.dash > 0 ? 30 : 11)*dt))
      const s = quick*dt*(1-.6*smoothstep(Math.abs(off),.6,2))
      ant.x -= Math.sin(ant.turn)*s
      ant.z -= Math.cos(ant.turn)*s
      ant.beat += s*150
      // Count distance walked, including detours round a foot.
      ant.travel += s
      if (ant.travel >= .12) {
        ant.travel -= .12
        trail.walk(ant.x,ant.z,ant.load ? .00048 : .0003)
      }
      if (ant.way < 0 && flat(ant,nest.x,nest.z) < .05) {
        ant.home = true
        if (ant.news) {
          ant.news = false
          known = prize.phase === 'lying' ? 60 : 0
          if (known) crew.forEach((other,i) => { if (other.home) other.wait = i*.3+between(0,.25) })
        }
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
      if (prize.left <= 0) {
        prize.phase = 'none'
        prize.root.visible = false
        known = 0
        prize.wait = between(6,14)
        for (const ant of crew) if (!ant.home) { ant.way = -1; ant.s = nearest(ant) }
      }
      if (hidden && prize.phase === 'hauled' && gone > many-3) prize.phase = 'lying'
    }
  }
  function nearest(ant) {
    let best = 0, close = 9
    for (let i = 0; i < joints; i++) { const d = flat(line[i],ant.x,ant.z); if (d < close) { close = d; best = i } }
    return best/(joints-1)
  }
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(0,0,0,'YXZ'), at = new THREE.Vector3(), size = new THREE.Vector3()
  function draw() {
    for (const ant of crew) {
      const y = ground(ant.x,ant.z), c = Math.sin(ant.turn), s = Math.cos(ant.turn)
      // Nose up over the edge of the stone and down the far side.
      euler.set(ant.home ? 0 : clamp(Math.atan2(ground(ant.x-c*.04,ant.z-s*.04)-ground(ant.x+c*.04,ant.z+s*.04),.08),-.9,.9),ant.turn,0)
      size.setScalar(ant.home ? 0 : big*smoothstep(flat(ant,nest.x,nest.z),.0,.07))
      mesh.setMatrixAt(ant.i,matrix.compose(each[ant.i].at.set(ant.x,y,ant.z),turn.setFromEuler(euler),size))
      gait.array[ant.i*3] = ant.beat
      gait.array[ant.i*3+1] = ant.load
      gait.array[ant.i*3+2] = ant.feel
    }
    mesh.instanceMatrix.needsUpdate = gait.needsUpdate = true
  }
  // To everybody else the colony is whichever few of them are out and about.
  const middle = {x:(nest.x+larder.x)/2, z:(nest.z+larder.z)/2}
  const seen = Array.from({length:3},(_,i) => {
    const one = {ant:crew[i], at:new THREE.Vector3(middle.x,nest.y,middle.z)}
    life.add({kind:'ant', mind:crew, at:one.at, size:.18, get doing() { return prize.phase },
      get shown() { return about(one.ant) },
      reply:() => wonder(one.ant),
      dodge:(way, room, beam) => dodge(beam),
      startled(from, force, by) { if (force > .5) scatter(from.x,from.z,by === 'shot' ? 2.5 : .6+force*.4) }})
    return one
  })
  function follow() {
    for (const one of seen) {
      if (one.ant.home) one.ant = crew.find(ant => !ant.home && !seen.some(other => other.ant === ant)) ?? one.ant
      const {ant,at} = one
      if (!ant.home) at.set(ant.x,ground(ant.x,ant.z),ant.z)
    }
  }
  // But anybody may point at any of them.
  const each = crew.map(ant => ({kind:'ant', size:.25, at:new THREE.Vector3(),
    get shown() { return about(ant) },
    reply:() => wonder(ant),
    measure(tell) {
      const {position,limb} = shape.attributes
      mesh.getMatrixAt(ant.i,matrix)
      for (let i = 0; i < position.count; i++) if (limb.getY(i) < .5) tell(at.fromBufferAttribute(position,i).applyMatrix4(matrix))
    }
  }))
  return {
    crew, each, prize, nest, line, scatter,
    get known() { return known },
    update(dt) {
      near = picture.sees(middle)
      mesh.visible = near
      if ((thinking += dt) > .1) { think(thinking); if (!near) move(Math.min(.2,thinking)); follow(); thinking = 0 }
      if (!near) return
      move(dt)
      follow()
      draw()
    }
  }
}

/*
 * Ladybirds live on the flowers: up a stem, a good while in the sun on top of the bloom,
 * wings out, and across to another. They will not fly in the cold or the wet.
 */
function ladybirds({zoo, gauze, life, robot, flowers, wind, obstacles, coarse}) {
  const shapes = ladybirdShapes(), [hx,hy,hz] = shapes.hinge, big = 1.5
  // Not the coral ones, nor buds, nor any that a rock stands on or in front of: nobody
  // would see them there.
  const clear = (x, z) => roomAt(obstacles,x,z,.25)
  const tall = flowers.filter(f => f.length > .56 && f.open && f.color !== '#e98468' && clear(f.x,f.z) && clear(f.x+.35,f.z+1.1))
  const push = new THREE.Vector3(), root0 = new THREE.Vector3(), up = new THREE.Vector3(), ahead = new THREE.Vector3(), side = new THREE.Vector3()
  const basis = new THREE.Matrix4(), way = new THREE.Quaternion(), euler = new THREE.Euler(0,0,0,'YXZ')
  // Of the first few that will do, the one nearest to whoever might see it there.
  const pick = (from, near, far) => {
    let best = null, least = Infinity
    for (let i = 0, fit = 0; i < 40 && fit < 4; i++) {
      const f = tall[Math.floor(Math.random()*tall.length)], d = flat(f,from.x,from.z), away = flat(robot.at,f.x,f.z)
      if (d < near || d > far || f.health < .9 || life.holder(f)) continue
      fit++
      if (away > 1.5 && away < least) { least = away; best = f }
    }
    return best
  }
  const all = Array.from({length:coarse ? 3 : 4},(_,n) => {
    const root = new THREE.Group()
    root.add(zoo.part(shapes.body))
    const cases = [0,1].map(i => {
      const hinge = zoo.part(shapes.shells[i])
      hinge.position.set(i ? -hx : hx,hy,hz)
      root.add(hinge)
      return hinge
    })
    const wings = [0,1].map(i => {
      const hinge = zoo.part(shapes.frame[i])
      hinge.position.set(i ? -.012 : .012,.041,-.02)
      root.add(hinge)
      return hinge
    })
    root.scale.setScalar(big)
    zoo.add(root)
    wings.forEach((hinge,i) => gauze.hang(root,hinge,shapes.clear[i],'#e6dcd0'))
    const flower = pick({x:n*5-4,z:4},0,9) ?? tall[n]
    const bug = {
      root,cases,wings,at:root.position,
      flower,next:null,state:n%2 ? 'climb' : 'top',up:n%2 ? .5 : 1,round:between(0,6),
      open:0,spread:0,timer:between(6,14),hop:0,rise:0,
      velocity:new THREE.Vector3(),slip:new THREE.Vector3(),seed:between(0,9)
    }
    life.claim(flower,bug)
    life.add({kind:'ladybird',at:root.position,size:.16,get doing() { return bug.state },
      get shown() { return root.visible },
      // Up a hand's breadth, once round, and down on the same flower.
      reply() { if (bug.state === 'fly' || bug.up < .8 || cold()) return 0; bug.state = 'hop'; bug.hop = 0; return 2 },
      // No time to open up properly: off the flower and away, cold or not.
      dodge(way) {
        if (bug.state !== 'fly') { takeOff(bug); bug.open = bug.spread = .7 }
        if (bug.state === 'fly') { bug.velocity.x = way.x*2.2; bug.velocity.z = way.z*2.2 }
      },
      startled(from, force) { if (force > .35 && bug.state !== 'fly') bug.scared = force > .8 ? 2 : 1 }})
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
        const {root,at,flower} = bug, seen = picture.sees(at)
        root.visible = seen
        // Left behind, it turns up again near by, out of sight.
        if (!seen) {
          if (flat(at,robot.at.x,robot.at.z) > 13 && Math.random() < dt*.2) {
            const f = pick(robot.at,9.5,12.5)
            if (f && !picture.sees(f)) {
              life.leave(bug.state === 'fly' ? bug.next : flower,bug)
              life.claim(f,bug)
              bug.flower = f
              bug.state = 'climb'
              bug.up = .3
              bug.rise = 0
              f.top(at)
            }
          }
          continue
        }
        bug.timer -= dt
        let open = 0, spread = 0
        if (bug.state === 'fly') {
          open = spread = 1
          bug.next.seat(push,up).sub(at)
          push.y += Math.min(.7,Math.hypot(push.x,push.z)*.35)
          const d = push.length()
          if (d < .1) {
            bug.slip.copy(push).negate()
            bug.flower = bug.next
            bug.state = 'top'
            bug.up = 1
            bug.round = Math.atan2(-bug.velocity.x,-bug.velocity.z)
            bug.timer = between(8,18)
            bug.flower.nudge(bug.velocity.x*1.2,bug.velocity.z*1.2)
          } else {
            // Heavy for its wings: it wallows.
            push.multiplyScalar(Math.min(1.5,.5+d*1.4)/d)
            push.x += .45*Math.sin(time*3.1+bug.seed)
            push.y += .3*Math.sin(time*4.7+bug.seed)
            push.z += .45*Math.cos(time*2.7+bug.seed)
            push.addScaledVector(wind.direction,wind.at(at)*3)
            bug.velocity.lerp(push,1-Math.exp(-4*dt))
            at.addScaledVector(bug.velocity,dt)
            root.quaternion.slerp(way.setFromEuler(euler.set(.35,Math.atan2(-bug.velocity.x,-bug.velocity.z),.15*Math.sin(time*3.1))),1-Math.exp(-14*dt))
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
            if (bug.up > .985 && !chill) { bug.state = 'top'; bug.timer = between(8,18) }
          } else if (bug.state === 'hop') {
            bug.hop += dt
            open = bug.hop < 1.6 ? 1 : 0
            spread = bug.hop > .25 && bug.hop < 1.6 ? 1 : 0
            bug.rise = .2*Math.sin(Math.PI*clamp((bug.hop-.45)/1.15,0,1))
            if (bug.rise > 0) bug.round += dt*5.4
            if (bug.hop > 2) { bug.state = 'top'; bug.timer = Math.max(bug.timer,4) }
          } else {
            bug.round += dt*(bug.state === 'top' ? .6*Math.max(0,Math.sin(time*.9+bug.seed)) : 0)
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
            else if (bug.state !== 'ready' && bug.state !== 'hop') { bug.state = 'ready'; bug.timer = .5 }
            bug.scared = 0
          }
          if (bug.state !== 'fly') {
            const c = Math.sin(bug.round), s = Math.cos(bug.round), on = smoothstep(bug.up,.86,1)
            // Out from the stem on the way up, and whichever way the bloom faces on top of it.
            // It goes up the stem from below the petals and comes over the edge of them.
            flower.seat(push,up)
            flower.top(ahead)
            at.lerpVectors(root0.set(flower.x,flower.y,flower.z),ahead,Math.min(1,bug.up*.94))
            at.x += c*(.02+.5*on*(1-on)); at.z += s*(.02+.5*on*(1-on))
            at.lerp(push,on)
            at.y += bug.rise
            at.add(bug.slip.multiplyScalar(Math.exp(-12*dt)))
            ahead.set(lerp(0,c,on),lerp(-1,0,on),lerp(0,s,on))
            up.lerp(side.set(c,0,s),1-on).normalize()
            side.crossVectors(up,ahead).normalize()
            ahead.crossVectors(side,up)
            root.quaternion.setFromRotationMatrix(basis.makeBasis(side,up,ahead))
          }
        }
        bug.open += (open-bug.open)*(1-Math.exp(-13*dt))
        bug.spread += (spread-bug.spread)*(1-Math.exp(-11*dt))
        bug.cases.forEach((hinge,i) => { const s = i ? 1 : -1; hinge.rotation.set(.75*bug.open,s*-.95*bug.open,s*.35*bug.open) })
        const beat = bug.state === 'fly' || bug.rise > .004 ? Math.sin(time*82+bug.seed)*.85 : 0
        bug.wings.forEach((hinge,i) => {
          const s = i ? -1 : 1
          hinge.rotation.set(0,s*(-1.25+1.25*bug.spread),s*(.15*bug.spread+beat))
          hinge.visible = bug.open > .25
          hinge.scale.setScalar(.35+.65*bug.spread)
        })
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
  flora.add(gathered([
    {geometry:slab(stone.r,.17,7).translate(0,.1,0),color:'#8f8a88'},
    {geometry:slab(.13,.1,6).translate(-.33,.02,.2),color:'#a39a8d'}
  ]),{x:stone.x,z:stone.z,spin:.5,tilt:.07})
  const plates = 9, long = .185, big = 1.06
  const {gap,girth,...shapes} = pillbugShapes(plates,long)
  const axis = new THREE.Vector3(), turn = new THREE.Quaternion(), upright = new THREE.Quaternion()
  const all = Array.from({length:3},(_,n) => {
    const root = new THREE.Group(), ball = new THREE.Group()
    const legs = shapes.legs.map(shape => zoo.part(shape)), horns = zoo.part(shapes.feelers)
    const segments = shapes.segments.map(shape => { const part = zoo.part(shape); ball.add(part); return part })
    const ends = [zoo.part(shapes.head),zoo.part(shapes.tail)]
    ball.add(...ends)
    root.add(ball,...legs,horns)
    root.scale.setScalar(big)
    zoo.add(root)
    const bug = {
      root,ball,legs,horns,segments,ends,at:root.position,
      turn:between(-3,3),curl:0,shut:0,vx:0,vz:0,beat:between(0,9),
      home:(n-1)*.95+between(-.2,.2),goal:{x:stone.x,z:stone.z},timer:0,pace:between(.1,.14)
    }
    const a = n*2.1
    bug.at.set(stone.x+Math.sin(a)*.55,0,stone.z+Math.cos(a)*.55)
    life.add({kind:'pillbug',at:bug.at,size:.22,
      get shown() { return root.visible },
      reply() { if (bug.shut > 0) return 0; bug.shut = 1.5; bug.vx = bug.vz = 0; return 2.6 },
      get doing() { return bug.shut > 0 ? 'rolled up' : 'walking' },
      // Shut, and off like a marble.
      dodge(way, room) {
        bug.shut = between(2.5,4.5); bug.curl = Math.max(bug.curl,.5)
        const hard = 1.2+1.6*room
        if (bug.vx*way.x+bug.vz*way.z < hard) { bug.vx = way.x*hard; bug.vz = way.z*hard }
      },
      startled(from, force) { if (force > .3) shut(bug,from,force) }})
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
      const near = picture.sees(stone)
      for (const bug of all) bug.root.visible = near
      if (!near) return
      // Away from the sun, by day; anywhere it likes after dark or in the wet.
      const {x:sx,z:sz} = sky.toSun.value, shade = Math.atan2(-sx,-sz), free = Math.max(life.now.night,life.weather.wet.value) > .5
      for (const bug of all) {
        const {at} = bug
        for (const foot of robot.feet) if (flat(foot,at.x,at.z) < .42 && foot.up < .165) shut(bug,foot,.8)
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
          if (out < stone.r+.1) { bug.vx += (at.x-stone.x)/out*dt*3; bug.vz += (at.z-stone.z)/out*dt*3 }
          at.x += bug.vx*dt; at.z += bug.vz*dt
          const v = Math.hypot(bug.vx,bug.vz)
          if (v > .001) bug.ball.quaternion.premultiply(turn.setFromAxisAngle(axis.set(bug.vz/v,0,-bug.vx/v),v*dt/(.065*big)))
        } else if (bug.curl < .1) {
          bug.timer -= dt
          if (bug.timer < 0) {
            bug.timer = between(3,8)
            const a = free ? between(-3.1,3.1) : shade+bug.home+between(-.5,.5), r = stone.r+between(.16,free ? 1 : .5)
            bug.goal.x = stone.x+Math.sin(a)*r; bug.goal.z = stone.z+Math.cos(a)*r
          }
          let dx = bug.goal.x-at.x, dz = bug.goal.z-at.z
          const d = Math.hypot(dx,dz), rx = at.x-stone.x, rz = at.z-stone.z, r = Math.hypot(rx,rz)
          if (d > .05) {
            // Round the stone, not through it, and round each other.
            const crowd = smoothstep(stone.r+.22-r,0,.16)*1.3, hand = Math.sign(rx*dz-rz*dx) || 1
            dx = dx/d+(rx/r-rz/r*hand)*crowd; dz = dz/d+(rz/r+rx/r*hand)*crowd
            for (const other of all) if (other !== bug) {
              const q = flat(at,other.at.x,other.at.z)
              if (q < .34) { dx += (at.x-other.at.x)/q*1.6; dz += (at.z-other.at.z)/q*1.6 }
            }
            bug.turn += clamp(wrap(Math.atan2(-dx,-dz)-bug.turn),-2.6*dt,2.6*dt)
            speed = bug.pace*(Math.sin(time*.8+bug.home*9) > -.7 ? 1 : .1)
            at.x -= Math.sin(bug.turn)*speed*dt; at.z -= Math.cos(bug.turn)*speed*dt
            if (Math.random() < dt*.5) trail.walk(at.x,at.z,.0015)
          }
        }
        const c = smoothstep(bug.curl,0,1)
        at.y = height(at.x,at.z)
        bug.root.rotation.set(-Math.atan(Math.sin(bug.turn)*gx+Math.cos(bug.turn)*gz),bug.turn,0,'YXZ')
        // Uncurling, it finds its feet again.
        if (!curling || bug.curl < .8) bug.ball.quaternion.slerp(upright,1-Math.exp(-6*dt))
        else bug.root.rotation.set(0,0,0)
        // Shut, the plates draw together inside and fan out to meet outside.
        const drawn = 1-.6*c, bend = Math.max(.001,c*2*Math.PI*1.03/(long*drawn)), radius = 1/bend
        bug.ball.position.y = lerp(.012,.055,c)
        const place = (part, s) => {
          const a = s*drawn*bend
          part.position.set(0,-(1-Math.cos(a))*radius+radius*smoothstep(c,.3,1),Math.sin(a)*radius)
          part.rotation.x = a
        }
        bug.segments.forEach((part,i) => {
          place(part,(i-(plates-1)/2)*gap)
          const full = lerp(1,.054/girth[i],c)
          part.scale.set(full,full,1+c)
        })
        bug.ends.forEach((part,i) => {
          // Head and tail tuck in, close the sides and fill the middle.
          const s = i ? 1 : -1
          place(part,s*long*.5)
          part.position.lerp(axis.set(s*.03,0,0),c)
          part.rotation.set(part.rotation.x*(1-c),c*Math.PI/2,0)
          part.scale.set(1+.5*c,1+.7*c,1+1.2*c)
        })
        bug.beat += speed*dt*170
        bug.legs.forEach((part,i) => {
          part.visible = c < .5
          part.rotation.y = .1*Math.sin(bug.beat+i*Math.PI)
          part.position.y = .004*Math.max(0,Math.cos(bug.beat+i*Math.PI))
        })
        bug.horns.visible = c < .5
        bug.horns.rotation.y = .16*Math.sin(time*5+bug.home*9)
      }
    }
  }
}

/* The smallest animals. Each keeps to its own few feet of ground. */
export function crawlers(world) {
  const kinds = {ants:ants(world), ladybirds:ladybirds(world), pillbugs:pillbugs(world)}
  const all = Object.values(kinds)
  return {...kinds, update(dt, time) { for (const kind of all) kind.update(dt,time) }}
}
