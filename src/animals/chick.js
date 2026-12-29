import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { blades, skin } from './finch.js'

/*
 * What is in the nest: an egg, and then whoever was in the egg. Once it has begun to
 * hatch it goes on by itself, whether anyone stays to watch or not, and from
 * wherever it has got to it always finds its own way back.
 */
const {clamp, lerp, smoothstep} = THREE.MathUtils
const between = (a, b) => a+Math.random()*(b-a)
const chance = p => Math.random() < p
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a))
const size = 3.4
const front = .32
const down = '#ffd765', pale = '#fff2bd', gold = '#f0a92c', yolk = '#ff9a2e', gape = '#ff5f55'
// It lives in the shade, and has to be seen there.
const glow = geometry => { const {array} = geometry.attributes.color; for (let i = 0; i < array.length; i++) array[i] *= 1.5; return geometry }

// Half an egg, standing on end, torn off in points round the middle.
const long = .062, wide = .047, sides = 10
function half(sign) {
  const position = [], color = [], tone = new THREE.Color()
  let seed = 11
  const dice = () => (seed = seed*16807%2147483647)/2147483647
  const point = (i, j, k = 1) => {
    // Up from the tear to the end of it. Every other point of the tear stands higher.
    const a = j/sides*2*Math.PI, up = i === 0 ? (j%2 ? .3 : -.12) : [0,.62,.9,1][i]*sign
    const r = Math.sqrt(Math.max(0,1-up*up))*(1-.13*up)
    return [Math.sin(a)*r*wide*k,up*long*k,Math.cos(a)*r*wide*k]
  }
  const face = (paint, a, b, c) => { tone.set(paint); for (const p of sign > 0 ? [a,b,c] : [a,c,b]) { position.push(...p); color.push(tone.r,tone.g,tone.b) } }
  for (let i = 0; i < 3; i++) for (let j = 0; j < sides; j++) {
    const paint = () => dice() < .1 ? '#9fd0cb' : '#d3f3ee'
    face(paint(),point(i,j),point(i,j+1),point(i+1,j+1))
    if (i < 2) face(paint(),point(i,j),point(i+1,j+1),point(i+1,j))
    // The inside of the shell, a little smaller.
    face('#fff6e4',point(i,j+1,.93),point(i,j,.93),point(i+1,j+1,.93))
    if (i < 2) face('#f4e6cd',point(i+1,j+1,.93),point(i,j,.93),point(i+1,j,.93))
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  return glow(geometry)
}

function model(zoo) {
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group()
  root.rotation.order = body.rotation.order = neck.rotation.order = 'YXZ'
  const trunk = zoo.part(glow(skin([[-.066,.05,0,0],[-.052,.048,.034,.03],[-.014,.044,.06,.052],[.024,.044,.058,.052],[.05,.05,.03,.03],[.06,.054,0,0]],8,
    (x,y,z) => z > .02 && y < .06 ? pale : down)))
  // Most of it is head.
  const head = zoo.part(glow(skin([[-.058,.036,0,0],[-.044,.037,.038,.038],[-.006,.04,.062,.056],[.03,.038,.053,.049],[.05,.034,.024,.026],[.054,.032,0,0]],9,down)))
  // Its eyes are too big for it, and so is its mouth.
  const eyes = zoo.part(blades([-1,1].flatMap(s => [
    ['#1e1820',[s*.0625,.054,.004],[s*.055,.06,.032],[s*.047,.05,.046],[s*.048,.028,.046],[s*.058,.022,.028],[s*.0635,.034,.006]],
    ['#ffffff',[s*.0615,.056,.018],[s*.0555,.057,.034],[s*.0575,.045,.03]],
    ['#ff9f7a',[s*.0585,.02,.02],[s*.05,.02,.041],[s*.049,.008,.036],[s*.056,.008,.018]]
  ])))
  const tuft = zoo.part(blades([[-.6,.04,-.01],[.1,.052,.0],[.8,.036,-.014]].map(([lean,tall,back]) =>
    [gold,[-.01,.088,back],[.01,.088,back+.006],[lean*.03,.088+tall*.75,back-.02]])))
  const bill = side => skin([[0,0,.022,.01],[.02,side*.001,.016,.008],[.04,-side*.004,0,0]],4,yolk)
  const upper = zoo.part(bill(1)), lower = zoo.part(bill(-1)), throat = zoo.part(skin([[0,0,0,0],[.002,0,.017,.013],[.016,0,.008,.005],[.02,0,0,0]],5,gape))
  for (const part of [upper,lower,throat]) part.position.set(0,.026,.047)
  const wing = blades([[gold,[0,.012,.02],[.012,-.022,.012],[.006,-.03,-.022],[0,.006,-.026]],[down,[.006,-.03,-.022],[.012,-.022,.012],[.01,-.04,-.006]]])
  const wings = [-1,1].map(side => {
    const part = zoo.part(wing)
    part.position.set(side*.055,.062,.002)
    part.scale.x = side
    part.rotation.order = 'YXZ'
    body.add(part)
    return part
  })
  const foot = blades([['#e59a4b',[-.004,.03,0],[.004,.03,0],[.004,.0,.004],[-.004,0,.004]],['#e59a4b',[-.014,.001,.026],[.014,.001,.026],[0,.003,-.004]]])
  const feet = [-1,1].map(side => { const part = zoo.part(foot); part.position.set(side*.022,0,.004); root.add(part); return part })
  neck.position.set(0,.078,.026)
  neck.add(head,eyes,tuft,upper,lower,throat)
  body.add(trunk,neck)
  root.add(body)
  root.scale.setScalar(size)
  zoo.add(root)
  return {root,body,neck,eyes,tuft,upper,lower,throat,wings,feet}
}

const calm = {turn:0, nod:0, tilt:0, beak:0, open:0, pitch:0, roll:0, squash:0, rise:0, blink:0, fluff:0}
const quick = {turn:15, nod:15, tilt:13, beak:26, open:20, pitch:14, roll:14, squash:18, rise:11, blink:30, fluff:5}

export function chick({zoo, home, life, robot, sparks, sky, parents, say:voice}) {
  const egg = new THREE.Group(), top = zoo.part(half(1)), bottom = zoo.part(half(-1))
  const dark = zoo.part(skin([[-.05,0,0,0],[-.03,0,.03,.03],[0,0,.0385,.0385],[.03,0,.03,.03],[.05,0,0,0]],8,'#4d3a3c'))
  dark.rotation.x = -Math.PI/2
  egg.add(top,bottom,dark)
  egg.rotation.order = 'YXZ'
  egg.scale.setScalar(size*1.12)
  zoo.add(egg)
  const it = model(zoo), {root} = it
  root.visible = false
  const now = {...calm}, goal = {...calm}
  const at = root.position, eye = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3(), spot = new THREE.Vector3(), tint = new THREE.Color()
  const lid = {on:false, age:0, at:new THREE.Vector3(), speed:new THREE.Vector3(), spin:new THREE.Vector3()}
  let yaw = front, face = front, phase = 'egg', doing = null, time = 0, grown = 0, aboard = null, scared = 0, out = 0, eager = 0, hop = 0, fall = 0
  const ask = changes => Object.assign(goal,calm,changes)
  const toward = point => Math.atan2(point.x-at.x,point.z-at.z)
  const say = (what, force = 1) => voice?.tiny(what,at,force)
  // Where it sits, and how high: the bed gets thicker as the nest does.
  const bed = target => target.copy(home.at).add(spot.set(0,home.bed+.012,0))
  function* rest(seconds, act) { for (let t = 0; t < seconds;) { act?.(t/seconds,t); t += yield } }
  const crumbs = (point, n, up = 1.3) => {
    tint.copy(sky.direct.value).multiplyScalar(.3).add(sky.ambient.value).multiplyScalar(1.25)
    for (let i = 0; i < n; i++) { const a = between(0,6.3), p = between(.25,.9); sparks.droplet(point.x,point.y,point.z,Math.cos(a)*p,between(.4,up),Math.sin(a)*p,tint.clone(),.9,between(.025,.045)) }
  }
  const middle = target => egg.localToWorld(target.set(0,.01,0))

  /* ---- Getting out ---- */
  function* hatching() {
    phase = 'stirring'
    // It rocks, stops as if it had been overheard, and rocks harder.
    for (const [seconds,force] of [[.5,.16],[.75,.3]]) {
      say('tap',force*2)
      yield* rest(seconds,k => { egg.rotation.z = lean+force*Math.sin(k*18)*(1-k); jog.x = .02*force*Math.sin(k*18+1) })
      egg.rotation.z = lean
      yield* rest(.5)
    }
    phase = 'cracking'
    for (const gap of [.004,.009,.015]) {
      say('crack',.6+gap*30)
      crumbs(middle(spot),5)
      yield* rest(.12,k => { top.position.y = gap*k; egg.rotation.z = lean+.12*Math.sin(k*9); jog.y = .018*Math.sin(k*3.1) })
      egg.rotation.z = lean
      yield* rest(.36)
    }
    phase = 'pushing'
    // The lid goes up, thinks better of it, and up again with two eyes under it.
    root.visible = true
    it.feet.forEach(foot => { foot.visible = false })
    dark.visible = false
    yaw = face = front-.35
    ask({squash:.5, nod:-.1})
    const lift = k => { top.position.y = .015+.062*k; top.rotation.z = -.22*k; rising = -.16+.12*k }
    say('tap',.8)
    yield* rest(.3,k => lift(.55*smoothstep(k,0,1)))
    yield* rest(.4)
    yield* rest(.16,k => lift(.55*(1-k)))
    yield* rest(.45)
    say('crack',1.2)
    crumbs(middle(spot),12,1.9)
    home.press(.8)
    ask({nod:-.05})
    yield* rest(.2,k => { lift(.55*k+.62*k*k); top.rotation.z = -.2*k })
    // Out, with the lid for a hat.
    hatted = true
    phase = 'out'
    grown = 0
    say('peep',1)
    yield* rest(.55)
    goal.blink = 1
    yield* rest(.12)
    goal.blink = 0
    yield* rest(.5)
  }
  const jog = new THREE.Vector3()
  let lean = .26, rising = 0, hatted = false
  // Off it slides, and away over the edge.
  function unhat(way = 1) {
    if (!hatted) return
    hatted = false
    top.updateWorldMatrix(true,false)
    top.getWorldPosition(lid.at)
    top.getWorldQuaternion(turn)
    top.removeFromParent()
    top.position.copy(lid.at)
    top.quaternion.copy(turn)
    top.scale.setScalar(size*1.12)
    lid.on = true
    lid.age = 0
    lid.speed.set(-.75*way,1.5,.55)
    lid.spin.set(5,1,6*way)
  }
  const turn = new THREE.Quaternion()

  /* ---- Being in ---- */
  // Which parent is near enough to be asked for something, and awake.
  const parent = () => parents().find(b => !b.flying && b.place?.key === 'rim')
  const sitter = () => parents().some(b => !b.flying && b.place?.key === 'nest')
  function* passing() {
    for (;;) {
      if (sitter()) {
        // Under her, with only a head out.
        ask({squash:.35, fluff:.1, nod:.05, blink:life.now.night > .5 || life.weather.rain.value > .3 ? 1 : 0})
        yield* rest(between(.6,1.6)); if (chance(.4)) goal.turn = between(-.7,.7)
        yield* rest(between(.3,1))
        continue
      }
      const who = parent()
      if (who && eager > 0) {
        face = toward(who.at)
        ask({beak:1, nod:-.42, open:.5, rise:.02})
        say('beg',.7)
        yield* rest(.5,(k,t) => { goal.turn = .12*Math.sin(t*24); goal.open = .4+.25*Math.sin(t*46) })
        continue
      }
      if (life.now.night > .55 || life.weather.rain.value > .3) { ask({squash:.55, nod:.4, fluff:.12, blink:1}); yield* rest(1.2); continue }
      const near = Math.hypot(robot.at.x-at.x,robot.at.z-at.z) < 3.4
      if (near && chance(.6)) { face = toward(robot.at); ask({nod:.18, tilt:between(-.4,.4)}); yield* rest(between(.5,1.3)); continue }
      const pick = Math.random()
      if (pick < .3) { face = front+between(-1.3,1.3); ask({tilt:between(-.3,.3)}); yield* rest(between(.6,1.6)) }
      else if (pick < .45) { ask({}); say('peep',.6); goal.beak = .7; yield* rest(.13); goal.beak = 0; yield* rest(between(.5,1.5)) }
      else if (pick < .6) {
        // Wings: what are these for?
        ask({rise:.02})
        yield* rest(.9,(k,t) => { goal.open = .75+.25*Math.sin(t*40); goal.roll = .1*Math.sin(t*17) })
        ask({}); yield* rest(.6)
      } else if (pick < .75) { ask({nod:.35, turn:1.3, fluff:.08}); yield* rest(between(.6,1.2),(k,t) => { goal.nod = .35+.08*Math.sin(t*26) }) }
      else { ask({blink:chance(.5) ? 1 : 0, squash:.25, nod:.2}); yield* rest(between(.8,2.2)) }
    }
  }
  function* cower() { ask({squash:.8, nod:.3, blink:1}); yield* rest(1.4); ask({squash:.4, turn:.6}); yield* rest(.5); goal.turn = -.6; yield* rest(.5) }
  const tricks = {
    // Whatever you do, it does.
    *tilt(way) { ask({tilt:.6*way, turn:-.1*way}); if (hatted) unhat(way); yield* rest(1.1) },
    *peep() { say('peep',1); ask({beak:.9, nod:-.2, rise:.02}); yield* rest(.16); ask({}); yield* rest(.12); say('peep',1); ask({beak:.9, nod:-.2, rise:.02}); yield* rest(.16); ask({}); yield* rest(.5) },
    *bounce() { fall = 1.5; ask({open:.8}); yield* rest(.32); ask({squash:.2}); yield* rest(.12) },
    // Higher than it meant to, and down on its behind with its feet in the air.
    *tumble() {
      fall = 2.2
      ask({open:1, beak:.4})
      yield* rest(.3)
      say('peep',.8)
      sat = true
      yield* rest(.9,(k,t) => { goal.pitch = -.95+.14*Math.sin(t*15)*(1-k); goal.roll = .2*Math.sin(t*8)*(1-k); goal.open = .5+.45*Math.sin(t*34); goal.squash = .15 })
      ask({pitch:-.8, blink:1})
      yield* rest(.3)
      sat = false
      face = front+.5
      home.press(.4)
      ask({rise:.03, open:.9, beak:.8, nod:-.2})
      say('peep',1.1)
      yield* rest(.35)
      // It shakes itself out, and nothing happened.
      yield* rest(.5,(k,t) => { ask({fluff:.16, tilt:.35*Math.sin(t*36)*(1-k)}) })
      ask({open:.1, tilt:.25})
      yield* rest(.7)
    },
    // Up on the edge. It is further than it looked from inside.
    *launch(land) {
      face = toward(robot.at)
      const edge = spot.set(Math.sin(face)*.41,home.rim-home.bed,Math.cos(face)*.41).clone()
      ask({open:.4})
      yield* rest(.3,k => { offset.copy(edge).multiplyScalar(k); offset.y += .1*Math.sin(k*Math.PI) })
      home.press(.5)
      ask({nod:.5, turn:.15})
      yield* rest(.65)
      ask({nod:-.1, rise:.02})
      yield* rest(.75,(k,t) => { goal.open = .7+.3*Math.sin(t*50); goal.pitch = -.12*k })
      ask({pitch:.35, squash:.4})
      yield* rest(.18)
      // Not so much flying as falling with a lot of effort.
      yield* flutter(land,.62,.34)
      aboard = land
      fall = -.6
      ask({squash:.4, open:.6})
      yield* rest(.2)
      say('peep',.9)
      face = front
      ask({rise:.015})
      yield* rest(.6)
      // It leans out over the edge to see who this is.
      ask({nod:.95, pitch:.35})
      yield* rest(1.2)
      ask({nod:.8, tilt:.4, pitch:.35})
      yield* rest(.8)
      ask({})
      phase = 'aboard'
      yield* rest(9)
    },
    *back() {
      leaving = true
      face = toward(home.at)
      ask({nod:-.2, rise:.02, open:.5})
      yield* rest(.3)
      say('peep',.9)
      yield* flutter(bed,.85,.5)
      land()
      yield* rest(.6)
    }
  }
  const offset = new THREE.Vector3()
  let sat = false, flying = false, still = false, leaving = false
  function land() { aboard = null; leaving = false; flying = false; offset.set(0,0,0); phase = 'out'; home.press(.7); face = toward(robot.at); ask({squash:.4}); fall = -.4 }
  function* flutter(goalAt, seconds, rise) {
    from.copy(at)
    flying = true
    aboard = null
    say('flap',.8)
    yield* rest(seconds,(k,t) => {
      goalAt(to)
      at.lerpVectors(from,to,smoothstep(k,0,1)*.35+k*.65)
      at.y += rise*4*k*(1-k)*(1-.25*k)+.02*Math.sin(t*38)
      // Over the edge of the nest, and not through it.
      const out = Math.hypot(at.x-home.at.x,at.z-home.at.z)
      at.y = Math.max(at.y,home.at.y+lerp(home.bed,home.rim+.05,smoothstep(out,.12,.3)*(1-smoothstep(out,.5,.8)))-9*smoothstep(out,.8,.81))
      ask({open:.75+.35*Math.sin(t*62), pitch:-.35+.3*k, beak:.35, roll:.22*Math.sin(t*19)})
    })
    goalAt(to)
    at.copy(to)
    flying = false
    if (goalAt !== bed) crumbs(at,3,.6)
  }

  life.add({kind:'chick', at, size:.1, hidden:true, get shown() { return phase === 'out' || phase === 'aboard' }, startled(source, force) {
    if (phase === 'out' && force > .12 && !['hatch','trick'].includes(kind)) scared = 1
  }})
  let kind = ''
  const run = (name, generator) => { leaving = false; sat = false; kind = name; doing = generator; doing.next() }
  const api = {
    at, eye,
    get phase() { return phase },
    get hatched() { return ['out','aboard'].includes(phase) },
    get aboard() { return Boolean(aboard) },
    // Not on its back at the bottom.
    get up() { return !sat },
    get idle() { return phase === 'out' && !['hatch','trick'].includes(kind) },
    /* Someone has come to look, or the time has come. */
    hatch() { if (phase !== 'egg') return false; run('hatch',hatching()); return true },
    /* Have it do one of its tricks now, facing whoever asked. */
    play(name, detail) {
      // Not in mid-air: it would stay up there.
      if (!api.hatched || flying) return false
      if (name !== 'launch' && name !== 'back') face = toward(robot.at)
      run('trick',tricks[name](detail))
      return true
    },
    /* Something is on the way, or has just been given. */
    hungry() { eager = 9 },
    fed() { eager = 0; if (flying || aboard || offset.lengthSq() > .0001) return; run('trick',function*() { ask({beak:.2, nod:-.5, rise:.02}); yield* rest(.5); ask({fluff:.12, squash:.15}); yield* rest(.5) }()) },
    update(dt) {
      time += dt
      eager = Math.max(0,eager-dt)
      if (!still) { still = true; egg.rotation.set(-.35,.5,lean) }
      if (doing) { if (doing.next(dt).done) { doing = null; kind = '' } }
      // He walked off with it, or was taken off. It does not wait to find out where to.
      if (aboard && !leaving && (robot.driven || robot.pace > .35 || kind === '' || robot.mind?.activity !== 'chick')) api.play('back')
      if (phase === 'aboard' && !aboard && kind !== 'trick') land()
      if (scared && phase === 'out') { scared = 0; run('cower',cower()) }
      if (!doing && phase === 'out') run('pass',passing())
      bed(egg.position).add(jog).y += .115
      if (!root.visible) { middle(eye); at.copy(eye); return }
      grown = Math.min(1,grown+dt/240)
      if (phase === 'out' || phase === 'aboard') out += dt
      for (const joint in calm) now[joint] += (goal[joint]-now[joint])*(1-Math.exp(-quick[joint]*dt))
      hop += fall*dt; fall -= 13*dt
      if (hop < 0) { if (fall < -.8) { now.squash = Math.max(now.squash,.45); if (!aboard) home.press(.35) } hop = 0; fall = fall < -2 ? -fall*.25 : 0 }
      const hatchling = phase === 'pushing'
      if (aboard) aboard(at)
      else if (!flying) {
        bed(at).add(offset)
        if (hatchling) at.y += rising
        else rising += (0-rising)*(1-Math.exp(-7*dt)), at.y += rising
        if (sitter()) { at.x += Math.sin(front)*.16; at.z += Math.cos(front)*.16; at.y -= .03 }
      }
      // Tipped over it rests on its back, not in the straw.
      at.y += hop+now.rise+size*(.055*Math.abs(Math.sin(now.pitch))+.02*Math.abs(Math.sin(now.roll)))
      if (phase === 'out') for (const foot of it.feet) foot.visible = true
      yaw += wrap(face-yaw)*(1-Math.exp(-11*dt))
      root.rotation.y = yaw
      root.scale.setScalar(size*(.9+.12*grown))
      it.body.rotation.set(now.pitch,0,now.roll)
      const fat = 1+.25*now.squash+now.fluff+.012*Math.sin(time*5)
      it.body.scale.set(fat,1-.42*now.squash,fat)
      it.neck.rotation.set(now.nod,now.turn,now.tilt)
      it.eyes.scale.set(1,1-.9*now.blink,1)
      it.eyes.position.y = .034*.9*now.blink
      it.upper.rotation.x = -.62*now.beak
      it.lower.rotation.x = .55*now.beak
      it.throat.visible = now.beak > .12
      it.throat.scale.set(1,now.beak,1)
      it.tuft.rotation.x = -.25*now.open+.1*Math.sin(time*3)-clamp(fall*.12,-.5,.5)
      it.wings.forEach((wing, i) => { const side = i ? 1 : -1; wing.rotation.z = side*(.12+1.75*now.open); wing.rotation.y = -side*.2 })
      root.updateWorldMatrix(true,true)
      it.neck.localToWorld(eye.set(0,.034,.02))
      // The rest of the shell stays where it was, until they tidy it away.
      if (hatted) {
        if (top.parent !== it.neck) { it.neck.add(top); top.scale.setScalar(1.18) }
        top.position.set(.004,.062,-.006)
        top.rotation.set(-.08,.4,-.16)
        // Nobody can wear a hat for ever.
        if (out > 7) unhat(1)
      }
      if (lid.on) {
        lid.age += dt
        lid.speed.y -= 9*dt
        top.position.addScaledVector(lid.speed,dt)
        top.rotation.x += lid.spin.x*dt; top.rotation.z += lid.spin.z*dt
        top.updateMatrixWorld()
        const floor = height(top.position.x,top.position.z)+.05
        if (top.position.y < floor) { top.position.y = floor; if (lid.speed.y < -1.2) { lid.speed.y *= -.3; lid.speed.x *= .5; lid.speed.z *= .5; lid.spin.multiplyScalar(.4); say('tap',.5) } else { lid.speed.set(0,0,0); lid.spin.set(0,0,0) } }
        if (lid.age > 40) { top.scale.multiplyScalar(Math.exp(-3*dt)); if (lid.age > 43) { top.visible = false; lid.on = false } }
      }
    }
  }
  return api
}
