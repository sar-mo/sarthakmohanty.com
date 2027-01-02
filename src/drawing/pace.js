/*
 * Eases the scene's detail down on machines that cannot keep up. Each step is
 * a trial: if frames do not get faster, something else is setting the pace (a
 * battery saver, say), so the detail goes back and stays. One that has kept up for a while
 * gets its detail back, since it may only have been busy or hot. That is a trial as well.
 */
export function pace(apply, slowest) {
  // By the clock, and not by the picture: whoever has the fewest of them needs help the soonest.
  const spell = 1.7
  let level = 0
  // How many spells in a row were slow, or good, and how often it may still get its detail back.
  let slow = 0, good = 0, chances = 2, raised = false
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
        good = 0
        // That was too much for it, so it is not tried again.
        if (raised) chances = 0
        // Anything can be held up for a moment.
        else if (++slow < 2) return
        slow = 0
        if (level === 2) return
        if (!raised) before = now
        raised = false
        // Let the change finish fading in before judging it.
        skip = 5
        level++
        apply(level)
        return
      }
      slow = 0
      raised = false
      if (!level || !chances || now[by] > .9/slowest) return good = 0
      if (++good < 6) return
      good = 0
      chances--
      raised = true
      skip = 5
      apply(--level)
    }
  }
}
