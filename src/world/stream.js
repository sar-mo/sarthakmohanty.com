import * as THREE from 'three'
import { bank, breadth, coastShader, falls, floodShader, heading, level, run, steps, streamShader, waterline } from './terrain.js'
import { off, wake, wakes } from './streambed.js'
import { foam } from './foam.js'
import { skyShader } from './sky.js'
import { brookMaterial } from './brook.js'
import { either } from '../nodes/trial.js'

// The surface is laid on in short strokes that lie along the current and go with it, and
// each is one colour, the way the sea is painted. Small folds run through them.
export const currentShader = `
  // Where the middle of the stroke here is, and its own luck.
  vec3 strokeAt(vec2 p, vec2 size, float drift) {
    float bed = drift > 0. ? runAt(p.x) : 0.;
    vec2 q = vec2(p.x,p.y-bed)/size;
    float row = floor(q.y), slip = fract(sin(row*78.23)*43758.545);
    q.x += slip*9.+drift*(.8+.4*slip);
    float cell = floor(q.x);
    vec2 middle = vec2(cell+.5-slip*9.-drift*(.8+.4*slip),row+.5)*size;
    return vec3(middle.x,middle.y+(drift > 0. ? runAt(middle.x) : 0.),fract(sin(cell*41.3+row*289.1)*45758.5453));
  }
  float foldAt(vec2 p) {
    float across = p.y-runAt(p.x), quick = .8/breadthAt(p.x);
    vec2 q = vec2(p.x*.16+clock*.05,across*.42);
    return textureLod(cloudMap,q,0.).r*.6+textureLod(cloudMap,q*vec2(2.7,2.1)+vec2(clock*.06*min(quick,1.3),.37),0.).r*.4;
  }
  vec2 currentAt(vec2 p) {
    float a = foldAt(p), quick = (1.-smoothstep(.6,2.,breadthAt(p.x)));
    return vec2(foldAt(p+vec2(.09,0.))-a,foldAt(p+vec2(0.,.09))-a)/.09*mix(.1,.3,quick);
  }
`

// A wave that comes in at the mouth does not stop there. It goes on up the stream as a low
// swell with a ragged front, slower and flatter all the way, and dies out in the pond.
const boreShader = `
  uniform vec2 bores[3];
  // How high it stands here, and how near its front this is.
  vec2 boreAt(vec2 way) {
    vec2 sum = vec2(0.);
    for (int i = 0; i < 3; i++) {
      float d = bores[i].x-way.x-.16*way.y*way.y+.1*sin(way.y*3.1+bores[i].x);
      sum.x += bores[i].y*(d > 0. ? exp(-d*1.1) : exp(-d*d*30.));
      sum.y = max(sum.y,bores[i].y*(d > 0. ? exp(-d*5.) : exp(-d*d*90.)));
    }
    return sum;
  }
`

/* The surface of the stream: clear enough to see the pebbles, murkier in the pond, white
   where it drops, and spread thin where it runs out over the sand. */
