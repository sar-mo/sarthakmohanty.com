import { NodeMaterial } from 'three/webgpu'
import { Fn, bool, normalize, positionGeometry, select, varyingProperty, vec4 } from 'three/tsl'
import { heavens } from '../shading/heavens.js'
import { live, own } from '../shading/read.js'

/* The sky behind everything, for heavens.js. */
export function vaultMaterial(slots) {
  const {heavensAt, rimAt} = heavens(slots), sunlight = live(slots.sunlight,'vec3'), low = live(slots.low,'vec3'), clock = live(slots.clock,'float')
  // The mesh sets it for whoever is looking, just before it is drawn.
  const toFar = own(slots.toFar,'mat4'), far = varyingProperty('vec3','far'), material = new NodeMaterial()
  Object.assign(material,{depthWrite:false,fog:false})
  material.vertexNode = Fn(() => {
    far.assign(toFar.mul(vec4(positionGeometry.xy,0,1)).xyz)
    return vec4(positionGeometry.xy,1,1)
  })()
  material.fragmentNode = Fn(() => {
    // A low sun colors the air on its own side, and less and less of it to either hand.
    const ray = normalize(far).toVar(), color = heavensAt(ray,sunlight,low,clock,bool(false)).toVar()
    // Below the horizon hazed() comes over it as well, and once is enough.
    return vec4(select(ray.y.lessThan(0),color.sub(rimAt(ray)).add(low),color),1)
  })()
  return material
}
