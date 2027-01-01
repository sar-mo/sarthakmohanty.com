import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { between, flat, wrap } from '../sums.js'
import { nearing } from '../plants/near.js'
import { height } from '../world/terrain.js'
import { roomAt } from '../world/solids.js'
import { mirrored } from './pieces.js'
import { menagerie } from './zoo.js'
import { wingNodes } from '../nodes/butterflies.js'

const clamp = THREE.MathUtils.clamp

// Flat faces, each in one tone. The colour of the coat goes over all of them.
function faces(list) {
  const at = [], tones = []
  for (const [points,tone] of list) for (const point of points) { at.push(...point); tones.push(tone,tone,tone) }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(at,3))
  shape.setAttribute('color',new THREE.Float32BufferAttribute(tones,3))
  return shape
}
/* A wing, from where it is hinged: cells between veins, a little cupped, and a dark hem
   along the outside. The points are across and forward; `hem` is which of them have one. */
function wing(points, hem) {
  const root = [.012,0,-points[0][1]], list = []
  const out = ([x,z]) => [x,.018*Math.sin(Math.min(1,x/.3)*Math.PI),-z]
  const within = (p, i) => hem.includes(i) ? [p[0]*.86+.002,p[1]*.86+.002] : p
  for (let i = 1; i < points.length; i++) {
    const a = points[i-1], b = points[i], c = within(a,i-1), d = within(b,i)
    list.push([[root,out(d),out(c)],i%2 ? 1 : .88])
    if (c !== a || d !== b) list.push([[out(c),out(b),out(a)],.2],[[out(c),out(d),out(b)],.2])
  }
  return faces(list)
}
const fleck = (x, z, r) => [[[x-r,.021,-z],[x,.021,-z+r],[x+r,.021,-z]],[[x-r,.021,-z],[x+r,.021,-z],[x,.021,-z-r]]].map(face => [face,1])
// Forewing and hindwing, drawn for the right side with the nose toward -z.
const fore = wing([[0,.02],[.09,.22],[.23,.335],[.325,.33],[.345,.25],[.3,.14],[.255,.03],[.1,-.02],[0,-.03]],[2,3,4,5,6])
const hind = wing([[0,.01],[.2,.02],[.275,-.04],[.28,-.13],[.225,-.225],[.14,-.27],[.07,-.19],[0,-.05]],[2,3,4,5])
const flecks = faces([...fleck(.285,.285,.017),...fleck(.29,.235,.014),...fleck(.165,.17,.026),...fleck(.2,-.12,.024),...fleck(.13,-.165,.018)])
// The left side is drawn, not scaled over, so that its faces point the right way.
const sides = [[fore,hind,flecks],[fore,hind,flecks].map(mirrored)]
// A long tail, a stout chest, a head, and two feelers with a knob at the end.
const body = mergeGeometries([
  new THREE.ConeGeometry(.024,.21,5).rotateX(Math.PI/2).translate(0,-.004,.125),
  new THREE.IcosahedronGeometry(.036,0).scale(.9,.9,1.5).translate(0,.004,-.02),
  new THREE.IcosahedronGeometry(.026,0).translate(0,.006,-.083),
  ...[-1,1].flatMap(side => [
    new THREE.CylinderGeometry(.0035,.0035,.17,3).translate(0,.085,0).rotateX(-1.1).rotateY(-side*.42).translate(side*.012,.016,-.095),
    new THREE.OctahedronGeometry(.011).translate(0,.172,0).rotateX(-1.1).rotateY(-side*.42).translate(side*.012,.016,-.095)])
].map(piece => piece.index ? piece.toNonIndexed() : piece))
body.computeVertexNormals()

/*
 * The meadow's butterflies. They live by the flowers: feed, move a few blooms
 * along, sometimes leave for another patch, and spiral around each other when
 * they meet. The robot is only a large thing that might be coming this way.
 */
