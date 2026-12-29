/*
 * With ?seed=48291 in the address, every roll of the dice comes out the same as
 * last time, so that whatever happened can be made to happen again. Imported
 * before anything else, because the world starts rolling as soon as it loads.
 */
export function seeded(seed) {
  let state = Math.imul(seed,7919) | 0
  return () => {
    state = state+0x6D2B79F5 | 0
    let t = Math.imul(state^state >>> 15,1|state)
    t = t+Math.imul(t^t >>> 7,61|t)^t
    return ((t^t >>> 14) >>> 0)/4294967296
  }
}

const asked = new URLSearchParams(location.search).get('seed')
const fixed = asked !== null && Number.isFinite(Number(asked))
let roll
/* Starts the dice afresh. Things load in whatever order they arrive, and each takes a few
   rolls, so without this whoever rolled next would get what the others happened to leave. */
export function deal(part = 0) { if (fixed) roll = seeded(Number(asked)+part*7717) }
deal()
// Some keep hold of the dice from the start, so these stay the same ones throughout.
if (fixed) Math.random = () => roll()
