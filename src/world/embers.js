import * as THREE from 'three'
import { flood, height, surface, tide } from './terrain.js'
import { glowing } from '../drawing/stencil.js'
import { above } from './burn.js'
import { spatter } from './spatter.js'
import { either } from '../nodes/trial.js'
import { beadNodes, puffNodes, sliverNodes } from '../nodes/embers.js'

const limit = 1000

/* Square pixels of ember and smoke, drawn in one call. */
export function embers(scene) {
  const position = new Float32Array(limit*3)
  const color = new Float32Array(limit*4)
  const width = new Float32Array(limit)
  const geometry = new THREE.BufferGeometry()
  for (const [name,array,count] of [['position',position,3],['shade',color,4],['width',width,1]]) {
    geometry.setAttribute(name,new THREE.BufferAttribute(array,count).setUsage(THREE.DynamicDrawUsage))
  }
  const scale = {value:36}
  const points = new THREE.Points(geometry,either('puffs',new THREE.ShaderMaterial({
    uniforms:{scale}, transparent:true, depthWrite:false,
    // Premultiplied: embers add light, smoke covers.
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    // Droplets cross water without painting holes in the reflection mask.
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`attribute vec4 shade; attribute float width; uniform float scale; varying vec4 tint; varying float soft, turn;
      void main(){ turn=fract(width*7.); tint=shade; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=width*scale/(isOrthographic ? 1. : gl_Position.w); soft=step(5.,gl_PointSize); }`,
    fragmentShader:`varying vec4 tint; varying float soft, turn;
      void main(){ gl_FragColor=vec4(tint.rgb,1.);
        // Anything big enough to look square, smoke mostly, is a round puff.
        vec2 q = gl_PointCoord-.5;
        // Billows: a few round lobes, lighter on their upper sides.
        float lobes = .45+.022*sin(atan(q.y,q.x)*3.+turn*9.)+.02*sin(atan(q.y,q.x)*2.-turn*5.);
        float puff = mix(1.,smoothstep(lobes,lobes-.34,length(q)),soft);
        gl_FragColor.rgb *= mix(1.,1.35-1.3*q.y-.7*length(q),soft);
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*max(tint.a,step(tint.a,-.001)*-tint.a),max(tint.a,0.))*puff; }`
  }),puffNodes))
  // Sparks are slivers drawn along the way they fly, white hot to dull red.
  const flight = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(THREE.DynamicDrawUsage)
  const speed = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(THREE.DynamicDrawUsage)
  const sliver = new THREE.InstancedBufferGeometry()
  sliver.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0, .5,.25,0, 0,1,0, -.5,.25,0],3))
  sliver.setIndex([0,1,2,0,2,3])
  sliver.setAttribute('flight',flight)
  sliver.setAttribute('speed',speed)
  sliver.instanceCount = 1
  const streaks = new THREE.Mesh(sliver,either('slivers',new THREE.ShaderMaterial({...glowing, side:THREE.DoubleSide,
    vertexShader:`attribute vec4 flight, speed; varying vec4 tint;
      void main(){
        vec4 at = viewMatrix*vec4(flight.xyz,1.);
        vec2 way = (viewMatrix*vec4(speed.xyz,0.)).xy;
        float pace = length(way);
        way = pace > .01 ? way/pace : vec2(0.,1.);
        float stretch = 1.+min(2.6,pace*.55);
        at.xy += (vec2(way.y,-way.x)*position.x/sqrt(stretch)+way*position.y*.5*stretch)*flight.w;
        float t = speed.w;
        vec3 color = mix(vec3(2.,1.6,.8),vec3(1.9,.72,.1),smoothstep(0.,.28,t));
        color = mix(color,vec3(1.1,.16,.03),smoothstep(.3,.8,t));
        tint = vec4(color*(position.y > .9 ? 1.25 : .85),1.-t*t*t);
        gl_Position = projectionMatrix*at;
      }`,
    fragmentShader:`varying vec4 tint; void main(){ gl_FragColor=tint; }`}),sliverNodes))
  streaks.frustumCulled = false
  streaks.renderOrder = 4
  scene.add(streaks)
  // Water in the air is drawn out along its flight too, and rounds up as it slows.
  const bead = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(THREE.DynamicDrawUsage)
  const course = new THREE.InstancedBufferAttribute(new Float32Array(limit*3),3).setUsage(THREE.DynamicDrawUsage)
  const dye = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(THREE.DynamicDrawUsage)
  const drop = new THREE.InstancedBufferGeometry()
  drop.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0, .5,-.1,0, .32,.62,0, 0,.85,0, -.32,.62,0, -.5,-.1,0],3))
  drop.setIndex([0,1,2,0,2,3,0,3,4,0,4,5])
  for (const [name,attribute] of [['bead',bead],['course',course],['dye',dye]]) drop.setAttribute(name,attribute)
  drop.instanceCount = 1
  const beads = new THREE.Mesh(drop,either('beads',new THREE.ShaderMaterial({transparent:true, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`attribute vec4 bead, dye; attribute vec3 course; varying vec4 tint;
      void main(){
        vec4 at = viewMatrix*vec4(bead.xyz,1.);
        vec2 way = (viewMatrix*vec4(course,0.)).xy;
        float pace = length(way), stretch = 1.+min(1.5,pace*.42);
        way = pace > .01 ? way/pace : vec2(0.,1.);
        at.xy += (vec2(way.y,-way.x)*position.x/sqrt(stretch)+way*position.y*.55*stretch)*bead.w*1.25;
        // Right in front of an eye one of them would be the whole picture.
        if (!isOrthographic) at.xy = mix((viewMatrix*vec4(bead.xyz,1.)).xy,at.xy,smoothstep(.4,1.6,-at.z));
        // The leading end catches the light.
        tint = vec4(dye.rgb*(position.y > .5 ? 1.2 : position.y < -.5 ? .72 : .95),dye.a);
        gl_Position = projectionMatrix*at;
      }`,
    fragmentShader:`varying vec4 tint; void main(){ gl_FragColor=tint;
      #include <colorspace_fragment>
    }`}),beadNodes))
  beads.frustumCulled = false
  beads.renderOrder = 3
  scene.add(beads)
  points.frustumCulled = false
  points.renderOrder = 3
  scene.add(points)

  const marks = spatter(scene)
  const motes = []
  let still = false
  const fires = []
  const between = (a,b) => a+Math.random()*(b-a)
  function add(mote) {
    if (motes.length >= limit) motes.shift()
    motes.push({age:0,...mote})
  }
  function ember(x, y, z, vx = 0, vy = 0, vz = 0, life = between(.7,1.9)) {
    add({x,y,z,vx,vy,vz,life,size:.04+.075*Math.random()**2.2,phase:between(0,9),smoke:false})
  }
  function smoke(x, y, z, size = between(.12,.26), rise = between(.45,.9)) {
    add({x,y,z,vx:between(-.1,.2),vy:rise,vz:between(-.1,.1),life:between(1.1,2.4),size,phase:between(0,9),smoke:true})
  }

  return {
    scale, ember, smoke,
    /* A bead of water thrown from a puddle. */
    droplet(x, y, z, vx, vy, vz, tone, life = 1.2, size = between(.035,.065)) {
      add({x,y,z,vx,vy,vz,life,size,phase:between(0,9),smoke:false,tone,falls:true})
    },
    landed:null,
    /* A pale breath of steam. */
    steam(x, y, z, tone, size) {
      add({x,y,z,vx:between(-.2,.3),vy:between(.5,1.3),vz:between(-.2,.2),life:between(.9,1.7),size,phase:between(0,9),smoke:true,tone})
    },
    /* A loose petal or blade carried on the wind. */
    petal(x, y, z, vx, vy, vz, tone, size = between(.07,.12)) {
      add({x,y,z,vx,vy,vz,life:between(1.6,3),size,phase:between(0,9),smoke:false,tone})
    },
    /* Leave a line of ground smouldering for a few seconds. */
    smoulder(from, direction, length) {
      fires.push({from:from.clone(),direction:direction.clone(),length,age:0,hot:0,grey:0})
    },
    burst(point, direction, count) {
      for (let i = 0; i < count; i++) {
        const speed = between(1.5,7)
        const angle = between(0,Math.PI*2)
        ember(point.x,point.y,point.z,
          Math.cos(angle)*speed-direction.x*3,between(1,6),Math.sin(angle)*speed-direction.z*3,between(.4,1.5))
      }
      for (let i = 0; i < count/4; i++) smoke(point.x+between(-.4,.4),point.y+between(-.3,.4),point.z+between(-.4,.4),between(.2,.42),between(.7,1.6))
    },
    update(dt) {
      for (let i = fires.length-1; i >= 0; i--) {
        const fire = fires[i]
        fire.age += dt
        const near = Math.min(1,fire.length/14)
        fire.hot += dt*near*110*Math.exp(-fire.age*2.6)
        fire.grey += dt*near*34*Math.exp(-fire.age*.6)
        const somewhere = spawn => {
          const s = .6+Math.random()*(fire.length-.6)
          const w = between(-.5,.5)
          const x = fire.from.x+fire.direction.x*s-fire.direction.z*w
          const z = fire.from.z+fire.direction.z*s+fire.direction.x*w
          // Water does not smoulder, nor ground it passed high over.
          if (above(fire.from,fire.direction,s) < 3 && height(x,z) > tide+flood.value+.05) spawn(x,height(x,z)+between(.05,.3),z)
        }
        for (; fire.hot > 1; fire.hot--) somewhere((x,y,z) => ember(x,y,z,between(-.3,.4),between(.5,1.8),between(-.3,.3)))
        for (; fire.grey > 1; fire.grey--) somewhere((x,y,z) => smoke(x,y,z))
        if (fire.age > 5) fires.splice(i,1)
      }
      marks.update(dt)
      let count = 0
      let flying = 0, falling = 0
      for (let i = motes.length-1; i >= 0; i--) {
        const mote = motes[i]
        mote.age += dt
        const t = mote.age/mote.life
        const hit = mote.falls && mote.vy < 0 && mote.y < surface(mote.x,mote.z)+.02
        if (hit) {
          this.landed?.(mote.x,mote.z)
          const {x,z,size,tone} = mote, top = surface(x,z)
          marks.land(x,top,z,size,top > height(x,z)+.015,tone)
          // A fat one breaks up, and the bits jump once more.
          if (size > .045 && motes.length < limit-2) for (let n = 0; n < 2; n++) add({x,y:top+.03,z,vx:mote.vx*.3+between(-.4,.4),vy:between(.5,1),vz:mote.vz*.3+between(-.4,.4),life:.7,size:size*.42,phase:0,smoke:false,tone,falls:true})
        }
        if (t >= 1 || hit) { motes.splice(i,1); continue }
        const drag = Math.exp(-(mote.smoke ? .7 : mote.tone ? .35 : 2.4)*dt)
        if (mote.falls) mote.vy -= 10*dt
        else {
        mote.vx = mote.vx*drag + (.45+.8*Math.sin(mote.age*4+mote.phase))*dt
        mote.vz = mote.vz*drag + .8*Math.cos(mote.age*3.3+mote.phase)*dt
        mote.vy = mote.vy*drag + (mote.smoke ? .1 : mote.tone ? 2.2*Math.sin(mote.age*5+mote.phase)-.5 : 1.1)*dt
        }
        mote.x += mote.vx*dt
        mote.y += mote.vy*dt
        mote.z += mote.vz*dt
        position.set([mote.x,mote.y,mote.z],count*3)
        if (mote.falls) {
          bead.setXYZW(falling,mote.x,mote.y,mote.z,mote.size*(1-.35*t))
          course.setXYZ(falling,mote.vx,mote.vy,mote.vz)
          dye.setXYZW(falling++,mote.tone.r,mote.tone.g,mote.tone.b,.86*(1-t**8))
          continue
        }
        if (mote.smoke) {
          const {r,g,b} = mote.tone ?? {r:.12,g:.09,b:.13}
          color.set([r,g,b,(mote.tone ? .26 : .34)*Math.sin(Math.PI*Math.sqrt(t))],count*4)
          width[count] = mote.size*(1+1.6*t)
        } else if (mote.tone) {
          color.set([mote.tone.r,mote.tone.g,mote.tone.b,Math.min(1,t*8)*(1-t**4)],count*4)
          width[count] = mote.size*(.65+.35*Math.sin(mote.age*13+mote.phase))
        } else {
          // Drawn as a sliver instead, and winks as it turns over.
          const wink = .72+.28*Math.sin(mote.age*(17+mote.phase*2)+mote.phase)
          flight.setXYZW(flying,mote.x,mote.y,mote.z,mote.size*wink*(1-.55*t))
          speed.setXYZW(flying++,mote.vx,mote.vy,mote.vz,t)
          continue
        }
        count++
      }
      // Most of the time there is nothing in the air, and nothing new to tell the graphics card.
      const quiet = !count && !flying && !falling
      if (quiet && still) return
      still = quiet
      if (!flying) flight.setXYZW(0,0,-50,0,0)
      sliver.instanceCount = Math.max(1,flying)
      if (!falling) bead.setXYZW(0,0,-50,0,0)
      drop.instanceCount = Math.max(1,falling)
      bead.needsUpdate = course.needsUpdate = dye.needsUpdate = true
      flight.needsUpdate = speed.needsUpdate = true
      geometry.setDrawRange(0,count)
      for (const attribute of Object.values(geometry.attributes)) attribute.needsUpdate = true
    }
  }
}
