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
if (asked !== null && Number.isFinite(Number(asked))) Math.random = seeded(Number(asked))
