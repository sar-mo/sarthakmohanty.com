import * as THREE from 'three'
import { pools, poolShader } from './terrain.js'
import { skyShader } from './sky.js'
import { burnShader } from './burn.js'
import { pooledMaterial } from './pooled.js'

/* The surface of the puddles, lying over the hollows they stand in: brown and clear at the
   edge, and dark where the bottom is out of sight. The last pass puts the sky on it. */
export function puddleTops(scene, sky, burn) {
  const position = [], index = []
  pools.forEach(({x,z,rx,rz,level},i) => {
    for (const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) position.push(x+a*rx*1.3,level+.008,z+b*rz*1.3)
    index.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3)
  })
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  shape.setIndex(index)
  const laid = {
    transparent:true,
    // As with the stream: how solid it looks is also how much of the sky it shows.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor
  }
  const mesh = new THREE.Mesh(shape,new THREE.ShaderMaterial({
    uniforms:{...sky,...burn.uniforms,...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)}, fog:true, ...laid,
    vertexShader:`
      #include <fog_pars_vertex>
      uniform float brim;
      varying vec3 field;
      void main() {
        field = position+vec3(0.,brim*.035,0.);
        vec4 mvPosition = modelViewMatrix*vec4(field,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec3 field;
      ${burnShader}
      ${skyShader}
      ${poolShader}
      float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      float grain(vec2 p) {
        vec2 a = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      void main() {
        vec2 p = field.xz;
        // The same ragged edge the ground gives it.
        float q = poolAt(p)+.32*(grain(p*2.6)-.5)+.08*(grain(p*9.)-.5)-brim*.3;
        float deep = smoothstep(1.,.42,q), solid = (.2+.66*deep)*(1.-smoothstep(.93,1.,q));
        // Where a shot has boiled it away it is a while coming back.
        vec2 fire = burnAt(p);
        float gone = fire.y*step(0.,fire.x)*smoothstep(0.,.25,fire.x)*(1.-smoothstep(1.8,6.5,fire.x));
        solid *= 1.-smoothstep(.16,.4,gone+.34*(grain(p*3.1)-.5)*step(.01,gone));
        if (solid < .01) discard;
        vec3 color = mix(vec3(.21,.15,.08),vec3(.03,.05,.05),deep);
        color *= ambient*.9+direct*shadowAt(field)*mix(.4,1.,cloudLight(field))*.6;
        color += vec3(1.,.4,.12)*fireLight(field)*.12+vec3(1.,.62,.34)*lampLight(field)*.2;
        gl_FragColor = vec4(color,solid);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  }))
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes it, to compare.
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    window.pooled = {old:mesh.material,neu:pooledMaterial(laid,mesh.material.uniforms,scene)}
    if (!trial) mesh.material = window.pooled.neu
  }
  scene.add(mesh)
}
