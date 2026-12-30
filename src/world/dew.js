import * as THREE from 'three'
import { glowing } from '../drawing/stencil.js'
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
  const points = new THREE.Points(geometry,dewNodes({
    uniforms:{...sky,scale,middle,time,trailMap:{value:trail.map}, wearMap:{value:trail.wear}}, ...glowing
  },box))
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
