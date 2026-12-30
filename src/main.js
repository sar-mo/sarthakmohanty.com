import { deal } from './random.js'
import * as THREE from 'three'
import { butterflies, pollen } from './animals/butterflies.js'
import { fireflies } from './animals/fireflies.js'
import { living } from './animals/life.js'
import { grown, menagerie } from './animals/zoo.js'
import { pace } from './drawing/pace.js'
import { portraits } from './drawing/portrait.js'
import { renderers } from './drawing/renderer.js'
import { soften } from './shading/read.js'
import { finish } from './drawing/post.js'
import { arriving, persist } from './drawing/arriving.js'
import { readying, finished, within } from './drawing/ready.js'
import { inside } from './drawing/inside.js'
import { shadowType } from './drawing/shadows.js'
import { solid } from './drawing/stencil.js'
import { watcher as watching } from './interface/camera.js'
import { poking } from './interface/poke.js'
import { eyes as looking } from './interface/eyes.js'
import { lids } from './interface/lids.js'
import { spotting } from './interface/spotting.js'
import { controls as controlling } from './interface/controls.js'
import { intro } from './interface/intro.js'
import { panels } from './interface/panel.js'
import { afar } from './plants/afar.js'
import { dandelions } from './plants/dandelions.js'
import { grass } from './plants/grass.js'
import { meadow, post as roundPost, rockCollision } from './plants/meadow.js'
import { nearing } from './plants/near.js'
import { pads, tree } from './plants/tree.js'
import { alive } from './robot/alive.js'
import { cable } from './robot/cable.js'
import { driving } from './robot/drive.js'
import { finishBody, weld } from './robot/finish.js'
import { gait } from './robot/gait.js'
import { jaw as chin } from './robot/jaw.js'
import { laser } from './robot/laser.js'
import { loadRobot } from './robot/load.js'
import { marks as marking } from './robot/marks.js'
import { solids } from './robot/shape.js'
import { soaking } from './robot/wet.js'
import { shot } from './robot/shot.js'
import { snore } from './robot/snore.js'
import { sound } from './sound/sound.js'
import { barrier, wallAt } from './world/barrier.js'
import { horizon } from './world/beyond.js'
import { burnField } from './world/burn.js'
import { dew } from './world/dew.js'
import { prints } from './world/prints.js'
import { drips } from './world/drips.js'
import { embers } from './world/embers.js'
import { flames } from './world/flames.js'
import { flotsam } from './world/flotsam.js'
import { foam } from './world/foam.js'
import { etch } from './world/etched.js'
import { ground } from './world/ground.js'
import { gusty } from './world/gusty.js'
import { tides } from './world/moon.js'
import { pebbles } from './world/pebbles.js'
import { relics } from './world/relics.js'
import { coast, sea as ocean } from './world/sea.js'
import { daylight } from './world/sky.js'
import { streaks } from './world/streaks.js'
import { puddleTops } from './world/puddles.js'
import { rainfall } from './world/rain.js'
import { rainbow } from './world/rainbow.js'
import { heavens } from './world/heavens.js'
import { runoff } from './world/runoff.js'
import { stream } from './world/stream.js'
import { swing as ropeSwing } from './world/swing.js'
import { flood, height, surface } from './world/terrain.js'
import { trails } from './world/trail.js'
import { water } from './world/water.js'
import { showers } from './world/weather.js'
import { wind } from './world/wind.js'

/*
 * Puts the world together, piece by piece, and then keeps it going. What any one
 * of the pieces does is its own business: this only says who gets to know whom,
 * and in what order things happen in a frame.
 */
const coarse = matchMedia('(pointer: coarse)').matches
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const door = intro({calm, enter() { listen.enter(); mind?.poke() }})
door.loaded('code')
const scene = new THREE.Scene()
const renderer = await renderers()
// Asking each shader whether it is all right makes the page wait for the answer.
renderer.debug.checkShaderErrors = import.meta.env.DEV
renderer.shadowMap.enabled = true
renderer.shadowMap.type = shadowType
document.body.prepend(renderer.domElement)
const watcher = watching({scene,renderer,calm}), {camera, focus, view} = watcher

