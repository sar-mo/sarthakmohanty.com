import * as THREE from 'three'
import { height } from './terrain.js'
import { post } from './solids.js'

const half = .33        // from the middle of the plank to each rope
const seatHeight = .72
const clamp = THREE.MathUtils.clamp

/*
 * Somebody hung a plank from the front limb, long ago. Each end hangs from its
 * own rope and has its own weight, so it swings any way it is pushed and twists
 * when it is caught off center. Only things that really touch it move it.
 */
export function swing(zoo, tree) {
  const hooks = [new THREE.Vector3(.82,2.78,1.12),new THREE.Vector3(1.1,2.98,1.6)].map(hook => hook.add(tree.base))
  const middle = hooks[0].clone().add(hooks[1]).multiplyScalar(.5)
  const along = new THREE.Vector3().subVectors(hooks[1],hooks[0]).setY(0).normalize()
  // It swings most freely square to the limb.
  const way = new THREE.Vector3(along.z,0,-along.x)
  const rest = new THREE.Vector3(middle.x,height(middle.x,middle.z)+seatHeight,middle.z)

  const cord = new THREE.CylinderGeometry(.027,.027,1,5).translate(0,-.5,0), tied = new THREE.SphereGeometry(.048,6,4)
  const plank = zoo.add(zoo.part(new THREE.BoxGeometry(.38,.09,.86),'#bd6a40'))
  const ends = hooks.map((hook,i) => {
    const [line,knot] = [cord,tied].map(shape => zoo.add(zoo.part(shape,'#e0c795')))
    const at = rest.clone().addScaledVector(along,i ? half : -half)
    return {hook, home:hook.clone(), line, knot, at, next:at.clone(), velocity:new THREE.Vector3(), length:at.distanceTo(hook)}
  })
  const [a,b] = ends

  // Where the plank can be touched: along it, and across its width.
  const touch = []
  for (const s of [-.42,-.21,0,.21,.42]) for (const e of [-.17,.17]) touch.push([s,e])
  const strands = [.4,.6,.78,.93]

  const seat = rest.clone()
  const speed = new THREE.Vector3()
  const span = new THREE.Vector3()
  const upward = new THREE.Vector3(0,1,0)
  const across = new THREE.Vector3()
  const point = new THREE.Vector3()
  const out = new THREE.Vector3()
  const pull = new THREE.Vector3()
  const moving = new THREE.Vector3()
  const local = new THREE.Vector3()
  const inverse = new THREE.Quaternion()
  const facing = new THREE.Matrix4()
  const down = new THREE.Vector3(0,-1,0)
  const bark = {a:tree.base, b:tree.base.clone().setY(tree.base.y+2.2), r:tree.girth ?? .4}

  function frame() {
    seat.copy(a.next).add(b.next).multiplyScalar(.5)
    span.subVectors(b.next,a.next).normalize()
    upward.copy(middle).sub(seat)
    upward.addScaledVector(span,-upward.dot(span)).normalize()
    across.crossVectors(upward,span)
  }
  // Leaves in `out` the way back to the surface, and returns how deep it is.
  function capsule(from, to, radius) {
    pull.subVectors(to,from)
    const t = clamp(out.subVectors(point,from).dot(pull)/Math.max(.0001,pull.lengthSq()),0,1)
    out.subVectors(point,from).addScaledVector(pull,-t)
    const d = out.length()
    if (d >= radius) return 0
    out.divideScalar(d || 1)
    return radius-d
  }
  function box({position,quaternion,size}, margin) {
    local.subVectors(point,position).applyQuaternion(inverse.copy(quaternion).invert())
    const x = size.x+margin-Math.abs(local.x), y = size.y+margin-Math.abs(local.y), z = size.z+margin-Math.abs(local.z)
    if (x <= 0 || y <= 0 || z <= 0) return 0
    const least = Math.min(x,y,z)
    out.set(least === x ? Math.sign(local.x) : 0,least === y ? Math.sign(local.y) : 0,least === z ? Math.sign(local.z) : 0).applyQuaternion(quaternion)
    return least
  }
  const depth = (shape, margin) => shape.size ? box(shape,margin) : capsule(shape.a,shape.b,shape.r+margin)

  function blow(shape, wa, wb) {
    if (!shape.body) return
    moving.copy(a.velocity).multiplyScalar(wa).addScaledVector(b.velocity,wb).sub(shape.velocity)
    const force = -moving.dot(out)
    if (force > api.knock) { api.knock = force; api.from.copy(out) }
  }
  function collide(shape) {
    for (const [s,e] of touch) {
      point.copy(seat).addScaledVector(span,s).addScaledVector(across,e)
      const deep = Math.min(.06,depth(shape,.05))
      if (!deep) continue
      const wa = .5-s/(2*half), wb = .5+s/(2*half)
      blow(shape,wa,wb)
      const share = deep/(wa*wa+wb*wb)
      a.next.addScaledVector(out,share*wa)
      b.next.addScaledVector(out,share*wb)
      frame()
    }
    for (const end of ends) for (const t of strands) {
      point.lerpVectors(end.hook,end.next,t)
      const deep = Math.min(.06,depth(shape,.03))
      if (!deep) continue
      blow(shape,end === a ? t : 0,end === b ? t : 0)
      out.y = 0
      end.next.addScaledVector(out,deep/t)
      frame()
    }
  }

  const api = {
    way, seat, speed, rest,
    /* Room for the plank to move, for anyone who can choose where to walk. */
    room:post(rest.clone().setY(0),.35,rest.y+.1),
    /* Nobody fits between the ropes. */
    core:Object.assign(post(rest.clone().setY(0),.02),{berth:.7,
      // Leaned on with a forehead, for as long as it is within reach of it.
      shove(to, dt) {
        const pace = api.speed.x*to.x+api.speed.z*to.z
        if (api.along(to) < .16 && pace < 2.2) for (const {velocity} of ends) velocity.addScaledVector(to,(2.2-pace)*(1-Math.exp(-9*dt)))
      }}),
    /* How hard it hit someone's body this frame, and which way it bounced. */
    knock:0, from:new THREE.Vector3(),
    /* How far out it is along a direction, and how fast it is going that way. */
    along:direction => (seat.x-rest.x)*direction.x+(seat.z-rest.z)*direction.z,
    pace:direction => speed.x*direction.x+speed.z*direction.z,
    /* Something small landing on it, or leaving. */
    nudge(force) { for (const {velocity} of ends) velocity.addScaledVector(way,force) },
    /* A shot going by takes it along a little, and pushes it off to its side. */
    shock(beam) {
      const along = beam.nearest(seat), {x,z} = beam.at(along), dx = seat.x-x, dz = seat.z-z, y = seat.y-beam.from.y-beam.way.y*along
      const d = Math.hypot(dx,y,dz) || .01, near = 1-d/2.6
      if (near > 0) for (const {velocity} of ends) velocity.addScaledVector(beam.way,1.6*near).add(pull.set(dx/d,0,dz/d).multiplyScalar(2.2*near))
    },
    update(dt, time, shapes, gusts) {
      const steps = Math.ceil(dt*120), h = dt/steps
      const wind = gusts.at(rest)
      const air = .08*Math.sin(time*.7)*Math.sin(time*.23+1)
      const near = shapes.filter(shape => (shape.position ?? shape.a).distanceTo(seat) < 3)
      api.knock = 0
      // The limb it hangs from moves with the tree.
      for (const {hook,home} of ends) hook.copy(home).add(tree.shift(home.y-tree.base.y,pull))
      for (const shape of near) shape.velocity?.subVectors(shape.position,shape.was).divideScalar(dt)
      for (let i = 1; i <= steps; i++) {
        for (const end of ends) {
          const {velocity,at,next} = end
          velocity.y -= 9.4*h
          const gust = wind*(2.6+1.3*Math.sin(time*2.4+(end === a ? 0 : .7)))
          velocity.addScaledVector(way,air*h).addScaledVector(gusts.direction,gust*h)
          velocity.multiplyScalar(Math.exp(-.16*h))
          next.copy(at).addScaledVector(velocity,h)
        }
        // Twisting dies away sooner than swinging.
        pull.subVectors(a.velocity,b.velocity).multiplyScalar(.5*(1-Math.exp(-1.1*h)))
        a.velocity.sub(pull)
        b.velocity.add(pull)
        for (let pass = 0; pass < 5; pass++) {
          frame()
          for (const shape of near) collide(shape)
          collide(bark)
          pull.subVectors(b.next,a.next)
          const apart = pull.length()
          pull.multiplyScalar(.5*(apart-2*half)/apart)
          a.next.add(pull)
          b.next.sub(pull)
          for (const {next,hook,length} of ends) {
            const taut = pull.subVectors(next,hook).length()
            if (taut > length) next.copy(hook).addScaledVector(pull,length/taut)
          }
        }
        for (const {velocity,at,next} of ends) {
          velocity.subVectors(next,at).divideScalar(h).clampLength(0,3.3)
          at.copy(next)
        }
      }
      for (const shape of shapes) shape.was?.copy(shape.position)
      frame()
      speed.copy(a.velocity).add(b.velocity).multiplyScalar(.5)
      plank.quaternion.setFromRotationMatrix(facing.makeBasis(across,upward,span))
      plank.position.copy(seat)
      for (const {hook,at,line,knot} of ends) {
        line.position.copy(hook)
        pull.subVectors(at,hook)
        line.scale.y = pull.length()
        line.quaternion.setFromUnitVectors(down,pull.normalize())
        knot.position.copy(at).addScaledVector(upward,-.07)
      }
    }
  }
  return api
}
