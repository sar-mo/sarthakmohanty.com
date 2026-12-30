import * as THREE from 'three'

// The beam may show through the hillside but never through solid objects.
// Solids mark their pixels; the field clears the mark wherever it covers them.
export const solid = {stencilWrite:true, stencilRef:1, stencilZPass:THREE.ReplaceStencilOp}
export const field = {stencilWrite:true, stencilRef:0, stencilZPass:THREE.ReplaceStencilOp}

// Adds light but leaves alpha alone, since that is where puddles are marked.
export const glowing = {
  transparent:true, depthWrite:false, forceSinglePass:true, blending:THREE.CustomBlending,
  blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneFactor,
  blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor
}
