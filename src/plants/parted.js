import * as THREE from 'three'

/*
 * A photographer parts the grass before taking a picture of somebody small. It is gone
 * from between two points on the ground, `partedWide` metres to either side, and only while
 * that one picture is drawn: nobody ever sees it happen.
 */
export const parted = {partedAlong:{value:new THREE.Vector4()}, partedWide:{value:new THREE.Vector2()}}

export const partedShader = `
  uniform vec4 partedAlong;
  uniform vec2 partedWide;
  // How much is left of whatever is rooted here.
  float partedAt(vec2 p, float wide) {
    if (wide <= 0.) return 1.;
    vec2 along = partedAlong.zw-partedAlong.xy, off = p-partedAlong.xy;
    return smoothstep(wide,wide*1.7,length(off-along*clamp(dot(off,along)/max(1e-6,dot(along,along)),0.,1.)));
  }`
