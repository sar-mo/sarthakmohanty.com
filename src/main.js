import './random.js'
import packedRobot from 'virtual:robot'
import { laser } from './robot/laser.js'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { flood, height, sand, surface } from './world/terrain.js'
import { meadow, post as roundPost, rockCollision } from './plants/meadow.js'
import { grass } from './plants/grass.js'
import { gait } from './robot/gait.js'
import { alive } from './robot/alive.js'
import { butterflies, pollen } from './animals/butterflies.js'
import { burnField } from './world/burn.js'
import { ground } from './world/ground.js'
import { living } from './animals/life.js'
import { stream } from './world/stream.js'
import { daylight } from './world/sky.js'
import { wind } from './world/wind.js'
import { pebbles } from './world/pebbles.js'
import { fireflies } from './animals/fireflies.js'
import { finish } from './drawing/post.js'
import { pace } from './drawing/pace.js'
import { water } from './world/water.js'
import { coast, sea as ocean } from './world/sea.js'
import { flotsam } from './world/flotsam.js'
import { dew } from './world/dew.js'
import { relics } from './world/relics.js'
import { embers } from './world/embers.js'
import { dandelions } from './plants/dandelions.js'
import { tree } from './plants/tree.js'
import { swing as ropeSwing } from './world/swing.js'
import { jaw as chin } from './robot/jaw.js'
import { streaks } from './world/streaks.js'
import { trails } from './world/trail.js'
import { barrier, wallAt } from './world/barrier.js'
import { tides } from './world/moon.js'
import { finishBody, weld } from './robot/finish.js'
import { cable } from './robot/cable.js'
import { flames } from './world/flames.js'
import { snore } from './robot/snore.js'
import { thumbs } from './interface/thumbs.js'
import { lens as glancing } from './interface/lens.js'
import { intro } from './interface/intro.js'
import { sound } from './sound/sound.js'
import { shadowType } from './drawing/shadows.js'
import { solids } from './robot/shape.js'
import { solid, glowing as additive } from './drawing/stencil.js'

const scene = new THREE.Scene()
const coarse = matchMedia('(pointer: coarse)').matches
const renderer = new THREE.WebGLRenderer({antialias:false})
// Asking each shader whether it is all right makes the page wait for the answer.
renderer.debug.checkShaderErrors = import.meta.env.DEV
renderer.shadowMap.enabled = true
renderer.shadowMap.type = shadowType
document.body.prepend(renderer.domElement)
const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 120)
const offset = new THREE.Vector3(3, 5.6, 9).setLength(45)
camera.position.copy(offset)
camera.lookAt(0, 0, 0)
let hummed = false
let struggling = false
// How many times more of the world is in view than usual. Only #debug asks.
let wide = 1
// Pixels to a metre, before anyone leans in.
let grain = 1
function resize() {
  const half = wide * Math.max(6.2, Math.min(11.5, 6.8 * innerHeight / innerWidth))
  // A phone fits more of the field on a smaller screen, so its pixels are finer
  // and the robot is drawn with as many as it gets anywhere else.
  const block = Math.min(innerWidth,innerHeight) < 600 && !struggling ? 1 : 2
  const width = Math.ceil(innerWidth / block)
  const tall = Math.ceil(innerHeight / block)
  // Square pixels, plus one spare around the edge.
  const pixel = 2 * half / tall
  camera.top = pixel * (tall / 2 + 1)
  camera.bottom = -camera.top
  camera.right = pixel * (width / 2 + 1)
  camera.left = -camera.right
  // Depth and haze stretch with it, or the far side would be lost in fog.
  camera.near = 45 - 44.9 * wide
  camera.far = 45 + 75 * wide
  scene.fog.near = 45 - 7 * wide
  scene.fog.far = 45 + 37 * wide
  camera.updateProjectionMatrix()
  grain = 1 / pixel
  const sharp = Math.min(2, devicePixelRatio)
  const across = Math.round(innerWidth * sharp)
  const down = Math.round(innerHeight * sharp)
  renderer.setSize(across, down, false)
  post.resize(width, tall, across, down)
}
// The world is made in a few turns, so the page can show its first words meanwhile.
const breath = () => new Promise(done => setTimeout(done))
const light = daylight(scene,coarse)
const moon = tides(flood,light)
const gusts = wind(light.uniforms)
const post = finish(renderer,scene,camera,light.uniforms,light.sun,coarse)
const burn = burnField()
const shore = coast(coarse)
const buried = relics(scene,light.uniforms,coarse)
const trail = trails()
const life = living()
const laid = ground(scene,burn,light.uniforms,shore.uniforms,trail,life.weather)
await breath()
const {rocks, large, flowers, update:bendFlowers} = meadow(scene,light.uniforms)
const {move, obstacles, footing, lumps} = rockCollision(rocks)
const oak = tree(scene,light.uniforms,offset.clone().normalize(),coarse)
obstacles.push(oak.obstacle)
const plank = ropeSwing(scene,oak)
stream(scene,light.uniforms,burn.uniforms.clock)
const strokes = streaks(scene,light.uniforms,offset.clone().normalize())
const edge = barrier(scene,light.uniforms)
const drops = dew(scene,light.uniforms,trail,coarse)
await breath()
const lawn = grass(scene,burn,light.uniforms,obstacles,trail,coarse)
const stones = pebbles(scene,obstacles)
// Added last: it stops a driver, but grass and pebbles still belong under it.
obstacles.push(plank.core,...buried.obstacles,...large)
for (const {center,radius} of buried.obstacles) lumps.push({x:center.x,z:center.z,r:radius-.8})
await breath()
const flock = butterflies(scene,flowers,obstacles,new THREE.Vector3(0,0,4))
const glowing = fireflies(scene,light.uniforms,flock.flock,coarse)
const dust = pollen(scene)
const player = new THREE.Vector3(0,0,4)
const clampTo = (v, most) => Math.max(-most,Math.min(most,v))
const focus = player.clone().setY(height(player.x,player.z) + .82)
const focusTarget = new THREE.Vector3()
const keys = new Set()
const sparks = embers(scene)
const blaze = flames(scene,sparks,Math.random,light.uniforms)
const zzz = snore(scene)
const clocks = dandelions(scene,burn,light.uniforms,sparks.scale,coarse)
const puddles = water(light.uniforms,sparks,stones.stones)
post.waves = puddles.map
const sea = ocean(scene,light.uniforms,shore,sparks,coarse)
const adrift = flotsam(scene,sea,oak.leaf,coarse)
oak.adrift = adrift.take
sea.around(buried.wet)

