import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { joined, rod } from './tinyshapes.js'
import { glowing, solid } from '../drawing/stencil.js'
import { either } from '../nodes/trial.js'
import { flyNodes, haloNodes } from '../nodes/fireflies.js'

const lights = 8 // Matches the array in sky.js.
const trail = 84
const smooth = THREE.MathUtils.smoothstep

// The last rings of its tail, which are the lamp. It hangs a little below the rest, clear of it.
// It shines from inside: brightest in the middle of each ring and from below, dim at the seams.
const gem = (x, y, z, detail = 1) => new THREE.OctahedronGeometry(1,detail).scale(x,y,z)
const rings = [[.027,.023,.0175,.031],[.0245,.0215,.0165,.057],[.0175,.0155,.0175,.082]]
const lamp = joined(rings.map(([x,y,z,at],i) => [gem(x,y,z).translate(0,-.016+at*.05,at),(px,py,pz) => {
  const seam = Math.abs(pz-at)/z, low = (-.016+at*.05-py)/y
  return seam > .62 ? ['#8f5a14','#7f6416','#6a6a1c'][i] : low > .1 ? '#fff3b0' : seam > .3 ? '#e8a52e' : '#ffd866'
}]))
// Two dark wing cases with a pale rim, held up and out of the way of its wings, a shield over the
// head with a rosy spot on it, eyes and feelers.
const wing = [[.008,-.03],[.05,-.052],[.112,-.05],[.138,-.028],[.128,-.006],[.075,.008],[.02,-.004]]
const blade = s => {
  const at = []
  for (let i = 1; i < wing.length-1; i++) for (const [x,z] of [wing[0],wing[i],wing[i+1]]) at.push(s*x,.014+x*.12,z)
  return new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(at,3))
}
const body = joined([
  [gem(.024,.018,.05).translate(0,-.004,-.012),'#4a3330'],
  ...[-1,1].map(s => [gem(.02,.013,.06).rotateZ(-s*.5).rotateX(.42).rotateY(s*.42).translate(s*.036,.034,.004),(x,y) => Math.abs(x) > .049 ? '#d8b878' : y > .034 ? '#463c50' : '#332b3d']),
  [gem(.031,.0125,.024).translate(0,.009,-.064),(x,y,z) => Math.abs(x) > .017 || z < -.075 ? '#f0d596' : '#c9604a'],
  [gem(.015,.011,.014).translate(0,-.001,-.084),'#1f1a24'],
  ...[-1,1].flatMap(s => [
    [blade(s),(x) => Math.abs(x) > .09 ? '#8d8ba6' : '#a9a6bd'],
    [gem(.0085,.0085,.0085,0).translate(s*.013,.001,-.088),'#0f0d14'], [gem(.0028,.0028,.0028,0).translate(s*.017,.007,-.093),'#fff6dc'],
    [rod([[s*.006,.004,-.094],[s*.024,.016,-.118],[s*.05,.013,-.132]],[.0026,.0022,.0016]),'#2b2430'],
    ...[-.05,-.022,.006].map((z,i) => [rod([[s*.014,-.01,z],[s*.034,-.014,z-.006+i*.004],[s*.04,-.034,z-.004+i*.014]],[.0034,.0028,.0018]),'#2b2430'])
  ])
])

/*
 * After dark the butterflies' places are taken by fireflies: dark specks with
 * a lamp that swells and dims like breathing, and the faintest thread of light
 * behind. When two circle each other the threads brighten and wind together.
 */
