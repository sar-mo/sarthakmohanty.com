/*
 * The way in. It is the same field from a step further back, already alive, with
 * a few words in the grass. Coming in is that step: the camera moves up, the
 * name flies to its corner, and the controls are handed over.
 */
const smooth = t => t*t*t*(t*(6*t-15)+10)
const seconds = 1.900

export function intro({calm, enter}) {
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
  else body.classList.remove('intro','loading')

  return {
    go,
    /* Still on the doorstep. */
    get open() { return open },
    /* There is something to look at now. */
    ready() {
      if (ready) return
      ready = true
      body.classList.remove('loading')
      button.disabled = false
      button.textContent = 'Explore'
    },
    /* It is not coming, so the button stops saying that it is. */
    failed() {
      button.disabled = false
      button.textContent = 'Try again'
      button.addEventListener('click',() => location.reload())
    },
    /* How far in, and where that puts the robot on the screen. */
    update(dt) {
      if (!open) left = Math.min(1,left+dt/seconds)
      away = 1-smooth(left)
      const wide = innerWidth > innerHeight*1.05
      return {away, x:0, y:away*(wide ? .02 : .1), zoom:1-away*.09}
    }
  }
}