// Everything a shot does to the world around it.
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const kick = new THREE.Vector3()
let shake = 0
// Where something is across the screen, for sounds to come from.
const across = new THREE.Vector3()
const listen = sound({
  feet:() => walk?.feet ?? [],
  side:point => across.subVectors(point,focus).dot(screenRight.setFromMatrixColumn(camera.matrixWorld,0))/camera.right,
  oak, plank, edge, blaze, stones, clocks, puddles, sea
})
const door = intro({calm, enter() { listen.enter(); mind?.poke() }})
if (!door.open) for (const act of ['pointerup','keydown']) window.addEventListener(act,() => listen.begin(),{once:true})
// Where something is in the picture, in metres.
const seen = (point, lift = .3) => {
  const [a,b,c,,d,e,f] = camera.matrixWorld.elements
  return new THREE.Vector2(point.x*a+(point.y+lift)*b+point.z*c,point.x*d+(point.y+lift)*e+point.z*f)
}
const fire = laser(scene,[...rocks,...oak.trunk,...buried.targets],{dust:sparks, reach:wallAt, ground:height, onFire({origin,direction,length,hit,barred}) {
  burn.line(origin,direction,length)
  sparks.smoulder(origin,direction,length)
  burn.uniforms.blast.value.set(origin.x,origin.z,origin.x+direction.x*length,origin.z+direction.z*length)
  burn.uniforms.blastAge.value = 0
  for (const flower of flowers) {
    const along = (flower.x-origin.x)*direction.x+(flower.z-origin.z)*direction.z
    const across = (flower.x-origin.x)*direction.z-(flower.z-origin.z)*direction.x
    const struck = hit ? Math.hypot(flower.x-hit.x,flower.z-hit.z) : Infinity
    if (along > .4 && along < length && Math.abs(across) < .72 || struck < 1.7) flower.burn(.05+Math.abs(across)*.35)
    else if (along > -1 && along < length+1 && Math.abs(across) < 4) {
      // The rest just get blown sideways.
      const push = Math.sign(across)*7*Math.exp(-Math.abs(across)*.7)
      flower.nudge(direction.z*push,-direction.x*push)
    }
  }
  if (hit) {
    burn.disc(hit,1.7)
    sparks.burst(hit,direction,70)
  }
  if (barred) {
    // The barrier takes all of it: a wave through the cells, sparks thrown back.
    edge.hit(barred.x,barred.y,barred.z,2.4)
    for (let i = 0; i < 26; i++) sparks.petal(barred.x,barred.y,barred.z,-direction.x*(1+Math.random()*4)+Math.random()*4-2,Math.random()*3.5,-direction.z*(1+Math.random()*4)+Math.random()*4-2,fleck)
  }
  flock.startle(origin,direction,length)
  glowing.startle(origin,direction,length)
  puddles.shock(origin,direction,length)
  // Everyone near the beam hears about it, wherever along it they are.
  life.shot(origin,direction,length)
  sea.shock(origin,direction,length,adrift)
  clocks.shock(origin,direction,length)
  if (hit && Math.hypot(hit.x-oak.base.x,hit.z-oak.base.z) < 1) oak.bump(direction.x,direction.z,2.2)
  // The skateboard is lower than the beam, which goes well over it when it is
  // aimed right at it. So this goes by whether the two cross in the picture.
  const board = seen(buried.board.at).sub(seen(origin,0)), way = seen(direction,0)
  const along = board.dot(way)/way.lengthSq()
  if (along > .3 && along < length+.5 && board.addScaledVector(way,-along).length() < .8) buried.board.knock(direction.x,direction.z,4.5)
  if (hit) stones.disturb(hit,2,direction.x,direction.z,5)
  for (const {position} of stones.stones) {
    const along = (position.x-origin.x)*direction.x+(position.z-origin.z)*direction.z
    const across = (position.x-origin.x)*direction.z-(position.z-origin.z)*direction.x
    if (along > .3 && along < length && Math.abs(across) < .8) stones.disturb(position,.1,direction.z*Math.sign(across)+direction.x*.6,-direction.x*Math.sign(across)+direction.z*.6,5)
  }
  // It will remember this once it has itself back.
  const far = hit && length < 7 ? Math.max(1,length-1.2) : Math.min(4,length*.6)
  scar.copy(origin).addScaledVector(direction,far)
  scar.y = height(scar.x,scar.z)
  blaze.trail(origin,direction,length,(x,z) => Math.hypot(x,z) < wallAt(x,z)-1 && sand(x,z) < .4 && obstacles.every(rock => rock.gap(x,z) > -.2))
  mind.regret(scar)
  mind.recoil()
  listen.shot(!!hit)
  if (!calm.matches) {
    shake = hit ? 1 : .8
    kick.copy(direction).multiplyScalar(-.42)
  }
}})
let firing = false
let clicking = false
const scar = new THREE.Vector3()
const pointer = new THREE.Vector2()
let aiming = false
let aimed = 0
let head
let mind
const pivot = new THREE.Vector3()
const touch = new THREE.Vector2()
function track(event) {
  pointer.set(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2)
  aiming = event.pointerType !== 'touch'
  aimed = 0
}
// What the robot can see of the cursor. The point floats a little in front of
// the robot, toward the viewer, so looking at it also shows its face.
const view = offset.clone().normalize()
const cursor = {point:new THREE.Vector3(), distance:Infinity, still:Infinity, travel:0, present:false}
const cursorPixel = new THREE.Vector2()
function sight(event) {
  if (cursor.present) {
    cursor.travel += Math.hypot(event.clientX-cursorPixel.x,event.clientY-cursorPixel.y) * 2 * camera.top / innerHeight
  }
  cursorPixel.set(event.clientX,event.clientY)
  cursor.present = true
  cursor.still = 0
}
window.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') sight(event) })
document.documentElement.addEventListener('pointerleave', () => { cursor.present = false })
const screenRight = new THREE.Vector3()
const screenUp = new THREE.Vector3()
function locateCursor(dt) {
  cursor.still += dt
  if (!cursor.present) return
  head.localToWorld(pivot.set(0,.39,0))
  cursor.point.copy(pivot)
  pivot.project(camera)
  const x = (cursorPixel.x / innerWidth * 2 - 1 - pivot.x) * camera.right / camera.zoom
  const y = (1 - cursorPixel.y / innerHeight * 2 - pivot.y) * camera.top / camera.zoom
  cursor.distance = Math.hypot(x,y)
  screenRight.setFromMatrixColumn(camera.matrixWorld,0)
  screenUp.setFromMatrixColumn(camera.matrixWorld,1)
  cursor.point.addScaledVector(screenRight,x).addScaledVector(screenUp,y).addScaledVector(view,1.9)
}
const canvas = renderer.domElement
const glance = glancing(canvas,{coarse, asleep:() => door.open || !!panel})
const thumb = thumbs(canvas,{
  push(x,y) { touch.set(x,y) },
  pinch(times) { if (!door.open) glance.by(times) }
})
canvas.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') track(event) })
// A click or a tap is nothing to do with the robot. It carries on.
canvas.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') return
  track(event)
  if (event.pointerType === 'mouse' && event.button === 0) {
    clicking = true
    canvas.setPointerCapture(event.pointerId)
  }
})
canvas.addEventListener('lostpointercapture',event => { if (event.pointerType !== 'touch') clicking = false })
canvas.addEventListener('contextmenu',event => { if (coarse) event.preventDefault() })

