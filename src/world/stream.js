import * as THREE from 'three'
import { bank, breadth, coastShader, falls, floodShader, heading, level, run, steps, streamShader } from './terrain.js'
import { off, wake, wakes } from './streambed.js'
import { skyShader } from './sky.js'

// Small folds in the surface, drawn out along the current and carried by it.
export const currentShader = `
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

/* The surface of the stream: clear enough to see the pebbles, murkier in the pond, white
   where it drops, and spread thin where it runs out over the sand. */
export function stream(scene, sky, clock, stones, sparks) {
  const position = [], course = [], index = [], rows = 9
  let count = 0
  const steep = x => falls.some(({x:at}) => x > at-.12 && x < at+.3)
  for (let x = -22.6; x < 52; x += steep(x+.06) ? .05 : .34, count++) {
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
  const material = new THREE.ShaderMaterial({
    uniforms:{...sky,clock,wakeMap:{value:wakes([...stones,...steps])},...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)}, fog:true, transparent:true,
    // How solid the water looks is also how much of the sky it shows.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`
      #include <fog_pars_vertex>
      attribute vec2 course;
      varying vec3 field;
      varying vec2 way;
      void main() {
        field = position;
        way = course;
        vec4 mvPosition = modelViewMatrix*vec4(position,1.);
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
      const vec2 falls[${falls.length}] = vec2[](${falls.map(f => `vec2(${f.x.toFixed(2)},${f.drop.toFixed(2)})`).join(',')});
      void main() {
        vec2 p = field.xz;
        float e = bankAt(p), fold = foldAt(p);
        // Below the last grass it has nothing to hold it in. It fans out and thins, and
        // breaks into threads that wander over the sand, until the sea takes them.
        float fan = 1.-smoothstep(-18.6,-15.2,p.x), out_ = fan > 0. ? smoothstep(-2.4,.3,seaward(p)) : 0., wide = breadthAt(p.x);
        float pond = bell(p.x,-11.,2.6);
        float deep = 1.-smoothstep(-.95,.03,e);
        float solid = mix(.2+.36*deep,.3+.52*deep,max(pond,.8*brim))*(1.-smoothstep(-.07,.05,e+.12*(fold-.5)));
        if (fan > 0.) {
          float braid = textureLod(cloudMap,vec2(p.x*.05+clock*.004,way.y/wide*.23+.31),0.).r*.65+fold*.35;
          solid *= mix(1.,.2+.8*smoothstep(.4,.6,braid+.22*(1.-smoothstep(0.,1.,length(vec2(e+wide,0.))))),fan);
          solid *= (1.-.45*fan)*(1.-out_);
        }
        vec3 color = mix(vec3(.2,.19,.1),vec3(.035,.1,.085),deep*mix(.75,1.,pond));
        // Over sand it takes the colour of the sand, and then the green of the shallows.
        color = mix(color,mix(vec3(.3,.25,.15),vec3(.15,.36,.27),out_),fan*.85);
        // After rain it carries some of the field away with it.
        color = mix(color,vec3(.17,.13,.075),.55*brim*(.6+.5*fold));
        float lit = shadowAt(field)*mix(.4,1.,cloudLight(field));
        color *= ambient*.9+direct*lit*.6;
        // It breaks white where it is squeezed, and round whatever stands in it.
        float quick = (1.-smoothstep(.68,.92,wide))*(.45+.45*brim);
        float white = quick*smoothstep(.58,.74,fold)*(1.-smoothstep(-.25,.02,e));
        float wake = textureLod(wakeMap,vec2((way.x-(${wake.from.toFixed(1)}))/${wake.long.toFixed(1)},way.y/${(wake.wide*2).toFixed(2)}+.5),0.).r;
        white += wake*smoothstep(.36,.6,fold+.25*wake)*.75*(1.-fan);
        // Over each step it comes down in cords, and churns where it lands.
        if (p.x > 23. || abs(p.x+6.2) < 2.) for (int i = 0; i < ${falls.length}; i++) {
          float past = way.x-falls[i].x, edge = 1.-smoothstep(.0,.16,e);
          if (past < -1.7 || past > .5) continue;
          float cord = textureLod(cloudMap,vec2(way.y*.55+float(i)*.37,past*.22+clock*.34),0.).r*.6+textureLod(cloudMap,vec2(way.y*1.5+.2,past*.35+clock*.55),0.).r*.4;
          float down = smoothstep(-.06,.02,past)*(1.-smoothstep(.15,.34,past));
          float churn = smoothstep(.12,-.05,past)*exp(min(0.,past)*2.4);
          float boil = textureLod(cloudMap,p*.42+vec2(clock*.09,-clock*.07),0.).r*.55+textureLod(cloudMap,p*.9+vec2(-clock*.12,clock*.1),0.).r*.45;
          white = max(white,edge*down*(.6+.45*smoothstep(.38,.6,cord)));
          white = max(white,edge*churn*smoothstep(.62-.42*churn*(.6+falls[i].y),.86-.3*churn,boil+.1));
          solid = max(solid,down*edge*.8);
        }
        white = min(white,.9);
        color = mix(color,vec3(.82,.88,.84)*(ambient+direct*lit*.6),white);
        color += vec3(1.,.4,.12)*fireLight(field)*.12+vec3(1.,.62,.34)*lampLight(field)*.25;
        if (max(solid,white) < .01) discard;
        gl_FragColor = vec4(color,max(solid*(1.-.45*white),white*(1.-out_)));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  const mesh = new THREE.Mesh(geometry,material)
  scene.add(mesh)

  // Drops jump from the foot of the big ones while somebody is near enough to see them.
  const big = falls.filter(({x}) => x > 0), middle = big[1]
  const pale = new THREE.Color()
  let due = 0
  return {update(dt, focus) {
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
