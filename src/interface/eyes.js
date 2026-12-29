import * as THREE from 'three'
import { height, surface } from '../world/terrain.js'
import { clamp, wrap } from '../robot/range.js'
import { spring } from '../robot/spring.js'

/*
 * What he sees, from where the beam comes out. Only #debug asks for it. The view sits right
 * at his lens, and what happens to him is felt in it: his steps, a knock, his lids.
 */
const lens = new THREE.Vector3(0,.39,-.9)
const {smoothstep} = THREE.MathUtils

export function eyes(scene, above, glass, calm) {
  const camera = new THREE.PerspectiveCamera(70,1,.08,150)
  const fog = {near:0, far:0}
  const ahead = new THREE.Vector3(), turned = new THREE.Euler(0,0,0,'YXZ'), neck = new THREE.Vector3(), to = new THREE.Vector3(), loose = new THREE.Vector3(), facingBy = new THREE.Quaternion()
  let on = false, facing = 0, wide = 70, rise = null
  // Where the visitor has turned to. And while he looks about by himself, where the picture has
  // got to: a bird's quick turns of the head are nothing to look out of, so it comes after him.
  const look = {yaw:0, pitch:-.1}, view = {yaw:0, pitch:0, roll:0, x:0, y:0}
  let led = false, own = 0, bent = 0, low = 0, drawn = 0, fast = 0, was = 0, surge = 0
  // Where a click has sent his look, and for how much longer he peers at something far off.
  let sent = null, peering = 0, peered = 0
  // How much further up his neck goes to see into something.
  let craned = 0
  // How high the ground is under him, and how fast it goes down.
  let stood = 0, falling = 0
  // A step, or a bump: down, forward and a nod, each on a soft spring.
  const dip = spring(0,3,.7), sway = spring(0,1.7,.8), nod = spring(0,2.1,.6), push = {x:spring(0,2.4,.6), z:spring(0,2.4,.6)}
  let known = false
  const steps = [], blink = {age:9, next:6}
  let shaken = false, shut = 0, closing = 0, wish = null, before = null, held = 0
  // The ground around him, without its small bumps.
  const floor = ({x,z}) => (height(x-.8,z)+height(x+.8,z)+height(x,z-.8)+height(x,z+.8))/4
  const easing = (rate, dt) => 1-Math.exp(-rate*dt)

  // From in here one sees a good deal further. A window of another size brings back the haze
  // for seeing it from above, so remember that for when he is looked at again.
  function clear() {
    if (scene.fog.far === 118) return
    fog.near = scene.fog.near
    fog.far = scene.fog.far
    scene.fog.near = 14
    scene.fog.far = 118
  }
  // Never faster than a person would, and gently at both ends.
  function follow(yaw, pitch, dt) {
    view.y = clamp(view.y+(wrap(yaw-view.yaw)*25-view.y*10)*dt,-2.3,2.3)
    view.x = clamp(view.x+((pitch-view.pitch)*25-view.x*10)*dt,-1.5,1.5)
    view.yaw = wrap(view.yaw+view.y*dt)
    view.pitch += view.x*dt
  }

  // A foot that comes down is felt, softly, and every other pair a little to the other side.
  function tread(feet, pace, {x,z}) {
    let landed = 0
    feet.forEach((foot,i) => {
      const up = foot.y-height(foot.x,foot.z)-.185, was = steps[i] ?? 0
      steps[i] = up
      if (was > .03 && up <= .03) landed = i < 2 ? 1 : -1
    })
    if (!landed || pace < .3) return
    const weight = .35+.65*smoothstep(pace,.5,5)
    dip.velocity -= .4*weight
    sway.velocity += .12*weight*landed
    // Going through water at a trot, some of it gets up here.
    if (pace > 2.2 && surface(x,z)-height(x,z) > .1 && Math.random() < .2) glass.splash(1)
  }

  // His own head is never in the picture, wherever the view has had to draw back to. It still
  // throws its shadow, and still shows in the water, so it is only left out for this one camera.
  function unseen(head) {
    known = true
    head.traverse(part => {
      if (!part.isMesh && !part.isSprite || part.userData.held) return
      let kept = null
      part.onBeforeRender = (_, scene, seen, shape, material) => {
        if (seen !== camera) return
        kept = [material.colorWrite,material.depthWrite]
        material.colorWrite = material.depthWrite = false
      }
      part.onAfterRender = (_, scene, seen, shape, material) => {
        if (seen === camera) [material.colorWrite,material.depthWrite] = kept
      }
    })
  }

  const api = {
    camera,
    get on() { return on },
    set on(value) {
      if (value === on) return
      on = value
      rise = null
      led = false
      sent = null
      peering = peered = craned = drawn = 0
      above.shown = on
      glass.clear()
      if (on) clear()
      else Object.assign(scene.fog,fog)
    },
    /* In or out with his lids closing over the change. */
    enter(value) {
      wish = value === on ? null : value
      if (wish && held !== null) { held = null; api.prepare().catch(() => {}).then(() => { held = 0 }) }
    },
    /* Whatever has to be there before he can look out. His lids stay shut until it is. */
    prepare:async () => {},
    /* Which way he looks, over the ground. Walking on means that way. */
    get facing() { return facing },
    /* Which way and how far up the visitor wants to look, for his head to follow. */
    look,
    turn(x, y) {
      if (x || y) sent = null
      look.yaw = wrap(look.yaw+x)
      look.pitch = clamp(look.pitch+y,-1.22,1)
    },
    /* A click on this spot of the page, with something there this `far` off: his look goes there by
       itself, unless something else turns it. If it is nothing near he screws up his eye. */
    toward(x, y, far) {
      to.set(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(camera).sub(camera.position)
      sent = {at:to.setLength(Math.min(far,60)).add(camera.position).clone(), age:0}
      if (calm.matches) return
      if (far > 60) peering = 1.5
      else nod.velocity -= .22
    },
    /* Whether it is still on its way there. */
    get sent() { return !!sent },
    /* The lower rim of what he sees, a little to one side: somewhere to sit. */
    sill:target => camera.localToWorld(target.set(.2,.04-.72*Math.tan(camera.fov*Math.PI/360),-.72)),
    /* How wide he sees, in degrees from top to bottom. */
    get wide() { return wide },
    set wide(value) { wide = value },
    /* Pixels to a metre, one metre away. */
    grain:({camera:{top}, grain}) => top*grain/Math.tan(camera.fov*Math.PI/360),
    /* Ran into something, going that way. */
    knock(x, z, force) {
      if (calm.matches) return
      push.x.velocity -= x*force*1.1
      push.z.velocity -= z*force*1.1
      dip.velocity -= .25+force*.75
      nod.velocity -= .3+force*1.1
      if (force > .7) blink.age = 0
    },
    /* `at` is where he stands, `driven` whether the visitor turns his head, and `room` how
       much space there is round a spot. `down` is where a scene has him look, if it matters, `crane`
       how much further his neck goes, and `shaking` whether he is at it like a wet dog. */
    update(dt, time, {head, at, driven, feet, pace, going, room, down = null, crane = 0, shaking = false}) {
      const body = head.parent
      clear()
      if (sent && driven) {
        sent.age += dt
        // His eye goes along with his head, so it is worked out again all the way.
        to.subVectors(sent.at,camera.position)
        const some = easing(8*Math.min(1,sent.age/.14),dt), left = wrap(Math.atan2(-to.x,-to.z)-look.yaw)
        const down = clamp(Math.atan2(to.y,Math.hypot(to.x,to.z)),-1.1,.9)-look.pitch
        look.yaw = wrap(look.yaw+left*some)
        look.pitch += down*some
        if (Math.hypot(left,down) < .004 || sent.age > 1.2) sent = null
      }
      bent += ((down === null ? 0 : 1)-bent)*easing(4,dt)
      if (down !== null) low = down
      if (!known) unseen(head)
      head.updateWorldMatrix(true,false)
      head.localToWorld(neck.set(0,0,0))
      head.localToWorld(camera.position.copy(lens))
      turned.setFromRotationMatrix(head.matrixWorld,'YXZ')
      const fresh = rise === null
      if (fresh || led !== driven) Object.assign(view,fresh ? {yaw:turned.y, pitch:turned.x} : before,{x:0, y:0})
      led = driven
      let yaw = look.yaw, pitch = look.pitch
      if (!driven) {
        // By himself he holds his head up for whoever is above him. In here that is a little high.
        const bow = bent*(low-turned.x+.17)
        follow(turned.y,turned.x-.17+bow,dt)
        // A good shake would be sickening. A little of it will do, and the drops show the rest.
        yaw = view.yaw+(shaking && !calm.matches ? .1*wrap(turned.y-view.yaw) : 0)
        pitch = view.pitch
        to.subVectors(camera.position,neck).applyQuaternion(head.getWorldQuaternion(facingBy).invert())
        camera.position.copy(neck).add(to.applyQuaternion(facingBy.setFromEuler(turned.set(pitch+.17-bow,yaw,turned.z))))
      }
      view.roll += (turned.z-view.roll)*easing(driven ? 60 : 6,dt)
      craned += (crane-craned)*easing(2.5,dt)
      own += ((driven ? 1 : 0)-own)*easing(3,dt)

      // His steps are felt, but they do not shake the picture.
      const ground = floor(body.position), now = neck.y-ground
      rise = fresh ? now : rise+(now-rise)*easing(16-9*own,dt)
      camera.position.y += ground+rise-neck.y
      // Nor does all of his swinging about over his feet, while somebody else is steering.
      to.subVectors(body.position,at)
      if (fresh) loose.copy(to)
      loose.lerp(to,easing(24-12*own,dt))
      camera.position.x += loose.x*(1-.6*own)-to.x
      camera.position.z += loose.z*(1-.6*own)-to.z
      // Coming off a ledge or down a bank, he sinks into his knees where it levels out.
      const drop = fresh ? 0 : ((ground-stood)/dt-falling)*easing(12,dt)
      stood = ground
      falling = fresh ? 0 : falling+drop
      if (drop > 0 && falling < 0 && !calm.matches) dip.velocity -= .4*drop
      if (!calm.matches) tread(feet,pace,at)
      const still = 1-smoothstep(pace,.1,.8)
      dip.step(dt,calm.matches ? 0 : .007*still*Math.sin(time*1.5))
      // Getting going lifts his chin a little, and stopping lets it drop.
      const speed = -going.x*Math.sin(yaw)-going.z*Math.cos(yaw)
      surge += ((speed-was)/dt-surge)*easing(8,dt)
      was = speed
      nod.step(dt,calm.matches ? 0 : clamp(surge*.0035,-.045,.03))
      for (const one of [sway,push.x,push.z]) one.step(dt,0)
      camera.position.x += Math.cos(yaw)*sway.value+clamp(push.x.value,-.3,.3)
      camera.position.z += -Math.sin(yaw)*sway.value+clamp(push.z.value,-.3,.3)
      camera.position.y += dip.value+craned
      // Bent right over he cranes his neck, or there would be nothing to see but his own shins.
      // Not so far back on an upright phone, which would look right down into his body.
      const over = own*smoothstep(-pitch,.3,1.05), behind = innerWidth < innerHeight ? .2 : .5
      camera.position.x += Math.sin(yaw)*behind*over
      camera.position.z += Math.cos(yaw)*behind*over
      camera.position.y += .55*over

      // Whatever he does with his head, it is never inside anything: his neck gives way.
      let back = 0
      neck.y = camera.position.y
      for (; back < .9; back += .1) {
        to.lerpVectors(camera.position,neck,back)
        if (room(to.x,to.z,to.y) > -.2) break
      }
      drawn += (back-drawn)*easing(back > drawn ? 28 : 5,dt)
      if (drawn > .01) camera.position.lerp(neck,drawn)
      // Nor under the ground or the water, though he may well dip his nose in.
      camera.position.y += .4*drawn*(1-own)
      const {x,y,z} = camera.position
      camera.position.y = Math.max(y,surface(x,z)+.14+.2*own)

      facing = wrap(yaw)
      if (!driven) { look.yaw = facing; look.pitch = pitch }
      const spun = Math.abs(wrap(facing-(before?.yaw ?? facing)))/dt
      before = {yaw:facing, pitch}
      // He tips his head into every turn, which from in here tips the whole world.
      turned.set(pitch+nod.value,facing,calm.matches ? 0 : view.roll*(.35-.2*own)-sway.value*.4)
      camera.quaternion.setFromEuler(turned)

      fast += ((calm.matches ? 0 : smoothstep(pace,4.4,6.6))-fast)*easing(3,dt)
      camera.aspect = innerWidth/innerHeight
      peering = Math.max(0,peering-dt)
      peered += ((peering > 0 ? 1 : 0)-peered)*easing(peering > 0 ? 5 : 2.5,dt)
      // Held upright, a phone would be a slit to look through.
      camera.fov = (Math.max(wide,Math.atan(.42/camera.aspect)*360/Math.PI)+3.5*fast)*(1-.14*peered)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      above.update(dt,time)
      api.spun = spun
      // A visitor who throws his head about gets them off as well.
      shaken = shaking || spun > 9
    },
    /* How fast the view is turning. */
    spun:0,
    /* Lids and drops, last of all. `lid` is how far his own are open, `rain` what comes at him,
       and `doused` how much came down on him all at once. */
    over(dt, {time, lid = 1, driven, rain, doused, light}) {
      if (wish !== null) {
        closing = Math.min(1,closing+dt/.17)
        if (closing === 1 && !(wish && held === null)) { api.on = wish; wish = null; held = 4 }
      // And over the first few pictures, which take the longest.
      } else if (held > 0) held--
      else closing = Math.max(0,closing-dt/.34)
      let goal = 0
      if (on) {
        // The visitor's eyes blink with his: now and then, and in a quick turn.
        blink.age += dt
        blink.next -= dt*(api.spun > 3.5 ? 8 : 1)
        if (blink.next < 0) { blink.next = 7+Math.random()*7; if (driven && !calm.matches) blink.age = 0 }
        goal = Math.max(Math.max(0,1-lid)**1.6,blink.age < .15 ? .66 : 0)
        // Asleep there is a slit left, and it goes with his breath.
        goal = Math.min(goal,.9+.035*Math.sin(time*1.4))
        if (doused) glass.splash(Math.ceil(doused*14),1.5)
        glass.update(dt,rain*(.55+.45*smoothstep(look.pitch,-.7,.4)),shaken ? 1 : 0)
      }
      // A blink is over before they are all the way down. Sleep is not.
      shut += (goal-shut)*easing(goal > shut ? 11 : 15,dt)
      const turn = closing*closing*(3-2*closing)
      glass.close(Math.max(on ? shut : 0,turn),light)
      glass.render()
    }
  }
  return api
}