resize()
window.addEventListener('resize', resize)
function aim(dt) {
  head.getWorldPosition(pivot).project(camera)
  // Resolve the screen direction in a horizontal plane through the neck.
  const x = (pointer.x - pivot.x) * camera.right
  const z = (pivot.y - pointer.y) * camera.top * offset.length() / offset.y
  // Follows the mouse while the mouse is in use, else it looks where it goes.
  aimed += dt
  const watching = aiming && (aimed < 1.6 || firing || fire.charge > 0)
  const angle = watching ? Math.hypot(x,z) > .24 ? Math.atan2(-x,-z) + Math.atan2(offset.x,offset.z) : null
    : drive.length() > .8 ? Math.atan2(-drive.x,-drive.z) : null
  mind.aim(dt,angle,watching ? 30 : 9)
}
window.addEventListener('keydown', event => {
  // Shortcuts belong to the browser. A Mac never says when their letter comes
  // back up, so it would be held down for good.
  if (event.metaKey || event.ctrlKey || event.altKey) return keys.clear()
  const key = event.key.toLowerCase()
  // Runs. Nobody is told; people try it anyway.
  if (key === 'shift') keys.add(key)
  if (door.open && !event.repeat && ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) door.go()
  if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
    event.preventDefault()
    keys.add(key)
  }
})
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()))
window.addEventListener('blur', () => { keys.clear(); clicking = false; thumb.release() })
const held = (key, direction) => Number(keys.has(key) || keys.has('arrow'+direction))
const direction = new THREE.Vector3()
const wanted = new THREE.Vector3()
const drive = new THREE.Vector3()
const lead = new THREE.Vector3()
const aside = new THREE.Vector3()
// It has a speed and a course, and the keys change both. Corners are curves
// taken a little slower, and going back the way it came means braking first.
function steer(dt, going, limit) {
  let run = drive.length()
  if (!going) return drive.setLength(Math.max(0,run*Math.exp(-6*dt)-3*dt))
  const want = Math.atan2(direction.x,direction.z)
  let course = run > .6 ? Math.atan2(drive.x,drive.z) : want
  const off = Math.atan2(Math.sin(want-course),Math.cos(want-course))
  if (Math.abs(off) > 2.3) run = Math.max(.59,run-34*dt)
  else {
    course += THREE.MathUtils.clamp(off*12,-9.5,9.5)*dt
    const goal = limit*direction.length()*(1-.38*THREE.MathUtils.smoothstep(Math.abs(off),.25,1.5))
    run += (goal-run)*(1-Math.exp(-(goal > run ? 5.5 : 9)*dt))
    run = Math.max(run,Math.min(goal,1.3))
  }
  drive.set(Math.sin(course)*run,0,Math.cos(course)*run)
}
const shakeRight = new THREE.Vector3()
let heading = Math.atan2(offset.x,offset.z) - Math.PI
// Seconds since the last command. Past the grace period the robot is on its own.
const grace = 1.2
let idle = Infinity
// Stays put when nobody is driving. Only #debug asks.
let still = false
let follow = 2.6
let shownDriven = false
let lensZoom = 1
let nearer = 1
let shownDark = null
const ahead = new THREE.Vector3()
const lens = new THREE.Vector3()
let time = 0
let last = performance.now()
let walk
let body
let wire
const previous = player.clone()
const previousPlayer = player.clone()
let pacing = 0
const drift = new THREE.Vector3()
const wasAt = player.clone()
const sample = new THREE.Vector3()
// Some things never arrive and never fail either. Nothing here is worth waiting for forever.
const within = (wait, seconds) => Promise.race([wait,new Promise(done => setTimeout(done,seconds*1000))])
async function loadRobot() {
  const loader = new GLTFLoader()
  if (import.meta.env.PROD && window.DecompressionStream) {
    try {
      const response = await fetch(packedRobot,{signal:AbortSignal.timeout?.(12000)})
      if (response.ok) {
        const data = response.body.pipeThrough(new DecompressionStream('gzip'))
        return await loader.parseAsync(await new Response(data).arrayBuffer(),import.meta.env.BASE_URL)
      }
    } catch { /* Fall back to the original model. */ }
  }
  return loader.loadAsync(import.meta.env.BASE_URL+'robot.glb')
}
const arrival = loadRobot().then(({scene: robot}) => {
  robot.traverse(part => {
    if (!part.isMesh) return
    part.castShadow = true
    Object.assign(part.material,solid)
    // Preserve the blue-violet paint in direct sunlight and the bright edge rails.
    const colors = {
      'Glacier enamel': 0x9296b7,
      'Porcelain': 0xf1efff,
      'Brushed titanium': 0x686080,
      'Emitter': 0xffad53
    }
    const color = colors[part.material.name]
    if (color) part.material.color.setHex(color)
    if (part.material.name === 'Emitter') part.material.emissiveIntensity = 1.1
  })
  const flare = document.createElement('canvas')
  flare.width = flare.height = 64
  const ctx = flare.getContext('2d')
  const gradient = ctx.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#ff192c')
  gradient.addColorStop(.3,'#ff1036b0')
  gradient.addColorStop(1,'#ff411000')
  ctx.fillStyle = gradient
  ctx.fillRect(0,0,64,64)
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(flare), opacity:.78, ...additive
  }))
  head = robot.getObjectByName("HeadRig")
  glow.position.set(0,.39,-.85)
  glow.scale.setScalar(1.28)
  head.add(glow)
  scene.add(robot)
  walk = gait(scene, robot, footing)
  const jaw = chin(head)
  body = solids(robot,head,walk)
  finishBody(robot)
  wire = cable(robot,head)
  weld(robot,['Yaw_bearing'])
  weld(head,['Light','Aerial'])
  puddles.wade(walk.feet)
  sea.wade(walk.feet)
  // On its own it walks around its pile, though a driver can plow through.
  mind = alive({blaze, robot, head, flock, flowers, pollen:dust, obstacles:[...obstacles,roundPost(stones.pile,1.05),plank.obstacle], tree:oak, swing:plank, clocks, puddles, sea, finds:buried.things, say:mood => listen.say(mood,player,1), dab:(at,ground) => listen.dab(at,ground), burst, jaw, view, yaw:heading, pebbles:stones, wind:gusts, sky:light.uniforms})
  if (import.meta.env.DEV) window.robot = {life, get wild() { return wild }, moon, blaze, oak, plank, edge, trail, walk, jaw, move, obstacles, clocks, puddles, sea, adrift, buried, shore, scene, mind, flock, player, cursor, head, fire, burn, flowers, camera, stones, gusts, light, lawn, renderer, post}
}, () => {
  document.querySelector('#error').textContent = 'Could not load the robot.'
  door.failed()
  // Nothing else goes ahead without him.
  return new Promise(() => {})
})

