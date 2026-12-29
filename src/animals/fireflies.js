import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { glowing, solid } from '../drawing/stencil.js'

const lights = 8 // Matches the array in sky.js.
const trail = 84
const smooth = THREE.MathUtils.smoothstep

const lamp = new THREE.IcosahedronGeometry(.042,0).scale(1,.9,1.3).translate(0,-.005,.055)
const body = new THREE.BoxGeometry(.05,.045,.09).translate(0,.005,-.02)

/*
 * After dark the butterflies' places are taken by fireflies: dark specks with
 * a lamp that swells and dims like breathing, and the faintest thread of light
 * behind. When two circle each other the threads brighten and wind together.
 */
export function fireflies(scene, sky, flock, coarse) {
  const between = (a,b) => a+Math.random()*(b-a)
  const strays = Array.from({length:coarse ? 14 : 24}, () => ({
    x:between(-15,15), z:between(-15,15), y:between(.3,1.5), tone:Math.random(),
    seed:between(0,99), rate:between(.7,1.2), position:new THREE.Vector3(), push:new THREE.Vector3(), glow:0
  }))
  const dark = new THREE.MeshStandardMaterial({color:'#2b2233',roughness:.8,...solid})
  const gold = new THREE.Color(1,.66,.2)
  const lime = new THREE.Color(.72,.95,.24)
  const heroes = flock.map(fly => {
    const tone = Math.random()
    const color = gold.clone().lerp(lime,tone)
    const group = new THREE.Group()
    const light = new THREE.MeshBasicMaterial()
    group.add(new THREE.Mesh(body,dark),new THREE.Mesh(lamp,light))
    group.visible = false
    scene.add(group)
    fly.glow = 0
    return {fly,group,light,color,tone,thread:0,rate:between(.8,1.15),
      past:Array.from({length:trail}, () => ({x:0,y:0,z:0,at:-99,glow:0})),next:0,last:new THREE.Vector3(1e3,0,0)}
  })

  const total = strays.length+heroes.length*(1+trail)
  const attribute = size => new THREE.BufferAttribute(new Float32Array(total*size),size).setUsage(THREE.DynamicDrawUsage)
  const geometry = new THREE.BufferGeometry()
  const place = attribute(3)
  // x: brightness, y: width, z: tone, w: how solid the center is.
  const look = attribute(4)
  geometry.setAttribute('position',place)
  geometry.setAttribute('look',look)
  const scale = {value:36}
  const points = new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms:{scale}, ...glowing,
    vertexShader:`attribute vec4 look; uniform float scale; varying vec4 kind;
      void main(){ kind=look; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=max(1.5,look.y*scale); }`,
    fragmentShader:`varying vec4 kind;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        vec3 color=mix(vec3(1.,.62,.16),vec3(.66,.92,.2),kind.z);
        float halo=pow(max(0.,1.-r),2.2);
        float core=1.-smoothstep(.05,.34,r);
        float thread=1.-smoothstep(.3,1.,r);
        vec3 lit=kind.w < 0. ? color*thread : color*halo*.42+mix(color,vec3(1.,.95,.7),.6)*core*kind.w;
        gl_FragColor=vec4(lit*kind.x,1.);
        #include <colorspace_fragment>
      }`
  }))
  points.frustumCulled = false
  points.renderOrder = 3
  scene.add(points)
  const near = sky.flies.value
  const end = new THREE.Vector3()
  const call = new THREE.Vector3()
  const awake = () => sky.night.value > .65 && sky.rain.value < .14
  let left = 0
  const distance = fly => fly.position.distanceToSquared(call)
  const visitors = []

  // One breath every eight seconds or so: up gently, held, and down slowly.
  const breath = (time,seed,rate) => {
    const t = (time*rate*.12+seed)%1
    return smooth(t,0,.3)*(1-smooth(t,.45,.95))
  }

  return {
    scale,
    get awake() { return awake() },
    get following() { return left > 0 },
    // Only the little ones come. The ones he knows go on with their dance.
    gather(at) {
      if (!awake()) return
      call.copy(at)
      if (!left) {
        visitors.length = 0
        visitors.push(...strays)
        visitors.sort((a,b) => distance(a)-distance(b))
        visitors.length = 7
      }
      left = 9
    },
    together(camera) {
      if (!left) return false
      let count = 0
      for (const fly of visitors) {
        if (distance(fly) > 6 || fly.glow < .3) continue
        end.copy(fly.position).project(camera)
        if (Math.abs(end.x) < .98 && Math.abs(end.y) < .98) count++
      }
      return count >= 5
    },
    /* Send nearby strays scattering. */
    startle(from, direction, length) {
      for (const fly of strays) {
        const along = THREE.MathUtils.clamp((fly.position.x-from.x)*direction.x+(fly.position.z-from.z)*direction.z,0,length)
        const dx = fly.position.x-from.x-direction.x*along
        const dz = fly.position.z-from.z-direction.z*along
        const gap = Math.max(.2,Math.hypot(dx,dz))
        if (gap < 5) {
          fly.push.set(dx/gap,.6,dz/gap).multiplyScalar(6*(1-gap/5))
          if (left && visitors.includes(fly)) left = 0
        }
      }
    },
    update(dt, time, focus, wind) {
      const night = sky.night.value
      const shown = smooth(night,.25,.85)*(1-.9*smooth(sky.rain.value,.03,.3))
      points.visible = shown > .01
      for (const slot of near) slot.w = 0
      for (const hero of heroes) hero.group.visible = points.visible
      if (left) left = awake() && Math.abs(call.x-focus.x) < 14 && Math.abs(call.z-focus.z) < 14 ? Math.max(0,left-dt) : 0
      if (!points.visible) return
      let i = 0
      const dot = (x,y,z,glow,width,tone,core) => {
        place.setXYZ(i,x,y,z)
        look.setXYZW(i++,glow,width,tone,core)
      }

      for (const fly of strays) {
        // Keep them around the viewer by wrapping at the edges, out of sight.
        fly.push.multiplyScalar(Math.exp(-1.6*dt))
        const blown = wind.at(fly.position)*4
        fly.x += (fly.push.x+wind.direction.x*blown)*dt
        fly.z += (fly.push.z+wind.direction.z*blown)*dt
        for (const axis of ['x','z']) {
          if (fly[axis]-focus[axis] > 15) fly[axis] -= 30
          else if (fly[axis]-focus[axis] < -15) fly[axis] += 30
        }
        // Circle the last tap. Move the centre of each wander too, so that when
        // the spell breaks they can drift on from wherever they are.
        const seat = left ? visitors.indexOf(fly) : -1
        const drawn = seat < 0 ? 0 : smooth(left,0,2)
        if (drawn) {
          const angle = time*1.35+seat*2*Math.PI/visitors.length+.2*Math.sin(time+fly.seed)
          const radius = 1.3+.35*Math.sin(time*fly.rate*2+fly.seed)
          const dx = call.x+radius*Math.cos(angle)-fly.position.x
          const dz = call.z+radius*Math.sin(angle)-fly.position.z
          const step = drawn*dt*Math.min(3,5*fly.rate/Math.max(.1,Math.hypot(dx,dz)))
          fly.x += dx*step
          fly.z += dz*step
        }
        const x = fly.x+Math.sin(time*.23*fly.rate+fly.seed)*1.4+.2*Math.sin(time*.9+fly.seed*3)
        const z = fly.z+Math.cos(time*.19*fly.rate+fly.seed*2)*1.4+.2*Math.cos(time*.8+fly.seed)
        const edge = Math.max(Math.abs(x-focus.x),Math.abs(z-focus.z))
        fly.position.set(x,height(x,z)+fly.y+.25*Math.sin(time*.6+fly.seed*5)+Math.max(0,fly.push.y)*.3,z)
        const pulse = drawn ? drawn*(.65+.25*Math.sin(time*4+fly.seed)) : 0
        fly.glow = ((.12+.88*breath(time,fly.seed,fly.rate))*.7+pulse)*shown*(1-smooth(edge,12,14.8))
        dot(x,fly.position.y,z,fly.glow,.36+.16*drawn,fly.tone,1.5)
      }

      for (const hero of heroes) {
        const {fly,group,past,color} = hero
        const {x,y,z} = fly.position
        // Paired up, they both burn bright.
        const spark = fly.state === 'dance' ? 1 : .5+.5*breath(time,fly.seed*.37,hero.rate)
        fly.glow += ((spark*shown)-fly.glow)*(1-Math.exp(-1.8*dt))
        const glow = fly.glow
        group.position.copy(fly.position)
        group.quaternion.copy(fly.group.quaternion)
        group.scale.setScalar(Math.max(.001,fly.size*shown))
        hero.light.color.copy(color).lerp(gold,.2).multiplyScalar(.5+3.4*glow)
        // The halo hangs around the lamp, not the middle of the body.
        const back = .055*fly.size
        const yaw = fly.group.rotation.y
        dot(x+Math.sin(yaw)*back,y,z+Math.cos(yaw)*back,glow,.66,hero.tone,.25)

        // Marks sit evenly along the way, however far it went this frame.
        end.set(x+Math.sin(yaw)*back,y,z+Math.cos(yaw)*back)
        const gone = hero.last.distanceTo(end)
        if (gone > 1.5) hero.last.copy(end)
        else if (gone > .032) {
          const count = Math.floor(gone/.032)
          for (let k = 1; k <= count; k++) {
            const part = k/count
            Object.assign(past[hero.next],{x:hero.last.x+(end.x-hero.last.x)*part,y:hero.last.y+(end.y-hero.last.y)*part,
              z:hero.last.z+(end.z-hero.last.z)*part,at:time-dt*(1-part),glow})
            hero.next = (hero.next+1)%trail
          }
          hero.last.copy(end)
        }
        const span = 1.6
        hero.thread += ((fly.state === 'dance' ? .42 : .13)-hero.thread)*(1-Math.exp(-2*dt))
        for (const mark of past) {
          const left = Math.max(0,1-(time-mark.at)/span)
          dot(mark.x,mark.y,mark.z,mark.glow*shown*left*left*hero.thread,.03+.03*left,hero.tone,-1)
        }
      }
      place.needsUpdate = look.needsUpdate = true

      const close = [...flock,...strays].filter(fly => fly.glow > .02)
        .map(fly => ({fly,score:Math.hypot(fly.position.x-focus.x,fly.position.z-focus.z)-(flock.includes(fly) ? 6 : 0)}))
        .sort((a,b) => a.score-b.score).slice(0,lights)
      close.forEach(({fly,score},k) => {
        // Fade by distance so a light never pops when it loses its place.
        near[k].set(fly.position.x,fly.position.y,fly.position.z,fly.glow*.85*(1-smooth(score,4,8)))
      })
    }
  }
}