// The place. It is made in a few turns, so the page can show its first words meanwhile.
const breath = () => new Promise(done => setTimeout(done))
const light = daylight(scene,coarse)
soften(light.sun.shadow)
const moon = tides(flood,light)
const gusts = wind(light.uniforms)
const post = finish(renderer,scene,camera,light.uniforms,light.sun,coarse)
const burn = burnField()
const shore = coast(coarse)
const buried = relics(scene,light.uniforms,coarse)
const trail = trails()
const weather = showers(light.uniforms,gusts)
const life = living(weather)
const drains = runoff()
const {laid, soil, fit} = ground(scene,burn,light.uniforms,shore.uniforms,trail,drains,etch(renderer))
door.loaded('place',0.3)
await breath()
const {rocks, large, standing, flowers, update:bendFlowers} = meadow(scene,light.uniforms,burn)
const {move, obstacles, footing, lumps} = rockCollision(rocks)
const oak = tree(scene,light.uniforms,view,coarse)
obstacles.push(oak.obstacle)
// Dead things that move are drawn the way animals are, all in one go.
const loose = menagerie(scene,{parts:11,vertices:1100,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,...solid})})
const plank = ropeSwing(loose,oak)
const strokes = streaks(scene,light.uniforms,view)
const edge = barrier(scene,light.uniforms)
const rain = rainfall(scene,light.uniforms,burn.uniforms.clock,gusts,pads,coarse)
puddleTops(scene,light.uniforms,burn)
const drops = dew(scene,light.uniforms,trail,coarse)
door.loaded('place',0.6)
await breath()
const lawn = grass(scene,burn,light.uniforms,obstacles,trail,coarse)
const distance = horizon(scene,soil,(land,lie) => afar(land,lie,lawn,coarse))
renderer.shine?.(scene,light.sun)
const stones = pebbles(loose,obstacles)
// Added last: it stops a driver, but grass and pebbles still belong under it.
obstacles.push(plank.core,...buried.obstacles,...large)
for (const {center,radius} of buried.obstacles) lumps.push({x:center.x,z:center.z,r:radius-.8})
door.loaded('place',0.8)
await breath()
const player = new THREE.Vector3(0,0,4)
focus.copy(player).setY(height(player.x,player.z) + .82)
const flock = butterflies(scene,flowers,obstacles,new THREE.Vector3(0,0,4))
const glowing = fireflies(scene,light.uniforms,flock.flock,coarse)
const dust = pollen(scene)
const sparks = embers(scene)
const brook = stream(scene,light.uniforms,burn.uniforms.clock,standing,sparks)
const blaze = flames(scene,sparks,Math.random,light.uniforms)
const zzz = snore(scene)
const clocks = dandelions(scene,burn,light.uniforms,sparks.scale,coarse)
const puddles = water(light.uniforms,sparks,stones.stones)
post.waves = puddles.map
const wetness = soaking({weather,sparks,tree:oak,sky:light.uniforms})
blaze.roof = oak.roof
const sea = ocean(scene,light.uniforms,shore,sparks,coarse)
sea.hand(renderer)
const adrift = flotsam(scene,sea,oak.leaf,coarse)
oak.adrift = adrift.take
sea.around(buried.wet,buried.afloat)
foam.meet({renderer,scene,sky:light.uniforms,clock:burn.uniforms.clock,sea,shore,brook,sparks,coarse})
const mud = prints(scene,light.uniforms,sparks)
const dripping = drips({weather,tree:oak,sparks,sky:light.uniforms})
const bow = rainbow(light.uniforms,weather,view,life)
post.bow = bow
const blow = gusty({gusts,flowers,sparks,focus})

