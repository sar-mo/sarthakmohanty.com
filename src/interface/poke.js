import * as THREE from 'three'
import { height, surface } from '../world/terrain.js'

/*
 * What a visitor's touch does, wherever it lands. It is nothing to do with the robot,
 * and he carries on. But the grass shivers, water rings, clocks come apart, and whoever
 * was sitting there finds somewhere else to sit.
 */
export function poking({notes, camera, burn, flowers, flock, life, oak, plank, puddles, sparks, stones, listen, drips, wetness}) {
  const from = new THREE.Vector3(), way = new THREE.Vector3(), at = new THREE.Vector3(), across = new THREE.Vector3()
  const near = (thing, reach) => Math.hypot(thing.x-at.x,thing.z-at.z) < reach
  // Down along the line of sight until there is ground, or water, in the way.
  function land(x, y) {
    from.set(x/innerWidth*2-1,1-y/innerHeight*2,-1).unproject(camera)
    camera.getWorldDirection(way)
    let last = 0
    for (let far = 0; far < 80; far += .3) {
      at.copy(from).addScaledVector(way,far)
      if (at.y > surface(at.x,at.z)) { last = far; continue }
      for (let i = 0, far_ = far; i < 7; i++) {
        const middle = (last+far_)/2
        at.copy(from).addScaledVector(way,middle)
        if (at.y > surface(at.x,at.z)) last = middle
        else far_ = middle
      }
      return true
    }
    return false
  }
  // How far the line of sight passes from something.
  const past = point => across.subVectors(point,from).addScaledVector(way,-across.dot(way)).length()

  return (x, y, driving = false) => {
    // A labelled spot takes the click even while driving. Everywhere else still aims.
    if (notes.touch(x,y)) return true
    if (driving || !land(x,y)) return
    for (const fly of flock.flock) if (past(fly.position) < .7 && !fly.seat) flock.shoo(fly,at)
    if (past(plank.seat) < .7) return notes.push()
    if (past(oak.crown) < 2.1 && at.z < oak.base.z+1.5) {
      return notes.shake()
    }
    const wet = at.y > height(at.x,at.z)+.02
    if (wet || puddles.holds(at.x,at.z)) {
      sparks.landed(at.x,at.z)
      puddles.push(at.x,at.z,.14,2.2)
      puddles.splash(at.x,at.z,5)
      listen.dab(at)
    } else {
      notes.lead(at)
      burn.breathe(at.x,at.z)
      // Everything that was hanging on to a drop lets go of it.
      if (wetness.value > .25) drips.burst(at,Math.round(9*wetness.value))
      stones.disturb(at,.45,Math.random()-.5,Math.random()-.5,1.3)
      listen.touch(at)
    }
    notes.wish(at,1)
    for (const flower of flowers) if (near(flower,1.5)) {
      const dx = flower.x-at.x, dz = flower.z-at.z, d = Math.hypot(dx,dz) || 1
      flower.nudge(dx/d*(1.7-d)*1.6,dz/d*(1.7-d)*1.6)
    }
    life.startle(at,1.7,null,.55)
    if (wet) notes.launch(at.x,at.z)
  }
}
