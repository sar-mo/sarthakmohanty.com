import { basins } from './basins.js'
import { painted } from './clouds.js'
import { lie } from './lie.js'
import { flowing } from './runoff.js'

/*
 * Long sums about the land and the sky, which come out the same on every visit. Yields the name of
 * each and what it is, beginning with what is wanted first. Nothing in here may need the page.
 */
export function* survey() {
  yield* lie()
  yield ['runoff',flowing()]
  yield ['basins',basins()]
  yield* painted()
  yield ['all']
}
