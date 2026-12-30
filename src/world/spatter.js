import * as THREE from 'three'
import { either } from '../nodes/trial.js'
import { spatterNodes } from '../nodes/spatter.js'

/*
 * Where a drop comes down. On water it leaves a ring that runs outwards, on land a
 * dark spot that takes a while to dry. All of them in one draw.
 */
const limit = 260
export function spatter(scene) {
  const place = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(THREE.DynamicDrawUsage)
  const flat = new THREE.InstancedBufferGeometry()
  flat.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1, -1,0,1, 1,0,1, 1,0,-1],3))
  flat.setIndex([0,1,2,0,2,3])
  flat.setAttribute('place',place)
  flat.setAttribute('tint',tint)
  flat.instanceCount = 0
  const mesh = new THREE.Mesh(flat,either('spatter',new THREE.ShaderMaterial({transparent:true, depthWrite:false,
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    // Water keeps its place in the reflection mask.
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`attribute vec4 place, tint; varying vec4 color; varying vec2 q;
      void main(){ q = position.xz; color = tint; gl_Position = projectionMatrix*viewMatrix*vec4(place.xyz+position*place.w,1.); }`,
    // A negative alpha is a ring.
    fragmentShader:`varying vec4 color; varying vec2 q;
      void main(){
        float r = length(q), ring = step(color.a,0.);
        float there = mix(step(r,.95),smoothstep(.55,.8,r)*step(r,1.),ring);
        if (there < .02) discard;
        gl_FragColor = vec4(color.rgb,abs(color.a)*there);
        #include <colorspace_fragment>
      }`}),spatterNodes))
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  mesh.visible = false
  scene.add(mesh)
  const marks = []
  return {
    land(x, y, z, size, wet, tone) {
      if (marks.length >= limit) marks.shift()
      marks.push({x,y:y+.015,z,size,wet,tone,age:0,life:wet ? .35+5*size : 3+3*Math.random()})
    },
    update(dt) {
      let count = 0
      for (let i = marks.length-1; i >= 0; i--) {
        const mark = marks[i], t = (mark.age += dt)/mark.life
        if (t >= 1) { marks.splice(i,1); continue }
        const {x,y,z,size,wet,tone} = mark
        place.setXYZW(count,x,y,z,wet ? size*(.8+3.2*Math.sqrt(t)) : size*(1.1-.35*t))
        if (wet) tint.setXYZW(count++,tone.r,tone.g,tone.b,-.4*(1-t))
        else tint.setXYZW(count++,.05,.04,.05,.34*(1-t*t))
      }
      mesh.visible = count > 0
      flat.instanceCount = count
      if (count) place.needsUpdate = tint.needsUpdate = true
    }
  }
}
