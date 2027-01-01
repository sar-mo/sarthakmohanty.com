import packedRobot from 'virtual:robot'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { painted } from '../drawing/painted.js'
import { solid, glowing } from '../drawing/stencil.js'

/* The model, packed small if this browser can unpack it. */
async function fetchRobot() {
  const loader = new GLTFLoader()
  if (import.meta.env.PROD && window.DecompressionStream) {
    try {
      const response = await fetch(packedRobot,{signal:AbortSignal.timeout?.(12000)})
      if (response.ok) {
        const data = response.body.pipeThrough(new DecompressionStream('gzip'))
        return await loader.parseAsync(await new Response(data).arrayBuffer(),import.meta.env.BASE_URL)
      }
    } catch { /* Fall back to the original model. */ }
  }
  return loader.loadAsync(import.meta.env.BASE_URL+'robot.glb')
}

/* Him, painted, with the glow around his eye. */
export async function loadRobot() {
  const {scene:robot} = await fetchRobot()
  robot.traverse(part => {
    if (!part.isMesh) return
    part.castShadow = true
    Object.assign(part.material,solid)
    // Preserve the blue-violet paint in direct sunlight and the bright edge rails.
    const colors = {
      'Glacier enamel': 0x9296b7,
      'Porcelain': 0xf1efff,
      'Brushed titanium': 0x686080,
      'Emitter': 0xffad53
    }
    const color = colors[part.material.name]
    if (color) part.material.color.setHex(color)
    if (part.material.name === 'Emitter') part.material.emissiveIntensity = 1.1
  })
  const flare = painted(64,pen => {
    const gradient = pen.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'#ff192c')
    gradient.addColorStop(.3,'#ff1036b0')
    gradient.addColorStop(1,'#ff411000')
    pen.fillStyle = gradient
    pen.fillRect(0,0,64,64)
  })
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: flare, opacity:.78, ...glowing
  }))
  const head = robot.getObjectByName('HeadRig')
  glow.position.set(0,.39,-.85)
  glow.scale.setScalar(1.28)
  head.add(glow)
  return {robot, head}
}
