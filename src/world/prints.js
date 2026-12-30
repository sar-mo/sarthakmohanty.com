import * as THREE from 'three'
import { height, sand, shade, verge, wet } from './terrain.js'
import { either, made } from '../nodes/trial.js'

/*
 * What his feet leave in wet earth. Soft ground takes the whole foot and keeps it until
 * it has dried, and while there is water about, some of it stands in the print.
 */
const limit = 72, lasts = 150

export function prints(scene, sky, sparks) {
  const shape = new THREE.InstancedBufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1, 1,0,-1, -1,0,1, 1,0,1],3))
  shape.setIndex([0,2,1,1,2,3])
  // Where, which way it points, and when; and how the ground tips there.
  const where = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4), how = new THREE.InstancedBufferAttribute(new Float32Array(limit*4).fill(-999),4)
  shape.setAttribute('where',where)
  shape.setAttribute('how',how)
  shape.instanceCount = limit
  const now = {value:0}
  const mesh = new THREE.Mesh(shape,either('prints',new THREE.ShaderMaterial({
    uniforms:{...sky,now}, transparent:true, depthWrite:false,
    // Twice what is under it times this: a half changes nothing, less is a dent, more a rim.
    blending:THREE.CustomBlending, blendSrc:THREE.DstColorFactor, blendDst:THREE.SrcColorFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`
      attribute vec4 where, how;
      uniform float now, soaked;
      varying vec2 at, turned;
      varying float deep;
      void main() {
        float s = sin(where.w), c = cos(where.w);
        vec2 off = mat2(c,-s,s,c)*position.xz*.19;
        deep = how.w*smoothstep(${lasts}.,${lasts*.55},now-how.z)*smoothstep(.04,.3,soaked);
        at = position.xz;
        turned = vec2(s,c);
        gl_Position = projectionMatrix*viewMatrix*vec4(where.xyz+vec3(off.x,dot(off,how.xy),off.y),1.);
        if (deep < .01) gl_Position = vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      uniform vec3 toSun;
      uniform float brim;
      varying vec2 at, turned;
      varying float deep;
      void main() {
        float edge = max(max(abs(at.x),abs(at.y)),.7*(abs(at.x)+abs(at.y)));
        if (edge > 1.) discard;
        // Pushed up a little all round, and lit on the side that faces the sun.
        vec2 way = at+.0001, sun = vec2(turned.y*toSun.x-turned.x*toSun.z,turned.x*toSun.x+turned.y*toSun.z);
        float rim = step(.74,edge), lit = dot(normalize(way),normalize(sun+.0001));
        float tone = mix(mix(.36,.45,brim),.5+.1*lit,rim);
        gl_FragColor = vec4(vec3(mix(.5,tone,deep)),1.);
      }`
  }),old => made.printNodes(old,lasts)))
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  scene.add(mesh)
  const tone = new THREE.Color()
  const down = [false,false,false,false]
  let next = 0
  return {
    update(dt, feet, heading) {
      now.value += dt
      // On dry ground there are none to be seen.
      mesh.visible = sky.soaked.value > .04
      feet.forEach((foot,i) => {
        const {x,z} = foot, y = height(x,z), up = foot.y-y-.185, was = down[i]
        down[i] = up < (was ? .1 : .03)
        if (was || !down[i] || sky.soaked.value < .22) return
        // Wet grass gives some of it to whoever comes through.
        if (verge(x,z) > .1 && sand(x,z) < .2 && wet(x,z) > 1) for (let n = 0; n < 3; n++) {
          const a = Math.random()*2*Math.PI, k = .4+.7*Math.random()
          sparks.droplet(x+Math.sin(a)*.2,y+.3,z+Math.cos(a)*.2,Math.sin(a)*k,.7+Math.random(),Math.cos(a)*k,tone.copy(sky.direct.value).multiplyScalar(.45).add(sky.ambient.value).clone(),1,.03+.02*Math.random())
        }
        // Only bare earth takes one: not grass, sand, water or a bed of leaves.
        if (verge(x,z) > -.25 || wet(x,z) < 1.05 || sand(x,z) > .2 || shade(x,z) > .4) return
        where.setXYZW(next,x,y+.035,z,heading)
        how.setXYZW(next,(height(x+.2,z)-height(x-.2,z))/.4,(height(x,z+.2)-height(x,z-.2))/.4,now.value,Math.min(1,.45+sky.soaked.value))
        where.needsUpdate = how.needsUpdate = true
        next = (next+1)%limit
      })
    }
  }
}
