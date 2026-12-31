import { drawn, long } from './effects.js'
import { wave, waves } from './surf.js'

/* The sounds that take a while to work out, one after the other: [name, [one side, the other]]. */
export function* worked(rate) {
  for (const name of long) yield [name,[drawn(name,rate)]]
  for (const name of waves) yield [name,wave(name)]
}
