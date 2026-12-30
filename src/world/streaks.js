import * as THREE from 'three'
import { height } from './terrain.js'
import { streakNodes } from '../nodes/streaks.js'

const strips = 16
const along = 72

/*
 * The wind, drawn the way a brush would: long pale strokes that run with the
 * gust, dip and rise with the ground, and now and then curl right over.
 */
export function streaks(scene, sky, view, random = Math.random) {
  const between = (a,b) => a+random()*(b-a)
  const count = strips*(along+1)*2
  const buffer = size => new THREE.BufferAttribute(new Float32Array(count*size),size).setUsage(THREE.DynamicDrawUsage)
  const position = buffer(3), way = buffer(3), stroke = buffer(4), birth = buffer(2)
  const index = []
  for (let k = 0; k < strips; k++) for (let i = 0; i <= along; i++) for (const side of [0,1]) {
    const n = (k*(along+1)+i)*2+side
    stroke.setXYZW(n,i/along,side*2-1,0,0)
    birth.setXY(n,-99,1)
    if (i < along && !side) index.push(n,n+1,n+2,n+1,n+3,n+2)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',position)
  geometry.setAttribute('way',way)
  geometry.setAttribute('stroke',stroke)
  geometry.setAttribute('birth',birth)
  geometry.setIndex(index)
  const uniforms = {clock:{value:0}, night:sky.night, view:{value:view.clone()}}
  const mesh = new THREE.Mesh(geometry,streakNodes({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    // Leaves the alpha channel alone: puddles are marked there.
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  mesh.visible = false
  scene.add(mesh)

  const path = Array.from({length:along+1}, () => new THREE.Vector3())
  const tangent = new THREE.Vector3()
  let slot = 0
  let due = 0
  let last = -99
  function draw(start, direction, clock) {
    const k = slot++%strips
    const long = between(9,15)
    const curls = random() < .36 ? 1 : 0
    const turn = between(.5,.95)
    const where = between(.42,.66)
    const rise = between(.5,2.6), wave = between(.15,.45), phase = between(0,6), drift = between(-.5,.5)
    // How much of the path goes into the loop itself.
    const loop = curls*2*Math.PI*turn
    const total = long+loop
    path.forEach((point,i) => {
      const d = i/along*total
      const into = THREE.MathUtils.clamp(d-long*where,0,loop)
      const s = d-into
      const a = into/turn
      const x = s+Math.sin(a)*turn
      const y = (1-Math.cos(a))*turn
      const bow = drift*Math.sin(s*.3+phase)+.16*a*curls
      point.set(start.x+direction.x*x-direction.z*bow,0,start.z+direction.z*x+direction.x*bow)
      const floor = height(start.x+direction.x*s,start.z+direction.z*s)
      point.y = floor+rise+y+wave*Math.sin(s*.55+phase)
    })
    const pace = between(9.5,12.5)
    const width = between(.05,.105)
    const window = between(.4,.6)
    path.forEach((point,i) => {
      tangent.subVectors(path[Math.min(along,i+1)],path[Math.max(0,i-1)]).normalize()
      for (const side of [0,1]) {
        const n = (k*(along+1)+i)*2+side
        position.setXYZ(n,point.x,point.y,point.z)
        way.setXYZ(n,tangent.x,tangent.y,tangent.z)
        stroke.setZ(n,width)
        stroke.setW(n,window)
        birth.setXY(n,clock,pace/total)
      }
    })
    for (const attribute of [position,way,stroke,birth]) attribute.needsUpdate = true
    last = clock
  }
  const start = new THREE.Vector3()
  return {
    mesh,
    update(dt, clock, focus, gusts) {
      uniforms.clock.value = clock
      mesh.visible = clock-last < 3.2
      if (!gusts.blowing) { due = 0; return }
      due -= dt
      // Only where the gust is actually blowing, and only while it is strong.
      if (due > 0) return
      due = between(.08,.2)
      const {direction} = gusts
      // They set off with the front, or just behind it.
      const side = between(-8,8), back = gusts.front-focus.dot(direction)+between(-7,.5)
      if (back < -17 || back > 9) return
      start.set(focus.x+direction.x*back-direction.z*side,0,focus.z+direction.z*back+direction.x*side)
      draw(start,direction,clock)
    }
  }
}
