import * as THREE from 'three'
import { bank, breadth, coastShader, floodShader, level, run, steps, streamShader } from './terrain.js'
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

/* The surface of the stream: see-through at the edges, murkier in the middle. */
export function stream(scene, sky, clock) {
  const position = [], index = [], rows = 9
  let count = 0
  for (let x = -22.6; x < 52; x += .34, count++) {
    const half = breadth(x)+.35, turn = .364*Math.cos(x*.28)+.305*Math.cos(x*.61), l = Math.hypot(1,turn)
    for (let j = 0; j < rows; j++) {
      const off = (j/(rows-1)*2-1)*half
      position.push(x-turn/l*off,level(x),run(x)+off/l)
    }
    if (count) for (let j = 0; j < rows-1; j++) {
      const a = (count-1)*rows+j, b = a+rows
      index.push(a,a+1,b,a+1,b+1,b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setIndex(index)
  const material = new THREE.ShaderMaterial({
    uniforms:{...sky,clock,...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)}, fog:true, transparent:true,
    // How solid the water looks is also how much of the sky it shows.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`
      #include <fog_pars_vertex>
      varying vec3 field;
      void main() {
        field = position;
        vec4 mvPosition = modelViewMatrix*vec4(position,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform float clock;
      varying vec3 field;
      ${skyShader}
      ${coastShader}
      ${floodShader}
      ${streamShader}
      ${currentShader}
      const vec3 stones[${steps.length}] = vec3[](${steps.map(s => `vec3(${s.x.toFixed(3)},${s.z.toFixed(3)},${s.r.toFixed(3)})`).join(',')});
      void main() {
        vec2 p = field.xz;
        float e = bankAt(p), fold = foldAt(p);
        float deep = (1.-smoothstep(-.95,.03,e)), sea = smoothstep(-.9,.1,seaward(p));
        float solid = (.3+.52*deep)*(1.-smoothstep(-.07,.05,e+.12*(fold-.5)))*(1.-sea);
        if (solid < .01) discard;
        vec3 color = mix(vec3(.2,.19,.1),vec3(.035,.1,.085),deep);
        // After rain it carries some of the field away with it.
        color = mix(color,vec3(.17,.13,.075),.55*brim*(.6+.5*fold));
        float lit = shadowAt(field)*mix(.4,1.,cloudLight(field));
        color *= ambient*.9+direct*lit*.6;
        // It breaks white only where it is squeezed: round the stones, and
        // where it hurries down to the beach.
        float quick = (1.-smoothstep(.68,.92,breadthAt(p.x)))*(.6+.35*brim)+(1.-smoothstep(-15.2,-13.6,p.x))*smoothstep(-18.6,-16.4,p.x);
        float white = quick*smoothstep(.56,.72,fold)*(1.-smoothstep(-.25,.02,e));
        if (abs(p.x) < 3.) for (int i = 0; i < ${steps.length}; i++) {
          vec2 d = p-stones[i].xy;
          float ring = length(d)-stones[i].z;
          float lee = (1.-smoothstep(-.5,.3,d.x));
          white += smoothstep(.1+.16*lee,0.,ring)*(.2+.5*lee)*smoothstep(.4,.62,fold);
        }
        white = min(white,.75);
        color = mix(color,vec3(.82,.88,.84)*(ambient+direct*lit*.6),white);
        color += vec3(1.,.4,.12)*fireLight(field)*.12+vec3(1.,.62,.34)*lampLight(field)*.25;
        gl_FragColor = vec4(color,max(solid*(1.-.45*white),white*(1.-sea)));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  const mesh = new THREE.Mesh(geometry,material)
  scene.add(mesh)
  return mesh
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
