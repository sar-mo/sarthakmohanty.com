import * as THREE from 'three'
import { depthAt, height, surface } from '../world/terrain.js'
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
  const ahead = new THREE.Vector3(), turned = new THREE.Euler(0,0,0,'YXZ'), neck = new THREE.Vector3(), to = new THREE.Vector3(), loose = new THREE.Vector3()
  let on = false, facing = 0, wide = 70, rise = null
  // Where the visitor has turned to, and how far that is off when he hands his head over.
  const look = {yaw:0, pitch:-.1}, carry = {yaw:0, pitch:0}
  let led = false, own = 0, bent = 0, drawn = 0, fast = 0, was = 0, surge = 0
  // A step, or a bump: down, forward and a nod, each on a soft spring.
  const dip = spring(0,3,.7), sway = spring(0,1.7,.8), nod = spring(0,2.1,.6), push = {x:spring(0,2.4,.6), z:spring(0,2.4,.6)}
  let known = false
  const steps = [], blink = {age:9, next:6}
  let shut = 0, closing = 0, wish = null, before = null
  // The ground around him, without its small bumps.
  const floor = ({x,z}) => (height(x-.8,z)+height(x+.8,z)+height(x,z-.8)+height(x,z+.8))/4
  const easing = (rate, dt) => 1-Math.exp(-rate*dt)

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
      carry.yaw = carry.pitch = drawn = 0
      above.shown = on
      glass.clear()
      if (on) { fog.near = scene.fog.near; fog.far = scene.fog.far }
      scene.fog.near = on ? 14 : fog.near
      scene.fog.far = on ? 118 : fog.far
    },
    /* In or out with his lids closing over the change. */
    enter(value) { wish = value === on ? null : value },
    /* Which way he looks, over the ground. Walking on means that way. */
    get facing() { return facing },
    /* Which way and how far up the visitor wants to look, for his head to follow. */
    look,
    turn(x, y) {
      look.yaw = wrap(look.yaw+x)
      look.pitch = clamp(look.pitch+y,-1.22,1)
    },
    /* How high the water stands that he is looking into, or null if there is none near. */
    get water() {
      for (let far = .3; far < 4; far += .3) {
        const x = camera.position.x-Math.sin(facing)*far, z = camera.position.z-Math.cos(facing)*far
        if (depthAt(x,z) > .01) return surface(x,z)
      }
      return null
    },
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
       much space there is round a spot. `tip` is how much further up a scene has him look. */
    update(dt, time, {head, at, driven, feet, pace, going, room, tip = 0}) {
      const body = head.parent
      bent += (tip-bent)*easing(4,dt)
      if (!known) unseen(head)
      head.updateWorldMatrix(true,false)
      head.localToWorld(neck.set(0,0,0))
      head.localToWorld(camera.position.copy(lens))
      turned.setFromRotationMatrix(head.matrixWorld,'YXZ')
      // By himself he holds his head up for whoever is above him. In here that is a little high.
      const yaw = driven ? look.yaw : turned.y, pitch = driven ? look.pitch : turned.x-.12+bent
      if (rise !== null && led !== driven) {
        carry.yaw = wrap(before.yaw-yaw)
        carry.pitch = before.pitch-pitch
      }
      led = driven
      carry.yaw *= Math.exp(-6*dt)
      carry.pitch *= Math.exp(-6*dt)
      own += ((driven ? 1 : 0)-own)*easing(3,dt)

      // His steps are felt, but they do not shake the picture.
      const ground = floor(body.position), now = neck.y-ground
      const fresh = rise === null
      rise = fresh ? now : rise+(now-rise)*easing(16-9*own,dt)
      camera.position.y += ground+rise-neck.y
      // Nor does all of his swinging about over his feet, while somebody else is steering.
      to.subVectors(body.position,at)
      if (fresh) loose.copy(to)
      loose.lerp(to,easing(24-12*own,dt))
      camera.position.x += loose.x*(1-.6*own)-to.x
      camera.position.z += loose.z*(1-.6*own)-to.z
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
      camera.position.y += dip.value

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
      const {x,y,z} = camera.position
      camera.position.y = Math.max(y,surface(x,z)+.14+.2*own)

      facing = wrap(yaw+carry.yaw)
      const up = pitch+carry.pitch
      if (!driven) { look.yaw = facing; look.pitch = up }
      const spun = Math.abs(wrap(facing-(before?.yaw ?? facing)))/dt
      before = {yaw:facing, pitch:up}
      // He tips his head into every turn, which from in here tips the whole world.
      turned.set(up+nod.value,facing,calm.matches ? 0 : turned.z*(.35-.2*own)-sway.value*.4)
      camera.quaternion.setFromEuler(turned)

      fast += ((calm.matches ? 0 : smoothstep(pace,4.4,6.6))-fast)*easing(3,dt)
      camera.aspect = innerWidth/innerHeight
      // Held upright, a phone would be a slit to look through.
      camera.fov = Math.max(wide,Math.atan(.42/camera.aspect)*360/Math.PI)+3.5*fast
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      above.update(dt,time)
      api.spun = spun
    },
    /* How fast the view is turning. */
    spun:0,
    /* Lids and drops, last of all. `lid` is how far his own are open, `rain` what comes at him. */
    over(dt, {time, lid = 1, driven, rain, light}) {
      if (wish !== null) {
        closing = Math.min(1,closing+dt/.17)
        if (closing === 1) { api.on = wish; wish = null }
      } else closing = Math.max(0,closing-dt/.34)
      let goal = 0
      if (on) {
        // The visitor's eyes blink with his: now and then, and in a quick turn.
        blink.age += dt
        blink.next -= dt*(api.spun > 3.5 ? 8 : 1)
        if (blink.next < 0) { blink.next = 7+Math.random()*7; if (driven && !calm.matches) blink.age = 0 }
        goal = Math.max(Math.max(0,1-lid)**1.6,blink.age < .15 ? .66 : 0)
        // Asleep there is a slit left, and it goes with his breath.
        goal = Math.min(goal,.9+.035*Math.sin(time*1.4))
        glass.update(dt,rain*(.55+.45*smoothstep(look.pitch,-.7,.4)),!driven && api.spun > 5 ? 1 : 0)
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
