import { apart, deal, fixed, part } from './random.js'
import * as THREE from 'three'
import { living } from './animals/life.js'
import { grown, menagerie } from './animals/zoo.js'
import { pace } from './drawing/pace.js'
import { renderers } from './drawing/renderer.js'
import { soften } from './shading/read.js'
import { finish } from './drawing/post.js'
import { drawing } from './drawing/alone.js'
import { arriving, persist } from './drawing/arriving.js'
import { readying, finished, unlessStuck, within } from './drawing/ready.js'
import { turns } from './drawing/turns.js'
import { inside } from './drawing/inside.js'
import { shadowType } from './drawing/shadows.js'
import { solid } from './drawing/stencil.js'
import { watcher as watching } from './interface/camera.js'
import { intro } from './interface/intro.js'
import { afar } from './plants/afar.js'
import { grass } from './plants/grass.js'
import { meadow } from './plants/meadow.js'
import { rockCollision } from './world/solids.js'
import { nearing } from './plants/near.js'
import { picture } from './drawing/picture.js'
import { pads, tree } from './plants/tree.js'
import { lamps, laser } from './robot/laser.js'
import { barrier, wallAt } from './world/barrier.js'
import { horizon } from './world/beyond.js'
import { burnField } from './world/burn.js'
import { dew } from './world/dew.js'
import { etch } from './world/etched.js'
import { ground } from './world/ground.js'
import { tides } from './world/moon.js'
import { pebbles } from './world/pebbles.js'
import { relics } from './world/relics.js'
import { coast, sea as ocean } from './world/sea.js'
import { daylight } from './world/sky.js'
import { streaks } from './world/streaks.js'
import { puddleTops } from './world/puddles.js'
import { rainfall } from './world/rain.js'
import { columns, rows } from './world/runoff.js'
import { chart } from './world/chart.js'
import { surveyed } from './world/surveyed.js'
import { swing as ropeSwing } from './world/swing.js'
import { flood, height, surface } from './world/terrain.js'
import { trails } from './world/trail.js'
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
const scene = inside.world = new THREE.Scene()
const renderer = await renderers()
// Asking each shader whether it is all right makes the page wait for the answer.
renderer.debug.checkShaderErrors = import.meta.env.DEV
renderer.shadowMap.enabled = true
renderer.shadowMap.type = shadowType
document.body.prepend(renderer.domElement)
const watcher = watching({scene,renderer,calm})
const {camera, focus, view} = watcher

