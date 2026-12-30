import * as THREE from 'three'
import { height, sand, wet } from './terrain.js'
import { glowing, solid } from '../drawing/stencil.js'
import { above } from './burn.js'
import { either } from '../nodes/trial.js'
import { coalNodes, fireNodes, shineNodes } from '../nodes/flames.js'

const limit = 64
const ash = new THREE.Color(.09,.08,.085)
// How long coals stay on the ground once the flame is out.
const cools = 5

/*
 * Fire in the grass, all along where a shot passed. Most of it is small and
 * burns itself out in a few seconds. A few flames take hold and keep going
 * until a foot comes down on them, or they run out of things to burn.
 */
export function flames(scene, sparks, random = Math.random, sky = {}) {
  const between = (a,b) => a+random()*(b-a)
  const time = {value:0}
  const night = sky.night ?? {value:0}
  const place = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4)
  const trait = new THREE.InstancedBufferAttribute(new Float32Array(limit*2),2)
  // How big its bed of coals is, how hot, and how much is still above ground.
  const bed = new THREE.InstancedBufferAttribute(new Float32Array(limit*3),3)
  for (const attribute of [place,trait,bed]) attribute.setUsage(THREE.DynamicDrawUsage)

  // Every fire is many tongues, each its own folded sliver like the leaves on
  // the tree. The big dark ones are drawn first and the small pale ones last,
  // so the colours sit over one another like paint.
  const toward = new THREE.Vector3(0,.6,.8)
  const instanced = (points, traits, index) => {
    const shape = new THREE.InstancedBufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    for (const [name,list,size] of traits) shape.setAttribute(name,new THREE.Float32BufferAttribute(list,size))
    shape.setIndex(index)
    shape.setAttribute('place',place)
    shape.setAttribute('trait',trait)
    shape.instanceCount = 1
    return shape
  }
  const put = (shape, material, order, name, nodes) => {
    const mesh = new THREE.Mesh(shape,either(name,new THREE.ShaderMaterial({uniforms:{time},side:THREE.DoubleSide,...material}),nodes))
    mesh.frustumCulled = false
    mesh.renderOrder = order
    scene.add(mesh)
    return mesh
  }
  const right = 'vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])'
  const toEye = 'vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])'
  let seed = 911
  const fixed = () => (seed = seed*16807%2147483647)/2147483647

  const layers = [[0,18],[1,17],[2,12],[3,6]]
  const points = [], luck = [], coat = [], index = []
  const rows = 6
  for (const [layer,amount] of layers) for (let k = 0; k < amount; k++) {
    const mine = [fixed(),fixed(),fixed(),(k+.5)/amount]
    const first = points.length/3
    for (let row = 0; row <= rows; row++) for (let side = -1; side <= 1; side++) {
      points.push(side,row/rows,0)
      luck.push(...mine)
      coat.push(layer)
    }
    for (let row = 0; row < rows; row++) for (let half = 0; half < 2; half++) {
      const at = first+row*3+half
      index.push(at,at+1,at+4,at,at+4,at+3)
    }
  }
  const fire = put(instanced(points,[['luck',luck,4],['coat',coat,1]],index),{...glowing, blendDst:THREE.OneMinusSrcAlphaFactor,
    uniforms:{time, night},
    vertexShader:`
      attribute vec4 place, luck;
      attribute vec2 trait;
      attribute float coat;
      uniform float time, night;
      varying vec4 tint;
      float dice(float n) { return fract(sin(n)*43758.545); }
      void main() {
        float size = place.w, left = trait.y;
        // Each tongue lives for under a second, then starts again elsewhere.
        float beat = time*mix(1.05,1.7,luck.x)/(.75+.35*size)+luck.y*7.+trait.x*13.;
        float t = fract(beat), again = floor(beat)+luck.z*91.+trait.x*57.;
        float a = dice(again)*6.283, b = dice(again+3.7), c = dice(again+9.1);
        // Small fires have fewer of them.
        float here = step(luck.w,.3+.8*size);
        float out_ = sqrt(b)*(.47-.09*coat);
        vec2 spot = vec2(cos(a),sin(a))*out_*size*mix(1.,.62,t);
        // Tallest in the middle, and shorter the paler it is.
        float tall = size*(1.42-.31*coat)*(1.-1.35*out_)*(.42+.85*c*c);
        float grow = smoothstep(0.,.42,t), leave = smoothstep(.5,1.,t);
        float s = position.y;
        // Pulls free of the ground at the end and shrinks as it climbs.
        float lift = leave*tall*.72, reach = tall*grow*(1.-.78*leave);
        float y = lift+s*reach;
        float wide = size*(.125-.013*coat)*(.7+.55*b)*(1.-.62*leave)*grow;
        float shape = pow(max(0.,sin(3.1416*pow(mix(.1,1.,s),.62))),.9)*(1.-.25*s);
        // The air it moves through turns it about, all neighbours alike.
        float h = y/max(size,.001);
        float curl = sin(h*5.2-time*7.+trait.x*30.)*.6+sin(h*9.-time*11.3+luck.y*6.3)*.4;
        float lean = (curl*.15*h+.17*h*h)*size*left;
        float hook = (luck.x-.5)*.6*s*s*reach;
        vec3 p = place.xyz+vec3(spot.x,y*left,spot.y)+${right}*(lean+hook+position.x*wide*shape*here*(1.+.7*(1.-left)))+${toEye}*(.1+.02*coat);
        vec3 deep = vec3(.62,.045,.02), red = vec3(1.02,.17,.025), orange = vec3(1.3,.43,.045), gold = vec3(1.5,.86,.13), cream = vec3(1.65,1.36,.6);
        // Hot at the root, cooling as it rises and ages.
        float cool = clamp(s*.55+t*.6+(c-.5)*.35,0.,1.);
        vec3 color = coat < .5 ? mix(red,deep,cool) : coat < 1.5 ? mix(orange,red,cool*.9) : coat < 2.5 ? mix(gold,orange,cool) : mix(cream,gold,cool);
        // Eyes get used to the dark; without this it burns out to one yellow.
        color *= mix(vec3(1.),vec3(.8,.62,.5),night);
        // One side of the fold catches more light than the other.
        color *= 1.+.24*position.x*(luck.z > .5 ? 1. : -1.);
        tint = vec4(color,mix(.8,.96,min(1.,coat))*(1.-smoothstep(.82,1.,t))*smoothstep(0.,.12,s+.05*coat));
        // One that has gone out is left off the screen altogether.
        gl_Position = size > .001 ? projectionMatrix*viewMatrix*vec4(p,1.) : vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main() { gl_FragColor = tint; }`},2,'fire',fireNodes)
  fire.onBeforeRender = (renderer, scene, camera) => toward.setFromMatrixColumn(camera.matrixWorld,2)

  // What it burns: charred lumps and sticks with the heat still showing in the
  // cracks. They glow on for a while once the flames are gone.
  const lumps = [], normal = [], warm = [], order = []
  const turn = new THREE.Euler(), corner = new THREE.Vector3()
  for (let k = 0; k < 17; k++) {
    const stick = k > 10
    const solidShape = stick ? new THREE.CylinderGeometry(.022,.034,.34+.2*fixed(),5) : new THREE.DodecahedronGeometry(.055+.05*fixed(),0)
    const flat = solidShape.index ? solidShape.toNonIndexed() : solidShape
    const angle = fixed()*6.283, away = stick ? .1+.1*fixed() : Math.sqrt(fixed())*.36
    turn.set(stick ? 1.15+.3*fixed() : fixed()*6,stick ? -angle+1.57 : fixed()*6,stick ? 0 : fixed()*6,'YXZ')
    if (stick) turn.y = angle
    flat.scale(1,stick ? 1 : .75,1)
    flat.computeVertexNormals()
    const first = lumps.length/3, own = fixed()
    for (let i = 0; i < flat.attributes.position.count; i++) {
      corner.fromBufferAttribute(flat.attributes.position,i).applyEuler(turn)
      lumps.push(corner.x+Math.sin(angle)*away,corner.y+(stick ? .09 : .025),corner.z+Math.cos(angle)*away)
      corner.fromBufferAttribute(flat.attributes.normal,i).applyEuler(turn)
      normal.push(corner.x,corner.y,corner.z)
      warm.push(own)
      order.push(first+i)
    }
  }
  const coals = put(instanced(lumps,[['normal',normal,3],['warm',warm,1]],order),{...solid, side:THREE.FrontSide,
    uniforms:{time, ...sky},
    vertexShader:`
      attribute vec4 place;
      attribute vec2 trait;
      attribute vec3 bed;
      attribute float warm;
      varying vec3 at, face;
      varying vec2 heat;
      void main() {
        float c = cos(trait.x*6.28), s = sin(trait.x*6.28);
        mat2 turn = mat2(c,s,-s,c);
        vec3 p = position*bed.x*1.3, n = normal;
        p.xz = turn*p.xz;
        n.xz = turn*n.xz;
        p.y = p.y*bed.z-.07*(1.-bed.z);
        at = position*1.+trait.x*9.;
        face = n;
        heat = vec2(bed.y,warm);
        gl_Position = projectionMatrix*viewMatrix*vec4(place.xyz+p,1.);
      }`,
    fragmentShader:`
      uniform float time;
      uniform vec3 ambient, direct, toSun;
      varying vec3 at, face;
      varying vec2 heat;
      float dice(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.545); }
      float grain(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        vec4 low = vec4(dice(i),dice(i+vec3(1,0,0)),dice(i+vec3(0,1,0)),dice(i+vec3(1,1,0)));
        vec4 high = vec4(dice(i+vec3(0,0,1)),dice(i+vec3(1,0,1)),dice(i+vec3(0,1,1)),dice(i+vec3(1,1,1)));
        vec4 m = mix(low,high,f.z);
        return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);
      }
      void main() {
        vec3 n = normalize(face);
        // Ash settles on top.
        vec3 color = mix(vec3(.05,.036,.04),vec3(.34,.3,.3),smoothstep(.45,.95,n.y)*smoothstep(.35,.7,grain(at*21.)));
        color *= ambient+direct*max(0.,dot(n,toSun));
        float breath = .72+.28*sin(time*2.1+heat.y*6.3+at.x*3.);
        float crack = 1.-abs(2.*grain(at*13.)-1.);
        float low = 1.-.55*max(0.,n.y);
        float glow = heat.x*breath*low*(smoothstep(.72,.97,crack)*1.3+.12*heat.y);
        color += mix(vec3(.8,.07,.01),vec3(1.7,.62,.1),clamp(glow,0.,1.))*glow;
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`},0,'coals',coalNodes)
  coals.geometry.setAttribute('bed',bed)

  const cards = (low, material) => put(instanced([-1,low,0, 1,low,0, 1,1,0, -1,1,0],[],[0,1,2,0,2,3]),material,1,'shine',shineNodes)
  // What it throws on the grass around it.
  const glow = cards(-1,{...glowing, depthTest:false,
    vertexShader:`
      attribute vec4 place;
      attribute vec2 trait;
      varying vec2 at;
      varying float strong;
      uniform float time;
      void main() {
        at = position.xy;
        strong = trait.y*min(1.,place.w*1.2)*(.85+.15*sin(time*11.+trait.x*40.)*sin(time*6.3+trait.x*17.));
        vec3 upward = vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
        vec3 p = place.xyz+vec3(0.,.22*place.w,0.)+(${right}*at.x+upward*at.y*.75)*(.35+1.25*place.w);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 at;
      varying float strong;
      void main() {
        float away = max(0.,1.-length(at));
        gl_FragColor = vec4(vec3(1.,.36,.07),.1*strong*away*away);
      }`})

  const pool = Array.from({length:limit}, (_,i) => ({x:0, y:0, z:0, age:0, wait:0, lasts:0, size:0, seed:i*.37%1, out:9, burning:false, holds:false, due:0}))
  const mist = new THREE.Color()
  let next = 0
  let power = 0
  const lent = new THREE.Vector3(), spot = new THREE.Vector3()
  const mixed = THREE.MathUtils.lerp
  function kindle(x, z, size, wait, holds) {
    if (sand(x,z) > .4) return false
    if (wet(x,z) < 1.15) return false
    // Never put out one that has taken hold just to make room.
    for (let i = 0; i < limit && pool[next%limit].burning && pool[next%limit].holds; i++) next++
    const flame = pool[next++%limit]
    Object.assign(flame,{x, y:height(x,z), z, size, wait, holds, lasts:holds ? between(9,11) : between(1.1,2.4)+size*between(1,4.5), age:0, out:0, burning:true, due:0, seed:random(), beaten:false, under:false})
    return true
  }

  return {
    rain:0, roof:null,
    /* Lend a real light to whichever fire is nearest, for the robot and rocks. */
    lend(light, near) {
      let best = null, most = .02
      for (const at of sky.fires?.value ?? []) {
        const worth = at.w/(1+(at.x-near.x)**2+(at.z-near.z)**2)
        if (worth > most) { most = worth; best = at }
      }
      const wanted = best ? best.w*mixed(5,9,night.value) : 0
      if (best) lent.lerp(spot.set(best.x,best.y+.35,best.z),power > .3 ? .12 : 1)
      power += (wanted-power)*.15
      if (power < .02 || light.intensity > power) return
      light.position.copy(lent)
      light.intensity = power
    },
    /* The ones that will not go out by themselves any time soon. */
    get burning() { return pool.filter(flame => flame.burning && flame.holds) },
    /* A small fire here. */
    light(x, z) {
      const turn = between(0,6)
      for (let i = 0; i < 3; i++) kindle(x+Math.sin(turn+i*2.1)*(i ? .42 : .2),z+Math.cos(turn+i*2.1)*(i ? .42 : .2),[1,.8,.62][i],.35+i*.22,true)
    },
    /* Set light to everything under a beam, sooner near the robot. */
    trail(from, direction, length, open = () => true) {
      let reach = Math.min(length,15)
      // Nothing catches where it has climbed too high to scorch.
      for (let s = 0; s < reach; s += .5) if (above(from,direction,s) > 3) reach = s
      const spot = (along,aside) => [from.x+direction.x*along-direction.z*aside,from.z+direction.z*along+direction.x*aside]
      // It takes hold in two to four places, somewhere different every time.
      const most = Math.min(reach-.7,7.5)
      let along = between(1.5,Math.max(1.6,most-2.4))
      const holds = 2+Math.floor(random()*2.6)
      let i = 0
      for (let tries = 0; i < holds && tries < 14; tries++) {
        const [x,z] = spot(Math.min(along,most),between(-.25,.25))
        if (open(x,z) && kindle(x,z,between(.72,1.12),between(.25,.6)+along*.04,true)) i++
        along += between(.55,1.25)
      }
      // Rocks or water in all those places: the first bare spot will do.
      for (let s = 1; !i && s < reach; s += .3) {
        const [x,z] = spot(s,0)
        if (open(x,z) && kindle(x,z,.9,.4,true)) i++
      }
      // And flickers along the rest, in uneven clumps.
      for (let s = between(.9,1.4); s < reach; s += random() < .3 ? between(.7,1.4) : between(.1,.4)) {
        const [x,z] = spot(s,between(-.34,.34))
        if (open(x,z)) kindle(x,z,between(.2,.42)+.4*random()**3,between(.05,.55)+s*.035,false)
      }
    },
    update(dt, clock, feet) {
      time.value = clock
      let count = 0
      const shown = []
      for (const flame of pool) {
        if (flame.wait > 0) { flame.wait -= dt; continue }
        if (!flame.burning && flame.out > (flame.holds ? cools : 1)) continue
        flame.age += dt
        // Rain has the small ones out at once and the big ones in a few seconds.
        if (flame.burning && this.rain > .12 && !this.roof?.(flame.x,flame.z)) {
          flame.age += dt*this.rain*(flame.holds ? 2.6 : 5)
          flame.hiss = (flame.hiss ?? 0)-dt*this.rain
          if (flame.hiss < 0) {
            flame.hiss = between(.05,.2)
            sparks.steam(flame.x+between(-.2,.2),flame.y+between(.1,.5)*flame.size,flame.z+between(-.2,.2),mist.setScalar(.35).add(sky.ambient.value).clone(),between(.08,.17))
            this.hissed?.(flame)
          }
        }
        if (flame.burning) {
          const under = feet.some(foot => Math.hypot(foot.x-flame.x,foot.z-flame.z) < .4 && foot.y-flame.y < .32)
          let stamped = under && !flame.under
          flame.under = under
          if (stamped && flame.holds && !flame.beaten) {
            // The first one only knocks it down. It takes another.
            stamped = false
            flame.beaten = true
            flame.size *= .72
            this.stamped?.()
            for (let i = 0; i < 6; i++) sparks.ember(flame.x,flame.y+.1,flame.z,between(-2,2),between(.8,2.2),between(-2,2))
          }
          if (stamped || flame.age > flame.lasts) {
            if (stamped && flame.holds) this.stamped?.()
            flame.burning = false
            flame.out = 0
            // Goes out with a puff, and a few sparks from under the sole.
            const puffs = flame.holds ? stamped ? 7 : 3 : 1
            for (let i = 0; i < puffs; i++) sparks.smoke(flame.x+between(-.22,.22),flame.y+between(.08,.3),flame.z+between(-.22,.22),between(.14,.3),between(.5,1.3))
            if (stamped) for (let i = 0; i < 4+7*flame.size; i++) sparks.ember(flame.x,flame.y+.1,flame.z,between(-2.4,2.4),between(.8,2.6),between(-2.4,2.4))
          }
        }
        if (!flame.burning) flame.out += dt
        // Sparks climb out of the big ones, and a thread of smoke above them.
        flame.due -= dt
        if (flame.due < 0 && flame.holds && (flame.burning || flame.out < 3.2)) {
          flame.due = flame.burning ? between(.16,.4) : .2+flame.out*.25
          if (flame.burning && random() < .6) sparks.ember(flame.x+between(-.15,.15),flame.y+between(.3,.8)*flame.size,flame.z,between(-.3,.4),between(.9,2),between(-.2,.2))
          else if (random() < .3) sparks.petal?.(flame.x,flame.y+.5*flame.size,flame.z,between(-.2,.5),between(.7,1.4),between(-.3,.3),ash,between(.025,.045))
          else sparks.smoke(flame.x+between(-.06,.06),flame.y+(flame.burning ? 1.05*flame.size : .1),flame.z,between(.09,.17),between(.8,1.2))
        }
        // Up quickly, down slowly, and gone at once under a foot.
        const grown = THREE.MathUtils.smoothstep(flame.age,0,.45)*(.35+.65*THREE.MathUtils.smoothstep(flame.lasts-flame.age,0,flame.holds ? 3 : flame.lasts*.6))
        const left = Math.max(0,1-flame.out*8)
        const sunk = flame.burning ? 0 : THREE.MathUtils.smoothstep(flame.out,flame.holds ? cools-3 : 0,flame.holds ? cools : 1)
        flame.glow = flame.burning ? Math.min(1,flame.age*2) : Math.exp(-flame.out*.5)
        flame.shine = flame.size*grown*left
        flame.show = left*grown > .02
        flame.sunk = sunk
        flame.grown = grown
        shown.push(flame)
      }
      // Far ones first, so near ones cover them.
      shown.sort((a,b) => (a.x-b.x)*toward.x+(a.z-b.z)*toward.z)
      for (const flame of shown) {
        const {x,y,z,size,grown,out,holds,sunk} = flame
        place.setXYZW(count,x,y-.03,z,flame.show ? size*grown : 0)
        trait.setXY(count,flame.seed,Math.max(0,1-out*8))
        bed.setXYZ(count,holds ? size : size*.8,flame.glow,Math.min(1,flame.age*3)*(1-sunk))
        count++
      }
      // Only the brightest few light the field. Taking the next one's share
      // off each keeps the change from one to another out of sight.
      const lit = sky.fires?.value
      if (lit) {
        shown.sort((a,b) => b.shine-a.shine)
        const spare = shown[lit.length]?.shine ?? 0
        lit.forEach((light,i) => {
          const flame = shown[i]
          if (!flame) return light.set(0,-50,0,0)
          const flicker = .84+.1*Math.sin(clock*13+flame.seed*40)+.06*Math.sin(clock*23.7+flame.seed*90)
          light.set(flame.x,flame.y+.3*flame.size,flame.z,Math.max(0,flame.shine-spare)*flicker)
        })
      }
      // With nothing burning, one of no size is still drawn, to stay ready.
      if (!count) { place.setXYZW(0,0,-9,0,0); trait.setXY(0,0,0); bed.setXYZ(0,0,0,0) }
      place.needsUpdate = trait.needsUpdate = bed.needsUpdate = true
      fire.geometry.instanceCount = coals.geometry.instanceCount = glow.geometry.instanceCount = Math.max(1,count)
    }
  }
}
