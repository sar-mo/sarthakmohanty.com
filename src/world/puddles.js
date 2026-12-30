import * as THREE from 'three'
import { pools } from './terrain.js'
import { pooledMaterial } from './pooled.js'

/* The surface of the puddles, lying over the hollows they stand in: brown and clear at the
   edge, and dark where the bottom is out of sight. The last pass puts the sky on it. */
export function puddleTops(scene, sky, burn, etched) {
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
  const mesh = new THREE.Mesh(shape,pooledMaterial(laid,{...sky,...burn.uniforms,...etched,...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)},scene))
  scene.add(mesh)
}
