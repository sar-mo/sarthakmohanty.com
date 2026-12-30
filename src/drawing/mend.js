/* For changing what three has written. If it writes that another way one day, this says so, and the
   tests take any error on the page for a failure. Left alone, the picture would only be a little wrong. */
export function mend(text, what, by) {
  const mended = text.replace(what,by)
  if (mended === text) console.error(`three writes this another way now: ${what}`)
  return mended
}
