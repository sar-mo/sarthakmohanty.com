import { Fn, abs, materialColor, mix, modelWorldMatrix, normalView, normalViewGeometry, positionGeometry, positionLocal, pow, sin, smoothstep, varying, vec2, vec3, vec4 } from 'three/tsl'
import { instanceMatrix } from '../drawing/nodes.js'
import { live, see } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { lit } from './kit.js'

/* Glass: clear in the middle, and only really there at its edges. */
export function paneNodes(plain) {
  const material = lit(plain)
  material.opacityNode = pow(abs(normalView.z).oneMinus(),1.6).mul(.75).add(.2)
  return material
}
/* The grass of the dunes. */
export function duneNodes(plain, sky, clock) {
  const {cloudMap, gustAt} = skyLight(sky), time = live(clock,'float'), material = lit(plain)
  material.positionNode = Fn(() => {
    const p = positionLocal.toVar()
    // The same slow swells that cross the meadow, off the sea.
    const swell = smoothstep(.35,.75,see(cloudMap,p.xz.mul(.05).sub(vec2(time.mul(.045),time.mul(-.016)))).r)
    const bend = positionGeometry.y.mul(positionGeometry.y).mul(.55)
    return p.add(bend.mul(vec3(.94,-.16,-.34)).mul(swell.mul(.5).add(.12)
      .add(sin(time.mul(2.6).add(p.x.mul(2.1)).add(p.z.mul(1.3))).mul(.07))
      .add(gustAt(p.xz).mul(1.3))))
  })()
  // Shaded where it stands, not where the wind has it.
  material.receivedShadowPositionNode = varying(modelWorldMatrix.mul(instanceMatrix).mul(vec4(positionGeometry,1)).xyz)
  // Lit as a stand of grass, not blade by blade.
  material.normalNode = normalViewGeometry
  return material
}
/* Blown sand. Cloud shadow goes over it exactly as it does over the ground. */
export function driftNodes(plain, sky) {
  const {cloudLight} = skyLight(sky), material = lit(plain)
  material.colorNode = vec4(materialColor.rgb.mul(mix(.68,1.06,cloudLight(varying(positionGeometry)))),1)
  return material
}
