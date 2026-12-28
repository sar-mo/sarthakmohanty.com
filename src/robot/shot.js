import * as THREE from 'three'
import { sand } from '../world/terrain.js'
import { fleck, wallAt } from '../world/barrier.js'

/* Everything a shot does to the world around it. */
export function shot({camera, watcher, burn, sparks, flowers, edge, flock, glowing, puddles, life, sea, adrift, clocks, oak, buried, stones, blaze, obstacles, listen, mind}) {
  // Where something is in the picture, in metres.
  const seen = (point, lift = .3) => {
    const [a,b,c,,d,e,f] = camera.matrixWorld.elements
    return new THREE.Vector2(point.x*a+(point.y+lift)*b+point.z*c,point.x*d+(point.y+lift)*e+point.z*f)
  }
  const burns = (x, z) => Math.hypot(x,z) < wallAt(x,z)-1 && sand(x,z) < .4 && obstacles.every(rock => rock.gap(x,z) > -.2)
  return ({origin, direction, length, hit, barred}) => {
    // How far along the beam something is, and how far to the side of it.
    const beside = ({x, z}) => [(x-origin.x)*direction.x+(z-origin.z)*direction.z,(x-origin.x)*direction.z-(z-origin.z)*direction.x]
    burn.line(origin,direction,length)
    sparks.smoulder(origin,direction,length)
    burn.uniforms.blast.value.set(origin.x,origin.z,origin.x+direction.x*length,origin.z+direction.z*length)
    burn.uniforms.blastAge.value = 0
    burn.uniforms.blastPush.value = 1
    for (const flower of flowers) {
      const [along,across] = beside(flower)
      const struck = hit ? Math.hypot(flower.x-hit.x,flower.z-hit.z) : Infinity
      if (along > .4 && along < length && Math.abs(across) < .72 || struck < 1.7) flower.burn(.05+Math.abs(across)*.35)
      else if (along > -1 && along < length+1 && Math.abs(across) < 4) {
        // The rest just get blown sideways.
        const push = Math.sign(across)*7*Math.exp(-Math.abs(across)*.7)
        flower.nudge(direction.z*push,-direction.x*push)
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
    flock.startle(origin,direction,length)
    glowing.startle(origin,direction,length)
    puddles.shock(origin,direction,length)
    // Everyone near the beam hears about it, wherever along it they are.
    life.shot(origin,direction,length)
    sea.shock(origin,direction,length,adrift)
    clocks.shock(origin,direction,length)
    if (hit && Math.hypot(hit.x-oak.base.x,hit.z-oak.base.z) < 1) oak.bump(direction.x,direction.z,2.2)
    // The skateboard is lower than the beam, which goes well over it when it is
    // aimed right at it. So this goes by whether the two cross in the picture.
    const board = seen(buried.board.at).sub(seen(origin,0)), way = seen(direction,0)
    const crossing = board.dot(way)/way.lengthSq()
    if (crossing > .3 && crossing < length+.5 && board.addScaledVector(way,-crossing).length() < .8) buried.board.knock(direction.x,direction.z,4.5)
    if (hit) stones.disturb(hit,2,direction.x,direction.z,5)
    for (const {position} of stones.stones) {
      const [along,across] = beside(position)
      if (along > .3 && along < length && Math.abs(across) < .8) stones.disturb(position,.1,direction.z*Math.sign(across)+direction.x*.6,-direction.x*Math.sign(across)+direction.z*.6,5)
    }
    blaze.trail(origin,direction,length,burns)
    // It will remember this once it has itself back.
    mind().regret()
    mind().recoil()
    listen.shot(!!hit)
    watcher.jolt(hit ? 1 : .8,direction.x*-.42,direction.z*-.42,direction.y*-.42)
  }
}