// The place. It is made in a few turns, so the page can show its first words meanwhile.
// Without the 1 it would go ahead of whatever waits already, such as the percent. The same life every time keeps its order.
// Whoever comes in between throws the dice as well, so each turn begins with fresh ones.
let turn = 100
const breath = async () => {
  await new Promise(done => setTimeout(done,fixed ? 0 : 1))
  if (!fixed) deal(turn++)
}
// For what takes too long in one go. The same life every time does it in one go all the same: any turn in
// between would change the order of things.
const whole = steps => {
  for (;;) {
    const {done, value} = steps.next()
    if (done) return value
  }
}
const turnwise = async steps => {
  for (;;) {
    const {done, value} = steps.next()
    if (done) return value
    await breath()
  }
}
const light = daylight(scene,coarse)
soften(light.sun.shadow)
const moon = tides(flood,light)
const glares = lamps(scene)
const gusts = wind(light.uniforms)
const post = finish(renderer,scene,camera,light.uniforms,light.sun,coarse)
const burn = burnField()
const shore = coast(coarse)
// Somebody waits for what the picture begins with, so the graphics card gets to know that as soon as it
// is there. All the rest comes in behind it, one thing after the other.
const alone = drawing({renderer,scene,camera,post})
const ready = readying({renderer,scene,camera,post,aside:shore})
const queue = turns({renderer,scene,camera,post,draw:alone})
// What is drawn wherever it is may well be gone again by the time he is here. And the same life every
// time has to be made in the same order, with nothing in between: even a name for a shader is a roll.
watcher.resize(post,0)
const buried = relics(scene,light.uniforms,coarse)
const trail = trails()
const weather = showers(light.uniforms,gusts)
const life = living(weather)
const drains = chart('runoff',columns,rows)
const etched = etch(renderer)
// The same life every time has all of the land there from the start, however long that takes.
if (fixed) await surveyed('all')
const {laid, soil, fit} = ground(scene,burn,light.uniforms,shore.uniforms,trail,drains,etched,await surveyed('strip0'))
door.loaded('place',0.3)
await breath()
const growing = meadow(scene,light.uniforms,burn)
const {rocks, large, standing, flowers, update:bendFlowers} = fixed ? whole(growing) : await turnwise(growing)
if (!fixed) await breath()
const {move, obstacles, footing} = rockCollision(rocks)
const oak = tree(scene,light.uniforms,view,coarse,life)
obstacles.push(oak.obstacle)
// Dead things that move are drawn the way animals are, all in one go.
const loose = menagerie(scene,{parts:11,vertices:1100,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,...solid})})
const plank = ropeSwing(loose,oak)
const strokes = streaks(scene,light.uniforms,view)
const edge = barrier(scene,light.uniforms)
const rain = rainfall(scene,light.uniforms,burn.uniforms.clock,gusts,pads,coarse)
puddleTops(scene,light.uniforms,burn,etched)
const drops = dew(scene,light.uniforms,trail,coarse)
door.loaded('place',0.6)
await breath()
const sowing = grass(scene,burn,light.uniforms,obstacles,trail,coarse)
const lawn = fixed ? whole(sowing) : await turnwise(sowing)
const distance = horizon(scene,soil,(land,lie) => afar(land,lie,lawn,coarse))
renderer.shine?.(scene,light.sun)
const stones = pebbles(loose,obstacles)
// Added last: it stops a driver, but grass and pebbles still belong under it.
obstacles.push(plank.core,...buried.obstacles,...large)
door.loaded('place',0.8)
// By now the second half of it is here as well.
const {
  butterflies, pollen, fireflies, portraits, poking, looking, visiting, lids, spotting, controlling, panels, dandelions, alive, cable, driving, finishBody, weld,
  gait, chin, loadRobot, marking, solids, soaking, shot, snore, sound, prints, drips, embers, flames, flotsam, gusty, rainbow, heavens, stream, water
} = await persist(() => import('./second.js'))
await breath()
const player = new THREE.Vector3(0,0,4)
watcher.settle(player,height(player.x,player.z))
const flock = butterflies(scene,flowers,obstacles,player,life)
const glowing = fireflies(scene,light.uniforms,flock.flock,coarse,life)
const dust = pollen(scene)
const sparks = embers(scene)
const brook = stream(scene,light.uniforms,burn.uniforms.clock,standing,sparks)
const blaze = flames(scene,sparks,light.uniforms)
const zzz = snore(scene)
const clocks = dandelions(scene,burn,light.uniforms,sparks.scale,coarse,gusts)
const puddles = water(light.uniforms,sparks,stones.stones)
post.waves = puddles.map
const wetness = soaking({weather,sparks,tree:oak,sky:light.uniforms})
blaze.roof = oak.roof
const sea = ocean(scene,light.uniforms,shore,sparks,coarse,renderer)
const adrift = flotsam(scene,sea,oak.leaf,coarse)
oak.adrift = adrift.take
sea.around(buried.wet,buried.afloat)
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
const fire = laser(scene,[...rocks,...oak.trunk,...buried.targets],{lamps:glares, dust:sparks, reach:wallAt, ground:height, top:surface, calm,
  onFire:shot({camera, watcher, burn, sparks, flowers, edge, puddles, life, sea, adrift, clocks, oak, plank, buried, stones, blaze, obstacles, listen, mind:() => mind})})
post.glare = fire.glare
const eyes = looking(scene,heavens(scene,light.uniforms,light.sun),lids(renderer.domElement,post,calm),calm)
const visit = visiting({canvas:renderer.domElement, camera, player, head:() => head, mind:() => mind, eyes, calm, coarse, away:() => door.open, ready:() => settled && !fire.locked,
  // By himself again at once, unless somebody keeps walking.
  left:() => robot.release()})
const controls = controlling({
  him:visit, canvas:renderer.domElement, watcher, coarse, door, busy:() => panel.open, eyes,
  spotted:(x,y) => spots.touch(x,y,focus), pointed:(x,y) => spots.point(x,y,focus), touched:(x,y) => touched(x,y)
})
const {glance, direction} = controls
const touched = poking({burn, flowers, clocks, flock, life, oak, plank, puddles, sparks, stones, listen, drips:dripping, wetness:weather.wet})
const portrait = portraits({renderer, scene, post, scales:[sparks.scale,glowing.scale,drops.scale], night:light.uniforms.night})
const spots = spotting({canvas:renderer.domElement, life, glowing, wild:() => wild, portraits:portrait, calm,
  away:() => door.open || visit.coming || eyes.closing, click:at => listen.tiny('shutter',at,1), him:visit})
