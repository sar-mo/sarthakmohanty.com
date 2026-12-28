import * as THREE from 'three'
import { height, clearing, glade, wet } from './terrain.js'
import { above, burnShader } from './burn.js'
import { skyShader } from './sky.js'
import { boulderSpots } from './meadow.js'

const seeds = 26
// Seconds after losing its seeds: bare, then a yellow flower, then a clock.
const stages = {bloom:18, close:50, ripe:64}

/*
 * A clearing full of dandelion clocks. The graphics card works out where each
 * seed is from the moment its head was blown, so a cloud of them costs little.
 */
export function dandelions(scene, burn, sky, scale, coarse, random = Math.random) {
  const between = (a,b) => a+random()*(b-a)
  const heads = []
  const amount = coarse ? 105 : 150
  for (let i = 0; i < 6000 && heads.length < amount; i++) {
    const angle = random()*2*Math.PI
    // Thick in the middle, with a few strays beyond the edge.
    const away = Math.sqrt(random())*(i%6 ? 1 : 1.55)
    const x = clearing.x+Math.cos(angle)*clearing.radius*away
    const z = clearing.z+Math.sin(angle)*clearing.radius*away
    if (i%6 && glade(x,z) < .4) continue
    if (wet(x,z) < 1.5 || boulderSpots.some(([a,b,r]) => Math.hypot(x-a,z-b) < r*1.15)) continue
    if (heads.some(head => Math.hypot(head.x-x,head.z-z) < .3)) continue
    heads.push({x,y:height(x,z),z,length:between(.4,.86),size:between(.13,.185),luck:random(),
      blown:random() < .2 ? -between(22,46) : -200})
  }
  const count = heads.length

  const uniforms = {...burn.uniforms,...sky,scale,time:{value:0},feet:{value:[0,1,2,3].map(() => new THREE.Vector2(99,99))}}
  const shared = `
    uniform float time, scale;
    uniform vec2 feet[4];
    ${burnShader}
    ${skyShader}
    // How far a stalk is pushed over: by the wind, and by any leg beside it.
    // Only a leg pushes a stalk aside; the body passes over the top.
    vec2 pushed(vec2 root, float luck) {
      vec2 lean = gust.xy*gustAt(root)*(.8+.2*sin(time*15.+luck*20.));
      for (int i = 0; i < 4; i++) {
        vec2 off = root-feet[i];
        float d = length(off);
        lean += off/max(d,.05)*1.1*(1.-smoothstep(.14,.48,d));
      }
      return lean;
    }
    vec3 bent(vec4 root, float luck, float t, float when, vec2 push, float tall) {
      vec2 lean = vec2(.94,-.34)*(.05+.06*sin(when*1.3-root.x*.7+root.z*.4)+.03*sin(when*3.1+luck*30.));
      lean += (vec2(luck,fract(luck*7.3))-.5)*.3+push;
      lean *= tall*t*t;
      return vec3(root.x+lean.x,root.y+tall*t-dot(lean,lean)*.45/max(tall,.05),root.z+lean.y);
    }
    // Where a stalk is right now, this far up.
    vec3 stalk(vec4 root, float luck, float t) {
      vec2 fire = burnAt(root.xz);
      return bent(root,luck,t,time,pushed(root.xz,luck),root.w*(1.-.9*charred(fire.x)*step(.12,fire.y)));
    }
    vec3 lightOn(vec3 p) {
      return ambient*.72+direct*shadowAt(p)*mix(.45,1.,cloudLight(p))*.62
        +vec3(1.,.62,.34)*lampLight(p)*.85+vec3(.75,.85,.2)*flyLight(p)*1.2;
    }
  `

  // Stalks.
  const stem = new THREE.CylinderGeometry(.013,.017,1,4,4,true).translate(0,.5,0)
  const stalks = new THREE.InstancedBufferGeometry()
  stalks.setIndex(stem.index)
  stalks.setAttribute('position',stem.attributes.position)
  const roots = Float32Array.from(heads.flatMap(({x,y,z,length}) => [x,y,z,length]))
  const lucks = Float32Array.from(heads.map(head => head.luck))
  stalks.setAttribute('root',new THREE.InstancedBufferAttribute(roots,4))
  stalks.setAttribute('luck',new THREE.InstancedBufferAttribute(lucks,1))
  stalks.instanceCount = count
  const stalkMesh = new THREE.Mesh(stalks,new THREE.ShaderMaterial({uniforms,
    vertexShader:`
      ${shared}
      attribute vec4 root;
      attribute float luck;
      varying vec3 tint;
      void main() {
        vec3 p = stalk(root,luck,position.y)+vec3(position.x,0.,position.z);
        tint = mix(vec3(.12,.24,.06),vec3(.45,.5,.2),position.y)*lightOn(p);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 tint; void main() { gl_FragColor = vec4(tint,1.); }`
  }))

  // One soft disc per head: the yellow flower, or the haze of the clock.
  const blownHeads = new THREE.BufferAttribute(new Float32Array(count),1).setUsage(THREE.DynamicDrawUsage)
  const discs = new THREE.BufferGeometry()
  discs.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3))
  discs.setAttribute('root',new THREE.BufferAttribute(roots,4))
  discs.setAttribute('trait',new THREE.BufferAttribute(Float32Array.from(heads.flatMap(({luck,size}) => [luck,size])),2))
  discs.setAttribute('blown',blownHeads)
  const discPoints = new THREE.Points(discs,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      ${shared}
      attribute vec4 root;
      attribute vec2 trait;
      attribute float blown;
      varying vec4 tint;
      varying float clock01;
      void main() {
        vec3 p = stalk(root,trait.x,1.);
        float age = time-blown;
        float flower = smoothstep(${stages.bloom}.,${stages.bloom+9}.,age)*(1.-smoothstep(${stages.close}.,${stages.close+5}.,age));
        float puff = smoothstep(${stages.close+5}.,${stages.ripe}.,age);
        clock01 = step(flower,puff);
        // What is left after the seeds go is a small pale button.
        vec3 color = mix(mix(vec3(.5,.55,.3),vec3(1.,.72,.1),flower),vec3(1.08,1.07,.99),puff);
        tint = vec4(color*lightOn(p),mix(1.,.9,puff));
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize = scale*max(.045,mix(flower*.19,trait.y*2.,puff));
      }`,
    fragmentShader:`
      varying vec4 tint;
      varying float clock01;
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        float r = length(q);
        if (r > 1.) discard;
        // Clocks are lit from above and brightest at the rim.
        float shade = mix(1.-.35*r*r,.76+.16*r*r-.26*q.y,clock01);
        gl_FragColor = vec4(tint.rgb*shade,tint.a*(1.-smoothstep(.8,1.,r)*clock01*.6));
      }`
  }))

  // And the seeds.
  const total = count*seeds
  const seedRoot = new Float32Array(total*4)
  const spoke = new Float32Array(total*4)
  const seedTrait = new Float32Array(total*2)
  const blown = new THREE.BufferAttribute(new Float32Array(total*3),3).setUsage(THREE.DynamicDrawUsage)
  heads.forEach((head,i) => {
    blownHeads.setX(i,head.blown)
    for (let k = 0; k < seeds; k++) {
      const n = i*seeds+k
      // Evenly around a sphere.
      const y = 1-2*(k+.5)/seeds
      const angle = k*2.39996+head.luck*9
      const flat = Math.sqrt(1-y*y)
      seedRoot.set([head.x,head.y,head.z,head.length],n*4)
      spoke.set([Math.cos(angle)*flat*head.size,y*head.size,Math.sin(angle)*flat*head.size,random()],n*4)
      seedTrait.set([head.luck,between(.8,1.25)],n*2)
      blown.setXYZ(n,head.blown,0,0)
    }
  })
  const cloud = new THREE.BufferGeometry()
  cloud.setAttribute('position',new THREE.BufferAttribute(new Float32Array(total*3),3))
  cloud.setAttribute('root',new THREE.BufferAttribute(seedRoot,4))
  cloud.setAttribute('spoke',new THREE.BufferAttribute(spoke,4))
  cloud.setAttribute('trait',new THREE.BufferAttribute(seedTrait,2))
  cloud.setAttribute('blown',blown)
  // How the stalk was leaning when it let go of them.
  const parted = new THREE.BufferAttribute(new Float32Array(total*2),2).setUsage(THREE.DynamicDrawUsage)
  cloud.setAttribute('parted',parted)
  const seedPoints = new THREE.Points(cloud,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      ${shared}
      attribute vec4 root, spoke;
      attribute vec2 trait;
      attribute vec3 blown;
      attribute vec2 parted;
      varying vec4 tint;
      varying float loose;
      void main() {
        vec3 p = stalk(root,trait.x,1.);
        float luck = spoke.w;
        float since = time-blown.x;
        // They let go over a second or so, not all at once.
        float age = since-luck*luck*1.1;
        // Many settle again quickly; the rest travel.
        float far = fract(luck*13.7);
        float life = 2.6+11.4*far*far;
        float size;
        loose = 0.;
        if (since > 0. && age > 0. && age < life) {
          // Once it lets go it has nothing more to do with the stalk, whatever
          // that does next. The handover takes a moment so nothing jumps.
          loose = smoothstep(0.,.4,age);
          p = mix(p,bent(root,trait.x,1.,blown.x,parted,root.w),loose);
          float swirl = min(1.,age*.8);
          p += spoke.xyz;
          p.xz += blown.yz*(1.-exp(-age*1.3))/1.3;
          p.xz += vec2(.94,-.34)*(.3*age+.055*age*age)*(.65+.7*fract(luck*5.1));
          p.xz += swirl*.34*vec2(sin(age*1.4+luck*40.),cos(age*1.15+luck*23.));
          p.y += (1.+1.1*fract(luck*9.7))*(1.-exp(-age*.75))+.1*age+swirl*.13*sin(age*2.3+luck*31.);
          size = trait.y*mix(.05,.088*(.75+.5*fract(luck*7.7)),loose)*(1.-smoothstep(life*.65,life,age));
        } else {
          float grown = since < 0. || age <= 0. ? 1. : smoothstep(${stages.close+5}.,${stages.ripe}.,since);
          p += spoke.xyz*grown;
          size = .05*trait.y*smoothstep(0.,.5,grown);
        }
        // Rounded: the underside of each clock sits in its own shade.
        vec3 light = mix(lightOn(p),ambient*.72+direct*.5,loose*.6)*mix(.95+.25*spoke.y/length(spoke.xyz),1.25,loose);
        // Far-off seeds catch the sun from behind.
        light += direct*loose*.35+night*vec3(.05,.07,.12);
        // On the head they are only a texture on the ball; loose, each is its own.
        tint = vec4(vec3(1.,.985,.94)*light,mix(.5,.92,loose));
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize = size > .004 ? max(1.,size*scale) : 0.;
      }`,
    fragmentShader:`
      varying vec4 tint;
      varying float loose;
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        // Loose seeds hang beneath a little parasol.
        float parasol = 1.-smoothstep(.75,1.,length((q-vec2(0.,-.2))*vec2(1.,1.35)));
        float grain = step(abs(q.x),.2)*step(0.,q.y);
        float dot1 = 1.-smoothstep(.7,1.,length(q));
        float a = mix(dot1,max(parasol,grain*.75),loose);
        if (a < .03) discard;
        gl_FragColor = vec4(tint.rgb*mix(1.,.6,loose*grain*(1.-parasol)),tint.a*a);
      }`
  }))
  for (const mesh of [stalkMesh,discPoints,seedPoints]) {
    mesh.frustumCulled = false
    scene.add(mesh)
  }
  discPoints.renderOrder = 1
  seedPoints.renderOrder = 2

  const gale = {x:0, z:0, at:() => 0}
  const ripe = head => uniforms.time.value-head.blown > stages.ripe+2
  function release(head, x, z) {
    const i = heads.indexOf(head)
    api.released?.(head)
    head.blown = uniforms.time.value
    blownHeads.setX(i,head.blown)
    let px = gale.x*gale.at(head)*.8, pz = gale.z*gale.at(head)*.8
    for (const foot of uniforms.feet.value) {
      const dx = head.x-foot.x, dz = head.z-foot.y, d = Math.max(.05,Math.hypot(dx,dz))
      const push = 1.1*(1-THREE.MathUtils.smoothstep(d,.14,.48))/d
      px += dx*push
      pz += dz*push
    }
    for (let n = i*seeds; n < (i+1)*seeds; n++) parted.setXY(n,px,pz)
    parted.needsUpdate = true
    for (let n = i*seeds; n < (i+1)*seeds; n++) blown.setXYZ(n,head.blown,x*between(.5,1.4)+between(-.5,.5),z*between(.5,1.4)+between(-.5,.5))
    blownHeads.needsUpdate = blown.needsUpdate = true
  }

  const api = {
    heads,
    /* How much of the clearing is ready to be run through. */
    get ripeness() { return heads.filter(ripe).length/count },
    /* Blow on whatever is within reach. */
    puff(point, reach, x, z) {
      for (const head of heads) if (ripe(head) && Math.hypot(head.x-point.x,head.z-point.z) < reach) release(head,x,z)
    },
    /* A shot strips everything along its path. */
    shock(from, direction, length) {
      for (const head of heads) {
        const along = (head.x-from.x)*direction.x+(head.z-from.z)*direction.z
        const across = (head.x-from.x)*direction.z-(head.z-from.z)*direction.x
        if (!ripe(head) || along < -.5 || along > length+1 || Math.abs(across) > 3) continue
        // Not when it passes high overhead.
        if (above(from,direction,Math.max(0,along)) > 3.4) continue
        const push = Math.sign(across)*4*Math.exp(-Math.abs(across)*.5)
        release(head,direction.z*push+direction.x,-direction.x*push+direction.z)
      }
    },
    update(dt, time, feet, velocity, gusts) {
      uniforms.time.value = time
      gale.x = gusts.direction.x
      gale.z = gusts.direction.z
      gale.at = gusts.blowing ? gusts.at : () => 0
      feet.forEach((foot,i) => uniforms.feet.value[i].set(foot.x,foot.z))
      const speed = Math.hypot(velocity.x,velocity.z)
      for (const head of heads) {
        let d = Infinity, dx = 0, dz = 0
        for (const foot of feet) {
          const x = head.x-foot.x, z = head.z-foot.z, away = Math.hypot(x,z)
          if (away < d) { d = away; dx = x; dz = z }
        }
        const squall = gusts.blowing ? gusts.at(head) : 0
        // Walking softly loses a few; running loses nearly all.
        const chance = d < .55 ? .4*speed+Math.max(0,speed-1.6)*7 : 0
        // A gust strips each one as its front goes through; a few hang on.
        const gone = head.luck < .95 && squall > .3+.4*head.luck
        if (!(chance || gone) || !ripe(head)) {
          // Now and then one goes by itself.
          if (random() < dt*.00035 && ripe(head)) release(head,.3,-.1)
          continue
        }
        if (gone || random() < dt*chance) {
          const out = 1.1/Math.max(.3,d)
          release(head,dx*out+velocity.x*.35+gusts.direction.x*squall*8,dz*out+velocity.z*.35+gusts.direction.z*squall*8)
        }
      }
    }
  }
  return api
}