export function stream(scene, sky, clock, stones, sparks) {
  const position = [], course = [], index = [], rows = 9
  let count = 0
  const steep = x => falls.some(({x:at}) => x > at-.12 && x < at+.3)
  for (let x = -28; x < 52; x += steep(x+.06) ? .05 : .34, count++) {
    const half = breadth(x)+.35, turn = heading(x), l = Math.hypot(1,turn)
    for (let j = 0; j < rows; j++) {
      const side = (j/(rows-1)*2-1)*half
      position.push(x-turn/l*side,level(x),run(x)+side/l)
      course.push(x,side)
    }
    if (count) for (let j = 0; j < rows-1; j++) {
      const a = (count-1)*rows+j, b = a+rows
      index.push(a,a+1,b,a+1,b+1,b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('course',new THREE.Float32BufferAttribute(course,2))
  geometry.setIndex(index)
  const bores = Array.from({length:3}, () => new THREE.Vector2(-99,0))
  const laid = {
    transparent:true,
    // How solid the water looks is also how much of the sky it shows.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor
  }
  const material = new THREE.ShaderMaterial({
    uniforms:{...sky,...foam.uniforms,clock,bores:{value:bores},wakeMap:{value:wakes([...stones,...steps])},...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)}, fog:true, ...laid,
    vertexShader:`
      #include <fog_pars_vertex>
      attribute vec2 course;
      varying vec3 field;
      varying vec2 way;
      ${boreShader}
      void main() {
        way = course;
        field = position+vec3(0.,.1*boreAt(way).x,0.);
        vec4 mvPosition = modelViewMatrix*vec4(field,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform float clock;
      uniform sampler2D wakeMap;
      varying vec3 field;
      varying vec2 way;
      ${skyShader}
      ${coastShader}
      ${floodShader}
      ${streamShader}
      ${currentShader}
      #include <foam>
      ${boreShader}
      const vec2 falls[${falls.length}] = vec2[](${falls.map(f => `vec2(${f.x.toFixed(2)},${f.drop.toFixed(2)})`).join(',')});
      void main() {
        vec2 p = field.xz;
        vec3 stroke = strokeAt(p,vec2(.52,.085),clock*.6);
        float e = bankAt(p), fold = foldAt(mix(p,stroke.xy,.7));
        // Below the last grass it has nothing to hold it in. It fans out and thins, and
        // breaks into threads that wander over the sand, until the sea takes them.
        float fan = 1.-smoothstep(-18.6,-15.2,p.x), out_ = fan > 0. ? smoothstep(.5,2.6,seaward(p)) : 0., wide = breadthAt(p.x);
        float pond = bell(p.x,-11.,2.6);
        float deep = 1.-smoothstep(-.95,.03,e);
        float solid = mix(.2+.36*deep,.3+.52*deep,max(pond,.8*brim))*(1.-smoothstep(-.03,.02,e+.12*(fold-.5)));
        if (fan > 0.) {
          float braid = textureLod(cloudMap,vec2(p.x*.05+clock*.004,way.y/wide*.23+.31),0.).r*.65+fold*.35;
          solid *= mix(1.,.2+.8*smoothstep(.4,.6,braid+.22*(1.-smoothstep(0.,1.,length(vec2(e+wide,0.))))),fan);
          solid *= (1.-.3*fan)*(1.-out_);
        }
        vec3 color = mix(vec3(.17,.19,.1),vec3(.02,.115,.105),deep*mix(.75,1.,pond))*(.8+.4*stroke.z);
        // After rain it carries some of the field away with it.
        color = mix(color,vec3(.17,.13,.075),.55*brim*(.6+.5*fold));
        float lit = shadowAt(field)*mix(.4,1.,cloudLight(field));
        color *= ambient*.9+direct*lit*.6;
        // From here down more and more of it is sea: the same green, in the same light.
        color = mix(color,vec3(.16,.46,.35)*(ambient+direct*lit)*1.2,saltAt(p,clock));
        // It breaks white where it is squeezed, and round whatever stands in it. The white
        // is foam, the same as the sea's, and goes with the water.
        vec2 sunny = normalize(toSun.xz+.001);
        float quick = (1.-smoothstep(.68,.92,wide))*(.45+.45*brim);
        float amount = .75*quick*smoothstep(.5,.72,fold)*(1.-smoothstep(-.25,.02,e));
        float wake = textureLod(wakeMap,vec2((way.x-(${wake.from.toFixed(1)}))/${wake.long.toFixed(1)},way.y/${(wake.wide*2).toFixed(2)}+.5),0.).r;
        amount = max(amount,wake*(.35+.6*smoothstep(.36,.6,fold))*(1.-fan));
        float cords = 0., shade = 0.;
        // Over each step it comes down in cords, and churns where it lands.
        if (p.x > 23. || abs(p.x+6.2) < 2.) for (int i = 0; i < ${falls.length}; i++) {
          float past = way.x-falls[i].x, edge = 1.-smoothstep(.0,.16,e);
          if (past < -1.7 || past > .5) continue;
          float down = smoothstep(-.06,.02,past)*(1.-smoothstep(.15,.34,past));
          vec2 cord = edge*down > .05 ? foamOverStep(way,past,edge*down,falls[i].y,clock) : vec2(0.);
          if (cord.x > cords) { cords = cord.x; shade = cord.y; }
          float churn = smoothstep(.12,-.05,past)*exp(min(0.,past)*2.4);
          amount = max(amount,edge*churn*(.62+.5*falls[i].y)*(.75+.5*textureLod(cloudMap,p*.42+vec2(clock*.09,-clock*.07),0.).r));
          #ifdef HEARTY
          amount = max(amount,edge*smoothstep(.12,-.05,past)*exp(min(0.,past)*1.5)*(.7+.35*falls[i].y)*(.55+.6*fold));
          #endif
          solid = max(solid,down*edge*.8);
        }
        vec2 bore = boreAt(way);
        color *= 1.+.4*(bore.x-1.7*bore.y);
        amount = max(amount,bore.y*(.5+.6*smoothstep(.36,.62,fold))*(1.-smoothstep(-.12,.03,e)));
        vec3 raft = foamOnBrook(vec2(p.x,way.y),amount,clock,sunny);
        color *= 1.-raft.z;
        float white = max(raft.x,cords)*(1.-smoothstep(-.02,.06,e));
        shade = raft.x > cords ? raft.y : shade;
        color = mix(color,mix(vec3(.44,.6,.66),vec3(.88,.92,.88),floor(shade*3.99)/3.)*(ambient*.95+direct*lit*.7),white*.95);
        color += vec3(1.,.4,.12)*fireLight(field)*.12+vec3(1.,.62,.34)*lampLight(field)*.25;
        if (max(solid,white) < .01) discard;
        gl_FragColor = vec4(color,white > .5 ? 1.-out_ : solid);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  foam.wears(material)
  const mesh = new THREE.Mesh(geometry,material)
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes it, to compare.
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    window.brook = {old:material,neu:foam.wears(brookMaterial(laid,material.uniforms,scene))}
    if (!trial) mesh.material = window.brook.neu
  }
  scene.add(mesh)

  // Drops jump from the foot of the big ones while somebody is near enough to see them.
  const big = falls.filter(({x}) => x > 0), middle = big[1]
  const pale = new THREE.Color()
  let due = 0, before = 0, risen = false, next = 0
  const mouth = -17.6, runs = bores.map(() => ({age:99,force:0}))
  // Each wave that gets far enough up the sand sends one in.
  function swell(dt, sea, ripples) {
    const z = run(mouth), edge = sea.wash(z), quick = (edge-before)/dt
    before = edge
    if (edge > .8 && quick > .5 && !risen) {
      risen = true
      bores[next].set(waterline(z)+edge-.3,0)
      runs[next] = {age:0,force:Math.min(1,.35+quick*.28)}
      next = (next+1)%3
    } else if (quick < 0) risen = false
    bores.forEach((bore,i) => {
      const {age,force} = runs[i]
      if (age > 6) { bore.y = 0; return }
      runs[i].age += dt
      bore.x += dt*(.55+1.5*Math.exp(-age*.45))
      bore.y = force*Math.min(1,age*4)*Math.exp(-age*.42)*(1-THREE.MathUtils.smoothstep(age,4.5,6))
      const wide = breadth(bore.x)*.8
      if (bore.y > .05) for (let n = 0; n < 3; n++) { const at = off(bore.x+.1*Math.random(),(n-1+Math.random()*.6-.3)*wide); ripples.push(at.x,at.z,.2,-22*bore.y*dt) }
    })
  }
  return {uniforms:material.uniforms, update(dt, focus, sea, ripples) {
    if (focus.x < -4 && dt > 0) swell(dt,sea,ripples)
    if (Math.abs(focus.x-middle.x) > 12 || Math.abs(focus.z-run(middle.x)) > 12) return
    for (due += dt*46; due > 1; due--) {
      const {x,drop} = big[Math.floor(Math.random()*big.length)], way = x-.05-.18*Math.random(), at = off(way,(Math.random()*2-1)*breadth(x)*.85)
      if (Math.random() > drop*1.3) continue
      pale.copy(sky.direct.value).multiplyScalar(.3).add(sky.ambient.value)
      sparks.droplet(at.x,level(way)+.05,at.z,(Math.random()-.7)*.7,(.6+1.1*Math.random())*(.6+drop),(Math.random()-.2)*.7,pale.clone(),.6,.022+.02*Math.random())
    }
  }}
}

/* Where along the stream things like to stand: just out of the water, and by
   the pond, just in it. */
export function banksides(random, count, from = -14, to = 27) {
  const spots = []
  for (let tries = 0; spots.length < count && tries < count*20; tries++) {
    const x = from+random()*(to-from), side = random() < .5 ? -1 : 1
    const z = run(x)+side*(breadth(x)+random()*.6-.1)*1.06
    spots.push({x,z,side,out:bank(x,z)})
  }
  return spots
}
