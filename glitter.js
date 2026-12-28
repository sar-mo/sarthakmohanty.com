import * as THREE from 'three'
import { coastShader, floodShader, tide } from './terrain.js'
import { shoreShader } from './shore.js'
import { oceanShader } from './ocean.js'
import { skyShader } from './sky.js'
import { glowing } from './stencil.js'

// How far the lights are spread before they repeat: out to sea, and along it.
const box = [27,27]

/*
 * The sun on the water, out of focus. Every light sits on the sea and flares
 * only while that bit of wave is tipped toward the sun, so they gather along
 * the crests and go out again as each one passes. They lie in a path toward
 * the sun, and like anything out of focus they are discs, wider further off.
 */
export function glitter(scene, sky, sea, coarse) {
  const amount = coarse ? 6000 : 11000
  const place = new Float32Array(amount*3), luck = new Float32Array(amount*3)
  for (let i = 0; i < amount; i++) {
    place.set([Math.random()*box[0],0,Math.random()*box[1]],i*3)
    luck.set([Math.random(),Math.random(),Math.random()],i*3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(place,3))
  geometry.setAttribute('luck',new THREE.BufferAttribute(luck,3))
  const scale = {value:36}, middle = {value:new THREE.Vector3()}, lean = {value:.5}
  const points = new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms:{...sky,...sea,scale,middle,lean}, ...glowing,
    // Each covers the water under it, or the blue would turn its fire pink.
    blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`
      attribute vec3 luck;
      uniform float scale, seaTime, lean;
      uniform vec3 middle;
      varying vec4 shine;
      ${skyShader}
      ${coastShader}
      ${floodShader}
      ${shoreShader}
      ${oceanShader}
      float level(vec2 p, float s) { return breakerAt(s,p.y,seaTime).x+swellAt(p).x*.62*smoothstep(1.4,9.,s); }
      void main() {
        shine = vec4(0.);
        gl_Position = vec4(2.,2.,2.,1.);
        gl_PointSize = 1.;
        // The same ones go round and round with the viewer, out of sight.
        vec2 corner = middle.xz-vec2(${box[0]-2}.,${box[1]-7}.);
        vec2 p = corner+mod(position.xz-corner,vec2(${box[0]}.,${box[1]}.));
        float s = seaward(p);
        if (s < .9) return;
        // The path: narrow at the beach, spreading toward the sun.
        // It leans up the screen as well, or a phone would never see it.
        vec2 way = normalize(normalize(toSun.xz)-vec2(0.,lean)), from = p-middle.xz;
        float along = dot(from,way), across = dot(from,vec2(-way.y,way.x))+.9;
        float path = exp(-pow(across/(1.3+.2*max(0.,along)),2.));
        if (path < .03) return;
        float late = smoothstep(.1,.9,dusk);
        const float e = .22;
        float here = level(p,s);
        vec2 slope = vec2(level(p+vec2(e,0.),s-e)-here,level(p+vec2(0.,e),seaward(p+vec2(0.,e)))-here)/e;
        // Small ripples over the swell, too fine for the sea itself to show. They
        // run along the shore, so what catches the light does too.
        float ripple = sin(p.x*2.7+.9*sin(p.y*.55+seaTime*.2)+.35*sin(p.y*1.7)-seaTime*1.5)*.6+sin(p.x*4.3-.8*sin(p.y*.8)+seaTime*.9+1.)*.4;
        float tip = slope.x+.25*slope.y+.2*ripple+(luck.x-.5)*.1;
        float flare = smoothstep(.03,.2,tip)*step(luck.y,.05+.95*path);
        flare *= .6+.4*sin(seaTime*(2.+3.*luck.z)+luck.x*40.);
        flare *= path*mix(.5,1.,cloudLight(vec3(p.x,${tide.toFixed(2)},p.y)))*smoothstep(.9,1.6,s)*mix(.16,1.,late)*(1.-night)*(1.-dawn);
        if (flare < .02) return;
        float far = smoothstep(2.,15.,length(from));
        float wide = mix(.1,.19,far)*(.7+2.1*luck.z*luck.z*luck.z*luck.z*(.4+.6*far))*(.6+.4*flare);
        shine = vec4(flare,luck.x,late,far);
        vec4 at = viewMatrix*vec4(p.x,${tide.toFixed(2)}+flood+here+.03,p.y,1.);
        // Toward the viewer, which moves nothing on screen but clears the water.
        at.z += .6;
        gl_Position = projectionMatrix*at;
        gl_PointSize = max(4.,wide*scale*2.);
      }`,
    fragmentShader:`
      varying vec4 shine;
      void main() {
        float r = length(gl_PointCoord-.5)*2.;
        // An even disc with a slightly brighter rim, the way a lens draws it.
        float disc = (1.-smoothstep(.42,.52,r))*mix(1.,.72+.4*smoothstep(.18,.45,r),shine.w);
        float halo = pow(max(0.,1.-r),2.)*.34;
        vec3 fire = mix(vec3(1.,.17,.02),vec3(1.,.42,.06),smoothstep(.1,.6,shine.x));
        fire = mix(fire,vec3(1.,.7,.34),smoothstep(.55,1.,shine.x)*.8);
        fire = mix(vec3(1.,.96,.86),fire,shine.z);
        float bright = min(1.,shine.x*1.15);
        gl_FragColor = vec4(fire*mix(2.1,1.45,shine.w)*disc+vec3(1.,.27,.05)*halo*shine.z,disc)*bright;
      }`
  }))
  points.frustumCulled = false
  points.renderOrder = 3
  scene.add(points)
  return {
    scale,
    update(focus, {night}, camera) {
      points.visible = focus.x < -4 && night.value < .98
      middle.value.copy(focus)
      lean.value = camera.right < camera.top ? 1.6 : .5
    }
  }
}
