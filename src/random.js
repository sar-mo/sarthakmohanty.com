/* Dice for whatever has to be in the same place on every visit: the same number, the same throws. */
export const diceOf = seed => () => (seed = seed*16807%2147483647)/2147483647
/* Other ones, that show no pattern however many are thrown. */
export const finerDice = seed => () => {
  seed = seed+0x6D2B79F5 | 0
  let t = Math.imul(seed^seed >>> 15,1|seed)
  t = t+Math.imul(t^t >>> 7,61|t)^t
  return ((t^t >>> 14) >>> 0)/4294967296
}

/*
 * With ?seed=48291 in the address, every roll of the dice comes out the same as
 * last time, so that whatever happened can be made to happen again. Imported
 * before anything else, because the world starts rolling as soon as it loads.
 */
const asked = new URLSearchParams(location.search).get('seed')
/* Whether that is so. */
export const fixed = asked !== null && Number.isFinite(Number(asked))
// And until the world shows itself everybody has the same throws, or it would not look like the picture that is
// there before it: the same butterflies in the same places, and the same pebbles on the trail.
const own = Math.random, first = fixed ? Number(asked) : 11
let roll, alike = true
/* Starts the dice afresh. Things load in whatever order they arrive, and each takes a few
   rolls, so without this whoever rolled next would get what the others happened to leave. */
export function deal(part = 0) { if (alike) roll = finerDice(Math.imul(first+part*7717,7919)) }
/* From here on every visit goes its own way. */
export function part() { if (!fixed) { alike = false; roll = own } }
deal()
/* Drawing has dice of its own. Each new shader takes a few rolls for its name, and how many of them there
   are in a picture is up to the computer. */
const others = finerDice(1)
export function apart(act) {
  const kept = roll
  roll = others
  try { act() } finally { roll = kept }
}
// Some keep hold of the dice from the start, so these stay the same ones throughout.
Math.random = () => roll()
