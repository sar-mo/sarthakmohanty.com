import { Fn, If, abs, cameraViewMatrix, dot, float, floor, fract, length, materialColor, materialRoughness, max, mix, normalView, positionWorld, property, sin, smoothstep, vec3, vec4 } from 'three/tsl'
import { nearness } from '../shading/near.js'
import { skyLight } from '../shading/sky.js'
import { lit } from './kit.js'

const dice = p => fract(sin(dot(p,vec3(127.1,311.7,74.7))).mul(43758.545))
// The grain of rock, for whoever stands beside it. In GLSL it is in underfoot.js.
const rockDice = Fn(([at]) => {
  const p = fract(at.mul(vec3(.1031,.103,.0973))).toVar()
  p.addAssign(dot(p,p.yzx.add(33.33)))
  return fract(p.x.add(p.y).mul(p.z))
},{at:'vec3',return:'float'})
const rockGrain = Fn(([p]) => {
  const i = floor(p).toVar(), f = fract(p).toVar(), at = (x, y, z) => rockDice(i.add(vec3(x,y,z)))
  f.assign(f.mul(f).mul(vec3(3).sub(f.mul(2))))
  return mix(mix(mix(at(0,0,0),at(1,0,0),f.x),mix(at(0,1,0),at(1,1,0),f.x),f.y),mix(mix(at(0,0,1),at(1,0,1),f.x),mix(at(0,1,1),at(1,1,1),f.x),f.y),f.z)
},{p:'vec3',return:'float'})

/* `slots` is the sky, and for `grained` what is near as well. */
export function dampNodes(old, slots, {dark = .7, gloss = .4, grained = false} = {}) {
  const {soaked, rain} = skyLight(slots), material = lit(old), wetHere = property('float','wetHere'), at = positionWorld
  const tone = eyes => Fn(() => {
    const color = materialColor.rgb.toVar()
    if (eyes) {
      const close = nearness(slots).closeTo(at,2.5,11).toVar()
      If(close.greaterThan(.01),() => {
        const p = at.add(20).toVar(), rough = rockGrain(p.mul(vec3(5,8,5))).toVar(), speck = rockGrain(p.mul(41)).toVar(), wander = rockGrain(p.mul(7)).toVar()
        const crack = abs(rockGrain(p.mul(vec3(1.5,1.1,1.5)).add(wander.mul(.3))).sub(.5)).toVar()
        const marks = smoothstep(.44,.5,rough).sub(.5).mul(.13).add(smoothstep(.62,.66,rough).sub(.3).mul(.06)).add(smoothstep(.72,.78,speck).mul(.2)).sub(smoothstep(.21,.27,speck).oneMinus().mul(.22)).toVar()
        marks.subAssign(smoothstep(.003,.012,crack).oneMinus().mul(.34).mul(smoothstep(.5,.6,rockGrain(p.mul(.9).add(4)))))
        color.mulAssign(close.mul(marks).add(1))
      })
    }
    const up = dot(cameraViewMatrix.element(1).xyz,normalView).toVar(), wet = float(0).toVar()
    If(soaked.greaterThan(.001),() => {
      // Drops first, each its own dark dab, round whichever way the face is turned, and then all of it.
      const on = at.mul(6).toVar(), cell = floor(on).toVar(), aside = vec3(dice(cell.add(3.1)),dice(cell.add(7.3)),dice(cell.add(5.9))).sub(.5)
      const dab = dice(cell).mul(.65).add(.25).add(smoothstep(.12,.62,length(on.sub(cell).sub(.5).sub(aside.mul(.55)))).mul(.75))
      const slow = sin(at.x.mul(3.1).add(at.y.mul(4.3))).mul(.5).mul(sin(at.z.mul(2.7).sub(at.y.mul(2.1)))).add(.5)
      const spots = mix(dab,slow,max(smoothstep(0,.02,rain).oneMinus(),smoothstep(.45,.8,soaked)))
      wet.assign(smoothstep(0,.25,soaked.mul(up.mul(.3).add(1.2)).sub(spots.mul(.9))).mul(smoothstep(-.4,.5,up).mul(.45).add(.55)))
      color.mulAssign(mix(1,dark,wet))
    })
    wetHere.assign(wet)
    return vec4(color,1)
  })()
  material.roughnessNode = mix(materialRoughness,gloss,wetHere)
  // Made once: new nodes would be a new shader each time he goes in or out of his eyes.
  const above = tone(false), within = grained && tone(true)
  if (grained) material.dress = eyes => { material.colorNode = eyes ? within : above; material.needsUpdate = true }
  material.colorNode = above
  return material
}
