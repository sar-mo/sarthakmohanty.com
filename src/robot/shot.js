import * as THREE from 'three'
import { sand } from '../world/terrain.js'
import { roomAt } from '../world/solids.js'
import { beam as past } from '../world/beam.js'
import { fleck, wallAt } from '../world/barrier.js'

/* Everything a shot does to the world around it. */
export function shot({camera, watcher, burn, sparks, flowers, edge, puddles, life, sea, adrift, clocks, oak, plank, buried, stones, blaze, obstacles, listen, mind}) {
  // Where something is in the picture, in metres.
  const seen = (point, lift = .3) => {
    const [a,b,c,,d,e,f] = camera.matrixWorld.elements
    return new THREE.Vector2(point.x*a+(point.y+lift)*b+point.z*c,point.x*d+(point.y+lift)*e+point.z*f)
  }
  const burns = (x, z) => Math.hypot(x,z) < wallAt(x,z)-1 && sand(x,z) < .4 && roomAt(obstacles,x,z,.6)
  return ({origin, direction, length, hit, barred}) => {
    const beam = past(origin,direction,length)
    burn.line(beam)
    sparks.smoulder(beam)
    for (const flower of flowers) {
      const [along,aside] = beam.past(flower)
      if (along > -1 && along < length+1 && Math.abs(aside) < 4) {
        const push = Math.sign(aside)*7*Math.exp(-Math.abs(aside)*.7)
        flower.nudge(-direction.z*push,direction.x*push)
      }
    }
    if (hit) {
      burn.disc(hit,1.7)
      sparks.burst(hit,direction,70)
    }
    if (barred) {
      // The barrier takes all of it: a wave through the cells, sparks thrown back.
      edge.hit(barred.x,barred.y,barred.z,2.4)
      for (let i = 0; i < 26; i++) sparks.petal(barred.x,barred.y,barred.z,-direction.x*(1+Math.random()*4)+Math.random()*4-2,Math.random()*3.5,-direction.z*(1+Math.random()*4)+Math.random()*4-2,fleck)
    }
    puddles.shock(beam)
    // Everyone near the beam hears about it, wherever along it they are.
    life.shot(beam)
    sea.shock(beam,adrift)
    clocks.shock(beam)
    oak.shock(beam)
    plank.shock(beam)
    if (hit && Math.hypot(hit.x-oak.base.x,hit.z-oak.base.z) < 1) oak.bump(direction.x,direction.z,2.2)
    // The skateboard is lower than the beam, which goes well over it when it is
    // aimed right at it. So this goes by whether the two cross in the picture.
    const board = seen(buried.board.at).sub(seen(origin,0)), way = seen(direction,0)
    const crossing = board.dot(way)/way.lengthSq()
    if (crossing > .3 && crossing < length+.5 && board.addScaledVector(way,-crossing).length() < .8) buried.board.knock(direction.x,direction.z,4.5)
    if (hit) stones.disturb(hit,2,direction.x,direction.z,5)
    for (const {position} of stones.stones) {
      const [along,aside] = beam.past(position)
      if (along > .3 && along < length && Math.abs(aside) < .8) stones.disturb(position,.1,direction.x*.6-direction.z*Math.sign(aside),direction.z*.6+direction.x*Math.sign(aside),5)
    }
    blaze.trail(beam,burns)
    // It will remember this once it has itself back.
    mind().regret()
    mind().recoil()
    listen.shot(!!hit)
    watcher.jolt(hit ? 1 : .8,direction.x*-.42,direction.z*-.42,direction.y*-.42)
  }
}
