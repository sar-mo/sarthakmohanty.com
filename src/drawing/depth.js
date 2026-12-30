import { Matrix4, WebGPUCoordinateSystem } from 'three'

/*
 * How far away something is goes from -1 to 1 for WebGL, and from 0 to 1 for WebGPU. Everything of
 * ours counts as WebGL does, and the matrix of a camera goes by whoever draws with it.
 */
const other = camera => camera.coordinateSystem === WebGPUCoordinateSystem
const wider = new Matrix4().set(1,0,0,0, 0,1,0,0, 0,0,2,-1, 0,0,0,1), narrower = wider.clone().invert()

/* Has a camera count as the renderer does, before that sees to it by itself. */
export function suit(camera, renderer) {
  if (!renderer.coordinateSystem || camera.coordinateSystem === renderer.coordinateSystem) return
  camera.coordinateSystem = renderer.coordinateSystem
  camera.updateProjectionMatrix()
}
/* From what a camera made of it to our way, and back. */
export const ours = (matrix, camera) => other(camera) ? matrix.premultiply(wider) : matrix
export const theirs = (matrix, camera) => other(camera) ? matrix.premultiply(narrower) : matrix
/* What `project` says, as it is kept in a picture of depths: 0 to 1. */
export const kept = (z, camera) => other(camera) ? z : (z+1)/2
