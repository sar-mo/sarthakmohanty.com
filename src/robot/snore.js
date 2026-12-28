import * as THREE from 'three'
import { glowing } from '../drawing/stencil.js'

const lasts = 3.4

/*
 * Small z's that drift up from its head while it sleeps, one with each breath.
 */
export function snore(scene) {
  // A bold shape with a dark edge, so it reads against grass and leaves.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  const shape = new Path2D('M13 13H51V24L30 40H51V51H13V40L34 24H13Z')
  ctx.lineJoin = 'round'
  ctx.lineWidth = 13
  ctx.strokeStyle = '#403754b0'
  ctx.stroke(shape)
  ctx.fillStyle = '#fff9e8'
  ctx.fill(shape)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const letters = Array.from({length:4}, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map, ...glowing, blendDst:THREE.OneMinusSrcAlphaFactor, depthTest:false}))
    sprite.visible = false
    sprite.renderOrder = 20
    scene.add(sprite)
    return {sprite, age:lasts, from:new THREE.Vector3(), way:1}
  })
  const right = new THREE.Vector3()
  let due = 0
  let next = 0

  return {
    update(dt, head, asleep, camera, night) {
      due = asleep ? due-dt : .5
      if (due < 0) {
        due = 1.15
        const letter = letters[next++%letters.length]
        letter.age = 0
        letter.way = next%2 ? 1 : -1
        head.getWorldPosition(letter.from)
        letter.from.y += .62
      }
      right.setFromMatrixColumn(camera.matrixWorld,0)
      for (const {sprite,from,way,...letter} of letters) {
        if (letter.age >= lasts) { sprite.visible = false; continue }
        const t = letter.age/lasts
        sprite.visible = true
        sprite.position.copy(from).addScaledVector(right,.25+.75*t+way*.07*Math.sin(t*7))
        sprite.position.y += 1.35*t
        sprite.scale.setScalar(.25+.2*t)
        sprite.material.opacity = THREE.MathUtils.smoothstep(t,0,.1)*(1-THREE.MathUtils.smoothstep(t,.65,1))
        sprite.material.color.setScalar(1-.3*night)
      }
      // Once awake, whatever is still in the air goes quickly.
      for (const letter of letters) letter.age += dt*(asleep ? 1 : 3)
    }
  }
}
