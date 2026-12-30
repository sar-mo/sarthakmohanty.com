import * as THREE from 'three'
import { pools } from './terrain.js'
import { lying } from '../drawing/stencil.js'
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
  const mesh = new THREE.Mesh(shape,pooledMaterial(lying,{...sky,...burn.uniforms,...etched},scene))
  scene.add(mesh)
}
