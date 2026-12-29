import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { joined, rod } from './tinyshapes.js'
import { glowing, solid } from '../drawing/stencil.js'

const lights = 8 // Matches the array in sky.js.
const trail = 84
const smooth = THREE.MathUtils.smoothstep

// The last rings of its tail, which are the lamp. It hangs a little below the rest, clear of it.
const gem = (x, y, z, detail = 1) => new THREE.OctahedronGeometry(1,detail).scale(x,y,z)
const lamp = mergeGeometries([[.031,.026,.022,.03],[.027,.023,.02,.056],[.019,.017,.021,.08]].map(([x,y,z,at]) => gem(x,y,z).translate(0,-.016+at*.05,at)))
// Two dark wing cases with a pale rim, a shield over the head with a rosy spot on it, eyes and feelers.
const body = joined([
  [gem(.024,.018,.05).translate(0,-.004,-.012),'#4a3330'],
  ...[-1,1].map(s => [gem(.021,.017,.062).rotateZ(-s*.18).rotateY(s*.13).translate(s*.0185,.0125,.004),(x,y) => Math.abs(x) > .029 ? '#d8b878' : y > .02 ? '#463c50' : '#332b3d']),
  [gem(.031,.0125,.024).translate(0,.009,-.064),(x,y,z) => Math.abs(x) > .017 || z < -.075 ? '#f0d596' : '#c9604a'],
  [gem(.015,.011,.014).translate(0,-.001,-.084),'#1f1a24'],
  ...[-1,1].flatMap(s => [
    [gem(.0085,.0085,.0085,0).translate(s*.013,.001,-.088),'#0f0d14'], [gem(.0028,.0028,.0028,0).translate(s*.017,.007,-.093),'#fff6dc'],
    [rod([[s*.006,.004,-.094],[s*.024,.016,-.118],[s*.05,.013,-.132]],[.0026,.0022,.0016]),'#2b2430'],
    ...[-.05,-.022,.006].map((z,i) => [rod([[s*.014,-.01,z],[s*.04,-.008,z-.006+i*.004],[s*.054,-.032,z-.016+i*.016]],[.0034,.0028,.0018]),'#2b2430'])
  ])
])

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
  const dark = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.7,...solid})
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
      void main(){ kind=look; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=max(1.5,look.y*scale/(isOrthographic ? 1. : gl_Position.w)); }`,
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

  // One breath every eight seconds or so: up gently, held, and down slowly.
  const breath = (time,seed,rate) => {
    const t = (time*rate*.12+seed)%1
    return smooth(t,0,.3)*(1-smooth(t,.45,.95))
  }

  return {
    strays,
    /* The ones that are more than a light, brightest first: only those have a picture worth taking. */
    get bodies() { return [...heroes].sort((a,b) => b.fly.glow-a.fly.glow) },
    get awake() { return points.visible },
    /* Dimmed for its picture, or the lamp comes out as one yellow blot. */
    posed() {
      const lights = heroes.map(({light}) => light.color.clone())
      for (const {light} of heroes) light.color.multiplyScalar(.45)
      return () => heroes.forEach(({light},i) => light.color.copy(lights[i]))
    },
    scale,
    /* Send nearby strays scattering. */
    startle(from, direction, length) {
      for (const fly of strays) {
        const along = THREE.MathUtils.clamp((fly.position.x-from.x)*direction.x+(fly.position.z-from.z)*direction.z,0,length)
        const dx = fly.position.x-from.x-direction.x*along
        const dz = fly.position.z-from.z-direction.z*along
        const gap = Math.max(.2,Math.hypot(dx,dz))
        if (gap < 5) fly.push.set(dx/gap,.6,dz/gap).multiplyScalar(6*(1-gap/5))
      }
    },
    update(dt, time, focus, wind) {
      const night = sky.night.value
      const shown = smooth(night,.25,.85)*(1-.9*smooth(sky.rain.value,.03,.3))
      points.visible = shown > .01
      for (const slot of near) slot.w = 0
      for (const hero of heroes) hero.group.visible = points.visible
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
        const x = fly.x+Math.sin(time*.23*fly.rate+fly.seed)*1.4+.2*Math.sin(time*.9+fly.seed*3)
        const z = fly.z+Math.cos(time*.19*fly.rate+fly.seed*2)*1.4+.2*Math.cos(time*.8+fly.seed)
        const edge = Math.max(Math.abs(x-focus.x),Math.abs(z-focus.z))
        fly.position.set(x,height(x,z)+fly.y+.25*Math.sin(time*.6+fly.seed*5)+Math.max(0,fly.push.y)*.3,z)
        fly.glow = (.12+.88*breath(time,fly.seed,fly.rate))*shown*(1-smooth(edge,12,14.8))*.7
        dot(x,fly.position.y,z,fly.glow,.36,fly.tone,1.5)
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
