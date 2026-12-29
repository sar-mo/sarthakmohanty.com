import * as THREE from 'three'
import { deep, height, seaward, waterline } from './terrain.js'

const shove = {x:0, z:0}

/*
 * Leaves that have ended up in the sea. The wash picks them up, carries them in
 * and out and leaves some of them behind on the sand until it next gets that
 * far, or until a gust or a foot finds them first.
 */
export function flotsam(scene, sea, {geometry, material, tones}, coarse) {
  const count = coarse ? 26 : 44
  const between = (a,b) => a+Math.random()*(b-a)
  const mesh = new THREE.InstancedMesh(geometry,material,count)
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  const tint = new THREE.Color(), place = new THREE.Matrix4(), quaternion = new THREE.Quaternion(), size = new THREE.Vector3()
  const leaves = Array.from({length:count}, (_,i) => {
    const leaf = {at:new THREE.Vector3(), turn:new THREE.Euler(0,0,0,'YXZ'), speed:new THREE.Vector3(), spin:0, size:between(.17,.27), phase:between(0,9), air:false, age:between(0,60), lasts:between(60,140)}
    // Mostly in little gatherings, the way things wash up together.
    const z = -13+26*((i%5)+.5)/5+between(-2.2,2.2), s = i%3 ? between(-2.9,-.4) : between(.1,3.4)
    leaf.at.set(waterline(z)-s,0,z)
    leaf.at.y = height(leaf.at.x,z)
    leaf.turn.set(-Math.PI/2+between(-.2,.2),between(0,6.3),between(-.2,.2))
    mesh.setColorAt(i,tint.copy(tones[i%tones.length]).multiplyScalar(between(.7,1)))
    return leaf
  })
  let next = 0
  const throwUp = (leaf,x,y,z) => { leaf.air = true; leaf.speed.set(x,y,z) }

  return {
    /* Take in a leaf that has come down on the water. */
    take(at, turn, wide, color) {
      if (sea.water(at.x,at.z) < .01) return false
      const i = next = (next+7)%count, leaf = leaves[i]
      leaf.at.copy(at)
      leaf.turn.copy(turn)
      Object.assign(leaf,{size:wide, age:0, air:false, spin:between(-1,1)})
      mesh.setColorAt(i,color)
      mesh.instanceColor.needsUpdate = true
      sea.push(at.x,at.z,.11,.6)
      return true
    },
    burst(x, z, force) {
      for (const leaf of leaves) {
        const dx = leaf.at.x-x, dz = leaf.at.z-z, d = Math.hypot(dx,dz)
        if (d < .8) throwUp(leaf,dx/d*force*.5+between(-.4,.4),force*between(.6,1.1),dz/d*force*.5+between(-.4,.4))
      }
    },
    update(dt, time, feet, moving, gusts) {
      mesh.visible = this.always || moving.x < -4
      if (!mesh.visible) return
      leaves.forEach((leaf,i) => {
        const {at,speed,turn} = leaf
        leaf.age += dt
        const squall = gusts.blowing ? gusts.at(at) : 0
        const ground = height(at.x,at.z), over = sea.water(at.x,at.z)
        if (leaf.air) {
          const t = leaf.age*2.6+leaf.phase
          speed.y += (-1-.4*Math.sin(t*2)-speed.y)*(1-Math.exp(-3*dt))
          speed.x += (.7*Math.sin(t)+gusts.direction.x*squall*6-speed.x)*(1-Math.exp(-2.4*dt))
          speed.z += (.5*Math.cos(t*.8)+gusts.direction.z*squall*6-speed.z)*(1-Math.exp(-2.4*dt))
          at.addScaledVector(speed,dt)
          turn.x += dt*(1.3+Math.sin(t))
          turn.y += dt*.9
          turn.z = .8*Math.sin(t)
          if (at.y < ground+over+.02 && speed.y < 0) {
            leaf.air = false
            turn.set(-Math.PI/2+between(-.2,.2),turn.y,between(-.2,.2))
            leaf.spin = between(-1,1)
            if (over > .01) sea.push(at.x,at.z,.1,.5)
          }
        } else {
          if (over > .012) {
            // Afloat: it goes where the water goes, turning as it does.
            const s = seaward(at.x,at.z)
            speed.x += (sea.drag(at.x,at.z)*(s < 1.8 ? 1 : .55)+.05*Math.sin(time*.3+leaf.phase)-speed.x)*(1-Math.exp(-5*dt))
            speed.z += (.1*Math.sin(time*.23+leaf.phase*2)+.12*speed.x*Math.sin(at.z*1.3)-speed.z)*(1-Math.exp(-2*dt))
            // A passing wave carries it to and fro.
            sea.flow(at.x,at.z,shove)
            speed.x += shove.x*dt*5
            speed.z += shove.z*dt*2
            if (s > deep+2.5) speed.x += dt*.5
            leaf.spin += (speed.x*.9-leaf.spin)*dt*1.5
            turn.y += leaf.spin*dt
            turn.z = .16*Math.sin(time*2.1+leaf.phase)
            for (const foot of feet) {
              const dx = at.x-foot.x, dz = at.z-foot.z, d = Math.hypot(dx,dz)
              if (d < .42) { speed.x += dx/(d+.01)*(.42-d)*26*dt; speed.z += dz/(d+.01)*(.42-d)*26*dt }
            }
            at.x += speed.x*dt
            at.z += speed.z*dt
            at.y += (height(at.x,at.z)+over+.02-at.y)*(1-Math.exp(-14*dt))
          } else {
            // Stranded, and stuck down by the wet.
            speed.multiplyScalar(Math.exp(-9*dt))
            at.x += speed.x*dt
            at.y += (ground+.03-at.y)*(1-Math.exp(-10*dt))
            if (moving.pace > .6) for (const foot of feet) {
              const dx = at.x-foot.x, dz = at.z-foot.z, d = Math.hypot(dx,dz)
              if (d < .4 && Math.random() < dt*9) throwUp(leaf,dx/(d+.01)*.8,between(.7,1.6),dz/(d+.01)*.8)
            }
          }
          if (squall > .35 && Math.random() < dt*squall*(over > .012 ? .5 : 1.3)) throwUp(leaf,gusts.direction.x*4,between(.6,1.8),gusts.direction.z*4)
          // Far enough up the beach that nothing will come for it, or old: it
          // goes, and another drifts in from out at sea.
          if (leaf.age > leaf.lasts || at.x > waterline(at.z)+7) leaf.fading = (leaf.fading ?? 0)+dt/2
          if (leaf.fading >= 1) {
            leaf.fading = 0
            leaf.age = 0
            at.z = between(-15,16)
            at.x = waterline(at.z)-deep-between(1,2.4)
            at.y = height(at.x,at.z)+sea.water(at.x,at.z)
          }
        }
        const full = leaf.size*Math.max(.0001,(1-(leaf.fading ?? 0))*Math.min(1,leaf.age*2+.2))
        mesh.setMatrixAt(i,place.compose(at,quaternion.setFromEuler(turn),size.setScalar(full)))
      })
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