export function fireflies(scene, sky, flock, coarse) {
  const between = (a,b) => a+Math.random()*(b-a)
  const gold = new THREE.Color(1,.7,.22), lime = new THREE.Color(.74,.95,.26)
  const lit = tone => gold.clone().lerp(lime,tone*.8+.1)
  const strays = Array.from({length:coarse ? 14 : 24}, () => {
    const tone = Math.random()
    return {
      x:between(-15,15), z:between(-15,15), y:between(.3,1.5), tone, color:lit(tone), size:between(.8,1.05),
      seed:between(0,99), rate:between(.7,1.2), position:new THREE.Vector3(), turn:new THREE.Quaternion(), yaw:0, push:new THREE.Vector3(), glow:0
    }
  })
  const heroes = flock.map(fly => {
    const tone = Math.random()
    fly.glow = 0
    return {fly,color:lit(tone),tone,thread:0,rate:between(.8,1.15),
      past:Array.from({length:trail}, () => ({x:0,y:0,z:0,at:-99,glow:0})),next:0,last:new THREE.Vector3(1e3,0,0)}
  })
  const all = [...flock,...strays]
  const dark = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.7,side:THREE.DoubleSide,...solid})
  const beating = {value:0}
  dark.onBeforeCompile = shader => {
    shader.uniforms.beating = beating
    shader.vertexShader = 'uniform float beating;\nvarying float warm;\n'+shader.vertexShader
      // Its wings are a blur to anybody but a camera.
      .replace('#include <begin_vertex>',`vec3 transformed = position;
        transformed.y += max(0.,abs(position.x)-.055)*1.1*sin(beating+instanceMatrix[3].x*40.);
        #ifdef USE_INSTANCING_COLOR
          // The lamp lights up its own belly and legs.
          warm = instanceColor.r*smoothstep(-.075,.03,position.z)*smoothstep(.03,-.012,position.y);
        #endif`)
      .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb = color.rgb;')
    shader.fragmentShader = 'varying float warm;\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.,.62,.16)*warm*(.12+diffuseColor.rgb)*.9;')
  }
  const swarm = (shape, material) => {
    const mesh = new THREE.InstancedMesh(shape,material,all.length)
    mesh.setColorAt(0,gold)
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }
  const bodies = swarm(body,either('flies',dark,old => flyNodes(old,beating))), lamps = swarm(lamp,new THREE.MeshBasicMaterial({vertexColors:true}))
  const stand = new THREE.Matrix4(), large = new THREE.Vector3(), paint = new THREE.Color(), corner = new THREE.Vector3(), upright = new THREE.Euler(0,0,0,'YXZ')
  function show(i, turn, size, color, glow) {
    stand.compose(all[i].position,turn,large.setScalar(size))
    for (const mesh of [bodies,lamps]) mesh.setMatrixAt(i,stand)
    bodies.setColorAt(i,paint.setScalar(glow))
    lamps.setColorAt(i,paint.copy(color).multiplyScalar(.2+1.15*glow))
  }

  const total = strays.length+heroes.length*(1+trail)
  const attribute = size => new THREE.BufferAttribute(new Float32Array(total*size),size).setUsage(THREE.DynamicDrawUsage)
  const geometry = new THREE.BufferGeometry()
  const place = attribute(3)
  // x: brightness, y: width, z: tone, w: how solid the center is.
  const look = attribute(4)
  geometry.setAttribute('position',place)
  geometry.setAttribute('look',look)
  const scale = {value:36}
  const points = new THREE.Points(geometry,either('halos',new THREE.ShaderMaterial({
    uniforms:{scale}, ...glowing,
    vertexShader:`attribute vec4 look; uniform float scale; varying vec4 kind; varying float tight;
      void main(){ kind=look; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); float metre=scale/(isOrthographic ? 1. : gl_Position.w); gl_PointSize=max(1.5,look.y*metre);
        // From afar the lamp is a pixel or two wide, however small it really is.
        tight=max(.034,1.5/metre)*2./look.y; }`,
    fragmentShader:`varying vec4 kind; varying float tight;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        vec3 color=mix(vec3(1.,.62,.16),vec3(.66,.92,.2),kind.z);
        // Bright close round it and soon hardly there, as light in damp air is.
        float halo=(.75*exp(-r*6.5)+.2*exp(-r*2.6))*smoothstep(1.,.55,r);
        float core=1.-smoothstep(tight*.3,tight,r);
        float thread=1.-smoothstep(.3,1.,r);
        vec3 lit=kind.w < 0. ? color*thread : color*halo*.8+mix(color,vec3(1.,.95,.7),.6)*core*kind.w;
        gl_FragColor=vec4(lit*kind.x,1.);
        #include <colorspace_fragment>
      }`
  }),haloNodes))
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
    all, strays,
    get awake() { return points.visible },
    /* Every corner of one of them, three to a face, for whoever takes its picture. */
    measure(fly, tell) {
      bodies.getMatrixAt(all.indexOf(fly),stand)
      for (const {attributes:{position}} of [body,lamp]) for (let i = 0; i < position.count; i++) tell(corner.fromBufferAttribute(position,i).applyMatrix4(stand))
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
      points.visible = bodies.visible = lamps.visible = shown > .01
      beating.value = time*95
      for (const slot of near) slot.w = 0
      if (!points.visible) return
      let i = 0
      const dot = (x,y,z,glow,width,tone,core) => {
        place.setXYZ(i,x,y,z)
        look.setXYZW(i++,glow,width,tone,core)
      }

      strays.forEach((fly, n) => {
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
        const dx = x-fly.position.x, dz = z-fly.position.z
        if (dx*dx+dz*dz > 1e-7) fly.yaw += Math.atan2(Math.sin(Math.atan2(-dx,-dz)-fly.yaw),Math.cos(Math.atan2(-dx,-dz)-fly.yaw))*(1-Math.exp(-5*dt))
        fly.position.set(x,height(x,z)+fly.y+.25*Math.sin(time*.6+fly.seed*5)+Math.max(0,fly.push.y)*.3,z)
        fly.glow = (.12+.88*breath(time,fly.seed,fly.rate))*shown*(1-smooth(edge,12,14.8))*.7
        show(flock.length+n,fly.turn.setFromEuler(upright.set(.25,fly.yaw,0)),fly.size*shown,fly.color,fly.glow)
        const back = .055*fly.size
        dot(x+Math.sin(fly.yaw)*back,fly.position.y-.02,z+Math.cos(fly.yaw)*back,fly.glow,.5,fly.tone,1.3)
      })

      heroes.forEach((hero, n) => {
        const {fly,past,color} = hero
        const {x,y,z} = fly.position
        // Paired up, they both burn bright.
        const spark = fly.state === 'dance' ? 1 : .5+.5*breath(time,fly.seed*.37,hero.rate)
        fly.glow += ((spark*shown)-fly.glow)*(1-Math.exp(-1.8*dt))
        const glow = fly.glow
        show(n,fly.group.quaternion,Math.max(.001,fly.size*shown),color,glow)
        // The halo hangs around the lamp, not the middle of the body.
        const back = .055*fly.size
        const yaw = fly.group.rotation.y
        dot(x+Math.sin(yaw)*back,y,z+Math.cos(yaw)*back,glow,.66,hero.tone,1.1)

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
      })
      for (const mesh of [bodies,lamps]) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      place.needsUpdate = look.needsUpdate = true

      const close = all.filter(fly => fly.glow > .02)
        .map(fly => ({fly,score:Math.hypot(fly.position.x-focus.x,fly.position.z-focus.z)-(flock.includes(fly) ? 6 : 0)}))
        .sort((a,b) => a.score-b.score).slice(0,lights)
      close.forEach(({fly,score},k) => {
        // Fade by distance so a light never pops when it loses its place.
        near[k].set(fly.position.x,fly.position.y,fly.position.z,fly.glow*.85*(1-smooth(score,4,8)))
      })
    }
  }
}