// The visitor, and the robot they came to see. He has a head and a mind once he
// has been loaded, and the animals are there once they have.
let him, head, mind, walk, body, wire, wild
const feet = () => walk?.feet ?? []
const listen = sound({weather, feet, side:watcher.side, oak, plank, edge, blaze, stones, clocks, puddles, sea})
if (!door.open) for (const act of ['pointerup','keydown']) window.addEventListener(act,() => listen.begin(),{once:true})
const fire = laser(scene,[...rocks,...oak.trunk,...buried.targets],{dust:sparks, reach:wallAt, ground:height, top:surface, calm,
  onFire:shot({camera, watcher, burn, sparks, flowers, edge, flock, glowing, puddles, life, sea, adrift, clocks, oak, buried, stones, blaze, obstacles, listen, mind:() => mind})})
post.glare = fire.glare
const eyes = looking(scene,heavens(scene,light.uniforms,light.sun),lids(renderer.domElement,post,calm),calm)
const controls = controlling({canvas:renderer.domElement, watcher, coarse, door, busy:() => panel.open, eyes, spotted:(x,y) => spots.touch(x,y,focus), pointed:(x,y) => spots.point(x,y,focus), touched:(x,y) => touched(x,y)})
const {glance, direction} = controls
const touched = poking({eye:() => eyes.on ? eyes.camera : camera, burn, flowers, clocks, flock, life, oak, plank, puddles, sparks, stones, listen, drips:dripping, wetness:weather.wet})
const portrait = portraits({renderer, scene, post, scales:[sparks.scale,glowing.scale,drops.scale], night:light.uniforms.night})
const spots = spotting({eye:() => eyes.on ? eyes.camera : camera, canvas:renderer.domElement, life, butterflies:flock, glowing, wild:() => wild, portraits:portrait, calm,
  away:() => door.open, click:at => listen.tiny('shutter',at,1)})
const marks = marking({flowers,trail,sparks,dust})
const robot = driving({
  player, facing:Math.atan2(view.x,view.z)-Math.PI, move, obstacles, overhead:oak.boughs, ignore:plank.core, edge, sparks, watcher,
  onEdge(point) { mind.bonk(point); eyes.knock(direction.x,direction.z,1); listen.say('startled',player,4) },
  onCollide(thing, force) {
    eyes.knock(direction.x,direction.z,force)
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
    if (force > .5) watcher.jolt(.22*force,direction.x*.08,direction.z*.08)
  }
})
const arrival = loadRobot().then(made => {
  door.loaded('robot')
  deal(1)
  him = made.robot
  head = made.head
  scene.add(him)
  walk = gait(scene,him,footing)
  const jaw = chin(head)
  body = solids(him,head,walk)
  finishBody(him)
  wire = cable(him,head)
  weld(him,['Yaw_bearing'])
  weld(head,['Light','Aerial'])
  post.own.of(him,walk.limbs,head)
  puddles.wade(walk.feet)
  sea.wade(walk.feet)
  // On its own it walks around its pile, though a driver can plow through.
  mind = alive({
    robot:him, head, jaw, player, view, yaw:robot.heading, obstacles:[...obstacles,roundPost(stones.pile,1.05),plank.obstacle],
    blaze, flock, flowers, pollen:dust, pebbles:stones, tree:oak, swing:plank, clocks, puddles, sea, weather, soak:wetness, drips:dripping, bow, finds:buried.things, wind:gusts, sky:light.uniforms,
    say:mood => listen.say(mood,player,1), dab:(at,ground) => listen.dab(at,ground), burst:marks.burst
  })
  if (import.meta.env.DEV) window.robot = {foam, spots, eyes, wetness, dripping, weather, bow, drains, rain, life, get wild() { return wild }, moon, blaze, oak, plank, edge, trail, walk, jaw, move, obstacles, clocks, puddles, sea, adrift, buried, shore, scene, mind, flock, player, head, fire, burn, flowers, camera, stones, gusts, light, lawn, renderer, post, portrait}
}, () => {
  document.querySelector('#error').textContent = 'Could not load the robot.'
  door.failed()
  // Nothing else goes ahead without him.
  return new Promise(() => {})
})

