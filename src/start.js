/*
 * The first thing to run, and small, so that it does so at once: it settles who draws, and sends for
 * that one while all the rest is still on its way. Nobody has to download the other. And it has the land
 * worked out meanwhile.
 */
import { drawn } from './drawing/renderer.js'
import './world/surveyed.js'
const asked = new URLSearchParams(location.search)
const going = !asked.has('report') || (await import('./interface/report.js')).report(drawn)
if (asked.has('cold')) await import('./drawing/cold.js')
// Making the world keeps the page from showing anything for a while. The picture of it goes first, if it is as good as here.
// The same life every time waits for nobody: its clock stands still until it is there.
const scene = document.querySelector('#sight img')
const frame = () => new Promise(requestAnimationFrame)
const shown = () => frame().then(() => new Promise(done => setTimeout(done)))
if (!asked.has('seed')) {
  const there = Promise.resolve(scene?.decode()).catch(() => {}).then(shown)
  const late = new Promise(done => setTimeout(done,120))
  await Promise.race([there,late])
}
// Safari finds out only after the first picture how much of the screen its bars take, and moves what is
// fixed to it even later. Once the world is being made that would have to wait, and all of it hang too low.
const intro = document.querySelector('#intro')
const fits = () => innerHeight < screen.height && Math.abs(intro.getBoundingClientRect().height-innerHeight) < 1
if (/iPhone/.test(navigator.userAgent) && !asked.has('seed')) {
  const from = performance.now()
  while (!fits() && performance.now()-from < 300) await shown()
}
if (going) import('./main.js').catch(error => { self.mend(); throw error })
