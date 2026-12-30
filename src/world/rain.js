import * as THREE from 'three'
import { coastShader, floodShader, grove, height, hillShader, poolShader, tide } from './terrain.js'
import { skyShader } from './sky.js'
import { either } from '../nodes/trial.js'
import { rainNodes } from '../nodes/rain.js'

const box = {x:38, z:44}, high = 9, pace = 27, fall = high/pace, spray = .3
const f = n => n.toFixed(3)

/*
 * The drops. Nobody works out where any of them is: each knows the moment, and from
 * that where it is on its way down, where it will land, and on what: the ground, the
 * water, the crown of the oak or the robot's back. Where one lands is where it splashes.
 */
export function rainfall(scene, sky, clock, gusts, pads, coarse) {
  const amount = coarse ? 2200 : 4600
  const luck = Float32Array.from({length:amount*4},(_,i) => { const s = Math.sin(i*12.9898+4)*43758.5453; return s-Math.floor(s) })
  // The few that come down when it is hardly raining should not all be neighbours.
  for (let i = 0; i < amount; i++) luck[i*4+3] = (i+.5)/amount
  const attribute = new THREE.InstancedBufferAttribute(luck,4)
  const middle = {value:new THREE.Vector3()}, lean = {value:new THREE.Vector2(.2,-.07)}, him = {value:new THREE.Vector4(0,-50,0,0)}
  const uniforms = {...sky, clock, middle, lean, him}
  const base = height(grove.x,grove.z)
  const common = `
    attribute vec4 luck;
    uniform float clock;
    uniform vec3 middle;
    uniform vec2 lean;
    uniform vec4 him;
    ${skyShader}
    ${coastShader}
    ${floodShader}
    ${hillShader}
    ${poolShader}
    const vec4 pads[${pads.length}] = vec4[](${pads.map(([x,y,z,r]) => `vec4(${f(grove.x+x)},${f(base+y+.25)},${f(grove.z+z)},${f(r*.95)})`).join(',')});
    // Where this drop comes down this time round, how long it has been going, and on what
    // it lands: 0 ground, 1 water, 2 leaves, 3 him.
    vec3 land; float gone, onto, duration, speed;
    bool falling(bool landed) {
      if (luck.w > pow(rain,.85)) return false;
      // From his height there is time to follow one all the way down.
      // Keep its speed for the whole flight, even as the shower gathers.
      speed = isOrthographic ? ${f(pace)} : mix(5.6,9.2,fract(luck.x*13.+luck.z*5.));
      duration = isOrthographic ? ${f(fall)} : 15./speed;
      float period = duration+${f(spray)}+.2*luck.y, t = clock/period+luck.z*7., turn = floor(t);
      gone = fract(t)*period;
      // It is either on its way or it has landed, and the other mesh draws the other one.
      if (landed != (gone > duration) || gone > duration+${f(spray)}) return false;
      vec2 throw_ = fract(vec2(luck.x+turn*.7548777,luck.y+turn*.5698403)+fract(luck.z*vec2(17.,31.)));
      vec2 size = vec2(${f(box.x)},${f(box.z)}), corner = middle.xz-size*vec2(.5,.56);
      vec2 p = corner+mod(throw_*size-corner,size);
      float y = hillAt(p), sea = seaward(p);
      onto = 0.;
      if (sea > 0.) { y = max(y,${f(tide)}+flood); onto = 1.; }
      else if (bankAt(p) < 0.) { y = max(y,streamLevelAt(p)); onto = 1.; }
      else if (poolAt(p) < 1.) { y = dipped(p,y); onto = 1.; }
      vec2 off = p-vec2(${f(grove.x)},${f(grove.z)});
      // Some always find a way between the leaves.
      if (dot(off,off) < 36. && fract(luck.x*7.+turn*.37) > .13) for (int i = 0; i < ${pads.length}; i++) {
        vec2 past = p-lean*(pads[i].y-y)-pads[i].xz;
        if (dot(past,past) < pads[i].w*pads[i].w && pads[i].y > y) { y = pads[i].y; onto = 2.; }
      }
      vec2 back = p-lean*(him.y-y)-him.xz;
      if (onto != 2. && dot(back,back) < him.w*him.w && him.y > y) { p -= lean*(him.y-y); y = him.y; onto = 3.; }
      if (onto == 2.) p -= lean*(y-hillAt(p));
      land = vec3(p.x,y,p.y);
      return true;
    }
    // Lit by whatever is about: the sky, the sun if it is through, a fire, his own eye.
    vec3 glow(vec3 p) {
      float open = cloudLight(p);
      vec3 light = ambient*mix(1.25,1.9,night)+direct*open*mix(2.3,.9,cover);
      return light+vec3(1.,.62,.34)*lampLight(p)*2.2+vec3(1.,.45,.14)*fireLight(p)*1.3;
    }
  `
  const over = {
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    // Leaves the alpha channel alone: puddles are marked there.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor
  }
  const n = x => +f(x)
  const nodes = which => old => rainNodes(uniforms,{pads:pads.map(([x,y,z,r]) => [n(grove.x+x),n(base+y+.25),n(grove.z+z),n(r*.95)]),grove:{x:n(grove.x),z:n(grove.z)},box,high,pace,fall:n(fall),spray,tide:n(tide)})[which](old)
  const make = (name, corners, vertexShader, fragmentShader) => {
    const shape = new THREE.InstancedBufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(corners,3))
    shape.setIndex([0,1,2,2,1,3])
    shape.setAttribute('luck',attribute)
    shape.instanceCount = amount
    const mesh = new THREE.Mesh(shape,either(name,new THREE.ShaderMaterial({...over,vertexShader:common+vertexShader,fragmentShader}),nodes(name)))
    mesh.frustumCulled = false
    mesh.renderOrder = 5
    scene.add(mesh)
    return mesh
  }
  const nowhere = 'gl_Position = vec4(2.,2.,2.,1.);'
  const streaks = make('streaks',[-1,0,0, 1,0,0, -1,1,0, 1,1,0],`
    varying vec4 tint;
    varying float along;
    void main() {
      ${nowhere}
      if (!falling(false)) return;
      // A few are nearer and heavier, most are only a glint going by.
      float near = fract(luck.x*13.+luck.z*5.), heavy = smoothstep(.78,1.,near);
      float length_ = mix(.42,.8,near)*(.6+.8*rain)+.4*heavy;
      float up = (duration-gone)*speed;
      if (!isOrthographic) length_ = speed*mix(.027,.055,near)*mix(.72,1.,rain);
      vec3 way = vec3(-lean.x,1.,-lean.y);
      if (isOrthographic) way = normalize(way);
      vec3 p = land+way*(up+position.y*min(length_,(isOrthographic ? ${f(high)} : 15.)-up));
      vec4 seen = viewMatrix*vec4(p,1.);
      // Looking up, parallel drops converge. Set the width across each
      // projected path, even at the edges of a wide view.
      vec3 v = mat3(viewMatrix)*way;
      vec2 run = isOrthographic ? v.xy : v.xy*(-seen.z)+seen.xy*v.z;
      vec2 on = run/max(length(run),.0001);
      float width = mix(.014,.025,heavy);
      if (!isOrthographic) {
        float depth = max(0.,-seen.z);
        width = clamp(width,.002*depth,.003*depth)*(1.-.42*position.y);
      }
      seen.xy += vec2(on.y,-on.x)*position.x*width;
      gl_Position = projectionMatrix*seen;
      along = position.y;
      tint = vec4(glow(p)*mix(.86,1.12,near),mix(.28,.56,near)+.16*heavy);
      if (!isOrthographic) {
        // Sun catches the rain head-on. Farther drops disappear into the haze.
        float glint = max(0.,dot(normalize(p-cameraPosition),toSun));
        tint.rgb += direct*pow(glint,12.)*(1.-cover)*1.4;
        tint.a *= mix(1.,.62,smoothstep(6.,16.,-seen.z))*smoothstep(.18,.7,-seen.z)*(1.-smoothstep(11.,15.,up))*(1.-smoothstep(11.,22.,-seen.z));
      }
    }`,`
    varying vec4 tint;
    varying float along;
    void main() {
      // A bright head and a paler tail, and nothing in between: it is one dab of paint.
      gl_FragColor = vec4(tint.rgb*(along < .3 ? 1.12 : .94),tint.a*(along < .3 ? 1. : along < .72 ? .62 : .3));
      #include <colorspace_fragment>
    }`)
  const splashes = make('splashes',[-1,-.5,0, 1,-.5,0, -1,1,0, 1,1,0],`
    varying vec4 tint;
    varying vec3 at;
    varying float pool;
    void main() {
      ${nowhere}
      if (!falling(true)) return;
      float age = (gone-duration)/${f(spray)};
      float size = (.12+.15*luck.y)*(onto == 1. ? 1.05 : onto == 2. ? .75 : 1.);
      pool = fract(luck.y*7.)+(onto == 1. ? 1. : 0.);
      vec4 seen = viewMatrix*vec4(land+vec3(0.,.03,0.),1.);
      seen.xy += position.xy*size;
      seen.z += .12;
      gl_Position = projectionMatrix*seen;
      at = vec3(position.xy,age);
      tint = vec4(glow(land)*1.08,onto == 0. ? .62 : .8);
    }`,`
    varying vec4 tint;
    varying vec3 at;
    varying float pool;
    void main() {
      float t = at.z, side = abs(at.x), a;
      if (pool > 1.) {
        // A crown opens on the water, and one drop jumps back out of the middle of it.
        float r = length(vec2(at.x,at.y*2.1)), wide = .22+.72*t;
        a = step(abs(r-wide),.17*(1.-.65*t))*step(t,.92)*(at.y > 0. ? .5 : .85);
        // From some of them, that is. It leaves the water and goes back in.
        if (pool > 1.55) a = max(a,step(length(vec2(at.x,(at.y-3.4*t*(1.-t))*.7)),.15));
      } else {
        // Three specks thrown up off the ground, no two the same way or as far.
        a = 0.;
        for (int i = 0; i < 3; i++) {
          float own = fract(pool*(7.3+float(i)*3.1)+float(i)*.37), up = 2.+1.5*own;
          vec2 off = at.xy-vec2((float(i)-1.)*(.12+(.35+.5*own)*t)+.2*(own-.5),up*t*(1.-t));
          a = max(a,step(max(abs(off.x),abs(off.y)),.1+.07*own-.05*t)*step(t,.7+.3*own));
        }
      }
      if (a < .4) discard;
      gl_FragColor = vec4(tint.rgb,tint.a*a*(t < .7 ? 1. : .55));
      #include <colorspace_fragment>
    }`)
  const slant = new THREE.Vector2()
  return {
    meshes:[streaks,splashes], lean:lean.value,
    /* Where he is standing, the top of him, and how broad he is. */
    over(x, y, z, broad) { him.value.set(x,y,z,broad) },
    update(dt, time, focus) {
      middle.value.copy(focus)
      const pushed = gusts.at(focus)
      slant.set(gusts.direction.x,gusts.direction.z).multiplyScalar(.15+.05*Math.sin(time*.43)+.1*sky.rain.value+.5*pushed)
      lean.value.lerp(slant,1-Math.exp(-2*dt))
      streaks.visible = splashes.visible = sky.rain.value > .001
      // The last of them only fall when it is hardest, so there is no need to ask the rest.
      streaks.geometry.instanceCount = splashes.geometry.instanceCount = Math.min(amount,Math.ceil(amount*sky.rain.value**.85))
    }
  }
}

/* Rings on any water, one after another in every hand's breadth of it. xy is which
   way the surface tips, and z is the bright edge of a ring. */
export const dimpleShader = `
  float speck(vec2 p) { return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453); }
  vec3 dimplesAt(vec2 p, float t, float hard) {
    vec3 sum = vec3(0.);
    if (hard < .004) return sum;
    for (int i = 0; i < 2; i++) {
      vec2 q = p/(i == 0 ? .62 : .41)+float(i)*3.7, home = floor(q);
      float beat = t*(i == 0 ? .95 : 1.35)+speck(home)*9., turn = floor(beat), age = fract(beat);
      if (speck(home+turn*1.7) > hard*1.15) continue;
      vec2 off = fract(q)-.5-(vec2(speck(home+turn),speck(home+turn+5.))-.5)*.36;
      float d = length(off), r = .04+.3*age, ring = (d-r)/.05, on = (1.-smoothstep(.55,1.1,abs(ring)))*(1.-age);
      // Lit on the far side, and dark on the near one.
      sum += vec3(off/max(d,.01)*ring*on*1.5,on*(off.y < 0. ? 1.1 : .35));
    }
    return sum;
  }
`