// Detail changes over several seconds, so nobody sees it happen.
const detail = {grass:1, simple:0}
let struggling = false
const resize = () => watcher.resize(post,struggling)
// Phones aim for a smooth 60, so they get help sooner. On a computer a steady
// 30 is usually the browser saving power.
const keepUp = pace(level => {
  if (struggling === level > 0) return
  struggling = level > 0
  if (Math.min(innerWidth,innerHeight) < 600) resize()
},coarse ? 50 : 26)
function settleDetail(dt) {
  const ease = (value,goal) => value+THREE.MathUtils.clamp(goal-value,-.12*dt,.12*dt)
  lawn.thin(detail.grass = ease(detail.grass,[1,.62,.42][keepUp.level]))
  post.simplify(detail.simple = ease(detail.simple,keepUp.level > 1 ? 1 : 0))
}
resize()
window.addEventListener('resize',resize)

const toggle = document.querySelector('#light')
function nameToggle() {
  const label = light.dark ? 'Switch to day' : 'Switch to night'
  toggle.setAttribute('aria-label',label)
  toggle.title = label
}
toggle.addEventListener('click', () => { light.toggle(); nameToggle(); toggle.blur(); listen.dusk(light.dark) })
nameToggle()
const panel = panels({eyes, prepare:() => { if (shown > 3) eyes.prepare().catch(() => {}) }, weather, bow, light, moon, renderer, watcher, post, keepUp, robot, player, life, flock, stones, gusts, edge, toggle, resize, mind:() => mind,
  // Nothing else goes on meanwhile, or it would be measured too, and the detail would go down.
  async measure(told) {
    if (shown < 4) throw new Error('still loading')
    const {prices} = await import('./interface/prices.js')
    renderer.setAnimationLoop(null)
    try { return await prices({renderer,scene,post,told,draw}) } finally { renderer.setAnimationLoop(frame) }
  },
  arrive() { walk?.settle(); mind?.settle(); watcher.settle(player,height(player.x,player.z)) }})

// The animals and the taller plants. Fetched while the ground is being laid.
const fetched = persist(() => import('./wildlife.js'))
// Whether the world has gone ahead without them, or they are being made.
let alone = false, making = false
async function populate() {
  const {wildlife} = await fetched
  // Whoever is here before them sees them come out of the ground, once all of it is ready.
  if (alone) coming = arriving(scene,renderer,ready.more)
  making = true
  const made = await wildlife({
    loaded:much => door.loaded('animals',much), scene, camera, coarse, life, light, sky:light.uniforms, burn, trail, puddles, sea, sparks, oak, plank, flowers, stones, blaze, buried, flock, rocks,
    wind:gusts, detail:() => keepUp.level, say:listen, view, obstacles,
    robot:{at:player, get feet() { return feet() }, get head() { return head }, get pace() { return robot.pacing }, get driven() { return driven }, get asleep() { return mind?.asleep ?? 0 }, get mind() { return mind }}
  })
  const solid = Object.values(made.kinds).flatMap(kind => kind.obstacles ?? [])
  // He can brush through the outer leaves of the hibiscus, but not the middle.
  if (made.kinds.hibiscus?.at) solid.push(Object.assign(roundPost(made.kinds.hibiscus.at,1.45),{berth:.05}))
  solid.push(...made.kinds.garden?.rails ?? [])
  obstacles.push(...solid)
  mind.meet(made.world,solid)
  wild = made
  coming?.begin()
}

// His feet are behind whoever looks out of him. What he pushes along in front of him is not:
// clocks and leaves go up before he is over them, and flowers lean out of his face.
const wake = new THREE.Vector3()
function stir(dt) {
  const {going, pacing} = robot, {x, z} = eyes.camera.position
  for (const flower of flowers) {
    const dx = flower.x-x
    if (dx > .75 || dx < -.75) continue
    const dz = flower.z-z, d = Math.hypot(dx,dz) || 1
    if (d < .75) flower.nudge(dx/d*(1-d/.75)*60*dt,dz/d*(1-d/.75)*60*dt)
  }
  wake.set(x,0,z).addScaledVector(going,1.6/pacing)
  clocks.puff(wake,.6,going.x*.4,going.z*.4)
}

