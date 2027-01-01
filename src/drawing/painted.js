import * as THREE from 'three'

/* A small picture that `paint` paints, as plain numbers. Handing over a canvas instead would have the page
   in Safari wait until the graphics card is through with all it was given before, for a few pixels. */
export function painted(size, paint) {
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d',{willReadFrequently:true})
  canvas.width = canvas.height = size
  // Textures begin at the bottom.
  pen.setTransform(1,0,0,-1,0,size)
  paint(pen)
  const map = new THREE.DataTexture(new Uint8Array(pen.getImageData(0,0,size,size).data.buffer),size,size)
  Object.assign(map,{magFilter:THREE.LinearFilter,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,needsUpdate:true})
  return map
}
