import * as THREE from 'three'
import { near, nearing } from '../plants/near.js'
import { inside } from '../drawing/inside.js'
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
  const points = new THREE.Points(geometry,speckMaterial({...sky,...near,time,tall}))
  points.frustumCulled = points.visible = false
  points.renderOrder = 3
  points.onBeforeRender = renderer => { tall.value = renderer.getRenderTarget()?.height ?? 400 }
  inside.brings(scene,points)
  return {update(dt, now) { time.value = now; points.visible = nearing.on }}
}
