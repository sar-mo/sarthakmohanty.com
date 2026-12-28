import * as THREE from 'three'

/*
 * What the oak does with rain. Its leaves hold on to the first of it, then let it go a
 * few big drops at a time, from the ends of the branches, and are still at it long after
 * the sky has finished.
 */
export function drips({weather, tree, sparks, sky, random = Math.random}) {
  const between = (a, b) => a+random()*(b-a), spot = new THREE.Vector3(), tone = new THREE.Color()
  let due = 0, loose = 0
  const pale = () => tone.copy(sky.direct.value).multiplyScalar(.5).add(sky.ambient.value).multiplyScalar(between(1.1,1.4)).clone()
  const drop = (x, y, z, size, life = 1.6) => sparks.droplet(x,y,z,0,-.3,0,pale(),life,size)
  // Knocked, it lets go of a good part of it all at once.
  tree.shaken = force => { loose += 260*weather.shed(.45*force) }
  return {
    /* One heavy one, from right over a spot. Says how long it will take to get there. */
    over(at, rise = 2.2) {
      const lands = (Math.sqrt(.09+20*rise)-.3)/10
      drop(at.x,at.y+rise,at.z,.15,lands)
      return lands
    },
    /* One of them has hit something. */
    burst(at, amount) {
      for (let i = 0; i < amount; i++) {
        const a = between(0,2*Math.PI), pace = between(.5,1.7)
        sparks.droplet(at.x,at.y+.04,at.z,Math.cos(a)*pace,between(.8,2.4),Math.sin(a)*pace,pale(),1,between(.035,.07))
      }
    },
    update(dt) {
      const gone = Math.min(loose,(20+loose*3.5)*dt)
      loose -= gone
      due += gone
      due += dt*weather.crown*(weather.rain.value > .1 ? 26 : 15)
      for (; due > 1; due--) { tree.drip(spot); drop(spot.x,spot.y,spot.z,between(.05,.085)) }
    }
  }
}
