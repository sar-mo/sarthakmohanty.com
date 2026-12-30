/*
 * Trial: the same shaders made of nodes, with `?tsl`. `?tsl=ab` only makes them, to compare.
 * Each file in here is named after the one that has the GLSL. Change both. Grass, plants and water
 * have theirs beside them, and the shared functions are in shading/.
 *
 * Nobody else should have to download them. So whoever still has the GLSL imports nothing that is
 * made of nodes, but finds it in `made`, which is filled before anything is built.
 */
export const asked = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)
/* Whether the page chooses by itself who draws it. To turn it on for everybody, say true for `everybody`. */
const everybody = false
export const itself = (everybody || asked.has('auto')) && !asked.has('webgpu') && !asked.has('tsl')
// WebGPU can draw nothing else.
export const trial = asked.get('tsl') ?? (asked.has('webgpu') || itself ? '' : null)
export const made = {}
export async function nodes() { if (trial !== null) Object.assign(made,await import('./all.js')) }

/* `old`, or what `make` makes in its place. */
export function either(name, old, make) {
  if (trial === null) return old
  const pair = [old,make(old)];
  (window.ported ??= {})[name] = pair
  return pair[trial ? 0 : 1]
}

/* The same for what is done to the whole picture, see drawing/passes.js. With `?tsl=ab` an old one
   is drawn with as long as it is in `passed.off`. */
const passes = new Map(), off = new Set()
if (trial !== null) window.passed = {made:passes,off}
/* The one to draw with in place of `old`. */
export const chosen = old => passes.has(old) && !off.has(old) ? passes.get(old) : old
/* All there are to draw with. */
export const both = olds => trial === 'ab' ? olds.flatMap(old => passes.has(old) ? [old,passes.get(old)] : old) : olds.map(chosen)
/* `make` gives a function that gets the numbers of the old one, and says what comes out at a place in the picture. */
export function instead(old, make) {
  if (trial === null) return
  passes.set(old,make()(old.uniforms))
  if (trial) off.add(old)
}