const marks = marking({flowers,trail,sparks,dust})
const robot = driving({
  player, facing:Math.atan2(view.x,view.z)-Math.PI, move, obstacles, overhead:oak.boughs, edge, sparks, watcher,
  onEdge(point) { mind.bonk(); eyes.knock(direction.x,direction.z,1); listen.say('startled',player,4) },
  onCollide(thing, force) {
    eyes.knock(direction.x,direction.z,force)
    if (!thing.bumped?.(direction,force,player)) {
      listen.knock(force,thing.center)
      life.startle(thing.center,3+5*force,'thump',.3+.6*force)
    }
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
  mind = alive({
    robot:him, head, jaw, player, view, motion:robot.motion, obstacles, room:[stones.room,plank.room],
    blaze, flock, flowers, pollen:dust, pebbles:stones, tree:oak, swing:plank, clocks, puddles, sea, weather, soak:wetness, drips:dripping, bow, finds:buried.things, wind:gusts, sky:light.uniforms,
    say:(mood, gap = 1) => listen.say(mood,player,gap), dab:(at,ground) => listen.dab(at,ground), burst:marks.burst
  })
  if (import.meta.env.DEV) window.robot = {spots, eyes, wetness, dripping, weather, bow, drains, rain, life, get wild() { return wild }, get him() { return him }, moon, blaze, oak, plank, edge, trail, walk, jaw, move, obstacles, clocks, puddles, sea, adrift, buried, shore, scene, mind, flock, player, head, focus, fire, burn, flowers, camera, stones, gusts, light, lawn, renderer, post, portrait}
}, () => {
  document.querySelector('#error').textContent = 'Could not load the robot.'
  door.failed()
  // Nothing else goes ahead without him.
  return new Promise(() => {})
})

// Detail changes over several seconds, so nobody sees it happen.
const detail = {grass:1, simple:0}
let rough = 0
const resize = () => watcher.resize(post,rough)
// Phones aim for a smooth 60, so they get help sooner. On a computer a steady
// 30 is usually the browser saving power.
const keepUp = pace(level => {
  if (rough === level) return
  rough = level
  if (Math.min(innerWidth,innerHeight) < 600) resize()
},coarse ? 50 : 26)
function settleDetail(dt) {
  const ease = (value,goal) => value+THREE.MathUtils.clamp(goal-value,-.12*dt,.12*dt)
  detail.grass = ease(detail.grass,[1,.62,.42][keepUp.level])
  lawn.thin(detail.grass)
  detail.simple = ease(detail.simple,keepUp.level > 1 ? 1 : 0)
  post.simplify(detail.simple)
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
const panel = panels({
  eyes, weather, bow, light, moon, renderer, watcher, post, keepUp, robot, player, life, gusts, edge, resize, mind:() => mind,
  prepare() { if (settled) eyes.prepare().catch(() => {}) },
  // Nothing else goes on meanwhile, or it would be measured too, and the detail would go down.
  async measure(told) {
    if (!settled) throw new Error('still loading')
    const {prices} = await import('./interface/prices.js')
    renderer.setAnimationLoop(null)
    try { return await prices({renderer,scene,post,told,draw}) } finally { renderer.setAnimationLoop(frame) }
  },
  arrive() { walk?.settle(); mind?.settle(); watcher.settle(player,height(player.x,player.z)) }
})

// The animals and the taller plants. Fetched while the ground is being laid.
const fetched = persist(() => import('./wildlife.js'))
// What the page shows until there is a meadow. Nothing the meadow needs is still on its way then, so that can have its paint.
const sight = document.querySelector('#sight')
fetched.then(() => sight.colors?.())
async function populate() {
  const {wildlife} = await fetched
  // Whoever is here before them sees them come out of the ground, once all of it is ready.
  if (late) coming = arriving(scene,queue)
  const made = await wildlife({
    loaded:much => door.loaded('animals',much), scene, camera, coarse, life, light, sky:light.uniforms, burn, trail, puddles, sea, sparks, oak, plank, flowers, stones, blaze, buried, flock,
    wind:gusts, detail:() => keepUp.level, say:listen, view, obstacles,
    robot:{at:player, get feet() { return feet() }, get head() { return head }, get pace() { return robot.pacing }, get driven() { return driven }, get asleep() { return mind?.asleep ?? 0 }, get mind() { return mind }}
  })
  mind.meet(made.world)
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
// How many pictures have been drawn. `?report` asks as well.
export let shown = 0
let driven = false, dark = null, hummed = false, drawn = null, coming = null, late = false, settled = false
// Where the page begins with a painting, everything holds the pose it has there until that is done.
let held = !fixed && !!sight.ask
const lens = new THREE.Vector3(), ahead = new THREE.Vector3()
const paint = () => post.render(time,focus,{eye:eyes.on && head ? eyes.camera : null})
// While things are still coming in, whatever is not there yet is left out. WebGL does that by itself.
const draw = () => queue.over ? paint() : void renderer.ahead(paint)
// How long the shore has been waiting for its turn.
let ebb = 0
// As much of the coast as can still be made out through his eye.
const strand = new THREE.Box3()
function coastNear() {
  strand.min.set(-60,-2,focus.z-34)
  strand.max.set(-8,3,focus.z+34)
  return picture.meets(strand)
}
function frame(now) {
  // Some phones ask for 120 pictures a second, and get hot in the hand making them. They get every second one.
  // With 90 they get all of them: half would be too few, and two out of three would jerk.
  if (coarse && now-last < 9.5) return
  if (held) {
    last = now
    if (shown > 3) return
    deal(50+shown)
  }
  panel.begin(now)
  const dt = think(now)
  apart(() => show(dt))
  panel.end()
}
/* All that happens in one of them, and how many seconds that was. */
function think(now) {
  const passed = (now-last)/1000
  last = now
  // Nor while the painting takes its share of the work.
  const busy = !settled || !!coming || held || !fixed && !!post.cross?.on
  keepUp.frame(passed,busy)
  settleDetail(Math.min(.04,passed))
  const dt = Math.max(.001,Math.min(.04,passed)*panel.rate)
  time += dt

  // Who is in charge, and where that takes him.
  visit.update(dt)
  const steering = controls.read(dt) && !visit.coming
  const firing = controls.firing && !visit.coming
  const taken = robot.taken(dt,steering || controls.calling,firing,eyes.on) && !visit.coming || panel.still
  if (taken !== driven) {
    driven = taken
    document.body.classList.toggle('driven',driven)
  }
  mind.sill = eyes.on ? eyes.sill : null
  mind.update(dt,driven,fire.charge)
  panel.perform()
  if (!driven && !fire.locked) robot.roam(dt)
  robot.update(dt,time,{driven, steering:steering && !fire.locked, direction, running:controls.running, water:sea.water(player.x,player.z), mind, facing:eyes.on ? eyes.facing : null, up:eyes.look.pitch})
  robot.walk(dt,walk,mind.pose)

  // The world, and what he does to it.
  gusts.update(dt,focus)
  weather.update(dt)
  bow.update(dt,player)
  rain.over(player.x,height(player.x,player.z)+1.5,player.z,.62)
  rain.update(dt,time,focus)
  lawn.update(time)
  flock.update(dt,time,{position:player, speed:robot.pacing, seat:weather.rain.value > .1 ? null : mind.seat ?? null, rain:weather.rain.value, wind:gusts, night:light.night})
  blow(dt)
  // In the painting the wind only shows in what it bends.
  strokes.update(dt,time,focus,post.cross?.on ? {blowing:false} : gusts)
  // Slowly he steps over them. Backing away from his pile, he would have it down again.
  if (robot.pacing > 2) for (const foot of feet()) stones.disturb(foot,.38,robot.going.x/robot.pacing,robot.going.z/robot.pacing,.36*robot.pacing)
  stones.update(dt)
  if (gusts.blowing && stones.placed() > 3 && gusts.at(stones.pile) > .8 && Math.random() < dt*.5) stones.topple()
  clocks.update(dt,time,feet(),robot.going)
  if (eyes.on && robot.pacing > 1.4) stir(dt)
  plank.update(dt,time,body.update(),gusts)
  if (plank.knock > .5) mind.shove(plank.from,plank.knock)
  edge.update(dt,time,player,robot.pressing)
  blaze.rain = weather.rain.value
  blaze.update(dt,time,feet())
  wetness.wade(Math.max(puddles.waded,sea.waded))
  wetness.update(dt,player,head)
  dripping.update(dt)
  marks.tread(dt,feet(),body)
  mud.update(dt,feet(),walk.yaw)
  puddles.update(dt)
  brook.update(dt,focus,sea,puddles)
  moon.update(dt)
  sea.update(dt,player,walk.yaw)
  buried.update(dt,time)
  drops.update(time,focus)
  adrift.update(dt,time,feet(),{x:player.x,pace:robot.pacing},gusts)
  burn.uniforms.clock.value = time
  burn.uniforms.blastAge.value += dt
  sparks.update(dt)
  bendFlowers(dt)
  grown.size = coming?.size ?? 1
  wild?.update(dt,time)
  dust.update(dt)

  // Where it is all seen from.
  const glanced = glance.update(dt)
  watcher.update(dt,time,{player, ground:height(player.x,player.z), driven, drive:robot.motion.velocity, friend:driven ? null : mind.beside, frame:driven ? null : mind.frame, framing:door.update(dt), fire, close:mind.close, glance:glanced, visit})
  distance.visible = sea.far = eyes.on
  light.update(dt,time,focus,eyes.on ? eyes.facing : null,camera)
  const night = light.night > .5
  if (night !== dark) {
    dark = night
    document.body.classList.toggle('night',dark)
    nameToggle()
  }
  camera.updateMatrixWorld()

  // The rest of him, now that it is known where he stands and who is looking.
  if (driven && !fire.locked) controls.aim(dt,{head, mind, drive:robot.motion.velocity, fire, firing})
  mind.apply(dt,fire.locked)
  wire.update(dt)
  if (eyes.on) {
    // He screws up his eye a little to take aim.
    eyes.camera.zoom = 1+.07*fire.charge
    eyes.update(dt,time,{head, at:player, driven, feet:feet(), knees:walk.knees, pace:robot.pacing, going:robot.going, room:robot.room, down:mind.down, crane:mind.crane, shaking:wetness.shaking})
  }
  nearing.look(eyes.on ? eyes.camera : null,dt)
  fit(eyes.on ? eyes.camera.position : null)
  // From here on it is known who looks, and from where.
  const grain = eyes.on ? eyes.grain(watcher) : watcher.grain*glanced*visit.zoom
  picture.look(eyes.on ? eyes.camera : camera,grain)
  sparks.scale.value = glowing.scale.value = drops.scale.value = grain
  loose.update()
  wild?.show()
  fire.update(dt,head,firing && driven,eyes.on ? eyes.camera : null)
  // The hum of it winding up lifts every head for a moment before the shot.
  if (fire.charge > .3 && !hummed && !fire.locked) { hummed = true; life.startle(player,9,'hum',.42) }
  else if (fire.charge < .1) hummed = false
  // And whoever is where it will go does not wait to see what comes of it.
  if (fire.winding && !fire.locked) life.aimed(fire.aim(eyes.on ? eyes.camera : null),fire.winding)
  blaze.lend(fire.flash,player)
  controls.thumb.charge(fire.charge,fire.locked)
  burn.uniforms.blastLight.value = fire.light
  head.localToWorld(lens.set(0,.39,-.86))
  ahead.set(0,0,-1).transformDirection(head.matrixWorld)
  // Whoever looks along it has the brightest of it right in front of him.
  light.shine(lens,ahead,mind.lantern*(eyes.on ? .45 : 1),eyes.on)
  oak.update(dt,time,player,head,gusts,eyes.on ? [...walk.feet,wake] : walk.feet)
  zzz.update(dt,head,mind.asleep,camera,light.night)
  glowing.update(dt,time,focus,gusts)
  listen.update(dt,{pace:robot.pacing, night:light.night, wind:gusts.at(player), fires:light.uniforms.fires.value, charge:fire.locked ? 0 : fire.charge, mind, player})
  return dt
}
function show(dt) {
  if (fixed && !shown) ready.rehearse(time,focus,portrait)
  // With his back to all of it nobody sees what the open water does.
  if (sea.seen) sea.roll()
  // How much of the coast the camera takes in, looking down it at a slant. What the water does to
  // the sand is too fine to see from the far side of the meadow, and a phone works it out some
  // 30 times a second. With his back to it, a few times a second keeps it going until he turns
  // round, as long as he is not leaving footprints in it.
  if (lapping && (eyes.on ? player.x < 6 : sea.seen)) {
    ebb += dt
    const usual = coarse ? .03 : 0
    const pause = eyes.on && player.x > -8 && !coastNear() ? .12 : usual
    if (ebb > pause) {
      const reach = eyes.on ? 30 : (camera.top*1.87+camera.right*.32)/Math.min(1,glance.zoom)+1
      shore.render(renderer,ebb,focus.z,reach)
      ebb = 0
    }
  }
  spots.update(dt)
  if (coming?.rise(dt)) coming = null
  if (post.cross?.update(dt,!door.open)) renderer.domElement.style.imageRendering = ''
  draw()
  eyes.over(dt,{time, asleep:!!mind.asleep, light:1-.6*light.night})
  drawn?.()
  // The first few pictures are still for the graphics card to catch its breath.
  if (++shown === 4) {
    door.ready()
    if (held) painted()
    else part()
    follow().catch(error => console.error(error))
  }
}

/* The painting is asked for. Once it is as good as done the page draws it from there on, and lets it live. */
async function painted() {
  const asked = within(sight.ask(),9)
  post.cross.prepare()
  // The finished painting stays for as long as its last shaders need. Nobody misses anything meanwhile.
  const known = unlessStuck(hear => renderer.ahead(paint,hear)).catch(() => {})
  // One that never gets done holds nobody up for good.
  const painting = await asked
  if (painting) await known
  part()
  held = false
  if (!painting) {
    post.cross?.drop()
    // Too late. Otherwise there is none, and the pencil goes on by itself.
    if (painting === undefined) sight.taken()
    return
  }
  // Its lines are finer than the pixels of the real picture, and a canvas may be drawn only as fine as it says it is.
  renderer.domElement.style.imageRendering = 'auto'
  post.cross.begin(painting,head)
  gusts.blow(.46,13)
  mind.play('wake')
  // Until that is there its sheet stays on top.
  requestAnimationFrame(() => requestAnimationFrame(sight.taken))
}

// Whoever is waiting for it goes first. Otherwise it is only done when nothing else is going on, and never
// on a phone that has trouble keeping up.
eyes.prepare = () => inside.build({renderer,scene,camera:eyes.camera,post,may:() => eyes.awaited || !driven && !eyes.closing && !keepUp.level,paint:draw})
eyes.made = () => inside.ready
eyes.drawn = async count => {
  while (count--) await new Promise(done => { drawn = done })
  await within(finished(renderer),4)
}
// Whether the sand can remember anything yet.
let lapping = false
// While the graphics card is busy is also the time to ask for the sound card.
laid.then(listen.open)
laid.then(() => door.loaded('place'))
const washed = async () => { await ready.shore(); lapping = true }
async function open() {
  await Promise.all([arrival,laid,surveyed('all')])
  // On a slow connection nobody waits for the animals.
  const arrived = fetched.then(() => true)
  const tooLong = new Promise(done => setTimeout(done,Math.max(0,12000-performance.now())))
  late = !await Promise.race([arrived,tooLong])
  if (!late) await populate()
  // The same life every time has to begin with everything there.
  if (!fixed) {
    // A few times round without a picture, and it is known what there is to be seen. And he has looked up by
    // then, as he has in the picture that is there until now, so that one can turn into the other.
    deal(4)
    for (let i = 0; i < 6; i++) think(last+40)
    // His likeness in the puddle may come later where a painting lies over it until then. Any other picture would lose it for a moment.
    post.own.resting = !!sight.ask
    queue.rest()
  }
  await ready.build(focus,queue.here,much => door.loaded('paint',.9*much))
  await washed()
  if (fixed) await queue.first()
  door.loaded('paint')
  deal(2)
  last = performance.now()
  renderer.setAnimationLoop(frame)
}
/* As soon as there is something to look at. */
async function follow() {
  // Making the sounds takes long enough to have a turn of its own.
  if (!fixed) queue.job(async () => listen.prepare())
  queue.job(async () => { post.own.resting = false })
  // He has had his picture taken already when all of it was drawn once.
  const photograph = () => { if (!fixed) queue.job(() => ready.photograph(portrait)) }
  photograph()
  await queue.go()
  settled = true
  if (panel.open) eyes.prepare().catch(() => {})
  if (!late) return
  // Nothing waits for them: they may never come.
  await populate()
  photograph()
}
open().catch(error => console.error(error))
