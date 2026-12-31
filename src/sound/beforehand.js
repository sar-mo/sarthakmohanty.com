/*
 * Has the long sounds worked out by a worker, and hands each to `take(name,sides)`. Each would hold up
 * the picture for longer than a frame. Without a worker the page does it by itself, with long pauses.
 */
export function beforehand(rate, take) {
  let some = false
  async function alone() {
    // Whatever a worker managed before it went is good enough.
    if (some) return
    const {worked} = await import('./worked.js')
    for (const one of worked(rate)) {
      take(...one)
      await new Promise(done => setTimeout(done,160))
    }
  }
  const instead = () => alone().catch(error => console.error(error))
  try {
    const worker = new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
    worker.onmessage = ({data}) => { some = true; take(...data) }
    worker.onerror = instead
    worker.postMessage(rate)
  } catch { instead() }
}
