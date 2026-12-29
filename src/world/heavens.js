import * as THREE from 'three'
import { skyShader } from './sky.js'

/*
 * What is overhead, for whoever looks up. From above nobody ever sees it, so it costs
 * nothing until somebody looks through his eyes. It is worked out from the direction alone:
 * a few colours for the hour, clouds with flat faces, far hills, the sun or the moon.
 */
export const heavensShader = `
  uniform vec3 zenith;
  float heap(vec2 q) {
    return textureLod(cloudMap,q*.031+cloudDrift*.8,0.).r*.6+textureLod(cloudMap,q*.083+cloudDrift*1.3+.4,0.).r*.27+textureLod(cloudMap,q*.24+.7,0.).r*.13;
  }
  float starDice(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
  vec3 heavensAt(vec3 ray, vec3 sunlight, vec3 low, float time) {
    float up = max(ray.y,0.), near = max(0.,dot(ray,toSun)), early = max(dusk,dawn);
    vec3 sky = mix(low,zenith,1.-exp(-up*3.4));
    // Toward evening the warmth lies low, and on the side the sun is.
    sky = mix(sky,sunlight*vec3(1.,.72,.6),early*.62*exp(-up*4.5)*(.3+.7*near));
    sky += sunlight*(pow(near,24.)*.09+pow(near,120.)*.3)*(1.-night)*(1.-.8*cover);
    if (night > .05 && up > .02) {
      vec3 cell = floor(ray*46.), off = fract(ray*46.)-.5-.5*(vec3(starDice(cell+1.),starDice(cell+2.),starDice(cell+3.))-.5);
      float luck = starDice(cell);
      float star = step(.93,luck)*(1.-smoothstep(.05,.16+.1*fract(luck*91.),length(off)));
      sky += vec3(.85,.92,1.)*star*night*night*smoothstep(.02,.3,up)*(.55+.45*sin(time*(1.+luck*3.)+luck*90.))*(1.-cover);
    }
    // The sun is a plain disc. So is the moon, but for some of it that is in the shade.
    vec3 side = normalize(cross(toSun,vec3(0.,1.,0.))), over = cross(side,toSun);
    vec2 face = vec2(dot(ray,side),dot(ray,over))/mix(.055,.05,night);
    float disc = near > 0. ? 1.-smoothstep(.94,1.02,length(face)) : 0.;
    float shade = smoothstep(.8,.9,length(face-vec2(.5,.28)));
    sky = mix(sky,mix(sunlight*1.5+.25,vec3(.96,.97,.9)*mix(.24,1.1,shade),night),disc*(1.-.85*cover));
    // Clouds, seen from below: a bright side, a shaded one and one tone between.
    if (ray.y > .015) {
      vec2 q = ray.xz/(ray.y+.16)*5.;
      float here = heap(q), from = .555-.2*cover, thick = here-from;
      float there = smoothstep(0.,.016,thick)*smoothstep(.015,.11,ray.y);
      float toward = heap(q+normalize(toSun.xz)*1.5)-here;
      float tone = clamp(.62-toward*7.-thick*2.4,0.,1.);
      tone = floor(tone*3.99)/3.;
      vec3 dark = mix(zenith,low,.62)*mix(.94,.7,cover), bright = mix(low,sunlight,.45)*mix(1.12,.86,cover)+.05*(1.-night);
      bright = mix(bright,sunlight*vec3(1.05,.8,.72),early*.6);
      sky = mix(sky,mix(dark,bright,tone),there*mix(.94,.8,night));
    }
    // Hills a long way off, inland. To the west there is only sea.
    float round_ = atan(ray.z,ray.x), inland = 1.-smoothstep(1.75,2.5,abs(round_));
    for (int i = 0; i < 2; i++) {
      float k = float(i), tall = inland*(.115-.045*k)*(.45+.35*sin(round_*(2.3+1.9*k)+k*2.+.6)+.3*textureLod(cloudMap,vec2(round_*.11+k*.37,.2),0.).r);
      sky = mix(sky,mix(low,mix(zenith,vec3(.2,.36,.3)*(ambient+direct),.4),.3+.17*k),(1.-smoothstep(-.002,.002,ray.y-tall))*step(.004,tall));
    }
    // It all goes into the haze at the bottom.
    return mix(low,sky,smoothstep(-.01,.05,ray.y));
  }
`

export function heavens(scene, sky, sun) {
  const uniforms = {...sky, sunlight:{value:sun.color}, low:{value:scene.background}, clock:{value:0}, toFar:{value:new THREE.Matrix4()}}
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms, depthTest:false, depthWrite:false,
    vertexShader:`
      varying vec3 far;
      uniform mat4 toFar;
      void main() { gl_Position = vec4(position.xy,1.,1.); far = (toFar*vec4(position.xy,0.,1.)).xyz; }`,
    fragmentShader:`
      varying vec3 far;
      uniform vec3 sunlight, low;
      uniform float clock;
      ${skyShader}
      ${heavensShader}
      void main() { gl_FragColor = vec4(heavensAt(normalize(far),sunlight,low,clock),1.); }`
  }))
  const turned = new THREE.Matrix4()
  mesh.frustumCulled = false
  mesh.renderOrder = -99
  mesh.visible = false
  scene.add(mesh)
  // Only which way whoever is looking is turned matters. Nobody gets any nearer to the sky.
  mesh.onBeforeRender = (_, __, camera) => {
    const {elements:e} = camera.projectionMatrix
    uniforms.toFar.value.set(1/e[0],0,0,0, 0,1/e[5],0,0, 0,0,0,-1, 0,0,0,1).premultiply(turned.extractRotation(camera.matrixWorld))
    mesh.material.uniformsNeedUpdate = true
  }
  return {
    get shown() { return mesh.visible },
    set shown(on) { mesh.visible = on },
    update(time) { uniforms.clock.value = time }
  }
}