let time = 0, last = performance.now()
let driven = false, dark = null, hummed = false, shown = 0, drawn = null, coming = null
const lens = new THREE.Vector3(), ahead = new THREE.Vector3()
// Where in the window his eye is, and how wide.
function eyeAt() {
  // From the middle of his eye to the side and to the bottom of its frame.
  const at = (x, y) => {
    ahead.set(x,.39+y,-.82)
    ;(head ?? player).localToWorld(ahead).project(camera)
    return {x:(ahead.x+1)/2*innerWidth, y:(1-ahead.y)/2*innerHeight}
  }
  const eye = at(0,0), side = at(-.2465,0), low = at(0,-.2465)
  return {...eye, across:{x:side.x-eye.x, y:side.y-eye.y}, down:{x:low.x-eye.x, y:low.y-eye.y}}
}
// How long the shore has been waiting for its turn.
const picture = () => post.render(time,focus,{eye:eyes.on && head ? eyes.camera : null, dim:eyes.drowsy})
const draw = () => coming ? coming.draw(picture) : picture()
let ebb = 0
// The whole coast near him, and whether any of it is in front of his eyes.
const strand = new THREE.Box3(), inFront = new THREE.Frustum(), through = new THREE.Matrix4()
function coastSeen({projectionMatrix, matrixWorldInverse}, reach = 34) {
  strand.min.set(-26-reach,-2,focus.z-reach)
  strand.max.set(-8,3,focus.z+reach)
  return inFront.setFromProjectionMatrix(through.multiplyMatrices(projectionMatrix,matrixWorldInverse)).intersectsBox(strand)
}
function frame(now) {
  // Some phones ask for 120 pictures a second, and get hot in the hand making them.
  if (coarse && now-last < 11) return
  panel.begin(now)
  const passed = (now-last)/1000
  last = now
  keepUp.frame(passed)
  settleDetail(Math.min(.04,passed))
  const dt = Math.max(.001,Math.min(.04,passed)*panel.rate)
  time += dt

  // Who is in charge, and where that takes him.
  const steering = controls.read(dt), firing = controls.firing
  const taken = robot.taken(dt,steering || controls.calling,firing,eyes.on) || panel.still
  if (taken !== driven) document.body.classList.toggle('driven',driven = taken)
  if (mind) {
    mind.sill = eyes.on ? eyes.sill : null
    mind.update(dt,driven,fire.charge)
    panel.perform()
    if (!driven && !fire.locked) robot.roam(dt,mind)
  }
  robot.update(dt,time,{driven, steering:steering && !fire.locked, direction, running:controls.running, water:sea.water(player.x,player.z), mind, facing:eyes.on ? eyes.facing : null, up:eyes.look.pitch})
  robot.walk(dt,walk,mind?.pose)

  // The world, and what he does to it.
  gusts.update(dt,focus)
  weather.update(dt)
  bow.update(dt,player)
  if (body) rain.over(player.x,height(player.x,player.z)+1.5,player.z,.62)
  rain.update(dt,time,focus)
  lawn.update(time)
  flock.update(dt,time,{position:player, speed:robot.pacing, seat:weather.rain.value > .1 ? null : mind?.seat ?? null, rain:weather.rain.value, wind:gusts, night:light.night})
  blow(dt)
  strokes.update(dt,time,focus,gusts)
  if (driven && robot.pacing > 1.5) for (const foot of feet()) stones.disturb(foot,.38,direction.x,direction.z,3)
  stones.update(dt)
  if (gusts.blowing && stones.placed() > 3 && gusts.at(stones.pile) > .8 && Math.random() < dt*.5) stones.topple()
  clocks.update(dt,time,feet(),robot.going,gusts)
  if (eyes.on && robot.pacing > 1.4) stir(dt)
  plank.update(dt,time,body?.update() ?? [],gusts)
  if (plank.knock > .5) mind.shove(plank.from,plank.knock)
  edge.update(dt,time,player,robot.pressing)
  blaze.rain = weather.rain.value
  blaze.update(dt,time,feet())
  wetness.wade(Math.max(puddles.waded,sea.waded))
  wetness.update(dt,player,head)
  dripping.update(dt)
  marks.tread(dt,feet(),body)
  mud.update(dt,feet(),walk?.yaw ?? 0)
  puddles.update(dt,time,robot.pacing)
  brook.update(dt,focus,sea,puddles)
  moon.update(dt)
  sea.update(dt,player,walk?.yaw ?? 0)
  buried.update(dt,time)
  drops.update(time,focus)
  adrift.update(dt,time,feet(),{x:player.x,pace:robot.pacing},gusts)
  burn.uniforms.clock.value = time
  burn.uniforms.blastAge.value += dt
  sparks.update(dt)
  bendFlowers(dt)
  const wide = eyes.on ? 60 : camera.right/Math.min(1,glance.zoom)*1.1+3
  loose.update(focus,wide)
  grown.size = coming?.size ?? 1
  wild?.update(dt,time,focus,wide,eyes.on ? 45 : 0)
  dust.update(dt)

  // Where it is all seen from.
  const glanced = glance.update(dt)
  watcher.update(dt,time,{player, ground:height(player.x,player.z), driven, drive:robot.drive, friend:driven ? null : mind?.beside, frame:driven ? null : mind?.frame, framing:door.update(dt), fire, close:mind?.close ?? 1, glance:glanced})
  sparks.scale.value = glowing.scale.value = drops.scale.value = eyes.on ? eyes.grain(watcher) : watcher.grain*glanced
  // From further back there is sea in the picture sooner.
  adrift.always = sea.always = eyes.on || watcher.wide/glanced > 1.05
  distance.visible = sea.far = eyes.on && !eyes.drowsy
  light.update(dt,time,focus,eyes.on ? eyes.facing : null,camera)
  if (light.night > .5 !== dark) { document.body.classList.toggle('night',dark = light.night > .5); nameToggle() }
  camera.updateMatrixWorld()

  // The rest of him, now that it is known where he stands and who is looking.
  if (mind) {
    if (driven && !fire.locked) controls.aim(dt,{head, mind, drive:robot.drive, fire, firing})
    mind.apply(dt,fire.locked)
    wire.update(dt)
  }
  if (eyes.on && head) {
    // He screws up his eye a little to take aim.
    eyes.camera.zoom = 1+.07*fire.charge
    // To see all of himself in the water he has to look well down into it.
    const down = mind.peering ? -1.12 : null
    // And his nose only comes up to the rim of the nest.
    const crane = ['hatch','chick'].includes(mind.activity) && robot.pacing < .6 ? .45 : 0
    eyes.update(dt,time,{head, at:player, driven, feet:feet(), knees:walk.knees, pace:robot.pacing, going:robot.going, room:robot.room, down, crane, shaking:wetness.shaking})
  }
  nearing.look(eyes.on && !eyes.drowsy && head ? eyes.camera : null,dt)
  fit(eyes.on && head ? eyes.camera.position : null)
  fire.update(dt,head,firing && driven,eyes.on ? eyes.camera : null)
  // The hum of it winding up lifts every head for a moment before the shot.
  if (fire.charge > .3 && !hummed && !fire.locked) { hummed = true; life.startle(player,9,'hum',.42) }
  else if (fire.charge < .1) hummed = false
  blaze.lend(fire.flash,player)
  controls.thumb.charge(fire.charge,fire.locked)
  burn.uniforms.blastLight.value = fire.light
  if (head) {
    head.localToWorld(lens.set(0,.39,-.86))
    ahead.set(0,0,-1).transformDirection(head.matrixWorld)
    // Whoever looks along it has the brightest of it right in front of him.
    light.shine(lens,ahead,mind.lantern*(eyes.on ? .45 : 1),eyes.on)
    oak.update(dt,time,player,head,gusts,eyes.on ? [...walk.feet,wake] : walk.feet)
    zzz.update(dt,head,mind.asleep,camera,light.night)
  }
  glowing.update(dt,time,focus,gusts)
  listen.update(dt,{pace:robot.pacing, night:light.night, wind:gusts.at(player), fires:light.uniforms.fires.value, charge:fire.locked ? 0 : fire.charge, mind, player})

  if (!shown) {
    ready.rehearse(time,focus)
    // Making the sounds takes long enough to have a turn of its own.
    setTimeout(listen.prepare,100)
  }
  // With his back to all of it nobody sees what the open water does.
  if (eyes.on ? player.x <= -8 || coastSeen(eyes.camera,600) : sea.always || player.x < -4) sea.roll()
  // How much of the coast the camera takes in, looking down it at a slant. What the water does to
  // the sand is too fine to see from the far side of the meadow, and a phone works it out some
  // 30 times a second. With his back to it, a few times a second keeps it going until he turns
  // round, as long as he is not leaving footprints in it.
  if (eyes.on ? player.x < 6 : sea.always || player.x < -4) {
    ebb += dt
    if (ebb > (eyes.on && player.x > -8 && !coastSeen(eyes.camera) ? .12 : coarse ? .03 : 0)) {
      const reach = eyes.on ? 30 : (camera.top*1.87+camera.right*.32)/Math.min(1,glance.zoom)+1
      shore.render(renderer,ebb,focus.z,reach)
      foam.render(renderer,ebb,focus,reach)
      ebb = 0
    }
  }
  foam.brook(renderer,dt,focus,eyes.on ? 16 : camera.right/Math.min(1,glance.zoom)+3)
  spots.update(dt)
  if (coming?.rise(dt)) coming = null
  draw()
  eyes.over(dt,{time, asleep:!!mind?.asleep, light:1-.6*light.night})
  drawn?.()
  // The first few pictures are still for the graphics card to catch its breath.
  if (++shown === 4) door.ready(eyeAt)
  if (shown === 90 && panel.open) eyes.prepare().catch(() => {})
  panel.end()
}

