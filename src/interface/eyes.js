import * as THREE from 'three'
import { height, surface } from '../world/terrain.js'
import { clamp, wrap } from '../robot/range.js'
import { spring } from '../robot/spring.js'

/*
 * What he sees, from where the beam comes out. Only #debug asks for it. The view sits right
 * at his lens, and what happens to him is felt in it: his steps, a knock, his lids.
 */
const lens = new THREE.Vector3(0,.39,-.9)
// How near the middle of a leg he may come: half its width, and what the picture needs.
const shank = .58
const {smoothstep} = THREE.MathUtils

export function eyes(scene, above, shutters, calm) {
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
  // How far he leans out of the way of his own legs.
  const lean = new THREE.Vector3(), leg = new THREE.Vector3(), past = new THREE.Vector3()
  // How high the ground is under him, and how fast it goes down.
  let stood = 0, falling = 0
  // A step, or a bump: down, forward and a nod, each on a soft spring.
  const dip = spring(0,3,.7), sway = spring(0,1.7,.8), nod = spring(0,2.1,.6), push = {x:spring(0,2.4,.6), z:spring(0,2.4,.6)}
  let known = false
  const steps = []
  let shut = 0, wish = false, changing = false, closing = false, back = null, light = 1, before = null
  // Whether his sight is still being made, how blurred it is, and whether his lids keep still.
  let drowsy = false, blurred = 0, held = false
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
  }

  // His own head is never in the picture, wherever the view has had to draw back to. It still
  // throws its shadow, and still shows in the water, so it is only left out for this one camera.
  function unseen(head) {
    known = true
    // His neck and the cable are on his back, right behind him when he looks round.
    for (const own of [head,...head.parent.children.filter(part => part.userData.neck)]) own.traverse(part => {
      if (!part.isMesh && !part.isSprite || part.userData.held) return
      let count = 0
      // WebGPU's renderer leaves it out by this.
      part.unseen = camera
      // None of its corners, and not no color: that would take the graphics card another shader.
      part.onBeforeRender = (_, scene, seen, {drawRange}) => { if (seen === camera) { count = drawRange.count; drawRange.count = 0 } }
      part.onAfterRender = (_, scene, seen, {drawRange}) => { if (seen === camera) drawRange.count = count }
    })
  }

  /* The lids close over it at once. If not all is there yet he comes to slowly: he sees what there is,
     as a blur that clears the more of it is made, and one more blink brings the rest. Whoever thinks
     better of it meanwhile is let out again. */
  async function change() {
    const blink = async (value, dim) => {
      closing = true
      await shutters.close(light)
      closing = false
      drowsy = dim
      if (dim) { shut = .45; blurred = 1; held = true }
      api.on = value
      await api.drawn(1)
    }
    changing = true
    shutters.lay(light)
    let made = !wish || api.made() === 1
    if (!made) {
      await blink(true,true)
      const all = api.prepare(true).catch(() => {}).then(() => { made = true })
      await shutters.open()
      held = false
      while (wish && !made) await Promise.race([all,new Promise(done => { back = done })])
      // The rest of it can take its time again.
      if (!made) api.prepare(false).catch(() => {})
    }
    await blink(wish && made,false)
    shutters.open()
    changing = false
    if (wish !== on) change()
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
      if (on) clear()
      else Object.assign(scene.fog,fog)
    },
    /* In or out with his lids closing over the change. */
    enter(value) {
      wish = value
      if (!wish) back?.()
      if (!changing && wish !== on) change()
    },
    /* Whether his lids are on their way down. */
    get closing() { return closing },
    /* Whether he only sees what can be seen from above as well. */
    get drowsy() { return drowsy },
    /* Puts the camera where he would look from, to try it out, and says which way that is. */
    borrow(head) {
      head.localToWorld(camera.position.copy(lens))
      head.getWorldQuaternion(camera.quaternion)
      camera.aspect = innerWidth/innerHeight
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      return turned.setFromRotationMatrix(head.matrixWorld,'YXZ').y
    },
    /* Whatever has to be there before he can look out, `now` if somebody is waiting for it, and how much of it is. */
    prepare:async now => {},
    made:() => 1,
    /* Once this many more pictures are drawn, and really there. */
    drawn:async count => {},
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
    },
    /* `at` is where he stands, `driven` whether the visitor turns his head, and `room` how
       much space there is round a spot. `down` is where a scene has him look, if it matters, `crane`
       how much further his neck goes, and `shaking` whether he is at it like a wet dog. */
    update(dt, time, {head, at, driven, feet, knees, pace, going, room, down = null, crane = 0, shaking = false}) {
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

      // His knees come up as high as his eye. When he turns quicker than his legs do, or they stand
      // uphill of him, he looks past them, and rather over them than round them.
      past.copy(camera.position)
      for (let pass = 0; pass < 2; pass++) knees.forEach((knee,i) => {
        leg.subVectors(feet[i],knee)
        const t = clamp(to.subVectors(past,knee).dot(leg)/leg.lengthSq(),0,1), near = shank*(1-.4*t)-to.addScaledVector(leg,-t).length()
        if (near > 0) past.addScaledVector(to.setY(Math.max(to.y,0)+.25).normalize(),near)
      })
      past.sub(camera.position)
      lean.lerp(past,easing(past.lengthSq() > lean.lengthSq() ? 18 : 4,dt))
      camera.position.add(lean)

      // Whatever he does with his head, it is never inside anything: his neck gives way.
      let back = 0
      neck.y = camera.position.y
      for (; back < .9; back += .1) {
        to.lerpVectors(camera.position,neck,back)
        if (room(to.x,to.z,to.y) > -.1) break
      }
      drawn += (back-drawn)*easing(back > drawn ? 28 : 5,dt)
      if (drawn > .01) camera.position.lerp(neck,drawn)
      // Nor under the ground or the water, though he may well dip his nose in.
      camera.position.y += .4*drawn*(1-own)
      const {x,y,z} = camera.position
      camera.position.y = Math.max(y,surface(x,z)+.14+.2*own)

      facing = wrap(yaw)
      if (!driven) { look.yaw = facing; look.pitch = pitch }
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
    },
    /* His lids, last of all. */
    over(dt, {time, asleep, light:much}) {
      light = much
      // He blinks, but nobody notices their own. Only sleep closes them, all but a slit that goes
      // with his breath.
      const left = on && drowsy ? 1-Math.min(1,api.made()/.9) : 0, goal = asleep ? .9+.035*Math.sin(time*1.4) : held ? shut : .45*left
      blurred += ((on ? drowsy ? .3+.7*left : 0 : 0)-blurred)*easing(drowsy ? 5 : 6,dt)
      shutters.blur(on ? blurred : 0)
      shut += (goal-shut)*easing(asleep ? 1.6 : 6,dt)
      shutters.rest(on && shut > .004 ? shut : 0)
    }
  }
  return api
}
