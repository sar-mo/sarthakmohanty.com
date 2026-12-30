import * as THREE from 'three'

// The beam may show through the hillside but never through solid objects.
// Solids mark their pixels; the field clears the mark wherever it covers them.
export const solid = {stencilWrite:true, stencilRef:1, stencilZPass:THREE.ReplaceStencilOp}
export const field = {stencilWrite:true, stencilRef:0, stencilZPass:THREE.ReplaceStencilOp}

// How see-through things are laid over the picture. Alpha is where water is marked, so most leave it
// alone. This one covers what is behind it,
export const veiling = {
  transparent:true, depthWrite:false, blending:THREE.CustomBlending,
  blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor
}
// so does this one, where the color has been multiplied by its alpha already,
export const premixed = {...veiling, blendSrc:THREE.OneFactor}
// and this one only adds light.
export const glowing = {...veiling, forceSinglePass:true, blendDst:THREE.OneFactor}
// Fresh water marks itself: how solid it looks is also how much of the sky it shows.
export const lying = {...veiling, depthWrite:true, blendDstAlpha:THREE.OneMinusSrcAlphaFactor}
