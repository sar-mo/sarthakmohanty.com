import * as THREE from 'three'
import { near, nearing, nearShader } from '../plants/near.js'
import { skyShader } from './sky.js'
import { inside } from '../drawing/inside.js'
import { glowing } from '../drawing/stencil.js'
import { speckMaterial } from './specks.js'

/*
 * What hangs in the air round whoever stands in it. By day that is pollen and bits of down, which
 * are only there when the sun is on them. After dark it is fireflies, as far as one can see. There
 * is one boxful, and it goes on for ever: what is left behind on one side turns up on the other.
 */
export function motes({scene, sky, coarse}) {
  const count = coarse ? 170 : 340, geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(count*3),3))
  geometry.setAttribute('seed',new THREE.Float32BufferAttribute(Float32Array.from({length:count*4},Math.random),4))
  const time = {value:0}, tall = {value:400}
  const points = new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms:{...sky,...near,time,tall}, ...glowing,
    vertexShader:`
      attribute vec4 seed;
      uniform float time, tall;
      varying vec4 tone;
      ${skyShader}
      ${nearShader}
      void main() {
        float luck = seed.w, own = fract(luck*57.3), dark = smoothstep(.45,.85,night);
        vec3 box = mix(vec3(13.,4.4,13.),vec3(34.,2.1,34.),dark);
        vec3 p = seed.xyz*box;
        // Down goes with the wind; whoever has wings only wanders.
        p.xz += mix(vec2(.94,-.34)*time*(.16+.16*own),.9*vec2(sin(time*.21+luck*60.),cos(time*.17+own*50.)),dark);
        p.y += mix(.25*sin(time*.4+luck*40.)-time*.02,.3*sin(time*.5+luck*40.),dark);
        vec3 from = vec3(lensAt.x,lensAt.w,lensAt.z);
        p.xz = mod(p.xz-from.xz+box.xz*.5,box.xz)-box.xz*.5;
        float edge = 1.-smoothstep(.38,.5,max(abs(p.x),abs(p.z))/box.x);
        p.y = mod(p.y,box.y)+.15;
        edge *= smoothstep(0.,.3,p.y-.15)*(1.-smoothstep(box.y-.3,box.y,p.y-.15));
        p += from;
        vec3 to = p-cameraPosition;
        float far = length(to), sunward = max(0.,dot(to/far,toSun));
        edge *= smoothstep(.45,1.1,far)*(1.-.95*smoothstep(.03,.3,rain))*lensTo.z;
        // A slow breath, and a long dark one after it.
        float t = fract(time*(.085+.05*own)+luck*9.), breath = smoothstep(0.,.16,t)*(1.-smoothstep(.24,.55,t));
        float down = step(.9,own);
        vec3 day = direct*(.12+2.6*pow(sunward,3.)+.55*down)*shadowAt(p)*mix(.3,1.,cloudLight(p));
        vec3 glow = mix(vec3(1.,.62,.16),vec3(.66,.92,.2),step(.35,own))*breath*1.5*step(luck,.62);
        tone = vec4(mix(day,glow,dark)*edge,dark);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        float wide = mix(mix(.013,.034,down),.2,dark)*tall*projectionMatrix[1][1]*.5/gl_Position.w;
        // What would be less than a pixel is a fainter one.
        tone.rgb *= min(1.,wide/1.6);
        gl_PointSize = max(1.6,wide);
      }`,
    fragmentShader:`
      varying vec4 tone;
      void main() {
        float r = length(gl_PointCoord-.5)*2.;
        float speck = 1.-smoothstep(.55,1.,r), lamp = pow(max(0.,1.-r),2.4)*.5+1.-smoothstep(.07,.2,r);
        gl_FragColor = vec4(tone.rgb*mix(speck,lamp,tone.w),1.);
      }`
  }))
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes it, to compare.
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    window.specks = {points,old:points.material,neu:speckMaterial(points.material.uniforms)}
    if (!trial) points.material = window.specks.neu
  }
  points.frustumCulled = points.visible = false
  points.renderOrder = 3
  points.onBeforeRender = renderer => { tall.value = renderer.getRenderTarget()?.height ?? 400 }
  inside.brings(scene,points)
  return {update(dt, now) { time.value = now; points.visible = nearing.on }}
}