// A sneeze. Flowers bow away from it and some of their petals go with it.
function burst(at, way) {
  for (const flower of flowers) {
    const dx = flower.x-at.x, dz = flower.z-at.z, d = Math.hypot(dx,dz)
    if (d < 2.4) flower.nudge((way.x*3+dx/(d || 1))*2.6*(1-d/2.4),(way.z*3+dz/(d || 1))*2.6*(1-d/2.4))
  }
  for (let s = 0; s < 1.8; s += .3) trail.stamp(at.x+way.x*s,at.z+way.z*s,.5+s*.35,.85-s*.3,way.x*2,way.z*2)
  for (let i = 0; i < 64; i++) {
    // Most of it straight out, some of it up and over.
    const speed = 1.5+Math.random()*6, side = (Math.random()-.5)*3.4
    sparks.petal(at.x,at.y+Math.random()*.3,at.z,way.x*speed-way.z*side,.8+Math.random()*3,way.z*speed+way.x*side,petalTones[i%7 === 0 ? 3 : i%3],.13+Math.random()*.13)
  }
  dust.puff(at)
}

// Whatever is loose goes with the wind, and flowers bow as the front passes.
let loose = 0
const petalTones = ['#fbf0cf','#f4b94e','#e98e6c','#9dbb55'].map(tone => new THREE.Color(tone))
function blow(dt) {
  const {direction:way} = gusts
  for (const flower of flowers) {
    const force = gusts.at(flower)
    if (force > .1) flower.nudge(way.x*force*62*dt*(.6+Math.random()*.8),way.z*force*62*dt*(.6+Math.random()*.8))
  }
  for (loose += dt*120; loose > 1; loose--) {
    sample.set(focus.x+Math.random()*24-12,0,focus.z+Math.random()*24-12)
    const force = gusts.at(sample)
    if (force < .3) continue
    const speed = 5+Math.random()*4
    sparks.petal(sample.x,height(sample.x,sample.z)+.3+Math.random()*1.4,sample.z,way.x*speed,.5+Math.random(),way.z*speed,
      petalTones[Math.floor(Math.random()*4)])
  }
}

