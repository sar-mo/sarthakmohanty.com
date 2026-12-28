import * as THREE from 'three'
import { height } from '../world/terrain.js'

/* How wet he is. It has nothing to do with how wet the ground is: he can stand under
   a tree, or jump in a puddle on a fine day, and he can shake it all off. */
export const drench = {value:0}

export function soaking({weather, sparks, tree, sky, random = Math.random}) {
  const between = (a, b) => a+random()*(b-a), spot = new THREE.Vector3(), tone = new THREE.Color()
  const pale = () => tone.copy(sky.direct.value).multiplyScalar(.28).add(sky.ambient.value).multiplyScalar(between(.95,1.35)).clone()
  let due = 0, spray = 0, throwing = 0
  return {
    get value() { return drench.value },
    /* Out of the rain, near enough. */
    dry:at => tree.roof(at.x,at.z),
    /* A bucketful, from above or below. */
    douse(amount) { drench.value = Math.min(1,drench.value+amount) },
    /* Like a wet dog: how hard he is at it, from 0 to 1. Said again every frame. */
    shake(force) { throwing = force },
    update(dt, player, head, hat = false) {
      const rain = weather.rain.value
      const out = rain > .01 && !hat && !tree.roof(player.x,player.z)
      drench.value = Math.max(0,Math.min(1,drench.value+(out ? rain*dt/16 : -dt/95)-throwing*dt*.55))
      if (!head) return
      if (throwing > 0) {
        spray += dt*150*throwing*Math.min(1,drench.value*1.6)
        for (; spray > 1; spray--) {
          const a = between(0,2*Math.PI), pace = between(1.6,4.2)*throwing
          head.localToWorld(spot.set(Math.cos(a)*.42,between(.3,.9),Math.sin(a)*.55))
          sparks.droplet(spot.x,spot.y,spot.z,Math.cos(a+head.rotation.y)*pace,between(.6,2.8),Math.sin(a+head.rotation.y)*pace,pale(),1.4,between(.03,.07))
        }
      }
      throwing = 0
      // It runs down him and off the corners for as long as there is any.
      due += dt*drench.value**1.5*(rain > .1 ? 9 : 5)
      for (; due > 1; due--) {
        const side = random() < .5 ? -1 : 1
        head.localToWorld(spot.set(side*between(.3,.46),between(.05,.3),between(-.7,.6)))
        if (spot.y > height(spot.x,spot.z)+.3) sparks.droplet(spot.x,spot.y,spot.z,0,-.4,0,pale(),1.4,between(.03,.05))
      }
    }
  }
}