export function butterflies(scene, flowers, obstacles, start, life) {
  const pick = list => list[Math.floor(Math.random()*list.length)]
  const target = new THREE.Vector3()
  const drift = new THREE.Vector3()
  const out = new THREE.Vector3()
  const blocked = point => !roomAt(obstacles,point.x,point.z,.2)
  const blooms = flowers.filter(flower => Math.max(Math.abs(flower.x),Math.abs(flower.z)) < 17 && !blocked(flower))

  // Mostly whites and yellows, the way a real field is.
  const coats = [['#fff6dc','#e9c89a'],['#fff6dc','#f0b27a'],['#ffd34f','#fff1c4'],['#ffd34f','#ef9a3c'],
    ['#ff9440','#5a2f2b'],['#ff9440','#5a2f2b'],['#8fb4ff','#e8f1ff'],['#fff6dc','#e9c89a'],['#ffd34f','#fff1c4'],['#8fb4ff','#e8f1ff'],['#ff9440','#5a2f2b']]
  // Light comes through the wings, so they are never quite in shadow.
  const material = new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9})
  const zoo = menagerie(scene,{parts:coats.length*7,vertices:900,material:wingNodes(material)})
  const flock = coats.map(([main,accent]) => {
    const group = new THREE.Group()
    const wings = sides.map(shapes => {
      const hinge = new THREE.Group()
      shapes.forEach((shape,i) => hinge.add(zoo.part(shape,i < 2 ? main : accent)))
      group.add(hinge)
      return hinge
    })
    group.add(zoo.part(body,'#43323f'))
    const size = between(.82,1.12)
    group.scale.setScalar(size)
    zoo.add(group)
    return {
      size,
      group, wings, position:group.position, velocity:new THREE.Vector3(),
      state:'perch', timer:between(1,12), flower:null, seat:null, partner:null,
      yaw:between(-3,3), pace:between(1.25,1.75), cruise:between(.7,1.5), swerve:0, swerveTimer:0,
      flapping:true, stroke:0, beat:Math.random()*9, fold:0, fear:0, from:new THREE.Vector3(), delay:0, hidden:0, closest:Infinity, lost:0, sociable:between(4,20), seed:Math.random()*50
    }
  })

  const alive = flower => flower.health > .85
  // Standing on the bloom, whatever its shape, with room for its legs. What has come up since has no seat.
  const settle = flower => { if (flower.seat) flower.seat(target).y += .035; else flower.top(target); return target }

  // Where next: usually a neighboring bloom, sometimes somewhere else entirely.
  function depart(fly, robot) {
    fly.state = 'fly'
    fly.seat = fly.flower = null
    fly.closest = Infinity; fly.lost = 0
    fly.cruise = between(.65,1.6)
    // A drop is as heavy as they are. The nearest bloom will do for a roof.
    if (robot?.rain > .08) {
      let near = Infinity
      for (const flower of blooms) {
        const distance = flat(flower,fly.position)
        if (distance < near && flower.length > .3 && alive(flower) && flat(flower,robot.position) > 1.5 &&
          !flock.some(other => other !== fly && other.flower === flower)) {
          near = distance
          fly.flower = flower
        }
      }
      fly.cruise = .6
      if (fly.flower) return
    }
    if (robot?.seat && flat(fly.position,robot.position) < 4.5 && Math.random() < .85) {
      fly.seat = robot.seat
      return
    }
    const roll = Math.random()
    const [near,far] = roll < .58 ? [.4,3] : roll < .9 ? [3,8] : [8,30]
    const taken = new Set(flock.map(other => other.flower))
    const choices = blooms.filter(flower => {
      const distance = flat(flower,fly.position)
      return distance > near && distance < far && alive(flower) && !taken.has(flower) &&
        (!robot || flat(flower,robot.position) > 1.5)
    })
    fly.flower = pick(choices.length ? choices : blooms)
  }

  function frighten(fly, from, amount, delay = 0) {
    // On its way somewhere it only keeps its distance.
    if (fly.guide && amount < 1) return
    if (fly.fear > amount) return
    fly.fear = amount
    fly.from.copy(from)
    fly.delay = delay
  }

  function flap(fly, dt, time) {
    if (fly.state === 'perch') {
      // Wings rest closed and open now and then to the sun.
      const open = fly.hidden > .1 ? 0 : .5+.5*Math.sin(time*(.9+fly.pace*.5)+fly.seed)
      fly.fold += (1.38-1.15*open**3-fly.fold)*(1-Math.exp(-6*dt))
    } else if (fly.flapping || fly.fear) {
      fly.beat += dt*(fly.fear ? 34 : 24)
      fly.fold = .3+1.05*Math.sin(fly.beat)
    } else fly.fold += (.38-fly.fold)*(1-Math.exp(-14*dt))
    fly.wings[0].rotation.z = fly.fold
    fly.wings[1].rotation.z = -fly.fold
  }

  function update(dt, time, robot) {
    // After dark these are the fireflies: no wings to see, and in no hurry.
    const day = 1-robot.night
    const wings = THREE.MathUtils.smoothstep(day,.35,.8)
    const hurry = .45+.55*day
    for (const fly of flock) {
      const {position,velocity} = fly
      fly.group.visible = wings > .01
      if (fly.guide && (fly.guide.left -= dt) < 0) fly.guide = null
      fly.group.scale.setScalar(Math.max(.001,fly.size*wings))
      fly.timer -= dt
      fly.sociable -= dt
      if (fly.delay > 0) fly.delay -= dt
      else fly.fear = Math.max(0,fly.fear-dt)
      const scared = fly.fear > 0 && fly.delay <= 0
      const distance = flat(position,robot.position)

      if (fly.state === 'perch') {
        if (fly.seat) fly.seat(target)
        else settle(fly.flower)
        // In the rain it creeps round under the petals, hangs there and holds on; and
        // comes out again a while after, each in its own time.
        const wet = !fly.seat && robot.rain > .06
        fly.hidden += clamp((wet ? 1 : 0)-fly.hidden,-dt*1.1,dt*1.4)
        if (wet) fly.timer = Math.max(fly.timer,1.5+fly.seed*.16)
        target.y -= .17*fly.hidden
        position.lerp(target,1-Math.exp(-16*dt))
        fly.group.rotation.set(.12+1.75*fly.hidden,fly.yaw+.25*Math.sin(time*.5+fly.seed)*(1-fly.hidden),.12*fly.hidden*Math.sin(time*5+fly.seed),'YXZ')
        // A slow approach is tolerated; a charging robot is not.
        const flushed = fly.seat && robot.rain > .12 ? true
          : fly.guide || fly.seat ? robot.speed > .4
          : distance < 1 || robot.speed > 1.3 && distance < 2.2 || nearing.far(position) < .9 || !alive(fly.flower)
        if (flushed) frighten(fly,robot.position,.9)
        if (scared || flushed || fly.timer <= 0) {
          depart(fly,fly.guide ? null : robot)
          velocity.set(0,1.3,0)
        }
        flap(fly,dt,time)
        continue
      }

      if (fly.state === 'dance') {
        const other = fly.partner
        if (scared || robot.rain > .08 || fly.timer <= 0 || other.partner !== fly) {
          fly.partner = null
          // Fireflies find each other more often.
          fly.sociable = between(18,45)*(.4+.6*day)
          depart(fly,robot)
        } else {
          // Tight rising spirals around a shared center.
          const {center} = fly
          if (fly.lead) center.addScaledVector(drift.set(Math.sin(time*.7+fly.seed)*.5,.24+.18*day,Math.cos(time*.6)*.5),dt)
          const angle = time*(4.6+2.9*day)+(fly.lead ? 0 : Math.PI)
          target.set(center.x+Math.cos(angle)*.34,center.y+.12*Math.sin(time*11+angle),center.z+Math.sin(angle)*.34)
          drift.copy(position)
          position.lerp(target,1-Math.exp(-9*dt))
          velocity.subVectors(position,drift).divideScalar(dt)
          fly.yaw += wrap(Math.atan2(-velocity.x,-velocity.z)-fly.yaw)*(1-Math.exp(-14*dt))
          fly.group.rotation.set(.2,fly.yaw,0,'YXZ')
          fly.flapping = true
          flap(fly,dt,time)
          continue
        }
      }

      if (robot.speed > .3 && distance < 1.7) frighten(fly,robot.position,.7)
      if (fly.seat && (!robot.seat || scared)) depart(fly,robot)
      if (fly.flower && !alive(fly.flower)) depart(fly,robot)

      if (fly.guide) target.copy(fly.guide.point)
      else if (fly.seat) fly.seat(target)
      else settle(fly.flower)
      const away = flat(position,target)
      // There. From here it goes about its own business.
      if (fly.guide && away < .7) fly.guide = null

      // No nearer for a while: there are other flowers.
      if (scared || fly.seat || fly.guide || away < fly.closest-.2) { fly.closest = away; fly.lost = 0 }
      else if ((fly.lost += dt) > 5) { depart(fly,robot); continue }

      // A few strokes up, a short glide down, and a new idea about direction.
      fly.stroke -= dt
      if (fly.stroke < 0) {
        fly.flapping = !fly.flapping
        fly.stroke = fly.flapping ? between(.25,.75) : between(.12,.42)
      }
      fly.swerveTimer -= dt
      if (fly.swerveTimer < 0) {
        fly.swerve = between(-1,1)*(scared ? 1 : clamp(away*.5,.25,1.15))
        fly.swerveTimer = between(.16,.5)
      }

      if (!scared && !fly.guide && away < .55 && position.y-target.y < 1) {
        drift.subVectors(target,position)
        if (drift.length() < .09) {
          fly.state = 'perch'
          fly.timer = fly.seat ? between(4.5,8) : between(3,15)
          velocity.set(0,0,0)
          continue
        }
        drift.multiplyScalar(4).clampLength(.3,1.1)
        velocity.lerp(drift,1-Math.exp(-8*dt))
      } else {
        const wanted = fly.swerve + (scared
          ? Math.atan2(position.x-fly.from.x,position.z-fly.from.z)
          : Math.atan2(target.x-position.x,target.z-position.z))
        // Someone behind it: quicker when crowded, dawdling when they fall back.
        const pace = scared ? 4.3
          : fly.guide ? THREE.MathUtils.lerp(3.1,.7,THREE.MathUtils.smoothstep(distance,1.3,4))*(fly.flapping ? 1.1 : .85)
          : hurry*fly.pace*(fly.flapping ? 1.2 : .8)*(robot.rain > .08 ? 1.7 : 1)
        const level = scared ? height(position.x,position.z)+2.7
          : away < 1.3 ? target.y+.12+away*.45 : height(position.x,position.z)+fly.cruise
        drift.set(Math.sin(wanted)*pace,
          clamp((level-position.y)*2.2,-1.3,scared ? 3.4 : 1.5)+(fly.flapping ? .65 : -.75),Math.cos(wanted)*pace)
        for (const rock of obstacles) {
          const gap = rock.gap(position.x,position.z,out)
          // Unless its flower grows right up against one.
          if (gap > .8 || !scared && away < 2.2 && rock.gap(target.x,target.z) < .8) continue
          // Round it by the shorter way. Straight at it they would hang there for minutes.
          const into = drift.x*out.x+drift.z*out.z
          if (into < 0) {
            const hand = Math.sign(out.x*(target.z-position.z)-out.z*(target.x-position.x)) || 1
            drift.x += -out.z*hand*-into; drift.z += out.x*hand*-into
          }
          drift.addScaledVector(out,(.8-gap)*4.5)
        }
        velocity.lerp(drift,1-Math.exp(-(scared ? 9 : 5)*dt))
      }
      if (!fly.seat) nearing.round(position,velocity,dt)
      const blown = robot.wind.at(position)
      if (blown > .1) velocity.addScaledVector(robot.wind.direction,blown*16*dt)
      position.addScaledVector(velocity,dt)
      position.y = Math.max(position.y,height(position.x,position.z)+.3)
      const speed = Math.hypot(velocity.x,velocity.z)
      if (speed > .15) fly.yaw += wrap(Math.atan2(-velocity.x,-velocity.z)-fly.yaw)*(1-Math.exp(-9*dt))
      fly.group.rotation.set(clamp(.1+velocity.y*.22,-.4,.6),fly.yaw,0,'YXZ')
      flap(fly,dt,time)

      if (fly.sociable < 0 && !(robot.rain > .08) && !scared && !fly.seat && !fly.guide) {
        const other = flock.find(other => other !== fly && other.state === 'fly' && !other.fear && !other.seat && !other.guide &&
          other.sociable < 6 && other.position.distanceTo(position) < 2.6-1.1*day)
        if (other) {
          const center = position.clone().lerp(other.position,.5)
          const timer = between(1.8,3.6)*(1.6-.6*day)
          Object.assign(fly,{state:'dance',partner:other,center,timer,lead:true})
          Object.assign(other,{state:'dance',partner:fly,center,timer,lead:false})
        }
      }
    }
    zoo.update()
  }

  // Already out there when you arrive, going about it all over the field.
  const distant = blooms.filter(flower => flat(flower,start) > 2.6)
  for (const fly of flock) {
    const close = distant.filter(flower => flat(flower,start) < 10)
    fly.flower = pick(Math.random() < .55 ? close : distant)
    fly.position.copy(settle(fly.flower))
    if (Math.random() < .5) {
      depart(fly)
      fly.position.y += .8
    }
  }

  for (const fly of flock) life.add({kind:'butterfly', at:fly.position, size:.6, mind:fly,
    measure:tell => zoo.measure({at:fly.position},tell),
    get shown() { return fly.group.scale.x > .55 },
    reply() { frighten(fly,fly.position,between(1.5,2.2)); return 1 },
    // Everyone near a beam bolts, the nearest first. It takes little less to get one going.
    startled(from, force, by) {
      if (force < (by === 'shot' ? .86 : .3)) return
      frighten(fly,from,by === 'shot' ? between(1.6,3) : between(1.1,1.8),flat(fly.position,from)*.045)
    }})

  return {
    flock, update,
    /* More flowers have come up. */
    welcome(more) { blooms.push(...more) },
    /* Whoever is on the wing near there, with nothing better to do, tries this flower next. */
    invite(flower, at) {
      const fly = flock.find(fly => fly.state === 'fly' && !fly.fear && !fly.guide && !fly.seat && fly.position.distanceTo(at) < 9)
      if (fly) fly.flower = flower
    },
    /* This one is off that way, unhurried, for as long as it takes. */
    lead(fly, point, left = 12) {
      if (fly.state === 'dance') return false
      // Off his head: it has no flower of its own to go back to.
      if (fly.seat) {
        fly.state = 'fly'
        fly.flower = pick(blooms)
        fly.velocity.set(0,1.3,0)
      }
      fly.seat = null
      fly.guide = {point:point.clone(),left}
      return true
    },
    /* This one has seen somewhere better to sit. */
    visit(fly, seat) {
      if (fly.state === 'perch') fly.velocity.set(0,1.3,0)
      fly.state = 'fly'
      fly.flower = fly.guide = null
      fly.seat = seat
    },
    /* Something jumped at this one. */
    shoo(fly, from) { frighten(fly,from,between(1.5,2.2)) }
  }
}

// A pinch of pollen when a flower gets nudged.
export function pollen(scene) {
  const shape = new THREE.OctahedronGeometry(1)
  const motes = Array.from({length:14}, () => {
    const mesh = new THREE.Mesh(shape,new THREE.MeshBasicMaterial({color:0xffe48a,transparent:true,depthWrite:false}))
    mesh.visible = false
    scene.add(mesh)
    return {mesh,velocity:new THREE.Vector3(),age:9}
  })
  let next = 0
  return {
    puff(point) {
      for (let i = 0; i < 7; i++) {
        const mote = motes[next++ % motes.length]
        mote.age = -i*.035
        mote.mesh.position.copy(point)
        mote.velocity.randomDirection().multiplyScalar(.55).setY(.9)
      }
    },
    update(dt) {
      for (const mote of motes) {
        mote.age += dt
        const t = mote.age/1.5
        mote.mesh.visible = t > 0 && t < 1
        if (!mote.mesh.visible) continue
        mote.velocity.multiplyScalar(Math.exp(-1.6*dt))
        mote.mesh.position.addScaledVector(mote.velocity,dt)
        mote.mesh.scale.setScalar(.05*Math.sin(Math.PI*Math.sqrt(t)))
      }
    }
  }
}
