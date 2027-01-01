import * as THREE from 'three'
import { glowing as additive, premixed } from '../drawing/stencil.js'

import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js'
import { beam as past } from '../world/beam.js'
import { beamNodes, scorchNodes, throughNodes } from '../nodes/laser.js'

const chargeTime = .7
const duration = .4
const up = new THREE.Vector3(0,1,0)
const outward = new THREE.Vector3(0,0,1)
const smooth = THREE.MathUtils.smoothstep

/* What lights up the ground while it charges, and when it hits. They stay on, at nothing. Surfaces are
   built for a set number of lights, so one that comes and goes means building all of them again. That
   is also why they have to be there before anything is built. */
export function lamps(scene) {
  const both = [new THREE.PointLight(0xff5a24,0,6),new THREE.PointLight(0xff6b20,0,9)]
  scene.add(...both)
  return both
}

export function laser(scene, targets, {lamps:[light,flash], onFire, dust, reach, ground, top, calm}) {
  const origin = new THREE.Vector3()
  const direction = new THREE.Vector3()
  const ray = new THREE.Raycaster()
  const marks = []
  const impacts = []
  const ring = new THREE.RingGeometry(.955,1,56)
  const spark = new THREE.OctahedronGeometry(1)

  // Charging: motes fall into the eye while a thin iris closes around it.
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({color:0xff5a2a,...additive}))
  const iris = new THREE.Mesh(new THREE.RingGeometry(.955,1,40),new THREE.MeshBasicMaterial({color:0xffb070,side:THREE.DoubleSide,...additive}))
  const charge = new THREE.Group()
  charge.add(halo,iris)
  scene.add(charge)
  const motes = Array.from({length:22}, (_,i) => {
    const mote = new THREE.Mesh(spark,new THREE.MeshBasicMaterial({color:i%3 ? 0xffb35c : 0xfff0c8}))
    charge.add(mote)
    return {mote,angle:i*2.4,tilt:Math.sin(i*5.1),offset:i/22}
  })

  // Pressure rings the shot punches through on its way out.
  const rings = [.55,1.5,2.7].map((distance,i) => {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(.93,1,40),new THREE.MeshBasicMaterial({color:[0xfff0cc,0xffa45a,0xe0507a][i],side:THREE.DoubleSide,...additive}))
    mesh.visible = false
    scene.add(mesh)
    return {mesh,distance,delay:i*.035}
  })
  // Seconds since the last shot.
  let since = 9

  const uniforms = {width:{value:0},clock:{value:0},span:{value:1},sight:{value:0}}
  const strip = new THREE.PlaneGeometry(1,1)
  const beamMaterial = extra => beamNodes({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,...extra
  })
  // First what is in plain view, then what only the hillside is covering.
  // Pixels marked solid (the robot, rocks, flowers) are left alone.
  const beam = new THREE.Group()
  for (const material of [beamMaterial({}),beamMaterial({
    depthFunc:THREE.GreaterDepth,stencilWrite:true,stencilRef:0,stencilFunc:THREE.EqualStencilFunc
  })]) {
    const mesh = new THREE.Mesh(strip,material)
    mesh.renderOrder = 2
    mesh.frustumCulled = false
    beam.add(mesh)
  }
  beam.visible = false
  scene.add(beam)

  // The same shot for whoever is looking out of the lens it leaves by: he is inside it, and
  // it runs away from him on all sides to the one spot it is going to.
  const strips = 26, round = 32, around = [], faces = []
  for (let i = 0; i <= strips; i++) for (let j = 0; j <= round; j++) {
    around.push(Math.cos(j/round*2*Math.PI),Math.sin(j/round*2*Math.PI),(i/strips)**3)
    if (i === strips || j === round) continue
    const a = i*(round+1)+j, b = a+round+1
    faces.push(a,a+1,b,a+1,b+1,b)
  }
  const tube = new THREE.BufferGeometry()
  tube.setAttribute('position',new THREE.Float32BufferAttribute(around,3))
  tube.setIndex(faces)
  const through = new THREE.Mesh(tube,throughNodes({uniforms, side:THREE.DoubleSide, ...premixed}))
  through.renderOrder = 2
  through.frustumCulled = false
  through.visible = false
  scene.add(through)
  // What the lens itself does to the view: how far it is wound up, and how hot it is still.
  const glare = new THREE.Vector3()
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({color:0xffb27a,depthTest:false,...additive}))
  flare.renderOrder = 4
  flare.visible = false
  scene.add(flare)
  let elapsed = 0
  let remaining = 0
  let length = 32
  let barred = false, open = false
  const muzzle = new THREE.Vector3()
  const recoil = new THREE.Vector3(), along = new THREE.Vector3()
  const turn = new THREE.Quaternion()

  // What an impact is made of. One of each is kept, never shown, so the first
  // one does not have to be built while someone is watching.
  // There is only one of this, and what is a mark's own goes with the mark.
  const marked = scorchNodes({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4})
  const shocking = () => new THREE.MeshBasicMaterial({color:0xffc880,...additive,depthTest:false,side:THREE.DoubleSide})
  const breaking = color => new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false})
  const spare = new THREE.Group()
  spare.add(new THREE.Mesh(strip,marked),new THREE.Mesh(ring,shocking()),new THREE.Mesh(spark,breaking(0xff631c)))
  spare.visible = false
  scene.add(spare)

  function scorch(hit) {
    const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
    const rotation = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(outward,normal))
    const geometry = new DecalGeometry(hit.object,hit.point,rotation,
      // Round things need a smaller mark that wraps further.
      hit.object.userData.round ? new THREE.Vector3(.62,.8,.7) : new THREE.Vector3(1.35,1.35,.55))
    const mark = new THREE.Mesh(geometry,marked)
    mark.userData.age = {value:0}
    scene.add(mark)
    marks.push(mark)
  }

  // Down there he shoots what he looks at. It ends on the ground, on the water, or out in
  // the open sky, over the edge of everything.
  function straight(eye) {
    eye.getWorldDirection(direction)
    direction.y = THREE.MathUtils.clamp(direction.y,-.86,.6)
    const flat = Math.sqrt(1-direction.y**2)/Math.hypot(direction.x,direction.z)
    direction.x *= flat
    direction.z *= flat
    ray.set(origin,direction)
    let s = 0, x, y, z
    // Goes that far along it, and says whether that is under something.
    const go = far => {
      s = far
      x = origin.x+direction.x*s
      y = origin.y+direction.y*s
      z = origin.z+direction.z*s
      return y < top(x,z)
    }
    barred = false
    let down = false
    for (let far = .3; far < 64 && !down; far += .3) {
      down = go(far)
      if (down || Math.hypot(x,z) <= reach(x,z)) continue
      barred = y < top(x,z)+6.5
      if (barred) break
    }
    if (down) {
      let from = s-.3, to = s
      for (let i = 0; i < 8; i++) {
        if (go((from+to)/2)) to = s
        else from = s
      }
    }
    ray.far = s
    const hit = ray.intersectObjects(targets,false)[0]
    length = hit ? hit.distance : s
    if (hit) { barred = false; return hit }
    open = !down && !barred
    // Water has no scorch to show for it, and throws itself up without any help.
    return down && ground(x,z) > y-.03 ? {point:new THREE.Vector3(x,y,z)} : null
  }

  // Level, unless there is a hill ahead: then it tips up just far enough to
  // clear it, or it would go in at the bottom while its scorch went over the top.
  function rising(dx, dz) {
    let rise = 0
    for (let s = 2.5; s < 40; s += 1) {
      const x = origin.x+dx*s, z = origin.z+dz*s
      if (Math.hypot(x,z) > reach(x,z)) break
      rise = Math.max(rise,(ground(x,z)+.75-origin.y)/s)
    }
    return Math.min(.32,rise)
  }

  function sweep(eye) {
    open = false
    if (eye) return straight(eye)
    // He holds it level, so this only tips it up over whatever hill is ahead.
    direction.y = rising(direction.x,direction.z)
    direction.normalize()
    ray.set(origin,direction)
    // Nothing leaves the meadow: it ends on the barrier if nothing is in the way.
    let edge = 0, past = 64
    for (let i = 0; i < 20; i++) {
      const middle = (edge+past)/2, x = origin.x+direction.x*middle, z = origin.z+direction.z*middle
      if (Math.hypot(x,z) < reach(x,z)) edge = middle
      else past = middle
    }
    edge = Math.max(.05,edge)
    ray.far = edge
    const hit = ray.intersectObjects(targets,false)[0]
    length = hit ? hit.distance : edge
    barred = !hit
    return hit
  }

  function fire(eye) {
    remaining = duration
    elapsed = 0
    const hit = sweep(eye)
    const end = hit?.point ?? new THREE.Vector3().copy(origin).addScaledVector(direction,length)
    if (hit) {
      explode(hit.point)
      if (hit.face) scorch(hit)
    }
    flare.position.copy(end).addScaledVector(direction,-.2)
    since = 0
    for (const {mesh,distance} of rings) {
      mesh.position.copy(origin).addScaledVector(direction,distance)
      mesh.quaternion.setFromUnitVectors(outward,direction)
      mesh.userData.reached = distance < length
    }
    onFire({origin,direction,length:low(),hit:hit?.point ?? null, barred:barred ? end : null})
  }

  // What goes up into the sky does nothing to the field beyond where it has left it.
  function low() {
    if (!open) return length
    let s = 0
    while (s < length && origin.y+direction.y*s < ground(origin.x+direction.x*s,origin.z+direction.z*s)+4) s += .5
    return s
  }

  function explode(point) {
    const burst = new THREE.Group()
    burst.position.copy(point).addScaledVector(direction,-.08)
    flash.position.copy(point).addScaledVector(direction,-.55)
    const shock = new THREE.Mesh(ring,shocking())
    shock.onBeforeRender = (_,scene,camera) => {
      shock.quaternion.copy(camera.quaternion)
      shock.updateMatrixWorld()
    }
    shock.renderOrder = 2
    burst.add(shock)
    const debris = []
    for (let i=0;i<54;i++) {
      const smoke = i<8
      const color = smoke ? 0x3a2c40 : i%2 ? 0xff631c : 0xfff2ac
      const fragment = new THREE.Mesh(spark,breaking(color))
      const velocity = new THREE.Vector3().randomDirection()
      velocity.addScaledVector(direction,-.62).normalize().multiplyScalar(smoke ? 1.7 : 4+Math.random()*10)
      velocity.y += 1.2
      fragment.quaternion.setFromUnitVectors(up,velocity.clone().normalize())
      debris.push({fragment,velocity,smoke,life:smoke ? .72 : .23+Math.random()*.35})
      burst.add(fragment)
    }
    scene.add(burst)
    impacts.push({burst,shock,debris,age:0})
  }

  let smoking = 0, within = false
  // Where he is looking, and which way is up and to the right in the picture.
  const sight = new THREE.Vector3(), over = new THREE.Vector3(), beside = new THREE.Vector3()
  // `eye` is the camera of whoever looks out of the same lens, if anybody does.
  const update = (dt,head,holding,eye = null) => {
    uniforms.clock.value += dt
    const before = remaining
    remaining = Math.max(0,remaining-dt)
    if (before && !remaining) smoking = eye ? 0 : .7
    if (!remaining) {
      if (eye) origin.copy(eye.position)
      else {
        head.localToWorld(origin.set(0,.39,-.86))
        direction.set(0,0,-1).transformDirection(head.matrixWorld)
        direction.y = 0
        direction.normalize()
      }
      within = Boolean(eye)
      iris.material.depthTest = halo.material.depthTest = !within
      elapsed = holding ? elapsed+dt : 0
      if (elapsed >= chargeTime) fire(eye)
    }
    const power = elapsed/chargeTime
    charge.visible = holding && !remaining
    light.intensity = 0
    if (!halo.material.map) halo.material.map = flare.material.map = head.children.find(child => child.isSprite)?.material.map
    if (charge.visible) {
      // Swells, then draws in to a point just before it goes.
      const breath = power < .82 ? smooth(power,0,.82) : 1-.8*smooth(power,.82,1)
      const quiver = 1+.1*Math.sin(uniforms.clock.value*70)*power
      if (eye) aimed(eye,power,quiver)
      else {
        charge.position.copy(origin).addScaledVector(direction,.13)
        halo.scale.setScalar((.4+2.5*breath)*quiver)
        iris.scale.setScalar(.13+1.25*(1-power)**1.6)
        iris.material.opacity = smooth(power,.05,.35)
        turn.setFromUnitVectors(outward,direction)
        iris.quaternion.copy(turn)
        for (const {mote,angle,tilt,offset} of motes) {
          const fall = (elapsed*2.1+offset)%1
          const radius = 1.45*(1-fall)**1.5
          const spin = angle+fall*2.6
          mote.position.set(Math.cos(spin)*radius,Math.sin(spin)*radius,.55*tilt*radius).applyQuaternion(turn)
          mote.quaternion.identity()
          mote.scale.setScalar((.016+.04*fall)*smooth(power,0,.2)*(power > .9 ? 0 : 1))
        }
      }
      light.position.copy(eye ? origin : charge.position)
      light.intensity = (eye ? 13 : 26)*power*power
    }
    // The glass heats up while he holds it, glows when it has gone, and cools.
    glare.x = eye && charge.visible ? power : 0
    const heat = remaining ? 1 : glare.y*Math.exp(-dt*3.2)
    glare.y = eye ? heat : 0
    glare.z = eye && remaining ? Math.exp(-(duration-remaining)*13) : 0

    // A faint sight line while charging; the beam itself on release.
    const sighting = charge.visible && !eye && power > .35
    beam.visible = !within && remaining > 0 || sighting
    through.visible = within && remaining > 0
    uniforms.sight.value = sighting ? smooth(power,.35,.8) : 0
    uniforms.width.value = 0
    if (sighting) {
      sweep()
      muzzle.copy(origin)
    }
    if (remaining) {
      const t = 1-remaining/duration
      // Slams open, settles, then pinches out to a thread.
      uniforms.width.value = (1+.85*Math.exp(-t*13))*(1-.96*smooth(t,.5,1))*(1+.07*Math.sin(t*90))
      const kick = .24*Math.exp(-t*4.5)*Math.min(1,t*30)
      if (eye && !calm.matches) {
        // Thrown back and up by it, and the view with him.
        eye.position.addScaledVector(direction,-kick*.9)
        eye.rotateX(kick*.2)
        eye.rotateZ(kick*.12*Math.sin(t*60))
        eye.updateMatrixWorld()
      }
      recoil.copy(direction).multiplyScalar(-kick)
      head.position.add(recoil.applyQuaternion(head.parent.quaternion.clone().invert()))
      // Follow the eye along the firing line as the body rocks back.
      head.updateWorldMatrix(true,false)
      head.localToWorld(muzzle.set(0,.39,-.86)).sub(origin)
      const slid = muzzle.dot(direction)
      muzzle.copy(origin).addScaledVector(direction,slid)
    }
    if (beam.visible) {
      // From wherever it starts to where it ends, which is the same for everybody.
      along.copy(origin).addScaledVector(direction,length)
      const reach = along.sub(muzzle).length()
      beam.quaternion.setFromUnitVectors(up,along.normalize())
      beam.position.copy(muzzle).addScaledVector(along,reach/2)
      beam.scale.y = reach
      uniforms.span.value = reach
    }
    if (through.visible) {
      through.position.copy(origin)
      through.quaternion.setFromUnitVectors(outward,direction)
      uniforms.span.value = length
    }
    if (smoking > 0 && !remaining) {
      smoking -= dt
      if (Math.random() < dt*16) dust.smoke(origin.x,origin.y,origin.z,.08+Math.random()*.08,.8)
    }

    since += dt
    for (const {mesh,distance,delay} of rings) {
      const t = (since-delay)/.34
      // The first one is too close to his own eye to be a ring.
      mesh.visible = Boolean(mesh.userData.reached) && t > 0 && t < 1 && !(within && distance < 1)
      if (!mesh.visible) continue
      mesh.scale.setScalar(.18+1.25*(1-(1-t)**3))
      mesh.material.opacity = (1-t)**2*(within ? .4 : 1)
    }
    // Nothing to light up where it goes out into the open sky.
    flare.visible = !open && since < .16
    flare.scale.setScalar(6.5*(1-since/.16)+.5)
    for (let i=marks.length-1;i>=0;i--) {
      const mark = marks[i]
      mark.userData.age.value += dt
      if (mark.userData.age.value >= 4) {
        scene.remove(mark)
        mark.geometry.dispose()
        // The material stays, and with it what WebGPU keeps for each thing it has drawn with it.
        mark.dispatchEvent({type:'dispose'})
        marks.splice(i,1)
      }
    }
    flash.intensity = 0
    for (let i=impacts.length-1;i>=0;i--) {
      const impact = impacts[i]
      impact.age += dt
      const age = impact.age
      flash.intensity = Math.max(flash.intensity,110*Math.exp(-age*11))
      impact.shock.scale.setScalar(.2+3.4*(1-Math.exp(-age*6)))
      impact.shock.material.opacity = Math.max(0,1-age*2.6)**2
      for (const {fragment,velocity,smoke,life} of impact.debris) {
        const t = Math.min(1,age/life)
        velocity.y += (smoke ? 1 : -18)*dt
        fragment.position.addScaledVector(velocity,dt)
        if (smoke) {
          fragment.scale.setScalar(.16+.49*t)
          fragment.material.opacity = .48*Math.sin(t*Math.PI)
        } else {
          const width = .105*(1-t)
          fragment.scale.set(width,width*3.8,width)
          fragment.material.opacity = 1-t*t
        }
      }
      if (age >= .72) {
        scene.remove(impact.burst)
        for (const child of impact.burst.children) child.material.dispose()
        impacts.splice(i,1)
      }
    }
  }
  // Seen from inside: the light comes in from all round and goes to where he is looking,
  // and a small ring closes on that spot. The spot itself is left clear.
  function aimed(eye, power, quiver) {
    sweep(eye)
    const far = Math.max(.5,length-.15)
    charge.position.copy(origin).addScaledVector(direction,far)
    over.setFromMatrixColumn(eye.matrixWorld,1)
    beside.setFromMatrixColumn(eye.matrixWorld,0)
    iris.quaternion.copy(eye.quaternion)
    iris.scale.setScalar(far*(.03+.3*(1-power)**2)*(power > .85 ? quiver : 1))
    iris.material.opacity = smooth(power,.05,.4)
    halo.scale.setScalar(far*.05*smooth(power,.3,1)*quiver)
    for (const {mote,angle,tilt,offset} of motes) {
      const fall = (elapsed*1.5+offset)%1, near = 1-fall, spin = angle+fall*1.1
      const away = .45+Math.min(far-.1,3.2)*fall**1.6, wide = away*(1.05+.35*tilt)*near**1.3+.012
      sight.copy(over).multiplyScalar(Math.sin(spin)).addScaledVector(beside,Math.cos(spin))
      mote.position.copy(direction).multiplyScalar(away-far).addScaledVector(sight,wide)
      mote.quaternion.setFromUnitVectors(up,sight)
      const size = away*(.0045+.004*near)*smooth(power,0,.2)*smooth(fall,0,.12)*(power > .94 ? 0 : 1)
      mote.scale.set(size,size*(2+7*near),size)
    }
  }
  // The caller sets the head's rest position each frame; recoil is added on top.
  return {
    update,
    // The flash at the end of the beam, which is nearly always free to borrow.
    flash,
    /* For the last pass: how far the glass is wound up, how hot it is, and the flash. */
    glare,
    get locked() { return remaining > 0 },
    /* How much a beam from here would tip up, if he turned that way. */
    rising:yaw => rising(-Math.sin(yaw),-Math.cos(yaw)),
    /* How far along the current charge is, from 0 to 1. */
    get charge() { return elapsed/chargeTime },
    /* For how many seconds he has been at it, and where it would go now. */
    get winding() { return elapsed },
    aim(eye) { sweep(eye); return past(origin,direction,low()) },
    get light() { return uniforms.width.value }
  }
}
