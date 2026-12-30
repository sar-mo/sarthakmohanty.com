import * as THREE from 'three'
import { height, clearing, surface, wet } from '../world/terrain.js'
import { above, burnShader } from '../world/burn.js'
import { skyShader } from '../world/sky.js'
import { boulderSpots } from './boulders.js'
import { inside } from '../drawing/inside.js'
import { near, nearShader } from './near.js'
import { either, made } from '../nodes/trial.js'

const seeds = 8
// Seconds after losing its seeds: bare, then a yellow flower, then a clock.
const stages = {bloom:18, close:50, ripe:64}
// Some never get as far as a clock, so there are always a few of every age.
const [clock,flower,bud,bare] = [0,1,2,3]
// The breeze that carries the seeds, the same way the gusts go.
const breeze = [.94,-.34]
// Seconds in the air for a seed that comes down.
const landing = 3.8
// Where they crowd together: x and z from the middle, how wide, how many of a hundred.
const clumps = [[.1,.1,.8,34],[-1.55,-.75,.5,17],[1.5,-.55,.45,15],[-.75,1.3,.45,12],[.5,-1.8,.4,8]]

/* Where each one stands. Always the same, so the patch keeps its shape. */
function planted(amount) {
  let roll = 9173
  const dice = () => (roll = roll*16807%2147483647)/2147483647
  const heads = []
  for (let i = 0; i < 4000 && heads.length < amount; i++) {
    let pick = dice()*100, x, z, thick = 0
    const clump = clumps.find(([,,,share]) => (pick -= share) < 0)
    const angle = dice()*2*Math.PI, away = dice()
    if (clump) {
      thick = 1-away
      x = clearing.x+clump[0]+Math.cos(angle)*away*clump[2]*1.7
      z = clearing.z+clump[1]+Math.sin(angle)*away*clump[2]*1.7
    } else {
      // The rest are strays, some of them well outside.
      const out = clearing.radius*(.5+.95*away)
      x = clearing.x+Math.cos(angle)*out
      z = clearing.z+Math.sin(angle)*out
    }
    const kind = dice(), luck = dice(), tall = dice(), wide = dice()
    if (wet(x,z) < 1.5 || boulderSpots.some(([a,b,r]) => Math.hypot(x-a,z-b) < r*1.15)) continue
    if (heads.some(head => Math.hypot(head.x-x,head.z-z) < .27+.12*wide)) continue
    const stage = kind < .62 ? clock : kind < .85 ? flower : kind < .94 ? bud : bare
    // Clocks stand up on long stalks, flowers and buds stay down in the grass.
    const length = stage === clock ? .42+.3*tall+.2*thick : stage === bare ? .45+.25*tall : .3+.2*tall
    heads.push({x,y:height(x,z),z,length,luck,stage,size:.095+.085*wide*wide+.025*thick,
      // Part of a clock may have gone already.
      worn:stage === clock && dice() < .24 ? .35+.35*dice() : 0,blown:-200})
  }
  // The far ones are drawn first, since each can be seen through.
  return heads.sort((a,b) => a.z-b.z)
}

/*
 * A clearing with dandelions of every age. The graphics card works out where
 * each seed is from the moment its head was blown, so a puff of them costs little.
 */
