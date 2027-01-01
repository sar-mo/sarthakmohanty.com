/*
 * Eases the scene's detail down on machines that cannot keep up. Each step is
 * a trial: if frames do not get faster, something else is setting the pace (a
 * battery saver, say), so the detail goes back and stays.
 */
export function pace(apply, slowest) {
  // By the clock, and not by the picture: whoever has the fewest of them needs help the soonest.
  const spell = 1.7
  let level = 0
  let before = null
  let done = false
  let skip = 1
  let total = 0
  let times = []
  // While things are still coming in, single pictures are held up, and that says nothing about the machine.
  // The one in the middle does: if that is slow, most of them are.
  const typical = () => {
    const mean = total/times.length, middle = times.sort((a,b) => a-b)[times.length >> 1]
    total = 0
    times = []
    return {mean,middle}
  }
  return {
    get level() { return level },
    /* `coming` says whether something is still on its way. */
    frame(seconds, coming) {
      // Ignore loading, and the gap after a hidden tab comes back.
      if (done) return
      skip -= Math.min(seconds,.25)
      if (skip > 0) return
      if (seconds > .25) { skip = .5; total = 0; times = []; return }
      times.push(seconds)
      total += seconds
      if (total < spell) return
      const now = typical(), by = coming ? 'middle' : 'mean'
      if (before) {
        if (now[by] > before[by]*.9) {
          done = true
          level--
          apply(level)
          return
        }
        before = null
      }
      if (now[by] > 1/slowest) {
        if (level === 2) { done = true; return }
        before = now
        // Let the change finish fading in before judging it.
        skip = 5
        level++
        apply(level)
      }
    }
  }
}
