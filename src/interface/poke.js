import * as THREE from 'three'
import { height, surface } from '../world/terrain.js'
import { picture } from '../drawing/picture.js'

// From inside only what is close by feels it.
const reach = 11

/*
 * What a visitor's touch does, wherever it lands. It is nothing to do with the robot,
 * and he carries on. But the grass shivers, water rings, clocks come apart, and whoever
 * was sitting there finds somewhere else to sit.
 */
export function poking({burn, flowers, clocks, flock, life, oak, plank, puddles, sparks, stones, listen, drips, wetness}) {
  const from = new THREE.Vector3(), way = new THREE.Vector3(), at = new THREE.Vector3(), across = new THREE.Vector3()
  const near = (thing, reach) => Math.hypot(thing.x-at.x,thing.z-at.z) < reach
  // Down along the line of sight until there is ground, or water, in the way. How far that is.
  function land(x, y, camera) {
    from.set(x/innerWidth*2-1,1-y/innerHeight*2,-1).unproject(camera)
    if (camera.isPerspectiveCamera) way.subVectors(from,camera.position).normalize()
    else camera.getWorldDirection(way)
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
      return last
    }
    return Infinity
  }
  // How far along the line of sight something is, and how far from it that passes.
  const off = point => across.subVectors(point,from).dot(way)
  const past = point => across.subVectors(point,from).addScaledVector(way,-across.dot(way)).length()

  /* How far off whatever felt it is, or Infinity if nothing did. */
  return (x, y) => {
    const camera = picture.camera, inside = camera.isPerspectiveCamera, far = land(x,y,camera)
    if (!inside && far === Infinity) return far
    // Through his eyes most things are in front of something, and some of them behind him.
    const before = inside ? point => { const along = off(point); return along > 0 && along < Math.min(reach,far+1) } : () => true
    let met = Infinity
    for (const fly of flock.flock) if (before(fly.position) && past(fly.position) < (inside ? .4 : .7) && !fly.seat) { flock.shoo(fly,inside ? from : at); met = off(fly.position) }
    if (before(plank.seat) && past(plank.seat) < (inside ? .5 : .7)) { plank.nudge(.7); return off(plank.seat) }
    if (before(oak.crown) && past(oak.crown) < 2.1 && (inside || at.z < oak.base.z+1.5)) {
      // Up in the leaves, and a few come down.
      oak.bump(way.x*.4,way.z*.4,.16)
      life.startle(oak.base,2.5,null,.3)
      return off(oak.crown)
    }
    if (inside && far > reach) return met
    const wet = at.y > height(at.x,at.z)+.02
    if (wet || puddles.holds(at.x,at.z)) {
      sparks.landed(at.x,at.z)
      puddles.push(at.x,at.z,.14,2.2)
      puddles.splash(at.x,at.z,5)
      listen.dab(at)
    } else {
      burn.breathe(at.x,at.z)
      // Everything that was hanging on to a drop lets go of it.
      if (wetness.value > .25) drips.burst(at,Math.round(9*wetness.value))
      stones.disturb(at,.45,Math.random()-.5,Math.random()-.5,1.3)
      listen.touch(at)
    }
    oak.puff(at,.8)
    clocks.puff(at,1,Math.random()*2-1,Math.random()*2-1)
    for (const flower of flowers) if (near(flower,1.5)) {
      const dx = flower.x-at.x, dz = flower.z-at.z, d = Math.hypot(dx,dz) || 1
      flower.nudge(dx/d*(1.7-d)*1.6,dz/d*(1.7-d)*1.6)
    }
    life.startle(at,1.7,null,.55)
    return far
  }
}