// Running into a rock or the tree. Once each time, not for as long as it leans.
let against = null
let touched = -9
function collide(speed) {
  const thing = obstacles.find(thing => thing !== plank.core && thing.gap(player.x,player.z) < .08)
  if (!thing) return
  if (thing === against && time-touched < .6) { touched = time; return }
  against = thing
  touched = time
  const force = Math.min(1,speed/6)
  if (thing === oak.obstacle) oak.bump(direction.x,direction.z,.45+.75*force)
  else if (thing === wild?.kinds.garden?.scarecrow?.obstacle) {
    // Light, and only tied on: round he goes, away from the shoulder.
    const {at,knock} = wild.kinds.garden.scarecrow
    const side = direction.x*(player.z-at.z)-direction.z*(player.x-at.x)
    knock((side < 0 ? -1 : 1)*(3+7*force))
    listen.creak(at)
  } else {
    if (thing === buried.board.obstacle) buried.board.knock(direction.x,direction.z,1.4+2.6*force)
    listen.knock(force,thing.center)
  }
  // Everyone nearby feels it, and whoever is sitting up there more than most.
  life.startle(thing.center,3+5*force,'thump',.3+.6*force)
  if (!calm.matches && force > .5) { shake = Math.max(shake,.22*force); kick.copy(direction).multiplyScalar(.08) }
}

// Running into the edge: thrown back the first time, then it leans on it.
const rebound = new THREE.Vector3()
let stun = 0
let pressing = 0
let ripple = 0
let struckAt = -9
function lean(push, dt) {
  ripple -= dt
  if (push < 1.5) { pressing = Math.max(0,pressing-3*dt); return }
  const out = Math.hypot(player.x,player.z), wall = wallAt(player.x,player.z)
  const x = player.x/out*wall, z = player.z/out*wall
  if (time-struckAt > 3) {
    struckAt = time
    edge.hit(x,height(x,z)+1.15,z,1.5)
    rebound.set(-x/wall,0,-z/wall).multiplyScalar(6.5)
    stun = .42
    ripple = .5
    mind.bonk(sample.set(x,height(x,z)+1.1,z))
    listen.say('startled',player,4)
    if (!calm.matches) { shake = .45; kick.set(-x/wall,0,-z/wall).multiplyScalar(-.2) }
    for (let i = 0; i < 14; i++) sparks.petal(x,height(x,z)+.6+Math.random()*1.3,z,-x/wall*(1+Math.random()*3)+Math.random()*2-1,Math.random()*2.5,-z/wall*(1+Math.random()*3)+Math.random()*2-1,fleck)
  } else if (ripple < 0) {
    ripple = .42
    edge.hit(x,height(x,z)+.5+Math.random()*.9,z,.55)
  }
  pressing = Math.min(1,pressing+3*dt)
}
const fleck = new THREE.Color(.55,.8,1.15)

// Only what touches the ground marks it: four feet, and the belly when it lies
// down. The body rides well clear of the grass.
const belly = .23
function tread(dt) {
  for (const foot of walk?.feet ?? []) {
    const up = foot.y-height(foot.x,foot.z)-.185
    if (up < .24) trail.stamp(foot.x,foot.z,.4,1-up/.24)
    // Flowers in the way of a leg bend around it.
    if (up < .5) for (const flower of flowers) {
      const dx = flower.x-foot.x, dz = flower.z-foot.z, d = Math.hypot(dx,dz)
      if (d < .34) flower.nudge(dx/(d || 1)*(1-d/.34)*95*dt,dz/(d || 1)*(1-d/.34)*95*dt)
    }
  }
  if (body) {
    const {x,y,z} = body.list[0].position
    const clear = y-belly-height(x,z)
    if (clear < .42) trail.stamp(x,z,.8,Math.min(.9,(.42-clear)*3.2))
  }
  trail.update(dt)
}
const toggle = document.querySelector('#light')
function nameToggle() {
  const label = light.dark ? 'Switch to day' : 'Switch to night'
  toggle.setAttribute('aria-label',label)
  toggle.title = label
}
toggle.addEventListener('click', () => { light.toggle(); nameToggle(); toggle.blur(); listen.dusk(light.dark) })
nameToggle()

