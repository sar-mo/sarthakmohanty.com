import * as THREE from 'three'
import { facets } from '../drawing/facets.js'
import { solid } from '../drawing/stencil.js'
import { height, surface } from '../world/terrain.js'

const {sin, cos, abs, max, min, exp, PI} = Math
const clamp = (v, a = 0, b = 1) => max(a,min(b,v))
const smooth = (a, b, v) => { v = clamp((v-a)/(b-a)); return v*v*(3-2*v) }

// Both within reach of the trail, and both a good way from the oak.
const spots = [[-3.9,1.6,1],[-4.3,12,-1]]
// Folded along the rib, so one half of it is always the paler.
const blade = ['#4c8a4c','#5fa056'], rib = '#c3d694', stem = '#7d9a58'
// How a leaf lies: along it from the stalk to the tip, and how wide it is there.
const rows = [[.55,.54],[.3,.85],[-.1,.96],[-.55,.88],[-.98,.64],[-1.32,.34],[-1.5,.03]]
const across = [-1,-.52,-.045,.045,.52,1]
// Past these it hangs over the edge of whatever it lies on, which is mostly him.
const front = .8, side = .5, crown = .985

/* One point of a leaf. `brim` is how far the tip hangs down, `sag` how far the sides do. */
function place(i, k, brim, sag, out) {
  const [along,half] = rows[i], u = across[k], wide = u*half
  // The two lobes at the stalk reach back past it.
  let x = wide, y = abs(u) > .9 ? -.015 : abs(u) > .3 ? .04 : 0, z = along+.27*abs(u)*(1-i/6)
  const off = max(0,abs(wide)-side), over = max(0,-front-z)
  if (off) { x = Math.sign(wide)*(side+cos(sag)*off); y -= sin(sag)*off }
  if (over) { z = -front-cos(brim)*over; y -= sin(brim)*over }
  return out.set(x,y,z)
}

/*
 * Docks: a clump of leaves broad enough to sit under, if you are small. The biggest one
 * on each comes off, if something gets under it and heaves, and then it is a hat.
 * What becomes of it after that is its own affair: it holds water until it is tipped,
 * the wind takes it, a run blows it off, and it is no good to anybody once it is dry.
 */
