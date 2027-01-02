/*
 * The way in. It is the same field from a step further back, already alive, with
 * a few words in the grass. Coming in is that step: the camera moves up, the
 * name flies to its corner, and the controls are handed over.
 */
import { whole } from './camera.js'

const smooth = t => t*t*t*(t*(6*t-15)+10)
const seconds = 1.900

// Roughly how much of the wait each of these is, in percent.
const shares = {code:20, place:20, robot:5, animals:10, paint:45}

export function intro({calm, enter}) {
  // What index.html shows until there is something to see.
  const sight = document.querySelector('#sight'), status = document.querySelector('#intro small'), there = {}
  const page = document.querySelector('#intro')
  const button = page.querySelector('button'), label = button.querySelector('span')
  const name = page.querySelector('b')
  const corner = document.querySelector('header b')
  const {body} = document
  // Straight in for anyone who came for the numbers.
  let away = location.hash === '#debug' ? 1 : 0
  let open = !away
  let ready = false
  let left = away
  // The number runs after what there is by now, so that it never leaps.
  let all = 0, told = parseInt(status.textContent.split(' ').pop())
  status.dataset.counted = true
  function count() {
    if (ready) return
    const was = Math.round(told)
    told += Math.max(0,all-told)*.35
    if (Math.round(told) !== was) sight.told(told)
    setTimeout(count,40)
  }
  count()

  // From the middle of a sentence to the top of the page, landing on itself.
  function fly() {
    const from = name.getBoundingClientRect(), to = corner.getBoundingClientRect()
    return name.animate([{transform:'none'},{transform:`translate(${to.x-from.x}px,${to.y-from.y}px) scale(${to.width/from.width},${to.height/from.height})`}],
      {duration:1150,easing:'cubic-bezier(.6,0,.16,1)',fill:'forwards'}).finished.catch(() => {})
  }
  function go() {
    if (!ready || !open) return
    open = false
    page.inert = true
    body.classList.replace('intro','leaving')
    if (calm.matches) { left = 1; body.classList.remove('leaving') }
    else fly().then(() => body.classList.remove('leaving'))
    enter()
  }
  if (open) page.addEventListener('click',go)
  else body.classList.remove('intro')

  return {
    go,
    /* Still on the doorstep. */
    get open() { return open },
    /* How much of something there is by now, from 0 to 1. The drawing goes by that and nothing else. */
    loaded(what, much = 1) {
      there[what] = Math.max(there[what] ?? 0,much)
      all = Object.entries(there).reduce((sum,[name,part]) => sum+shares[name]*part,0)
    },
    /* There is something to look at now, and it is what the picture shows: he stands as he does there. */
    ready() {
      if (ready) return
      ready = true
      // All of its files are good, so if one ever is not, index.html may see to that again.
      try { sessionStorage.removeItem('mended') } catch {}
      sight.told(100)
      sight.settle()
      sight.classList.add('gone')
      setTimeout(() => sight.remove(),900)
      body.classList.remove('loading')
      label.textContent = 'Explore'
      // Somebody has been waiting to go in. First the drawing is done.
      if (body.classList.contains('asked')) {
        body.classList.remove('asked')
        sight.drawn.then(go)
      }
    },
    /* It is not coming, so the button stops saying that it is. */
    failed() {
      body.classList.add('failed')
      body.classList.remove('asked')
      label.textContent = 'Try again'
      button.addEventListener('click',() => location.reload())
    },
    /* How far in, and where that puts the robot on the screen. */
    update(dt) {
      if (!open) left = Math.min(1,left+dt/seconds)
      away = 1-smooth(left)
      const wide = innerWidth*31 > innerHeight*34 && !whole
      // So much is painted to either side of him, and a very wide window begins close enough to see no more than that.
      const close = whole ? 1 : Math.max(1,6.2*innerWidth/innerHeight/17.87)
      return {away, y:away*(wide ? .02 : .1), zoom:1+away*(.91*close-1)}
    }
  }
}
