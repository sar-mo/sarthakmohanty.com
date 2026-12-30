/*
 * The way in. It is the same field from a step further back, already alive, with
 * a few words in the grass. Coming in is that step: the camera moves up, the
 * name flies to its corner, and the controls are handed over.
 */
const smooth = t => t*t*t*(t*(6*t-15)+10)
const seconds = 1.900

// Roughly how much of the wait each of these is, in percent.
const shares = {code:25, place:20, robot:10, animals:20, paint:25}

export function intro({calm, enter}) {
  const loader = document.querySelector('#loader'), lens = loader.firstElementChild, there = {}
  const page = document.querySelector('#intro')
  const button = page.querySelector('button')
  const name = page.querySelector('b')
  const corner = document.querySelector('header b')
  const {body} = document
  // Straight in for anyone who came for the numbers.
  let away = location.hash === '#debug' ? 1 : 0
  let open = !away
  let ready = false
  let left = away

  // From the middle of a sentence to the top of the page, landing on itself.
  function fly() {
    const from = name.getBoundingClientRect(), to = corner.getBoundingClientRect()
    return name.animate([{transform:'none'},{transform:`translate(${to.x-from.x}px,${to.y-from.y}px) scale(${to.width/from.width},${to.height/from.height})`}],
      {duration:1150,easing:'cubic-bezier(.6,0,.16,1)',fill:'forwards'}).finished.catch(() => {})
  }
  // The head that has been waking goes to where his is, turned and tilted as his is, and is his from there on.
  // He may be on the move already, so it asks every time.
  let landing = null
  function land(dt) {
    const {from, eye} = landing, t = landing.t = Math.min(1,landing.t+dt/1.2), k = smooth(Math.min(1,t/.65)), {x,y,across,down} = eye(), half = from.wide/2
    // With his back to us there is no face to land on, so it only fades.
    const seen = across.x*down.y-across.y*down.x > 0, to = (now, then) => now+((seen ? then/half : now)-now)*k
    lens.style.transform = `matrix(${to(1,across.x)},${to(0,across.y)},${to(0,down.x)},${to(1,down.y)},${(x-from.x)*k},${(y-from.y)*k})`
    lens.style.opacity = 1-smooth(Math.max(0,t-(seen ? .6 : 0))/(seen ? .4 : .3))
    if (t < 1) return
    landing = null
    loader.remove()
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
    /* How much of something there is by now, from 0 to 1. His eye opens by that and nothing else. */
    loaded(what, much = 1) {
      there[what] = Math.max(there[what] ?? 0,much)
      let all = 0
      for (const name in there) all += shares[name]*there[name]
      loader.style.setProperty('--done',(all/100).toFixed(3))
      lens.setAttribute('aria-valuenow',Math.round(all))
    },
    /* There is something to look at now. `eye` says where in the window his eye is, and which way his face goes across and down. */
    ready(eye) {
      if (ready) return
      ready = true
      const box = lens.getBoundingClientRect()
      // Done before anybody saw it, or somebody would rather it did not fly about.
      if (calm.matches || getComputedStyle(loader).opacity < .1) loader.remove()
      else {
        loader.classList.add('leaving')
        setTimeout(() => { loader.lastElementChild.textContent = 'Ready' },300)
        landing = {eye, t:0, from:{x:box.x+box.width/2, y:box.y+box.height/2, wide:box.width}}
      }
      body.classList.remove('loading')
      button.disabled = false
      button.textContent = 'Explore'
    },
    /* It is not coming, so the button stops saying that it is. */
    failed() {
      body.classList.add('failed')
      button.disabled = false
      button.textContent = 'Try again'
      button.addEventListener('click',() => location.reload())
    },
    /* How far in, and where that puts the robot on the screen. */
    update(dt) {
      if (landing) land(dt)
      if (!open) left = Math.min(1,left+dt/seconds)
      away = 1-smooth(left)
      const wide = innerWidth > innerHeight*1.05
      return {away, x:0, y:away*(wide ? .02 : .1), zoom:1-away*.09}
    }
  }
}
