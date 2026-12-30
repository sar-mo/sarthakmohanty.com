import { tread as height } from '../world/terrain.js'
import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'
import { finishPlate, linked, weld } from './finish.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const up = new THREE.Vector3(0, 1, 0)

const upperLength = .42
const lowerLength = 1.25

// Neutral pose for direct control. The idle behavior supplies its own.
const neutral = {calm:0, fuss:false, long:false, height:0, twist:0, tilt:new THREE.Vector3(), shift:new THREE.Vector3()}

export function gait(scene, model, footing) {
  const metal = color => new THREE.MeshStandardMaterial({ color, roughness: .72, ...solid })
  const steel = metal(0xadb2d0)
  const rear = metal(0x686185)
  const trim = metal(0xf6f8ff)
  const joint = metal(0x403754)
  const copper = metal(0xc4213a)
  // Knees and hips stay clean and smooth.
  const socket = metal(0x403754)
  const muddy = y => .95*THREE.MathUtils.smoothstep(y,.4,.95)
  const ball = new THREE.SphereGeometry(.115, 10, 8)

  function plate(parent, material, width, height, depth, y, taper = 0, tall = lowerLength, dirt) {
    const shape = new RoundedBoxGeometry(width, height, depth, 1, .025)
    const points = shape.attributes.position
    for (let i = 0; i < points.count; i++) {
      const scale = 1 + taper * points.getY(i) / height
      points.setX(i, points.getX(i) * scale)
      points.setZ(i, points.getZ(i) * scale)
    }
    shape.computeVertexNormals()
    const piece = new THREE.Mesh(shape, material)
    piece.position.y = y
    finishPlate(piece,tall,dirt && (at => dirt(at+y)))
    piece.castShadow = true
    parent.add(piece)
  }

  const legs = [[-1,-1], [1,1], [1,-1], [-1,1]].map(([side, end]) => {
    const thigh = new THREE.Group()
    const shin = new THREE.Group()
    const ankle = new THREE.Group()
    scene.add(thigh, shin, ankle)
    thigh.add(new THREE.Mesh(ball, socket))
    shin.add(new THREE.Mesh(ball, socket))
    plate(thigh, joint, .14, 1, .15, .5, 0, upperLength)
    plate(thigh, steel, .26, .55, .23, .53, 0, upperLength)
    plate(thigh, copper, .19, .19, .19, .19, 0, upperLength)
    plate(shin, joint, .23, 1, .22, .5)
    plate(shin, trim, .48, .69, .385, .37, -.17, lowerLength, muddy)
    plate(shin, end < 0 ? steel : rear, .49, .62, .4, .36, -.18, lowerLength, muddy)
    plate(shin, joint, .32, .055, .29, .74, 0, lowerLength, muddy)
    plate(shin, trim, .34, .13, .31, .825, 0, lowerLength, muddy)
    plate(ankle, joint, .29, .36, .33, -.005, 0, 1, () => 1)
    plate(ankle, steel, .32, .105, .36, .13, 0, 1, () => .9)
    for (const segment of [thigh, shin, ankle]) weld(segment)
    const out = new THREE.Vector3(0, .3, end).normalize()
    return {
      thigh, shin, ankle, out,
      set: new THREE.Quaternion().setFromUnitVectors(up, out),
      socket: new THREE.Vector3(side * .46, 0, end * .29),
      rest: new THREE.Vector3(side * 1.01, .185, end * .98),
      pole: new THREE.Vector3(-side * .42, .9, end * .42),
      target: new THREE.Vector3(), start: new THREE.Vector3(), end: new THREE.Vector3(),
      progress: 1, duration: 0, lift: .4
    }
  })

  // A foot is where it is, and for whoever wants to know: how far off the ground, how fast it is
  // going, whether he stands on it, whether it came down just now, how hard, and which way it came.
  const feet = legs.map(({ankle}) => Object.assign(ankle.position,{up:0, going:new THREE.Vector3(), down:true, landed:false, quick:0, came:new THREE.Vector3()}))
  const before = feet.map(() => new THREE.Vector3())
  /* Once a picture, however many small steps of time went into it. */
  function report(dt) {
    legs.forEach((leg,i) => {
      const foot = feet[i], was = foot.down
      foot.going.subVectors(foot,before[i]).divideScalar(dt)
      before[i].copy(foot)
      foot.up = foot.y - height(foot.x,foot.z) - .185
      // One that is held up for something else comes down when it touches.
      foot.down = leg === paw ? foot.up < .03 : leg.progress === 1
      foot.landed = leg.landed || leg === paw && foot.down && !was
      leg.landed = false
      if (!foot.down && foot.going.length() > .5) foot.came.copy(foot.going)
      foot.quick = foot.down && !foot.landed ? 0 : Math.max(foot.going.length(),foot.quick*Math.exp(-13*dt))
    })
  }

  const limbs = linked(legs.flatMap(({thigh,shin,ankle}) => [thigh,shin,ankle]))
  scene.add(limbs)

  // Second-order response with the inspector's frequency, damping and response.
  const frequency = 2
  const damping = .5
  const response = 2
  const omega = 2 * Math.PI * frequency
  const k1 = 2 * damping / omega
  const k2 = 1 / (omega * omega)
  const k3 = response * damping / omega
  const previous = new THREE.Vector3()
  const velocity = new THREE.Vector3()
  const bodyVelocity = new THREE.Vector3()
  const goal = new THREE.Vector3()
  const lastGoal = new THREE.Vector3()
  const axis = new THREE.Vector3()
  const bend = new THREE.Vector3()
  const local = new THREE.Vector3()
  const down = new THREE.Vector3(0, -1, 0)
  const hang = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI)
  const square = new THREE.Quaternion()
  const lean = new THREE.Quaternion()
  let initialized = false
  let pair = 0
  let stretch = 0
  let sag = 0
  let perch = 0
  // How far his legs hold his body away from where it would like to be.
  const held = new THREE.Vector3(), free = new THREE.Vector3()
  let paw = null
  const spare = new THREE.Vector3()
  const quarter = Math.PI / 2
  let yaw = 0
  let yawing = 0
  const smooth = new THREE.Vector3()
  const push = new THREE.Vector3()
  const slip = new THREE.Vector3()

  function update(dt, position, heading, pose = neutral) {
    const {calm} = pose
    if (!initialized) {
      previous.copy(position)
      yaw = heading
    }
    // Any side of it can lead, so the legs never swing round to face the way
    // it goes: at most they turn an eighth, to line up with a diagonal.
    const change = heading - yaw - quarter * Math.round((heading - yaw) / quarter)
    const most = 3
    yawing += (THREE.MathUtils.clamp(change * 11, -most, most) - yawing) * (1 - Math.exp(-16 * dt))
    yaw += yawing * dt
    heading = yaw
    slip.subVectors(position, previous).divideScalar(dt).setY(0)
    velocity.lerp(slip, 1 - Math.exp(-30 * dt))
    // Weight shifts with acceleration, so starts, stops and turns all show.
    slip.subVectors(velocity, smooth)
    smooth.lerp(velocity, 1 - Math.exp(-7 * dt))
    push.lerp(slip, 1 - Math.exp(-14 * dt))
    previous.copy(position)
    const speed = velocity.length()
    const rush = Math.min(1, speed / 6.5)
    // A steady trot: opposite feet move together, and each pair is down before
    // the other lifts. A foot lands as far ahead as it leaves behind.
    // From inside he takes longer strides, or it would be a patter and no walk.
    const long = pose.long ? 1.5 : 1
    const swing = THREE.MathUtils.lerp(THREE.MathUtils.lerp(.14, .085, rush), .19 - .05 * rush, calm) * (.4 + .6 * long)
    const lead = THREE.MathUtils.lerp(.065, swing * .5, calm) * long
    // Standing, he stays on his feet as they came down, unless one is badly placed.
    const standing = (1 - calm) * (1 - THREE.MathUtils.smoothstep(speed, .2, .8))
    const radius = THREE.MathUtils.lerp(Math.max(pose.long ? .15 : .24, speed * lead * 1.9), .24 + .06 * rush, calm) + .2 * standing
    for (const leg of legs) {
      leg.target.copy(leg.rest).applyAxisAngle(up, heading).add(position)
      footing?.(leg.target, position, pose.long)
      leg.target.y = height(leg.target.x, leg.target.z) + .185
      if (!initialized) {
        leg.ankle.position.copy(leg.target)
        leg.ankle.rotation.y = heading
      }
    }

    // One foot can leave the ground to do something else.
    const wanted = calm > 0 && speed < 1.1 ? pose.paw : null
    if (wanted && !paw && legs.every(leg => leg.progress === 1)) {
      paw = legs.reduce((a,b) => a.ankle.position.distanceTo(wanted) < b.ankle.position.distanceTo(wanted) ? a : b)
    } else if (!wanted && paw) {
      paw.start.copy(paw.ankle.position)
      paw.end.copy(paw.target)
      paw.duration = pose.hasty ? .1 : calm ? .2 : .12
      paw.lift = .08
      paw.progress = 0
      paw = null
    }
    if (paw) paw.ankle.position.lerp(wanted, 1 - Math.exp(-(wanted.quick ?? 13) * dt))

    // Start a step only when a planted foot leaves its permitted radius.
    if (legs.every(leg => leg.progress === 1)) {
      // Measured from where the foot should be right after landing, which has to be a spot it can have.
      const error = leg => {
        if (leg === paw) return 0
        footing?.(slip.copy(leg.target).addScaledVector(velocity, lead), position, pose.long)
        return Math.hypot(slip.x - leg.ankle.position.x, slip.z - leg.ankle.position.z)
      }
      const a = Math.max(error(legs[0]), error(legs[1]))
      const b = Math.max(error(legs[2]), error(legs[3]))
      let stepping = []
      if (Math.max(a,b) > radius) {
        pair = a > b ? 0 : 1
        stepping = legs.slice(pair * 2, pair * 2 + 2).filter(leg => leg !== paw)
      } else if (pose.fuss || standing > .9) {
        // Shuffle one foot at a time while settling into a spot.
        const worst = legs.reduce((a,b) => error(a) > error(b) ? a : b)
        if (error(worst) > (calm ? .07 : .34)) stepping = [worst]
      }
      if (stepping.length) {
        for (const leg of stepping) {
          leg.start.copy(leg.ankle.position)
          leg.end.copy(leg.target).addScaledVector(velocity, swing + lead)
          footing?.(leg.end, position, pose.long)
          leg.end.y = height(leg.end.x, leg.end.z) + .185
          leg.duration = swing
          leg.lift = THREE.MathUtils.lerp(.2 + .04 * rush, .25, calm)
          leg.progress = 0
        }
      }
    }
    // Down quicker when the feet still on the ground are running out of leg.
    const hurry = 1 + (1 - calm) * THREE.MathUtils.smoothstep(stretch, 1.42, 1.62)
    let lift = 0
    for (const leg of legs) {
      if (leg.progress === 1) continue
      const t = leg.progress = Math.min(1, leg.progress + dt * hurry / leg.duration)
      if (t === 1) leg.landed = true
      const foot = leg.ankle.position
      // Still in the air, so there is time to change where it comes down.
      if (t < .8 && speed > .3) {
        slip.copy(leg.target).addScaledVector(velocity, leg.duration * (1 - t) + lead)
        footing?.(slip, position, pose.long)
        leg.end.lerp(slip, 1 - Math.exp(-22 * dt))
        leg.end.y = height(leg.end.x, leg.end.z) + .185
      }
      foot.lerpVectors(leg.start, leg.end, t * t * (3 - 2 * t))
      if (pose.long) footing?.aside?.(foot)
      const from = Math.max(0, leg.start.y - height(leg.start.x, leg.start.z) - .185)
      foot.y = height(foot.x, foot.z) + .185 + from * (1 - t) ** 2
      // No higher than the leg can fold.
      const room = model.position.y + leg.socket.y - foot.y - Math.sqrt(Math.max(0, (lowerLength - upperLength + .04) ** 2 - (foot.x - model.position.x) ** 2 - (foot.z - model.position.z) ** 2))
      foot.y += Math.min(leg.lift, Math.max(.05, room)) * Math.sin(Math.PI * t)
      leg.ankle.rotation.y += (heading - leg.ankle.rotation.y) * (1 - Math.exp(-25 * dt))
      lift += Math.sin(Math.PI * t) * .5 * leg.lift / .4
    }

    goal.copy(position)
    goal.add(pose.shift)
    goal.y = 1.17 - .06 * rush * (1 - calm) + pose.height + .03 * lift
    for (const {ankle:{position:foot}} of legs) goal.y += height(foot.x, foot.z) * .25
    // Standing on a slope it sits low enough for the downhill legs to reach.
    const still = 1 - THREE.MathUtils.smoothstep(speed, .3, 1.4)
    sag += ((still ? Math.max(0, sag + stretch - 1.585) : 0) - sag) * (1 - Math.exp(-9 * dt))
    goal.y -= Math.min(.4, sag) * still
    // With a foot right under him, uphill against a rock, he stands higher, or that leg would kick him up at every step.
    let short = 0
    for (const leg of legs) {
      if (leg === paw) continue
      slip.copy(leg.socket).applyAxisAngle(up, heading).add(goal)
      const x = leg.end.x - slip.x, z = leg.end.z - slip.z, tall = lowerLength - upperLength + .16
      if (leg.progress < 1 || !initialized) short = Math.max(short, Math.sqrt(Math.max(0, tall * tall - x * x - z * z)) - (goal.y - leg.end.y))
      else short = Math.max(short, Math.sqrt(Math.max(0, tall * tall - (leg.ankle.position.x - slip.x) ** 2 - (leg.ankle.position.z - slip.z) ** 2)) - (goal.y - leg.ankle.position.y))
    }
    perch += (short - perch) * (1 - Math.exp(-(short > perch ? 14 : 4) * dt)) * (1 - calm) - perch * calm
    goal.y += perch
    if (!initialized) {
      feet.forEach((foot,i) => before[i].copy(foot))
      lastGoal.copy(goal)
      model.position.copy(goal)
      initialized = true
    }
    model.position.sub(held)
    const stable = Math.max(k2, dt * dt / 2 + dt * k1 / 2, dt * k1)
    axis.subVectors(goal, lastGoal).multiplyScalar(k3 / dt).add(goal)
    axis.sub(model.position).addScaledVector(bodyVelocity, -k1)
    bodyVelocity.addScaledVector(axis, dt / stable)
    model.position.addScaledVector(bodyVelocity, dt)
    lastGoal.copy(goal)
    // It may lean into a corner, but not leave its feet behind.
    if (calm < 1) {
      slip.subVectors(model.position, goal).setY(0)
      const out = slip.length()
      const most = .34
      if (out > .001) model.position.addScaledVector(slip, (most * Math.tanh(out / most) / out - 1) * (1 - calm))
    }

    local.copy(velocity).applyAxisAngle(up, -heading)
    slip.copy(push).applyAxisAngle(up, -heading).multiplyScalar(.05).clampLength(0, .16)
    const tilt = .012
    const slope = (a,b) => Math.atan2(legs[a].target.y - legs[b].target.y, 2.26)
    const pitch = .5 * (slope(0,3) + slope(2,1))
    const roll = Math.atan2(legs[2].target.y + legs[1].target.y - legs[0].target.y - legs[3].target.y, 4.84)
    model.rotation.set(pitch * .65 + tilt * local.z + slip.z, heading + pose.twist, roll * .65 - tilt * local.x - slip.x, 'YXZ')
    const angle = pose.tilt.length()
    if (angle > .0001) model.quaternion.premultiply(lean.setFromAxisAngle(axis.copy(pose.tilt).divideScalar(angle), angle))

    // A raised foot gives way before the body does.
    if (paw) {
      spare.copy(paw.socket).applyQuaternion(model.quaternion).add(model.position)
      axis.subVectors(paw.ankle.position, spare)
      const reach = THREE.MathUtils.clamp(axis.length(), .9, 1.6)
      paw.ankle.position.copy(spare).addScaledVector(axis.normalize(), reach)
    }

    // At speed a trailing foot leaves the ground before it pulls the body down.
    stretch = 0
    for (const leg of legs) {
      spare.copy(leg.socket).applyQuaternion(model.quaternion).add(model.position)
      axis.subVectors(leg.ankle.position, spare)
      const span = axis.length()
      if (leg.progress === 1) stretch = Math.max(stretch, span)
      const most = upperLength + lowerLength - .03
      if (calm < 1 && span > most) leg.ankle.position.addScaledVector(axis.normalize(), (most - span) * (1 - calm) * (leg.progress === 1 ? 1 - still : 1))
    }

    // Respect both full extension and the folded limit during diagonal turns.
    free.copy(model.position)
    model.position.add(held)
    for (let pass = 0; pass < 8; pass++) {
      for (const leg of legs) {
        axis.copy(leg.socket).applyQuaternion(model.quaternion).add(model.position).sub(leg.ankle.position)
        const span = axis.length()
        const allowed = THREE.MathUtils.clamp(span, lowerLength - upperLength + .02, upperLength + lowerLength - .02)
        if (span !== allowed) model.position.addScaledVector(axis.normalize(), allowed - span)
      }
    }
    // Let go of slowly, and never snapped into: his legs give a little instead.
    spare.subVectors(model.position, free)
    axis.copy(held).lerp(spare, 1 - Math.exp(-(spare.lengthSq() > held.lengthSq() ? 30 : 8) * dt))
    held.copy(spare).add(axis.sub(spare).clampLength(0, .07))
    model.position.copy(free).add(held)
    for (const leg of legs) {
      const hip = leg.thigh.position.copy(leg.socket).applyQuaternion(model.quaternion).add(model.position)
      const foot = leg.ankle.position
      axis.subVectors(foot, hip)
      const distance = axis.length()
      axis.normalize()
      bend.copy(leg.pole).applyQuaternion(model.quaternion).projectOnPlane(axis).normalize()
      const reach = (distance ** 2 + upperLength ** 2 - lowerLength ** 2) / (2 * distance)
      const knee = leg.shin.position.copy(hip).addScaledVector(axis, reach)
      const out = Math.sqrt(Math.max(0, upperLength ** 2 - reach ** 2))
      knee.addScaledVector(bend, out)
      if (pose.long && footing?.aside) {
        // Next to a trunk it bends the other way.
        footing.aside(slip.copy(knee))
        const turn = slip.sub(knee).projectOnPlane(axis).multiplyScalar(6)
        if (turn.lengthSq() > .0001) knee.addScaledVector(bend, -out).addScaledVector(bend.add(turn).normalize(), out)
      }
      for (const [segment, end] of [[leg.thigh, knee], [leg.shin, foot]]) {
        axis.subVectors(end, segment.position)
        segment.scale.y = axis.length()
        axis.normalize()
        // Each part swings from its middle position, square to the foot or the
        // body. Turning it from straight up would spin it at every step.
        const middle = segment === leg.shin ? down : leg.out
        if (middle === down) square.setFromAxisAngle(up, leg.ankle.rotation.y)
        else square.copy(model.quaternion)
        axis.applyQuaternion(lean.copy(square).invert())
        segment.quaternion.setFromUnitVectors(middle, axis).multiply(middle === down ? hang : leg.set).premultiply(square)
      }
    }
  }
  // Which way it is standing, read afresh each time.
  Object.defineProperty(update,'yaw',{get:() => yaw})
  // Somewhere else all at once: he is simply standing there, on all four feet.
  update.settle = () => {
    initialized = false
    paw = null
    for (const v of [velocity,bodyVelocity,smooth,push,held]) v.set(0,0,0)
    yawing = sag = perch = stretch = 0
    for (const leg of legs) leg.progress = 1
  }
  return Object.assign(update,{limbs, feet, report, knees:legs.map(leg => leg.shin.position), get paw() { return paw }})
}
