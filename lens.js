/*
 * Leaning in for a closer look, or back for a wider one. The wheel does it, and
 * so do two fingers. It is only a glance: left alone, the picture goes back to
 * how it was.
 */
const patience = 5

export function lens(surface, {coarse, asleep}) {
  // Further out costs a phone more than it can spare.
  const out = coarse ? .88 : .8, close = 1.45
  let want = 1, now = 1, since = 0
  const by = times => { want = Math.max(out,Math.min(close,want*times)); since = 0 }
  surface.addEventListener('wheel', event => {
    if (asleep()) return
    // The browser would zoom the page, or bounce it.
    event.preventDefault()
    const lines = event.deltaMode ? 18 : 1
    // Two fingers on a trackpad arrive as a wheel too, in much smaller steps.
    const far = event.deltaY*lines*(event.ctrlKey ? .009 : .0014)
    by(Math.exp(-Math.max(-.16,Math.min(.16,far))))
  },{passive:false})
  return {
    by,
    get zoom() { return now },
    update(dt) {
      since += dt
      const home = since > patience
      if (home) want = 1
      now += (want-now)*(1-Math.exp(-(home ? 1.6 : 9)*dt))
      if (Math.abs(want-now) < .0004) now = want
      return now
    }
  }
}
