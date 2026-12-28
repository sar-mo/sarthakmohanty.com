/*
 * Eases the scene's detail down on machines that cannot keep up. Each step is
 * a trial: if frames do not get faster, something else is setting the pace (a
 * battery saver, say), so the detail goes back and stays.
 */
export function pace(apply, slowest = 26, steps = 2) {
  const spell = 100
  let level = 0
  let before = 0
  let done = false
  let skip = 60
  let count = 0
  let total = 0
  return {
    get level() { return level },
    frame(seconds) {
      // Ignore loading, and the gap after a hidden tab comes back.
      if (done || skip-- > 0) return
      if (seconds > .25) { skip = 30; count = total = 0; return }
      total += seconds
      if (++count < spell) return
      const mean = total/count
      count = total = 0
      if (before) {
        if (mean > before*.9) {
          done = true
          apply(level = level-1)
          return
        }
        before = 0
      }
      if (mean > 1/slowest) {
        if (level === steps) { done = true; return }
        before = mean
        // Let the change finish fading in before judging it.
        skip = Math.ceil(5/mean)
        apply(++level)
      }
    }
  }
}
