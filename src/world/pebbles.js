import * as THREE from 'three'
import { height, path, cairn } from './terrain.js'
import { post, roomAt } from './solids.js'

const flat = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
const drag = 1.9
const squash = .54
// One on top of another, each a little off center.
const lean = [[0,0],[.035,-.02],[-.03,.03],[.03,.035],[-.035,-.01],[.01,.02]]

/* Loose stones the robot collects and balances into a tower. */
export function pebbles(zoo, obstacles, random = Math.random) {
  const pile = new THREE.Vector3(cairn.x,0,cairn.z)
  pile.y = height(pile.x,pile.z)
  const between = (a,b) => a+random()*(b-a)
  const axis = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const upright = new THREE.Quaternion()
  const pull = new THREE.Vector3()
  const vertical = new THREE.Vector3(0,1,0)
  const shape = new THREE.DodecahedronGeometry(1)
  const open = point => roomAt(obstacles,point.x,point.z,1.3)
  const stones = ['#b9b2ab','#d9cfbb','#a9a6b2','#cbb79c','#e2dccf','#d2c3a6'].map((color,i) => {
    const mesh = zoo.add(zoo.part(shape,color))
    // Largest first, so the tower tapers.
    const radius = .29-.025*i
    mesh.scale.set(radius,radius*squash,radius*.9)
    for (let k = 0; k < 60; k++) {
      // Along the trail in both directions.
      const z = pile.z+(i%2 ? between(3.2,5) : -between(2.4,6.5))
      mesh.position.set(path(z)+between(-1.15,1.15),0,z)
      if (open(mesh.position)) break
    }
    return {position:mesh.position,mesh,radius,velocity:new THREE.Vector3(),slot:-1,held:false,settle:0,lift:0,fall:0,angle:between(0,6)}
  })
  // From the ground to the middle of one that lies flat.
  const half = ({radius}) => radius*squash*.86
  const placed = () => stones.filter(stone => stone.slot >= 0).length
  const floor = stone => height(stone.position.x,stone.position.z)+half(stone)
  const seats = []
  let top = pile.y-.02
  for (const stone of stones) {
    seats.push(top+half(stone))
    top += half(stone)*2
  }
  const seat = (slot, target) => target.set(pile.x+lean[slot][0],seats[slot],pile.z+lean[slot][1])
  // From wherever it is, let gravity have it.
  function loosen(stone) {
    stone.slot = -1
    stone.held = false
    stone.lift = Math.max(0,stone.position.y-floor(stone))
    stone.fall = stone.velocity.y
    stone.velocity.y = 0
  }
  const api = {
    stones, pile, placed, seat,
    /* For anyone who can choose where to walk. */
    room:post(pile,.25,pile.y+.8),
    /* The next one the tower needs, if it is close enough to bother with. */
    next(point) {
      // Each size has its place, so a gap has to be filled in order.
      const stone = stones[placed()]
      return stone && stone.slot < 0 && !stone.held && flat(stone.position,point) < 12 && open(stone.position) ? stone : undefined
    },
    release(stone) { if (stone?.held) loosen(stone) },
    place(stone) {
      stone.held = false
      stone.slot = stones.indexOf(stone)
      stone.settle = 1
      // Keep whatever way round it was set down.
      stone.angle = 2*Math.atan2(stone.mesh.quaternion.y,stone.mesh.quaternion.w)
      stone.velocity.set(0,0,0)
      stone.lift = stone.fall = 0
    },
    topple() { api.disturb(pile,1,between(-1,1),between(-1,1),1.7) },
    /* Knock loose anything a shot or a passing leg reaches. */
    disturb(point, reach, x, z, force) {
      const struck = stones.filter(stone => !stone.held && flat(stone.position,point) < reach && stone.velocity.length() < force*.5)
      // A tower comes down all together.
      const all = struck.some(stone => stone.slot >= 0) ? stones.filter(stone => stone.slot >= 0 || struck.includes(stone)) : struck
      for (const stone of all) {
        // The higher it was, the further it goes.
        const high = 1+.16*Math.max(0,stone.slot)
        if (stone.slot < 0) api.kicked?.(stone.position)
        loosen(stone)
        stone.velocity.set(x+between(-.6,.6),0,z+between(-.6,.6)).setLength(force*high*between(.6,1.1))
        stone.fall = between(1,2.4)*Math.min(1,force/5)
      }
    },
    update(dt) {
      for (const stone of stones) {
        const {position,velocity,mesh} = stone
        if (stone.slot >= 0) {
          if (stone.settle <= 0) continue
          upright.setFromAxisAngle(vertical,stone.angle)
          mesh.quaternion.slerp(upright,1-Math.exp(-12*dt))
          stone.settle -= dt
          position.lerp(seat(stone.slot,pull),stone.settle <= 0 ? 1 : 1-Math.exp(-14*dt))
          continue
        }
        // Whatever has hold of it decides where it is.
        if (stone.held) { stone.lift = Math.max(0,position.y-floor(stone)); continue }
        const speed = velocity.length()
        stone.fall -= 9*dt
        stone.lift += stone.fall*dt
        if (stone.lift <= 0) {
          stone.lift = 0
          // One small bounce if it came from high up.
          stone.fall = stone.fall < -1.8 ? -stone.fall*.28 : 0
        }
        if (speed > .02) {
          position.addScaledVector(velocity,dt)
          for (const thing of obstacles) {
            const gap = thing.gap(position.x,position.z,axis)-stone.radius*.8
            if (gap > 0) continue
            position.addScaledVector(axis,-gap)
            const into = velocity.dot(axis)
            if (into < 0) velocity.addScaledVector(axis,-1.5*into)
          }
          axis.set(velocity.z,0,-velocity.x).normalize()
          mesh.quaternion.premultiply(turn.setFromAxisAngle(axis,speed*dt/stone.radius))
          velocity.multiplyScalar(Math.exp(-drag*(stone.lift ? .3 : 1)*dt))
        }
        position.y = floor(stone)+stone.lift
      }
    }
  }
  return api
}