export function docks(world) {
  const {scene, flora, sky, sparks, wind, life, robot, view, obstacles, say} = world
  let seed = 4711
  const dice = () => (seed = seed*16807%2147483647)/2147483647
  const between = (a, b) => a+Math.random()*(b-a)
  const toViewer = Math.atan2(-view.x,-view.z)
  const spot = new THREE.Vector3(), goal = new THREE.Vector3(), was = new THREE.Vector3(), turn = new THREE.Quaternion(), aim = new THREE.Quaternion(), euler = new THREE.Euler(0,0,0,'YXZ'), tone = new THREE.Color()
  const pale = () => tone.copy(sky.direct.value).multiplyScalar(.5).add(sky.ambient.value).multiplyScalar(between(1.1,1.4)).clone()
  // Towards the viewer, so that all of it can be seen.
  const tilt = new THREE.Quaternion().setFromAxisAngle(spot.set(view.z,0,-view.x).normalize(),.42)
  const grown = new THREE.Color('#ffffff'), old = new THREE.Color('#d9a765').multiplyScalar(1.5), burnt = new THREE.Color('#1c1719')

  // The corners of every face, and which point of the leaf each of them is.
  const corners = [], paint = []
  for (let i = 0; i+1 < rows.length; i++) for (let k = 0; k+1 < across.length; k++) {
    const a = [i,k], b = [i,k+1], c = [i+1,k+1], d = [i+1,k]
    for (const face of [[a,b,c],[a,c,d]]) {
      tone.set(k === 2 ? rib : blade[k < 2 ? 0 : 1]).multiplyScalar(.95+.1*dice())
      for (const corner of face) { corners.push(corner); paint.push(tone.r,tone.g,tone.b) }
    }
  }
  // The bit of stalk that comes away with it, turned up at the end like a tail.
  const tail = facets(dice).paint(stem).beam([[0,-.02,.5],[0,.03,.78],[.04,.2,.98]],[.05,.045,.04],{sides:4}).done()
  const colours = new Float32Array([...paint,...tail.attributes.color.array])

  // The others, lower down and smaller, which stay where they are.
  const clump = facets(dice), p = [new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()]
  for (let n = 0; n < 6; n++) {
    const angle = n*2.4+.5, size = .34+.17*dice(), lift = .24+.24*dice(), out = .3+.14*dice(), c = cos(angle), s = sin(angle)
    const at = (i, k, target) => {
      place(i,k,.5,.1,target).multiplyScalar(size)
      const r = out+size*.55-target.z
      return target.set(c*r-s*target.x,lift+target.y+.12*(size*.55-target.z),s*r+c*target.x)
    }
    clump.paint(stem,{sway:.1}).beam([[0,0,0],[c*out*.6,lift*.8,s*out*.6],[c*out,lift,s*out]],[.035,.03,.025],{sides:3,caps:[false,false]})
    for (let i = 0; i+1 < rows.length; i++) for (let k = 0; k+1 < across.length; k++) {
      clump.paint(k === 2 ? rib : blade[k < 2 ? 0 : 1],{sway:.25,up:.45,vary:.05})
      const [e,f,g,h] = [at(i,k,p[0]),at(i,k+1,p[1]),at(i+1,k+1,p[2]),at(i+1,k,p[3])].map(v => v.toArray())
      clump.quad(e,f,g,h)
    }
  }
  const low = clump.done()

  function grow([x,z,way]) {
    const yaw = toViewer+1.25*way
    const lx = sin(yaw)*.5, lz = cos(yaw)*.5
    flora.add(low,{x,z,y:height(x,z)-.02})
    const stick = facets(dice).paint(stem).beam([[0,0,0],[lx*.5,.55,lz*.5],[lx,.98,lz]],[.05,.045,.035],{sides:4}).done()
    stick.setAttribute('sway',new THREE.Float32BufferAttribute(Array.from({length:stick.attributes.position.count},(_,i) => .3*stick.attributes.position.getY(i)),1))
    const stalk = flora.add(stick,{x,z,y:height(x,z)-.02,tip:[lx,.98,lz,.3]})

    const geometry = new THREE.BufferGeometry(), points = new Float32Array(colours.length)
    points.set(tail.attributes.position.array,corners.length*3)
    geometry.setAttribute('position',new THREE.BufferAttribute(points,3))
    geometry.setAttribute('color',new THREE.BufferAttribute(colours,3))
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,0,-.3),1.6)
    const mesh = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:.85,...solid}))
    mesh.castShadow = mesh.receiveShadow = true
    mesh.rotation.order = 'YXZ'
    scene.add(mesh)

    /* 'growing', 'ready', 'tossed', 'worn', 'loose', 'lying' or 'gone'. */
    let state = 'ready', age = 0, size = 1, brim = 0, brimming = 0, sag = -.15, sagging = 0, drawn = 9, held = 0, due = 0, fast = 0, dry = 0, withered = 0, scorched = 0
    const speed = new THREE.Vector3(), from = new THREE.Vector3(), start = new THREE.Quaternion(), top = new THREE.Vector3()
    const set = next => { state = next; age = 0 }
    const drop = (local, size = between(.05,.08), push = 0) => {
      mesh.localToWorld(spot.copy(local))
      sparks.droplet(spot.x,spot.y-.03,spot.z,push*view.x+between(-.1,.1),-.3,push*view.z+between(-.1,.1),pale(),1.4,size)
    }
    function lie() {
      stalk.top(top)
      aim.setFromEuler(euler.set(0,yaw,0)).premultiply(tilt)
      // It dips and turns a little with its stalk.
      turn.setFromEuler(euler.set((top.z-z-lz)*1.1,0,-(top.x-x-lx)*1.1))
      mesh.quaternion.copy(aim).premultiply(turn)
      mesh.position.copy(top).sub(spot.set(0,0,.5*size).applyQuaternion(mesh.quaternion))
    }
    function shape() {
      if (abs(brim-drawn) < .004 && abs(sagging) < .02) return
      drawn = brim
      corners.forEach(([i,k],n) => place(i,k,brim,sag,spot).toArray(points,n*3))
      geometry.attributes.position.needsUpdate = true
    }

    const leaf = {
      at:mesh.position, x, z, stalk,
      get ready() { return state === 'ready' && life.weather.phase !== 'clear' },
      get state() { return state },
      get worn() { return state === 'worn' },
      /* Where the brim hangs of its own accord: 1 is over his eye, 0 out of the way. */
      brim:0,
      /* Heaved up, over and down onto his head. false if somebody is sitting there. */
      toss() {
        if (state !== 'ready' || !robot.head || !life.claim('robot',leaf)) return false
        set('tossed')
        from.copy(mesh.position)
        start.copy(mesh.quaternion)
        stalk.nudge(4,-2)
        for (let n = 0; n < 12; n++) drop(place(n%6,n%2 ? 0 : 5,brim,sag,goal))
        say?.touch(mesh.position)
        return true
      },
      /* Off it comes, whichever way it is pushed. */
      off(vx = 0, vy = .6, vz = 0) {
        if (state !== 'worn') return
        life.leave('robot',leaf)
        scene.attach(mesh)
        speed.set(vx,vy,vz)
        set('loose')
      },
      update(dt, time) {
        age += dt
        grown.setScalar(1+.42*sky.night.value)
        if (!scorched && !withered) mesh.material.color.copy(grown)
        const rain = life.weather.rain.value, squall = wind?.at(state === 'worn' ? robot.at : mesh.position) ?? 0
        let ask = 0, hang = -.15
        if (state === 'gone' || state === 'growing') {
          // Nobody sees where it went. The next one waits for rain, and then does not wait long.
          mesh.visible = state === 'growing'
          if (state === 'gone') {
            if (life.weather.phase !== 'gathering' && age < 400 || age < 20 || life.hot(x,z)) return
            size = withered = scorched = held = 0
            mesh.material.color.copy(grown)
            leaf.brim = 0
            scene.add(mesh)
            set('growing')
          }
          size = min(1,size+dt/9)
          hang = -1.35*(1-smooth(.35,1,size))-.15
          if (size === 1) set('ready')
        }
        if (state === 'ready' || state === 'growing') {
          lie()
          if (scorched || life.hot(x,z,1.1)) {
            scorched = min(1,scorched+dt*2)
            mesh.material.color.lerpColors(grown,burnt,scorched)
            size = 1-smooth(.4,1,scorched)
            if (scorched === 1) set('gone')
          }
          ask = .15+.1*held
        } else if (state === 'tossed') {
          const k = min(1,age/.72)
          robot.head.updateWorldMatrix(true,false)
          robot.head.localToWorld(goal.set(0,crown,0))
          mesh.position.lerpVectors(from,goal,k*(.4+.6*k)).y += 4.4*k*(1-k)
          robot.head.getWorldQuaternion(aim)
          // Once over, tip first.
          mesh.quaternion.copy(start).slerp(aim,smooth(.2,.9,k)).multiply(turn.setFromEuler(euler.set(-2*PI*smooth(0,.95,k),0,0)))
          ask = -.3
          hang = .1
          if (k === 1) {
            set('worn')
            robot.head.attach(mesh)
            leaf.brim = 1
            brimming += 9
            sagging += 7
            held = .5
            fast = dry = 0
            robot.head.getWorldPosition(was)
            for (let n = 0; n < 10; n++) drop(place(n%6,n%2 ? 0 : 5,brim,sag,goal))
          }
        } else if (state === 'worn') {
          const ease = 1-exp(-16*dt)
          mesh.position.lerp(goal.set(0,crown,0),ease)
          mesh.quaternion.slerp(turn.setFromEuler(euler.set(0,.1,.07)),ease)
          ask = -.2+1.5*leaf.brim+.12*held
          hang = .5+.1*held
          robot.head.getWorldPosition(goal)
          const pace = goal.distanceTo(was)/dt, fall = (goal.y-was.y)/dt
          was.copy(goal)
          brimming -= fall*dt*9
          sagging -= fall*dt*14
          // Before the wind takes it, it gets under it.
          if (squall > .02) { ask -= 1.1*min(1,squall*1.8); hang -= .9*squall; brimming += squall*dt*70*sin(time*31); sagging += squall*dt*90*sin(time*27) }
          fast = pace > 4.2 ? fast+dt : 0
          dry = rain < .04 ? dry+dt : 0
          const busy = robot.mind?.activity
          mesh.getWorldPosition(top)
          if (squall > .6) leaf.off(wind.direction.x*3.4,2.1,wind.direction.z*3.4)
          else if (fast > .4) leaf.off((Math.random()-.5),1.7,(Math.random()-.5))
          else if (dry > (busy === 'hat' ? 9 : 2.5) || ['chick','hatch','nap'].includes(busy)) leaf.off(view.x*.8,.5,view.z*.8)
        } else if (state === 'loose') {
          // Down it comes like any leaf, only there is more of it.
          const t = age*2.7, drag = 1-exp(-2.2*dt), at = mesh.position
          speed.y += (-1.05-.5*sin(t*2)-speed.y)*(1-exp(-(speed.y > 0 ? 2.4 : 3.4)*dt))
          speed.x += (1.1*cos(t)*view.z+(wind?.direction.x ?? 0)*squall*4.2-speed.x)*drag
          speed.z += (-1.1*cos(t)*view.x+(wind?.direction.z ?? 0)*squall*4.2-speed.z)*drag
          for (const rock of obstacles ?? []) if (rock.center && rock.gap(at.x,at.z) < .5) { speed.x += Math.sign(at.x-rock.center.x)*5*dt; speed.z += Math.sign(at.z-rock.center.z)*5*dt }
          at.addScaledVector(speed,dt)
          mesh.quaternion.slerp(turn.setFromEuler(euler.set(.35*cos(t*1.3),toViewer+.8+age*.7,.6*sin(t))),1-exp(-5*dt))
          ask = .2-.2*speed.y
          hang = .25+.3*speed.y
          const floor = surface(at.x,at.z)+.2
          if (at.y < floor && speed.y < 0) { at.y = floor; brimming += 5; set('lying'); euler.setFromQuaternion(mesh.quaternion); from.set(0,euler.y,0); say?.touch(at) }
        } else if (state === 'lying') {
          const {x, z} = mesh.position, e = .5
          // It takes to the slope, and sinks into the grass as it goes limp.
          turn.setFromEuler(euler.set(0,from.y,0)).premultiply(aim.setFromUnitVectors(goal.set(0,1,0),spot.set(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize()))
          mesh.quaternion.slerp(turn,1-exp(-7*dt))
          mesh.position.y += (surface(x,z)+.2-.1*withered-mesh.position.y)*(1-exp(-4*dt))
          ask = .1+.2*withered
          hang = .18
          if (squall > .55) { speed.set(wind.direction.x*2,1.3,wind.direction.z*2); set('loose') }
          else {
            withered = min(1,withered+dt/26)
            mesh.material.color.lerpColors(grown,old,smooth(.1,.9,withered))
            if (life.hot(x,z,.9)) scorched = 1
            if (withered === 1 || scorched) size -= dt/3
            if (size < .03) set('gone')
          }
        }
        mesh.scale.setScalar(max(.001,size))
        if (mesh.visible = size > .03 && state !== 'gone') {
          // Every drop that lands on it makes it nod.
          if (rain > .05 && Math.random() < dt*rain*14) { brimming += between(.5,2); sagging += between(-1,1.6) }
          brimming += (120*(ask-brim)-9*brimming)*dt
          brim += brimming*dt
          sagging += (90*(hang-sag)-7*sagging)*dt
          sag += sagging*dt
          shape()
        }
        if (state !== 'ready' && state !== 'worn') return
        // It fills, and runs over at the tip and the corners. Tipped, all of it goes at once.
        held = clamp(held+dt*rain*.5)
        mesh.updateWorldMatrix(true,false)
        const down = -spot.set(0,0,-1).transformDirection(mesh.matrixWorld).y, pour = state === 'worn' ? smooth(.16,.34,down) : 0
        if (pour && held > .05) {
          held = max(0,held-dt*1.6*pour)
          leaf.pouring = true
          for (let n = 0; n < 3; n++) if (Math.random() < pour*dt*70) drop(place(5,n+1,brim,sag,goal),between(.07,.12),.5)
        } else leaf.pouring = false
        due += dt*(rain > .05 ? 3+15*rain : 5*held)
        if (rain < .05) held = max(0,held-dt*.12)
        for (; due > 1; due--) {
          const n = Math.random()
          drop(n < .5 ? place(6,2,brim,sag,goal) : place(n < .75 ? 1 : 3,Math.random() < .5 ? 0 : 5,brim,sag,goal))
        }
      }
    }
    return leaf
  }
  const leaves = spots.map(grow)
  return {
    leaves,
    /* The nearest one that is big enough, and wanted. */
    near(at) {
      const far = leaf => Math.hypot(leaf.x-at.x,leaf.z-at.z)
      return leaves.filter(leaf => leaf.ready).sort((a,b) => far(a)-far(b))[0] ?? null
    },
    /* The one on his head, if there is one. */
    get hat() { return leaves.find(leaf => leaf.worn) ?? null },
    update(dt, time) { for (const leaf of leaves) leaf.update(dt,time) }
  }
}
