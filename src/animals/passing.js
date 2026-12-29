import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { near, nearing } from '../plants/near.js'

const between = (a, b) => a+Math.random()*(b-a)

/*
 * A meadow is large and there are only so many butterflies in it. From above one always sees some;
 * whoever walks through it might not meet any for minutes. So one that is far off, where he is not
 * looking, may now and then be just out of sight beside him instead. It has a flower in mind on
 * the other side, and gets there by itself, right through the picture.
 */
export function passing({flock, flowers, life}) {
  let wait = 3
  const aside = at => {
    const eye = near.lensAt.value, to = near.lensTo.value, dx = at.x-eye.x, dz = at.z-eye.z, far = Math.hypot(dx,dz) || 1
    return {far, ahead:(dx*to.x+dz*to.y)/far, side:(dx*-to.y+dz*to.x)/far}
  }
  return {
    update(dt) {
      if (!nearing.on || life.now.night > .4 || life.weather.rain.value > .05 || (wait -= dt) > 0) return
      wait = between(5,12)
      const all = flock.flock, about = all.map(fly => ({fly,...aside(fly.position)}))
      if (about.filter(({far,ahead}) => far < 9 && ahead > .4).length > 1) return
      const one = about.filter(({fly,far,ahead}) => !fly.guide && !fly.seat && fly.state !== 'dance' && !fly.fear && (far > 13 && ahead < .4 || far > 26))
        .sort((a,b) => b.far-a.far)[0]
      if (!one) return
      const {fly} = one, eye = near.lensAt.value, to = near.lensTo.value, side = Math.random() < .5 ? -1 : 1
      const taken = new Set(all.map(other => other.flower))
      const there = flowers.filter(flower => {
        if (!flower.seat || flower.health < .9 || taken.has(flower) || Math.hypot(flower.x-eye.x,flower.z-eye.z) > 9) return false
        const {far,ahead,side:lies} = aside(flower)
        return far > 2.6 && ahead > .66 && lies*side < .1
      })
      const flower = there[Math.floor(Math.random()*there.length)]
      if (!flower) { wait = 1.5; return }
      // Round to the side he does not see, a little ahead of him.
      const far = between(5,6.5), turn = side*between(1.12,1.3), c = Math.cos(turn), s = Math.sin(turn)
      const x = eye.x+(to.x*c-to.y*s)*far, z = eye.z+(to.y*c+to.x*s)*far
      Object.assign(fly,{state:'fly',flower,seat:null,cruise:between(1.05,1.75),timer:9,flapping:true})
      fly.position.set(x,height(x,z)+between(.9,1.5),z)
      fly.velocity.copy(new THREE.Vector3(flower.x-x,0,flower.z-z).setLength(1.2))
      fly.yaw = Math.atan2(-fly.velocity.x,-fly.velocity.z)
    }
  }
}
