import * as THREE from 'three'
import { bank, breadth, falls, heading, level, run, steps, waterline } from './terrain.js'
import { off, wakes } from './streambed.js'
import { foam } from './foam.js'
import { brookMaterial } from './brook.js'

// The surface is laid on in short strokes that lie along the current and go with it, and
// each is one colour, the way the sea is painted. Small folds run through them.

/* The surface of the stream: clear enough to see the pebbles, murkier in the pond, white
   where it drops, and spread thin where it runs out over the sand. */
export function stream(scene, sky, clock, stones, sparks) {
  const position = [], course = [], index = [], rows = 9
  let count = 0
  const steep = x => falls.some(({x:at}) => x > at-.12 && x < at+.3)
  // Past the edge it goes on up its valley, see beyond.js.
  for (let x = -28; x < 118; x += x > 52 ? 1.7 : steep(x+.06) ? .05 : .34, count++) {
    const half = breadth(x)+.35, turn = heading(x), l = Math.hypot(1,turn)
    for (let j = 0; j < rows; j++) {
      const side = (j/(rows-1)*2-1)*half
      position.push(x-turn/l*side,level(x),run(x)+side/l)
      course.push(x,side)
    }
    if (count) for (let j = 0; j < rows-1; j++) {
      const a = (count-1)*rows+j, b = a+rows
      index.push(a,a+1,b,a+1,b+1,b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('course',new THREE.Float32BufferAttribute(course,2))
  geometry.setIndex(index)
  const bores = Array.from({length:3}, () => new THREE.Vector2(-99,0))
  const laid = {
    transparent:true,
    // How solid the water looks is also how much of the sky it shows.
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor
  }
  const uniforms = {...sky,...foam.uniforms,clock,bores:{value:bores},wakeMap:{value:wakes([...stones,...steps])},...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)}
  const mesh = new THREE.Mesh(geometry,foam.wears(brookMaterial(laid,uniforms,scene)))
  scene.add(mesh)

  // Drops jump from the foot of the big ones while somebody is near enough to see them.
  const big = falls.filter(({x}) => x > 0), middle = big[1]
  const pale = new THREE.Color()
  let due = 0, before = 0, risen = false, next = 0
  const mouth = -17.6, runs = bores.map(() => ({age:99,force:0}))
  // Each wave that gets far enough up the sand sends one in.
  function swell(dt, sea, ripples) {
    const z = run(mouth), edge = sea.wash(z), quick = (edge-before)/dt
    before = edge
    if (edge > .8 && quick > .5 && !risen) {
      risen = true
      bores[next].set(waterline(z)+edge-.3,0)
      runs[next] = {age:0,force:Math.min(1,.35+quick*.28)}
      next = (next+1)%3
    } else if (quick < 0) risen = false
    bores.forEach((bore,i) => {
      const {age,force} = runs[i]
      if (age > 6) { bore.y = 0; return }
      runs[i].age += dt
      bore.x += dt*(.55+1.5*Math.exp(-age*.45))
      bore.y = force*Math.min(1,age*4)*Math.exp(-age*.42)*(1-THREE.MathUtils.smoothstep(age,4.5,6))
      const wide = breadth(bore.x)*.8
      if (bore.y > .05) for (let n = 0; n < 3; n++) { const at = off(bore.x+.1*Math.random(),(n-1+Math.random()*.6-.3)*wide); ripples.push(at.x,at.z,.2,-22*bore.y*dt) }
    })
  }
  return {uniforms, update(dt, focus, sea, ripples) {
    if (focus.x < -4 && dt > 0) swell(dt,sea,ripples)
    if (Math.abs(focus.x-middle.x) > 12 || Math.abs(focus.z-run(middle.x)) > 12) return
    for (due += dt*46; due > 1; due--) {
      const {x,drop} = big[Math.floor(Math.random()*big.length)], way = x-.05-.18*Math.random(), at = off(way,(Math.random()*2-1)*breadth(x)*.85)
      if (Math.random() > drop*1.3) continue
      pale.copy(sky.direct.value).multiplyScalar(.3).add(sky.ambient.value)
      sparks.droplet(at.x,level(way)+.05,at.z,(Math.random()-.7)*.7,(.6+1.1*Math.random())*(.6+drop),(Math.random()-.2)*.7,pale.clone(),.6,.022+.02*Math.random())
    }
  }}
}

/* Where along the stream things like to stand: just out of the water, and by
   the pond, just in it. */
export function banksides(random, count, from = -14, to = 27) {
  const spots = []
  for (let tries = 0; spots.length < count && tries < count*20; tries++) {
    const x = from+random()*(to-from), side = random() < .5 ? -1 : 1
    const z = run(x)+side*(breadth(x)+random()*.6-.1)*1.06
    spots.push({x,z,side,out:bank(x,z)})
  }
  return spots
}
