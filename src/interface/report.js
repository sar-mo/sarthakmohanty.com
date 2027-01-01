/*
 * For phones we do not have: `?report` opens the site as always, times itself, and at the end shows
 * what it found, to be sent on by whoever holds the phone. Nothing is sent from here.
 * `&webgl` insists on that, also where there is WebGPU.
 */
const store = sessionStorage, asked = new URLSearchParams(location.search)
// How long the page has been there.
const page = performance.now.bind(performance)
const wait = ms => new Promise(done => setTimeout(done,ms))
// A phone that runs out of memory starts the page over and tells nobody. It is counted here.
const tries = +(store.getItem('report') ?? 0)+1
store.setItem('report',tries)
// Stops of the page longer than a tenth of a second: when they began, and how long they took.
const stops = [], errors = []
let last = page(), timing = true, away = 0
const beat = () => {
  const now = page()
  if (now-last > 100 && !document.hidden) stops.push([last,now-last])
  last = now
  if (timing) setTimeout(beat,8)
}
beat()
// Nothing happens while somebody looks at something else, and that is no stop.
document.addEventListener('visibilitychange',() => { last = page(); away += +document.hidden })
// How often the screen asks for a picture, drawn or not: the ten that came the soonest after each other.
const asks = []
let rate = 0
const ask = now => {
  asks.push(now)
  if (asks.length > 10) rate = Math.max(rate,10000/(now-asks.shift()))
  if (timing) requestAnimationFrame(ask)
}
requestAnimationFrame(ask)
addEventListener('error',event => errors.push(event.message))
addEventListener('unhandledrejection',event => errors.push(String(event.reason)))
const said = console.error
console.error = (...all) => { errors.push(all.map(String).join(' ')); said(...all) }

const seconds = ms => (ms/1000).toFixed(1)+' s'
const listed = (from, to) => {
  const some = stops.filter(([at]) => at >= from && at < to)
  if (!some.length) return 'none'
  const longest = Math.max(...some.map(([,ms]) => ms)), sum = some.reduce((sum, [,ms]) => sum+ms,0)
  const first = some.slice(0,12).map(([at,ms]) => `${(at/1000).toFixed(1)}:${(ms/1000).toFixed(2)}`)
  return `${some.length}, longest ${seconds(longest)}, ${seconds(sum)} in all (${first.join(' ')})`
}

/* How many pictures are really drawn in each second, for that many seconds. */
async function pictures(many) {
  const game = await import('../main.js'), counts = []
  for (let i = 0; i < many; i++) {
    const from = page(), before = game.shown
    await wait(1000)
    // It may have been longer than that.
    counts.push(Math.round((game.shown-before)*1000/(page()-from)))
  }
  return counts
}

function show(lines) {
  const sheet = document.createElement('dialog'), phone = document.createElement('input'), text = document.createElement('pre'), send = document.createElement('button')
  sheet.style.cssText = 'box-sizing:border-box;width:min(94vw,560px);max-height:90vh;overflow:auto;padding:18px;border:0;border-radius:18px;background:#fffdf5;color:#15170f;font:16px/1.4 system-ui;user-select:text;-webkit-user-select:text'
  phone.placeholder = 'Which phone is this? e.g. iPhone 11'
  phone.setAttribute('aria-label','Which phone is this?')
  phone.style.cssText = 'box-sizing:border-box;width:100%;margin:0 0 12px;padding:10px 12px;border:1px solid #15170f55;border-radius:10px;background:#fff;color:inherit;font:16px system-ui'
  text.style.cssText = 'margin:0 0 14px;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 ui-monospace,monospace'
  text.textContent = lines.join('\n')
  send.style.cssText = 'width:100%;padding:13px;border:0;border-radius:12px;background:#39443a;color:#fff9e8;font:600 16px system-ui'
  send.textContent = 'Send this to Sarthak'
  send.onclick = async () => {
    const all = `${phone.value || 'Phone not named'}\n${text.textContent}`
    try {
      if (navigator.share) await navigator.share({text:all})
      else {
        await navigator.clipboard.writeText(all)
        send.textContent = 'Copied. Paste it into a message.'
      }
    } catch (error) { if (error.name !== 'AbortError') send.textContent = 'Please send a screenshot of this' }
  }
  sheet.append(phone,text,send)
  document.body.append(sheet)
  sheet.showModal()
  store.removeItem('report')
}

const about = () => [
  `${/(?:iPhone )?OS ([\d_]+)/.exec(navigator.userAgent)?.[1]?.replaceAll('_','.') ?? '?'} · ${navigator.userAgent}`,
  `Screen ${screen.width} x ${screen.height} at ${devicePixelRatio}, window ${innerWidth} x ${innerHeight}`,
  `WebGPU in this browser: ${navigator.gpu ? 'yes' : 'no'}${asked.has('webgl') ? ', WebGL insisted on' : ''}`
]

/* Whether to go on with opening the site. After three times there is no use in it. */
export function report(drawn) {
  if (tries > 3) {
    timing = false
    show([...about(),'The page had to start over 3 times and never got to the end.'])
    return false
  }
  (async () => {
    const begun = page()
    while (!document.querySelector('canvas') || document.body.classList.contains('loading')) {
      await wait(20)
      if (page()-begun <= 90000) continue
      timing = false
      return show([
        ...about(),
        `Not open after 90 s, stopped at: ${document.querySelector('#intro small')?.textContent}`,
        `Stops: ${listed(0,1e9)}`,
        `Errors: ${errors.slice(0,5).join(' | ') || 'none'}`
      ])
    }
    const open = page()
    await wait(1200)
    document.querySelector('#intro button').click()
    const counts = await pictures(16)
    timing = false
    const paint = performance.getEntriesByType('paint')[0]?.startTime
    const way = performance.getEntriesByType('navigation')[0]
    show([
      ...about(),
      `Drawn by ${drawn()}${store.getItem('lost') ? ', after WebGPU gave up' : ''}`,
      `Page there after ${seconds(way?.responseEnd ?? 0)}, first picture ${paint ? seconds(paint) : '?'}, open ${seconds(open)}`,
      `Stops while loading: ${listed(0,open)}`,
      `Stops afterwards: ${listed(open,1e9)}`,
      `Pictures drawn a second: ${counts.join(' ')}`,
      `The screen asks for up to ${Math.round(rate)} a second`,
      `Left the page: ${away} times`,
      `Started over: ${tries-1} times`,
      `Errors: ${errors.slice(0,5).join(' | ') || 'none'}`
    ])
  })()
  return true
}