export function dandelions(scene, burn, sky, scale, coarse, random = Math.random) {
  const between = (a,b) => a+random()*(b-a)
  const heads = planted(coarse ? 68 : 84)
  const clocks = heads.filter(head => head.stage === clock)
  // They come back one after another, not all in the same moment.
  for (const head of heads) head.pace = .85+.45*head.luck
  for (const head of clocks) if (!head.worn && random() < .1) head.blown = -between(4,46)
  const count = heads.length

  const uniforms = {...burn.uniforms,...sky,...near,scale,time:{value:0},feet:{value:[0,1,2,3].map(() => new THREE.Vector2(99,99))}}
  const shared = `
    uniform float time, scale;
    uniform vec2 feet[4];
    ${burnShader}
    ${skyShader}
    #ifdef INSIDE
    ${nearShader}
    #endif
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
      vec3 p = bent(root,luck,t,time,pushed(root.xz,luck),root.w*(1.-.9*charred(fire.x)*step(.12,fire.y)));
      #ifdef INSIDE
      p += aside(root.xz,p,1.8)*t;
      #endif
      return p;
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
  const stalkMesh = new THREE.Mesh(stalks,inside.wears(new THREE.ShaderMaterial({uniforms,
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
  })))

  // One soft disc per head: the bud, the yellow flower, or the haze of the clock.
  const blownHeads = new THREE.BufferAttribute(Float32Array.from(heads.map(head => head.blown)),1).setUsage(THREE.DynamicDrawUsage)
  const discs = new THREE.BufferGeometry()
  discs.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3))
  discs.setAttribute('root',new THREE.BufferAttribute(roots,4))
  discs.setAttribute('trait',new THREE.BufferAttribute(Float32Array.from(heads.flatMap(({luck,size,stage,worn}) => [luck,size,stage,worn])),4))
  discs.setAttribute('blown',blownHeads)
  const discPoints = new THREE.Points(discs,inside.wears(new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      ${shared}
      attribute vec4 root, trait;
      attribute float blown;
      varying vec3 lit;
      varying vec4 state;
      #ifdef INSIDE
      varying float beside;
      #endif
      void main() {
        vec3 p = stalk(root,trait.x,1.);
        float since = time-blown, age = since/(.85+.45*trait.x);
        float flower = smoothstep(${stages.bloom}.,${stages.bloom+9}.,age)*(1.-smoothstep(${stages.close}.,${stages.close+5}.,age));
        float puff = smoothstep(${stages.close+5}.,${stages.ripe}.,age);
        // How much of the clock has gone. It empties from one side in a moment.
        float gone = puff > 0. ? trait.w : max(trait.w,smoothstep(0.,.7,since));
        if (trait.z > .5) { puff = 0.; gone = 1.; flower = trait.z < 1.5 ? 1. : trait.z < 2.5 ? .3 : 0.; }
        // Just blown, what is left of the haze is still there.
        else if (since < .7) puff = 1.;
        // The yellow ones close for the night.
        flower *= 1.-.6*smoothstep(.35,.8,night);
        vec2 fire = burnAt(root.xz);
        float here = 1.-charred(fire.x)*step(.12,fire.y);
        lit = lightOn(p);
        #ifdef INSIDE
        beside = closeTo(p,2.2,5.);
        #endif
        state = vec4(flower,puff,gone,trait.x);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize = scale*here*max(.075,max(flower*(.2+.05*trait.x),trait.y*2.1*puff))/(isOrthographic ? 1. : gl_Position.w);
      }`,
    fragmentShader:`
      varying vec3 lit;
      varying vec4 state;
      #ifdef INSIDE
      varying float beside;
      float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      // Three rounds of thin rays, one over the other, with blunt tips.
      vec4 rays(float r, float turn, float luck) {
        vec4 flower = vec4(0.);
        for (int k = 0; k < 3; k++) {
          float ring = float(k), cell = (turn/6.2832+.5)*(23.-6.*ring), f = abs(fract(cell)-.5)*2.;
          float own = dice(vec2(floor(cell),ring+luck*9.)), tip = (.97-.29*ring)*(.84+.16*own)*(1.-.13*f*f*f);
          if (r > tip) continue;
          vec3 tone = mix(vec3(.93,.5,.03),vec3(1.,.83,.16),smoothstep(.2,1.,r/tip)*.8+.2*own);
          flower = vec4(tone*(.84+.2*own)*(1.-.34*f*f*f)*(1.-.1*smoothstep(.9,1.,r/tip)),1.);
        }
        return flower;
      }
      // A ball of little parasols, each a star of hairs, crowding together toward its rim.
      float stars(vec2 q, float r, float luck) {
        vec2 p = q*(asin(min(r,.98))/max(r,.01))*3.1+luck*7.;
        float sum = 0.;
        for (int k = 0; k < 2; k++) {
          vec2 s = p+float(k)*vec2(.5,.5), cell = floor(s), own = vec2(dice(cell+float(k)*17.),dice(cell+5.3)), v = fract(s)-.5-(own-.5)*.3;
          float d = length(v), hair = abs(fract((atan(v.y,v.x)/6.2832+own.x)*8.)-.5)*2.;
          sum += (1.-smoothstep(.09,.24,(1.-hair)*(.3+d)))*(1.-smoothstep(.38,.52,d))+.8*(1.-smoothstep(.03,.07,d));
        }
        return min(1.,sum);
      }
      #endif
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        float r = length(q), turn = atan(q.y,q.x);
        vec4 color;
        if (state.y > 0.) {
          // A thin ball of down round a small brown middle, seen through, and
          // brightest at the rim where there is most of it to look through.
          float rays = .5+.5*cos(turn*9.+state.w*20.);
          float haze = (.46+.32*smoothstep(.25,.85,r)+.1*rays*smoothstep(.3,.6,r))*(1.-smoothstep(.74+.1*rays,1.,r));
          // The side the wind comes from goes first.
          haze *= smoothstep(-.18,.18,q.x*.9-q.y*.45+1.25-2.5*state.z)*step(state.z,.99);
          float middle = 1.-smoothstep(.17,.3,r);
          vec3 down = vec3(1.1,1.08,1.)*(1.-.16*q.y);
          color = vec4(mix(down,vec3(.52,.44,.27),middle*.75),max(haze,middle*.85));
          #ifdef INSIDE
          if (beside > .01) {
            float star = stars(q,r,state.w), seeds = (1.-smoothstep(.05,.09,abs(r-.32)))*step(.35,rays);
            color.a = mix(color.a,max(haze*(.5+.75*star),max(middle,seeds*.7)*.9*step(state.z,.99)),beside);
            color.rgb = mix(color.rgb,mix(mix(down*.86,down*1.12,star),vec3(.42,.32,.18),max(middle*.75,seeds*.6)),beside);
          }
          #endif
        } else {
          // Flowers are seen from above and to one side: a ragged yellow dish.
          float open = smoothstep(.35,.8,state.x);
          float rim = r*mix(1.,length(vec2(q.x,q.y*1.3))/max(r,.01),open)+.07*open*cos(turn*9.+state.w*20.);
          vec3 yellow = mix(vec3(.98,.55,.05),vec3(1.,.8,.14),smoothstep(.1,.6,rim))*(1.08-.18*q.y);
          vec3 green = mix(vec3(.36,.48,.2),vec3(.95,.72,.16),(1.-smoothstep(-.6,-.1,q.y))*step(.05,state.x));
          color = vec4(mix(state.x < .05 ? vec3(.62,.6,.42) : green,yellow,open),1.-smoothstep(.82,1.,rim));
          #ifdef INSIDE
          if (open > .5) color = mix(color,rays(length(vec2(q.x,q.y*1.22)),turn,state.w),beside);
          #endif
        }
        if (color.a < .03) discard;
        gl_FragColor = vec4(color.rgb*lit,color.a);
      }`
  })))

  // And the seeds, which are only drawn once they are in the air.
  const total = clocks.length*seeds
  const seedRoot = new Float32Array(total*4), spoke = new Float32Array(total*4), lucky = new Float32Array(total)
  // When each let go, how hard it was pushed, and how high the ground is where
  // it comes down. Those that never do have a ground far below.
  const blown = new THREE.BufferAttribute(new Float32Array(total*4),4).setUsage(THREE.DynamicDrawUsage)
  // How the stalk was leaning when it let go of them.
  const parted = new THREE.BufferAttribute(new Float32Array(total*2),2).setUsage(THREE.DynamicDrawUsage)
  clocks.forEach((head,i) => {
    head.first = i*seeds
    for (let k = 0; k < seeds; k++) {
      const n = i*seeds+k
      // Evenly around a sphere.
      const y = 1-2*(k+.5)/seeds
      const angle = k*2.39996+head.luck*9
      const flat = Math.sqrt(1-y*y)
      seedRoot.set([head.x,head.y,head.z,head.length],n*4)
      spoke.set([Math.cos(angle)*flat*head.size,y*head.size,Math.sin(angle)*flat*head.size,random()],n*4)
      lucky[n] = head.luck
      blown.setXYZW(n,-200,0,0,-99)
    }
  })
  const cloud = new THREE.BufferGeometry()
  cloud.setAttribute('position',new THREE.BufferAttribute(new Float32Array(total*3),3))
  cloud.setAttribute('root',new THREE.BufferAttribute(seedRoot,4))
  cloud.setAttribute('spoke',new THREE.BufferAttribute(spoke,4))
  cloud.setAttribute('luck',new THREE.BufferAttribute(lucky,1))
  cloud.setAttribute('blown',blown)
  cloud.setAttribute('parted',parted)
  const seedPoints = new THREE.Points(cloud,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      ${shared}
      attribute vec4 root, spoke, blown;
      attribute float luck;
      attribute vec2 parted;
      varying vec4 tint;
      varying float tilt;
      void main() {
        float own = spoke.w, other = fract(own*13.7);
        // They let go over half a second or so, not all at once.
        float age = time-blown.x-own*.5;
        bool lands = blown.w > -50.;
        float life = lands ? ${landing.toFixed(1)}+1.8 : 3.4+2.4*other;
        if (age <= 0. || age >= life) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        // Landing, it comes gently to a stop.
        float u = min(1.,age/${landing.toFixed(1)}), t = lands ? ${landing.toFixed(1)}*(u-u*u*u/3.) : age;
        float airy = lands ? 1.-u*u : 1.;
        vec3 p = bent(root,luck,1.,blown.x,parted,root.w)+spoke.xyz;
        p.xz += blown.yz*(1.-exp(-t*1.6))/1.6;
        // A puff keeps together as it goes, and only slowly spreads.
        p.xz += vec2(${breeze})*(t-(1.-exp(-t*.9))/.9)*(1.35+.4*luck+.6*other);
        p.xz += airy*min(1.,age*.7)*.3*vec2(sin(age*1.3+own*40.),cos(age*1.1+own*23.));
        float lift = (.5+.7*other)*(1.-exp(-age*1.1))+.13*age;
        p.y = lands ? mix(p.y+lift,blown.w,u*u*(3.-2.*u)) : p.y+lift+.1*sin(age*1.9+own*31.);
        tilt = airy*.35*sin(age*1.7+own*20.);
        float shown = smoothstep(0.,.25,age)*(1.-smoothstep(life*.4,life,age));
        // The down holds the light a little, against the sun most of all.
        vec3 light = mix(lightOn(p),ambient*.72+direct*.5,.6)*1.05+direct*.2+night*vec3(.05,.07,.12);
        tint = vec4(vec3(1.,.985,.94)*light,shown*.88);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize = scale*(.17+.07*fract(own*7.7))*mix(.55,1.,smoothstep(0.,.5,age))/(isOrthographic ? 1. : gl_Position.w);
        // From among them they are small things, and none of them is a fog in front of his eye.
        if (!isOrthographic) { gl_PointSize *= .75; tint.a *= smoothstep(.4,1.,gl_Position.w); }
      }`,
    fragmentShader:`
      varying vec4 tint;
      varying float tilt;
      void main() {
        vec2 q = gl_PointCoord*2.-1.;
        q = vec2(q.x*cos(tilt)-q.y*sin(tilt),q.x*sin(tilt)+q.y*cos(tilt));
        // A little parasol of down, thin at the edges, and the seed hanging under it.
        vec2 dome = (q-vec2(0.,-.42))*vec2(1.05,1.9);
        float parasol = (1.-smoothstep(.35,1.05,length(dome)))*(1.-.45*smoothstep(0.,.6,dome.y));
        float grain = (1.-smoothstep(.12,.26,abs(q.x)))*step(-.1,q.y)*step(q.y,.8)*mix(.4,.9,step(.4,q.y));
        float a = max(parasol,grain);
        if (a < .03) discard;
        gl_FragColor = vec4(tint.rgb*mix(1.,.5,grain*(1.-parasol)),tint.a*a);
      }`
  }))
  let three
  const ported = i => () => { three ??= made.clockMaterials(uniforms,{stages,landing,breeze}); return i < 2 ? inside.wears(three[i]) : three[i] };
  [stalkMesh,discPoints,seedPoints].forEach((mesh, i) => { mesh.material = either(['stalks','clocks','seeds'][i],mesh.material,ported(i)) })
  scene.add(stalkMesh,discPoints,seedPoints)
  stalks.boundingSphere = discs.boundingSphere = new THREE.Sphere().setFromPoints(heads.map(({x,y,z}) => new THREE.Vector3(x,y,z)))
  stalks.boundingSphere.radius += 1.5
  seedPoints.frustumCulled = false
  // Nobody sees the seeds until they fly, nor when the last of them is down.
  const flying = Math.max(landing+1.8,5.8)+.5
  let loose = -99
  discPoints.renderOrder = 1
  seedPoints.renderOrder = 2

  const gale = {x:0, z:0, at:() => 0}
  const ripe = head => uniforms.time.value-head.blown > (stages.ripe+2)*head.pace
  function release(head, x, z) {
    const now = uniforms.time.value
    api.released?.(head)
    head.blown = loose = now
    blownHeads.setX(heads.indexOf(head),now)
    let px = gale.x*gale.at(head)*.8, pz = gale.z*gale.at(head)*.8
    for (const foot of uniforms.feet.value) {
      const dx = head.x-foot.x, dz = head.z-foot.y, d = Math.max(.05,Math.hypot(dx,dz))
      const push = 1.1*(1-THREE.MathUtils.smoothstep(d,.14,.48))/d
      px += dx*push
      pz += dz*push
    }
    const stop = landing*2/3, drift = stop-(1-Math.exp(-stop*.9))/.9, spent = (1-Math.exp(-stop*1.6))/1.6
    for (let k = 0; k < seeds; k++) {
      const n = head.first+k, own = spoke[n*4+3], other = own*13.7%1
      parted.setXY(n,px,pz)
      // Half-empty clocks have fewer to give.
      if (k < head.worn*seeds) { blown.setXYZW(n,-200,0,0,-99); continue }
      const vx = x*between(.6,1.2)+between(-.35,.35), vz = z*between(.6,1.2)+between(-.35,.35)
      let ground = -99
      if (k%4 === 1) {
        // This one comes down: the sums the shader does, to see on what.
        const far = drift*(1.35+.4*head.luck+.6*other)
        const lx = head.x+px*head.length+vx*spent+breeze[0]*far, lz = head.z+pz*head.length+vz*spent+breeze[1]*far
        const stony = boulderSpots.some(([a,b,r]) => Math.hypot(lx-a,lz-b) < r*1.5)
        if (!stony) ground = surface(lx,lz)+(wet(lx,lz) < 1 ? .05 : .3)
      }
      blown.setXYZW(n,now,vx,vz,ground)
    }
    blownHeads.needsUpdate = blown.needsUpdate = parted.needsUpdate = true
  }

  const api = {
    heads,
    /* How much of the clearing is ready to be run through. */
    get ripeness() { return clocks.filter(ripe).length/clocks.length },
    /* Blow on whatever is within reach. */
    puff(point, reach, x, z) {
      for (const head of clocks) if (ripe(head) && Math.hypot(head.x-point.x,head.z-point.z) < reach) release(head,x,z)
    },
    /* A shot strips everything along its path. */
    shock(from, direction, length) {
      for (const head of clocks) {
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
      seedPoints.visible = time-loose < flying+dt
      gale.x = gusts.direction.x
      gale.z = gusts.direction.z
      gale.at = gusts.blowing ? gusts.at : () => 0
      feet.forEach((foot,i) => uniforms.feet.value[i].set(foot.x,foot.z))
      const speed = Math.hypot(velocity.x,velocity.z)
      // At a run the air he pushes along reaches further than his feet.
      const reach = .55+.2*THREE.MathUtils.smoothstep(speed,1.6,3.2)
      for (const head of clocks) {
        let d = Infinity, dx = 0, dz = 0
        for (const foot of feet) {
          const x = head.x-foot.x, z = head.z-foot.z, away = Math.hypot(x,z)
          if (away < d) { d = away; dx = x; dz = z }
        }
        const squall = gusts.blowing ? gusts.at(head) : 0
        // Walking softly loses a few; running loses nearly all.
        const chance = d < reach ? .4*speed+Math.max(0,speed-1.6)*7 : 0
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
