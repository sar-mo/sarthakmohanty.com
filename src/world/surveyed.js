/*
 * What survey.js finds out. A worker does that beside the page, and begins while the rest is still on
 * its way. So nobody has to wait for it, and nothing stops meanwhile.
 */
const known = new Map()
function entry(name) {
  if (!known.has(name)) {
    const one = {}
    one.here = new Promise(done => { one.tell = done })
    known.set(name,one)
  }
  return known.get(name)
}
/* The one of that name, as soon as it is known. The last is 'all'. */
export const surveyed = name => entry(name).here
const hear = ([name,found]) => entry(name).tell(found)

/* Without a worker the page does it by itself, with a pause after each. */
async function alone() {
  const {survey} = await import('./survey.js')
  for (const one of survey()) {
    hear(one)
    if (!document.hidden) await new Promise(done => setTimeout(done))
  }
}
try {
  const worker = new Worker(new URL('./surveyor.js',import.meta.url),{type:'module'})
  const instead = () => alone().catch(error => console.error(error))
  // It may also never say a word.
  const silent = setTimeout(instead,6000)
  worker.onmessage = ({data}) => { clearTimeout(silent); hear(data) }
  worker.onerror = () => { clearTimeout(silent); instead() }
} catch { alone().catch(error => console.error(error)) }
