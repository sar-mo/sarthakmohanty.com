import * as THREE from 'three'
import { seaward } from '../world/terrain.js'

export const flat = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
export const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
export const clamp = THREE.MathUtils.clamp
// Its own patch. Whatever lies past here is no concern of its.
export const home = 14
// And the beach, down to where its feet get wet.
// The stretch of beach with nothing on it to trip over.
export const open = [-9.5,4.6]
// The stream and what is just across it, and the old garden, are worth the walk.
export const roams = ({x,z}) => Math.hypot(x,z) < home || x < -9 && Math.abs(z) < 13 && seaward(x,z) < 1.1 ||
  Math.abs(x+3) < 11 && z > 0 && z < 19.4 || Math.hypot(x-17,z-6) < 6.5