// Draw everything once, hidden things too, and paint over it in the same frame.
// Whatever appears later is then ready, instead of stopping the show to be built.
let rehearsed = false
let shown = 0
function rehearse() {
  rehearsed = true
  const was = []
  scene.traverse(thing => {
    if (thing.isLight) return
    was.push([thing,thing.visible,thing.frustumCulled])
    thing.visible = true
    thing.frustumCulled = false
  })
  const from = camera.position.clone()
  post.render(time,focus)
  camera.position.copy(from)
  camera.updateMatrixWorld()
  for (const [thing,visible,culled] of was) {
    thing.visible = visible
    thing.frustumCulled = culled
  }
}

// Has the graphics card build whatever is in the scene, without the page waiting
// for it. Drawn straight away, each shader would hold everything up in turn.
const passes = new THREE.Scene()
for (const material of post.materials) passes.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material))
async function build(...scenes) {
  renderer.setRenderTarget(post.frame)
  const built = scenes.map(what => renderer.compileAsync(what,camera))
  renderer.setRenderTarget(null)
  // Whatever it has not built by then gets built when it is first drawn.
  await within(Promise.all(built),5).catch(() => {})
}

// The animals and the taller plants. Fetched while the ground is being laid.
let wild = null
const fetched = import('./wildlife.js')
fetched.catch(() => {})
async function populate() {
  const {wildlife} = await fetched
  const made = await wildlife({
    scene, camera, coarse, life, light, sky:light.uniforms, burn, trail, puddles, sea, sparks, oak, plank, flowers, stones, blaze, buried, flock,
    wind:gusts, detail:() => keepUp.level, say:listen, view:offset.clone().normalize(), obstacles,
    robot:{at:player, get feet() { return walk?.feet ?? [] }, get head() { return head }, get pace() { return pacing }, get driven() { return shownDriven }, get asleep() { return mind?.asleep ?? 0 }, get mind() { return mind }}
  })
  const solid = Object.values(made.kinds).flatMap(kind => kind.obstacles ?? [])
  // He can brush through the outer leaves of the hibiscus, but not the middle.
  if (made.kinds.hibiscus?.at) solid.push(roundPost(made.kinds.hibiscus.at,1.45))
  solid.push(...made.kinds.garden?.rails ?? [])
  obstacles.push(...solid)
  mind.meet(made.world,solid)
  wild = made
}

// Detail changes over several seconds, so nobody sees it happen.
const detail = {grass:1, simple:0}
const keepUp = pace(level => {
  if (struggling === level > 0) return
  struggling = level > 0
  if (Math.min(innerWidth,innerHeight) < 600) resize()
// Phones aim for a smooth 60, so they get help sooner. On a computer a steady
// 30 is usually the browser saving power.
},coarse ? 50 : 26)
function settleDetail(dt) {
  const ease = (value,goal) => value+THREE.MathUtils.clamp(goal-value,-.12*dt,.12*dt)
  lawn.thin(detail.grass = ease(detail.grass,[1,.62,.42][keepUp.level]))
  post.simplify(detail.simple = ease(detail.simple,keepUp.level > 1 ? 1 : 0))
}
// Add #debug to the address for frame rate, numbers and switches.
const places = {start:[0,4], ford:[.2,13], pond:[-8.2,12.8], beach:[-17.2,3], hibiscus:[-11.8,6.6], garden:[13.4,10.2], burrows:[18.4,4.6], tree:[4.6,2.8], hill:[1,-8]}
let panel = null
let request = null
async function debugging() {
  const wanted = location.hash === '#debug'
  if (!wanted) { panel?.close(); panel = null; return }
  if (panel) return
  const {debug} = await import('./interface/debug.js')
  if (panel || location.hash !== '#debug') return
  panel = debug({
    light, moon, renderer, canvas,
    zoom(value) {
      wide = 1/value
      resize()
    },
    state:() => ({
      picture:post.size,
      moon:moon.moon,
      detail:['full','reduced','low'][keepUp.level],
      speed:`${pacing.toFixed(1)} m/s`,
      at:`${player.x.toFixed(1)}, ${player.z.toFixed(1)}`
    }),
    doing() {
      const now = mind?.activity ?? 'loading'
      return now === 'controlled' ? 'manual' : now
    },
    acts:['scan','sniff','chase','romp','bump','nap','stack','play','mirror','dare','comb','ford','company','blossom','twin'],
    places:Object.keys(places),
    visit(name) { const [x,z] = places[name]; player.set(x,0,z); previous.copy(player); drive.set(0,0,0); idle = Infinity; mind?.play('pause') },
    // One line for each kind: how many, and what the nearest one is doing.
    animals() {
      const kinds = {}
      for (const {kind} of life.all) kinds[kind] = (kinds[kind] ?? 0)+1
      return Object.fromEntries(Object.entries(kinds).map(([kind,count]) => [kind,`${count}${count > 1 ? ',' : ''} ${life.near(player,Infinity,[kind])?.doing ?? ''}`]))
    },
    // Hands back the controls first, then asks once it has them.
    act(name) { if (still) return; idle = Infinity; request = name },
    tools:{
      'day / night':() => toggle.click(),
      gust:() => gusts.blow()
    },
    switches:{
      barrier:on => { edge.shown = on },
      'stay put':on => { still = on }
    }
  })
}
window.addEventListener('hashchange',debugging)
debugging()
function perform() {
  if (!request || !mind || mind.activity === 'controlled') return
  const near = () => [...flock.flock].sort((a,b) => a.position.distanceTo(player)-b.position.distanceTo(player))[0]
  const about = request === 'chase' ? near() : request === 'stack' ? stones.next(player) : request === 'mirror' ? mind.reflecting() : undefined
  if (about || !['chase','stack','mirror'].includes(request)) mind.play(request,about)
  request = null
}