// Nothing is seen until all of it is there: the robot, the ground, the plants and
// the animals. If the animals cannot be fetched, or take too long, the rest still
// goes on without them, and they turn up when they can.
const ready = readying({renderer,scene,camera,post,portrait,aside:shore})
eyes.prepare = now => inside.build({renderer,scene,camera:eyes.camera,post,now,quiet:() => !driven && !eyes.closing, paint:draw, last() {
  // Once all of it, painted over before anybody sees it.
  if (eyes.on && !eyes.drowsy || !head) return
  const near = facing => { light.update(.001,time,focus,facing,camera); oak.update(.001,time,player,head,gusts,walk.feet) }
  const facing = eyes.borrow(head)
  nearing.look(eyes.camera,.016)
  distance.visible = true
  near(facing)
  post.render(time,focus,{eye:eyes.camera})
  nearing.look(null)
  distance.visible = false
  near(null)
  draw()
}})
eyes.made = () => inside.ready
eyes.drawn = async count => {
  while (count--) await new Promise(done => { drawn = done })
  await within(finished(renderer),4)
}
const built = ready.first(focus)
// While the graphics card is busy is also the time to ask for the sound card.
laid.then(listen.open)
laid.then(() => door.loaded('place'))
// The graphics card is the slowest of all on a phone, and says which of the shaders it has done.
const painting = setInterval(() => {
  const all = renderer.info.programs
  if (all?.length) door.loaded('paint',.7*all.filter(program => program.isReady()).length/all.length)
},100)
const peopled = Promise.all([arrival,laid]).then(populate).catch(error => console.error(error))
// Those who are all but there are waited for.
const wait = async () => {
  await within(peopled,12)
  if (making) await within(peopled,8)
  else alone = true
}
Promise.all([built,arrival.then(wait)]).then(() => ready.build(focus)).then(() => { clearInterval(painting); door.loaded('paint'); deal(2); renderer.setAnimationLoop(frame) })
