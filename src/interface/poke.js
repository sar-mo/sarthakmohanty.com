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
    // From level with the camera. How deep that is in the picture is another number for WebGPU than for WebGL.
    from.set(x/innerWidth*2-1,1-y/innerHeight*2,camera.projectionMatrix.elements[14]).unproject(camera)
    if (camera.isPerspectiveCamera) way.subVectors(from,camera.position).normalize()
    else camera.getWorldDirection(way)
    let last = 0
    for (let far = 0; far < 80; far += .3) {
      at.copy(from).addScaledVector(way,far)
      if (at.y > surface(at.x,at.z)) { last = far; continue }
      let under = far
      for (let i = 0; i < 7; i++) {
        const middle = (last+under)/2
        at.copy(from).addScaledVector(way,middle)
        if (at.y > surface(at.x,at.z)) last = middle
        else under = middle
      }
      return last
    }
    return Infinity
  }
  // How far along the line of sight something is, and how far from it that passes.
  const off = point => across.subVectors(point,from).dot(way)
  const past = point => across.subVectors(point,from).addScaledVector(way,-across.dot(way)).length()

  /* What is at that spot of the page now. Gives back how to touch it, which may be a moment later, and that
     says where in the world it was. */
  return (x, y) => {
    const camera = picture.camera, inside = camera.isPerspectiveCamera
    const far = land(x,y,camera)
    if (!inside && far === Infinity) return () => {}
    const here = at.clone(), eye = from.clone(), along = way.clone()
    // Through his eyes most things are in front of something, and some of them behind him.
    const before = inside ? point => { const along = off(point); return along > 0 && along < Math.min(reach,far+1) } : () => true
    const flies = flock.flock.filter(fly => before(fly.position) && past(fly.position) < (inside ? .4 : .7) && !fly.seat)
    const swing = before(plank.seat) && past(plank.seat) < (inside ? .5 : .7)
    const leaves = !swing && before(oak.crown) && past(oak.crown) < 2.1 && (inside || at.z < oak.base.z+1.5)
    const ground = !swing && !leaves && (!inside || far <= reach)
    // Where there is nothing it is as far off as can be.
    let met = 80
    if (swing) met = off(plank.seat)
    else if (leaves) met = off(oak.crown)
    else if (ground) met = far
    else if (flies.length) met = off(flies.at(-1).position)
    const spot = eye.clone().addScaledVector(along,met)
    return () => {
      for (const fly of flies) flock.shoo(fly,inside ? eye : here)
      if (swing) plank.nudge(.7)
      // Up in the leaves, and a few come down.
      if (leaves) oak.bump(along.x*.4,along.z*.4,.16)
      if (!ground) return spot
      at.copy(here)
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
      return spot
    }
  }
}
