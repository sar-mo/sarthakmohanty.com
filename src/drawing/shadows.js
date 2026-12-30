import * as THREE from 'three'
import { mend } from './mend.js'

/*
 * Some phones answer "shaded" wherever the graphics chip is asked to compare
 * shadow depths, which puts the whole field in the dark. On touch screens the
 * depths are read as plain numbers and compared here instead.
 */
export const byHand = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

// The four nearest depths, blended, for the same soft edge as the built-in way.
const compare = `
  #ifndef BY_HAND
  #define BY_HAND
  float litAt(highp sampler2D depths, vec2 at, float z) {
    vec2 size = vec2(textureSize(depths,0)), p = at*size-.5, f = fract(p);
    ivec2 i = ivec2(floor(p)), most = ivec2(size)-1;
    #define NEARER(x,y) step(z,texelFetch(depths,clamp(i+ivec2(x,y),ivec2(0),most),0).r)
    float lit = mix(mix(NEARER(0,0),NEARER(1,0),f.x),mix(NEARER(0,1),NEARER(1,1),f.x),f.y);
    #undef NEARER
    return lit;
  }
  #endif
`

if (byHand) {
  const chunks = THREE.ShaderChunk
  const hard = /float depth = textureLod\( shadowMap, shadowCoord\.xy, 0\.0 \)\.r;[\s\S]*?shadow = step\( shadowCoord\.z, depth \);\s*#endif/
  chunks.shadowmap_pars_fragment = compare+mend(chunks.shadowmap_pars_fragment,hard,'shadow = litAt(shadowMap,shadowCoord.xy,shadowCoord.z);')
}

// Most of the time his lamp and the light of the laser are out. Nor do they reach far. Three works
// out what they do to every pixel all the same, and that comes to nothing: so it need not.
THREE.ShaderChunk.lights_fragment_begin = mend(THREE.ShaderChunk.lights_fragment_begin,/\t\tRE_Direct\( directLight,/g,'\t\tif ( directLight.visible ) RE_Direct( directLight,')

export const shadowType = byHand ? THREE.BasicShadowMap : THREE.PCFShadowMap

/*
 * A phone makes the shadows every other time. That will do for all that stands about. But he goes
 * along with whoever looks out of his eyes, and his own shadow, half of the time a step behind,
 * would tremble in front of him. So in between, the bit of the map round him is made anew, as long
 * as he goes and has his shadow in the picture. WebGPU cannot wipe a bit of it, and makes all of it.
 */
const wide = 1.3
export function patched(renderer, sun) {
  const {shadowMap} = renderer, {shadow} = sun, whole = shadowMap.render, stood = [new THREE.Matrix4(),new THREE.Matrix4()]
  const spot = new THREE.Vector3(), from = new THREE.Vector3(), was = new THREE.Vector3(), look = new THREE.Vector4()
  const part = new THREE.Matrix4(), aside = new THREE.Matrix4(), places = () => [sun.matrixWorld,sun.target.matrixWorld]
  const api = {eye:null}
  /* From his head and from his feet down to where the shadow ends, and a good step to all sides. */
  function falls(eye) {
    from.setFromMatrixPosition(sun.matrixWorld).sub(spot.setFromMatrixPosition(sun.target.matrixWorld)).normalize()
    const {x,y,z} = was, long = 1.8/Math.max(.1,from.y)
    for (let i = 0; i < 12; i++) {
      const t = (i >> 1)/5*long, down = i & 1 ? 1.5 : from.y*t
      look.set(x-from.x*t,y-down,z-from.z*t,1).applyMatrix4(eye.matrixWorldInverse)
      const room = .7, deep = room-look.z, {elements:e} = eye.projectionMatrix
      if (deep > 0 && Math.abs(look.x)*e[0] < deep+room*e[0] && Math.abs(look.y)*e[5] < deep+room*e[5]) return true
    }
    return false
  }
  /* Whether that is so in this picture, and he has gone on since the last one. */
  function stirs(eye) {
    const gone = was.distanceTo(spot.setFromMatrixPosition(eye.matrixWorld))
    was.copy(spot)
    return gone > .002 && falls(eye)
  }
  if (renderer.isWebGPURenderer) return {whole:stirs}
  shadowMap.render = (lights, scene, camera) => {
    const {map, camera:seen, updateMatrices} = shadow, {eye} = api
    if (shadowMap.autoUpdate || !eye || !map) {
      if (shadowMap.autoUpdate) places().forEach((place,i) => stood[i].copy(place))
      if (eye) was.setFromMatrixPosition(eye.matrixWorld)
      return whole.call(shadowMap,lights,scene,camera)
    }
    if (!stirs(eye)) return
    const across = map.width*wide/(seen.right-seen.left), up = map.height*wide/(seen.top-seen.bottom)
    spot.copy(was).setY(was.y-.6).applyMatrix4(shadow.matrix)
    map.scissor.set(Math.floor(spot.x*map.width-across),Math.floor(spot.y*map.height-up),Math.ceil(2*across),Math.ceil(2*up))
    map.scissorTest = true
    // Only what reaches into it has to be drawn.
    part.makeScale(map.width/2/across,map.height/2/up,1).multiply(aside.makeTranslation(1-2*spot.x,1-2*spot.y,0))
    shadow.updateMatrices = light => {
      updateMatrices.call(shadow,light)
      shadow.getFrustum().setFromProjectionMatrix(part.multiply(seen.projectionMatrix).multiply(seen.matrixWorldInverse),seen.coordinateSystem,seen.reversedDepth)
    }
    // The map goes along with him in steps. This has to go where the rest of it was made for.
    const now = places().map((place,i) => { const kept = place.clone(); place.copy(stood[i]); return kept })
    shadowMap.autoUpdate = true
    whole.call(shadowMap,lights,scene,camera)
    shadowMap.autoUpdate = map.scissorTest = false
    delete shadow.updateMatrices
    places().forEach((place,i) => place.copy(now[i]))
  }
  return api
}
