import * as THREE from 'three'

/*
 * Some phones answer "shaded" wherever the graphics chip is asked to compare
 * shadow depths, which puts the whole field in the dark. On touch screens the
 * depths are read as plain numbers and compared here instead.
 */
export const byHand = matchMedia('(pointer: coarse)').matches

export const shadowType = byHand ? THREE.BasicShadowMap : THREE.PCFShadowMap

/*
 * A phone makes the shadows every other time. That will do for all that stands about. But he goes
 * along with whoever looks out of his eyes, and his own shadow, half of the time a step behind,
 * would tremble in front of him. This says whether it would in this picture: he has gone on since
 * the last one, and it can be seen, from his head and his feet down to where it ends.
 */
export function trembling(sun) {
  const spot = new THREE.Vector3(), from = new THREE.Vector3(), was = new THREE.Vector3(), look = new THREE.Vector4()
  const falls = eye => {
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
  return eye => {
    const gone = was.distanceTo(spot.setFromMatrixPosition(eye.matrixWorld))
    was.copy(spot)
    return gone > .002 && falls(eye)
  }
}