function frame(now) {
  panel?.begin(now)
  keepUp.frame((now-last)/1000)
  settleDetail(Math.min(.04,(now-last)/1000))
  const dt = Math.max(.001,Math.min(.04,(now-last)/1000)*(panel?.rate ?? 1))
  last = now
  time += dt
  direction.set(held('d','right')-held('a','left'),0,held('s','down')-held('w','up'))
  direction.x += touch.x
  direction.z += touch.y
  direction.applyAxisAngle(camera.up, Math.atan2(offset.x,offset.z)).clampLength(0,1)
  if (door.open) direction.set(0,0,0)
  const steering = direction.lengthSq() > .001
  firing = clicking || thumb.firing
  idle = steering || firing && idle < grace ? 0 : idle + dt
  const driven = still || idle < grace
  if (driven !== shownDriven) document.body.classList.toggle('driven',shownDriven = driven)
  if (mind) {
    if (!driven) locateCursor(dt)
    mind.update(dt,player,cursor,driven,fire.charge)
    if (request) perform()
    cursor.travel = 0
    const pace = mind.velocity.length()
    if (!driven && !fire.locked) {
      if (pace > .02) move(player,sample.copy(mind.velocity).divideScalar(pace),pace*dt)
      heading = mind.heading
    }
  }
  stun = Math.max(0,stun-dt)
  if (driven) {
    // Gets up first if it was lying down.
    // Weight: quick off the mark, a short slide to a stop, curves for corners.
    const going = steering && !fire.locked
    steer(dt,going,(keys.has('shift') ? 9 : 6.2)*(1-Math.min(1,stun*5))*(1-.6*THREE.MathUtils.smoothstep(sea.water(player.x,player.z),.03,.95))*(mind ? THREE.MathUtils.smoothstep(mind.pose.height,-.75,-.2) : 1))
    const speed = drive.length()
    let pressed = 0
    if (speed > .03) {
      sample.copy(player)
      pressed = move(player,ahead.copy(drive).divideScalar(speed),speed*dt)
      // Whatever it ran into takes that part of its speed.
      sample.subVectors(player,sample).divideScalar(dt)
      const left = sample.length()
      if (left < speed*.7 && speed > 1.4) collide(speed)
      if (sample.length() < speed*.96) drive.lerp(sample.setY(0),1-Math.exp(-20*dt))
    } else drive.set(0,0,0)
    const outward = (direction.x*player.x+direction.z*player.z)/Math.max(1,Math.hypot(player.x,player.z))
    lean(going && pressed > 0 ? outward*7 : 0,dt)
    if (going) heading = Math.atan2(-direction.x,-direction.z)
  } else {
    // Take over from whatever it was doing, at the speed it was doing it.
    drive.copy(mind?.velocity ?? wanted.set(0,0,0))
    lean(0,dt)
  }
  if (rebound.lengthSq() > .01) {
    move(player,sample.copy(rebound).normalize(),rebound.length()*dt)
    rebound.multiplyScalar(Math.exp(-8*dt))
  }
  const groundY = height(player.x,player.z)
  const steps = Math.ceil(dt * 120)
  for (let i = 1; i <= steps; i++) {
    sample.lerpVectors(previous, player, i / steps)
    walk?.(dt / steps, sample, heading, mind.pose)
  }
  previous.copy(player)
  gusts.update(dt,focus)
  lawn.update(time)
  const moved = player.distanceTo(previousPlayer)/dt
  previousPlayer.copy(player)
  pacing += (moved-pacing)*(1-Math.exp(-10*dt))
  flock.update(dt,time,{position:player, speed:pacing, seat:mind?.seat ?? null, wind:gusts, night:light.night})
  if (gusts.blowing) blow(dt)
  strokes.update(dt,time,focus,gusts)
  if (driven && pacing > 1.5) for (const foot of walk?.feet ?? []) stones.disturb(foot,.38,direction.x,direction.z,3)
  stones.update(dt)
  if (gusts.blowing && stones.placed() > 3 && gusts.at(stones.pile) > .8 && Math.random() < dt*.5) stones.topple()
  clocks.update(dt,time,walk?.feet ?? [],drift.subVectors(player,wasAt).divideScalar(dt),gusts)
  plank.update(dt,time,body?.update() ?? [],gusts)
  if (plank.knock > .5) mind.shove(plank.from,plank.knock)
  edge.update(dt,time,player,pressing)
  blaze.update(dt,time,walk?.feet ?? [])
  tread(dt)
  wasAt.copy(player)
  puddles.update(dt,time,pacing)
  moon.update(dt)
  sea.update(dt,player,walk?.yaw ?? 0)
  buried.update(dt,time)
  drops.update(time,focus)
  adrift.update(dt,time,walk?.feet ?? [],{x:player.x,pace:pacing},gusts)
  burn.uniforms.clock.value = time
  burn.uniforms.blastAge.value += dt
  sparks.update(dt)
  bendFlowers(dt)
  wild?.update(dt,time,focus,camera.right/Math.min(1,glance.zoom)*1.1+3)
  dust.update(dt)
  // Look a little way ahead of someone in a hurry.
  lead.lerp(wanted.copy(driven ? drive : direction.set(0,0,0)).multiplyScalar(.26),1-Math.exp(-4*dt))
  focusTarget.copy(player).add(lead).setY(groundY + .82)
  // In company the picture is of both of them.
  const friend = driven ? null : mind?.beside
  // It is eased into and out of, or the camera would set off with a lurch.
  wanted.set(0,0,0)
  if (friend) wanted.set(clampTo((friend.x-player.x)*.42,1.7),0,clampTo((friend.z-player.z)*.42,1.7))
  focusTarget.add(aside.lerp(wanted,1-Math.exp(-2.5*dt)))
  // Let it move around the frame by itself; lock on when someone is driving.
  follow += ((driven ? 9 : 2.6) - follow) * (1 - Math.exp(-5*dt))
  focus.lerp(focusTarget,1 - Math.exp(-follow*dt))
  camera.position.copy(focus).add(offset).add(kick)
  // On the doorstep the robot stands aside for the words.
  const framing = door.update(dt)
  if (framing.away) {
    camera.position.addScaledVector(shakeRight.setFromMatrixColumn(camera.matrixWorld,0),-2*framing.x*camera.right/framing.zoom)
    camera.position.addScaledVector(shakeRight.setFromMatrixColumn(camera.matrixWorld,1),-2*framing.y*camera.top/framing.zoom)
  }
  kick.multiplyScalar(Math.exp(-9*dt))
  shake = Math.max(0,shake-dt*1.9)
  if (shake) {
    // Layered sines give a rattle that decays without jumping.
    const force = .34*shake*shake
    camera.position.addScaledVector(shakeRight.setFromMatrixColumn(camera.matrixWorld,0),force*(Math.sin(time*83)+.6*Math.sin(time*131+1)))
    camera.position.addScaledVector(shakeRight.setFromMatrixColumn(camera.matrixWorld,1),force*(Math.sin(time*97+2)+.6*Math.sin(time*149)))
  }
  // Lean in while it charges, get thrown back when it fires.
  const zoom = fire.locked ? .965 : 1+.045*fire.charge
  lensZoom += (zoom-lensZoom)*(1-Math.exp(-(fire.locked ? 30 : 7)*dt))
  // Small things are watched from a little nearer. It drifts in, never jumps.
  nearer += ((mind?.close ?? 1)-nearer)*(1-Math.exp(-(driven ? 5 : 1.9)*dt))
  const glanced = glance.update(dt)
  camera.zoom = lensZoom*nearer*framing.zoom*glanced
  sparks.scale.value = glowing.scale.value = drops.scale.value = grain*glanced
  // From further back there is sea in the picture sooner.
  sea.always = wide/glanced > 1.05
  camera.updateProjectionMatrix()
  light.update(dt,time,focus)
  const dark = light.night > .5
  if (dark !== shownDark) { document.body.classList.toggle('night',shownDark = dark); nameToggle() }
  camera.updateMatrixWorld()
  if (mind) {
    if (driven && !fire.locked) aim(dt)
    mind.apply(dt,fire.locked)
    wire.update(dt)
  }
  fire.update(dt,head,firing && driven)
  // The hum of it winding up lifts every head for a moment before the shot.
  if (fire.charge > .3 && !hummed && !fire.locked) { hummed = true; life.startle(player,9,'hum',.42) }
  else if (fire.charge < .1) hummed = false
  blaze.lend(fire.flash,player)
  thumb.charge(fire.charge,fire.locked)
  burn.uniforms.blastLight.value = fire.light
  if (head) {
    head.localToWorld(lens.set(0,.39,-.86))
    ahead.set(0,0,-1).transformDirection(head.matrixWorld)
    light.shine(lens,ahead,mind.lantern)
    oak.update(dt,time,player,head,gusts,walk.feet)
    zzz.update(dt,head,mind.asleep,camera,light.night)
  }
  glowing.update(dt,time,focus,gusts)
  listen.update(dt,{pace:pacing, night:light.night, wind:gusts.at(player), fires:light.uniforms.fires.value, charge:fire.locked ? 0 : fire.charge, mind, player})
  if (head && !rehearsed) {
    rehearse()
    // Making the sounds takes long enough to have a turn of its own.
    setTimeout(listen.prepare,100)
  }
  // How much of the coast the camera takes in, looking down it at a slant.
  if (sea.always || player.x < -4 || !rehearsed) shore.render(renderer,dt,focus.z,(camera.top*1.87+camera.right*.32)/Math.min(1,glance.zoom)+1)
  post.render(time,focus)
  // The first few pictures are still for the graphics card to catch its breath.
  if (rehearsed && ++shown === 4) door.ready()
  panel?.end()
}
// The last pass draws straight to the page, which takes a shader of its own.
const onPage = new THREE.Scene().add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post.last))
const built = Promise.all([build(scene,passes),within(renderer.compileAsync(onPage,camera),5)]).then(() => {
  // The finishing passes go first, over nothing. After the whole field they
  // would each have to wait until the graphics card is through with it.
  scene.visible = false
  post.render(time,focus)
  scene.visible = true
})
// While the graphics card is busy is also the time to ask for the sound card.
laid.then(listen.open)
// Nothing is seen until all of it is there: the robot, the ground, the plants and
// the animals. If the animals cannot be fetched, or take too long, the rest still
// goes on without them, and they turn up when they can.
const peopled = Promise.all([arrival,laid]).then(populate).catch(error => console.error(error))
Promise.all([built,arrival.then(() => within(peopled,12))]).then(() => build(scene)).then(() => renderer.setAnimationLoop(frame))
