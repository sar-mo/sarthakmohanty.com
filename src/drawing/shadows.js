import * as THREE from 'three'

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

export const shadowLookup = byHand ? `
  uniform highp sampler2D shadowMap;
  ${compare}
  float litBy(vec3 s) { return litAt(shadowMap,s.xy,s.z); }` : `
  uniform highp sampler2DShadow shadowMap;
  float litBy(vec3 s) { return textureLod(shadowMap,s,0.); }`

if (byHand) {
  const chunks = THREE.ShaderChunk
  const hard = /float depth = textureLod\( shadowMap, shadowCoord\.xy, 0\.0 \)\.r;[\s\S]*?shadow = step\( shadowCoord\.z, depth \);\s*#endif/
  chunks.shadowmap_pars_fragment = compare+chunks.shadowmap_pars_fragment.replace(hard,'shadow = litAt(shadowMap,shadowCoord.xy,shadowCoord.z);')
}

// Most of the time his lamp and the light of the laser are out. Nor do they reach far. Three works
// out what they do to every pixel all the same, and that comes to nothing: so it need not.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replaceAll('\t\tRE_Direct( directLight,','\t\tif ( directLight.visible ) RE_Direct( directLight,')

export const shadowType = byHand ? THREE.BasicShadowMap : THREE.PCFShadowMap
