import { Fn, abs, attribute, clamp, cos, instanceColor, max, min, mix, positionGeometry, select, sign, sin, vec3, vec4 } from 'three/tsl'
import { instanceMatrix } from '../drawing/nodes.js'
import { lit } from './kit.js'

export function antNodes(plain) {
  const material = lit(plain)
  material.positionNode = Fn(() => {
    const limb = attribute('limb','vec2'), gait = attribute('gait','vec3'), at = positionGeometry, p = at.toVar()
    // Only the load takes the colour of what it came from.
    instanceColor.assign(select(limb.y.lessThan(.5),vec3(1),instanceColor))
    const reach = min(1,abs(at.x).mul(24)).mul(abs(limb.x)).toVar(), swing = sin(gait.x).mul(limb.x)
    p.z.addAssign(reach.mul(swing).mul(.015))
    p.y.addAssign(reach.mul(max(0,cos(gait.x).mul(limb.x))).mul(.011))
    // The feelers are never still, and go up when it wonders about something.
    const feel = select(limb.y.lessThan(-.5),clamp(at.z.negate().sub(.066).mul(22),0,1),0).toVar()
    p.x.addAssign(feel.mul(sign(at.x)).mul(sin(gait.x.mul(.31).add(sign(at.x))).mul(.006).add(gait.z.mul(.012))))
    p.y.addAssign(feel.mul(sin(gait.x.mul(.43).add(at.x.mul(40))).mul(.007).add(gait.z.mul(.034))))
    p.z.addAssign(feel.mul(.02).mul(gait.z))
    return instanceMatrix.mul(vec4(select(limb.y.greaterThan(.5),mix(vec3(0,.022,-.08),p,gait.y),p),1)).xyz
  })()
  return material
}
