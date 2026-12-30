import * as THREE from 'three'
import { coastShader, hillShader, poolShader, vergeShader } from './terrain.js'
import { skyShader } from './sky.js'
import { trailShader } from './trail.js'
import { glowing } from '../drawing/stencil.js'
import { either } from '../nodes/trial.js'
import { dewNodes } from '../nodes/dew.js'

const box = 24

/*
 * Drops on the tips of the grass, at first light and after rain. Each catches the sun for a
 * moment as its blade stirs, then hands it on to another. Wherever something
 * has walked they are gone.
 */
export function dew(scene, sky, trail, coarse) {
  const amount = coarse ? 2200 : 4200
  const place = new Float32Array(amount*3), luck = new Float32Array(amount*2)
  for (let i = 0; i < amount; i++) {
    place.set([Math.random()*box,.16+.3*Math.random(),Math.random()*box],i*3)
    luck.set([Math.random(),Math.random()],i*2)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(place,3))
  geometry.setAttribute('luck',new THREE.BufferAttribute(luck,2))
  const scale = {value:36}, middle = {value:new THREE.Vector3()}, time = {value:0}
  const points = new THREE.Points(geometry,either('dew',new THREE.ShaderMaterial({
    uniforms:{...sky,scale,middle,time,trailMap:{value:trail.map}, wearMap:{value:trail.wear}}, ...glowing,
    vertexShader:`
      attribute vec2 luck;
      uniform float scale, time;
      uniform vec3 middle;
      varying vec4 shine;
      ${skyShader}
      ${coastShader}
      ${hillShader}
      ${poolShader}
      ${vergeShader}
      ${trailShader}
      void main() {
        shine = vec4(0.);
        gl_Position = vec4(2.,2.,2.,1.);
        gl_PointSize = 1.;
        // The same drops go round and round with the viewer, out of sight.
        vec2 corner = middle.xz-${box/2}.;
        vec2 p = corner+mod(position.xz-corner,${box}.);
        if (vergeAt(p) < .25 || sandAt(p) > .3 || poolAt(p) < 1.25 || bankAt(p) < .1) return;
        float stir = textureLod(cloudMap,p*.05-vec2(time*.045,-time*.016),0.).r;
        float turn = sin(time*(.5+.7*luck.x)+luck.y*44.+stir*16.);
        float bright = smoothstep(.84,1.,turn)*max(dawn,.9*soaked*(1.-.7*rain)*(1.-.6*cover))*(1.-shakenAt(p));
        vec2 edge = abs(p-middle.xz);
        bright *= smoothstep(${box/2}.,${box/2-3}.,max(edge.x,edge.y));
        if (bright < .02) return;
        vec3 at = vec3(p.x,hillAt(p)+position.y,p.y);
        bright *= mix(.12,1.,shadowAt(at)*cloudLight(at));
        // Low sun goes through some of them, and they turn from red to blue as they swing.
        vec3 through = .5+.5*cos(6.2832*(cos(time*(.5+.7*luck.x)+luck.y*44.+stir*16.)*.7+vec3(.5,.17,.83)));
        shine = vec4(mix(mix(vec3(1.,.8,.68),vec3(.8,.93,1.),luck.x*luck.x),through,step(.72,fract(luck.y*7.))*.95*dawn),bright);
        vec4 seen = viewMatrix*vec4(at,1.);
        seen.z += .25;
        gl_Position = projectionMatrix*seen;
        gl_PointSize = max(3.,(.036+.07*luck.y*luck.y*luck.y*luck.y)*scale*2./(isOrthographic ? 1. : gl_Position.w));
      }`,
    fragmentShader:`
      varying vec4 shine;
      void main() {
        float r = length(gl_PointCoord-.5)*2.;
        float drop = 1.-smoothstep(.3,.45,r), halo = pow(max(0.,1.-r),2.)*.22;
        gl_FragColor = vec4(shine.rgb*(drop*1.15+halo)*shine.w,1.);
      }`
  }),old => dewNodes(old,box)))
  points.frustumCulled = false
  points.renderOrder = 3
  scene.add(points)
  return {
    scale,
    update(now, focus) {
      points.visible = sky.dawn.value > .02 || sky.soaked.value > .05
      time.value = now
      middle.value.copy(focus)
    }
  }
}
