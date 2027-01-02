import { keep, recall } from '../keep.js'
import { across, down } from '../drawing/portrait.js'
import { path, pond, run } from '../world/terrain.js'
import { webSpan } from '../plants/plot.js'
import { written } from './hand.js'
import { map, onMap, page as paper } from './paper.js'

/*
 * The field book is a single page: a map of the meadow, and all around it a place for a
 * photograph of each kind. Until there is one its outline is pencilled in, there and on the map,
 * where it might be. One of a kind is enough. Whoever is in the book is left in peace.
 */
// How each is called, and its outline, for as long as there is no picture of it.
export const pages = {
  rabbit:['Rabbit','M14 40l-4-7 2-8 8-6 7 1 3-5-5-11 2-2 5 5 2 7 2-9 3 0 0 10 3 5-1 5-5 3 1 6 4 4 0 2-9 0-3-3-5 3z'],
  bird:['Songbird','M4 33l12-7 5-9 8-5 7 1 3 4 6 2-6 2-1 8-7 7-6 2-1 5 3 0 0 2-7 0 1-7-6-2-10 1z'],
  bee:['Bee','M22 14l-5-8 1-1 6 7 2 0 5-5 1 1-4 6 3 4 10-3 5 4-2 6-7 2-6-1 1 6-2 6-4 5-3 3-3-3-4-5-2-6 1-6-6 1-7-2-2-6 5-4 10 3z'],
  butterfly:['Butterfly','M23 20l-3-8 1-1 3 7 3-7 1 1-3 8 7-7 9-2 2 5-3 9-8 4 5 5-2 6-6 1-5-9-5 9-6-1-2-6 5-5-8-4-3-9 2-5 9 2z'],
  dragonfly:['Dragonfly','M22 12l0-4 2-2 2 2 0 4 1 3 15-6 4 2-2 4-15 4 14 4 2 3-4 2-14-6-2 4 0 16-1 4-1-4 0-16-2-4-14 6-4-2 2-3 14-4-15-4-2-4 4-2 15 6z'],
  duck:['Duck','M5 26l7 2 11-3 4-5-2-6 3-6 7-1 4 4 6 3-6 2-2 3 2 8-3 8-7 4-13 0-7-4z'],
  duckling:['Duckling','M10 29l5 0 6-3 1-4-2-5 3-6 7-1 5 4 5 2-5 3-3 4 2 6-3 6-5 3 0 3 3 1-6 0 0-4-5 0 0 3 3 1-6 0 0-4-4-4z'],
  gull:['Gull','M2 17l10-5 8 3 5 8 5-10 9-5 7 2-8 4-5 10-4 6 7 3-6 1-6 3-8-1-8 4 3-6-2-7-6-7z'],
  crab:['Crab','M15 24l-6-3-3-7 3-6 2 5 3-3 1 6-2 3 5 3 4-1-1-5 3 0 1 5 1-5 3 0-1 5 4 1 5-3-2-3 1-6 3 3 2-5 3 6-3 7-6 3 1 4 6 3 0 5-3-3-5-1 2 6-5-4-5 2-7 0-5-2-5 4 2-6-5 1-3 3 0-5 6-3z'],
  ladybird:['Ladybug','M20 12l-5-6 1-1 6 5 4 0 6-5 1 1-5 6 3 4 5 1 4-3 1 1-5 5 1 5 6 1 0 2-6 0-2 6 4 5-1 1-5-4-5 4-4 1-4-1-5-4-5 4-1-1 4-5-2-6-6 0 0-2 6-1 1-5-5-5 1-1 4 3 5-1z'],
  ant:['Ant','M20 9l-6-5 1-1 8 6 2 0 8-6 1 1-6 5 1 5-3 3 9-5 5 5-2 0-4-3-7 5 10 2 4 7-2 0-3-5-9-2 4 4 1 8-3 7-3 3-3 0-3-3-3-7 1-8 4-4-9 2-3 5-2 0 4-7 10-2-7-5-4 3-2 0 5-5 9 5-3-3z'],
  pillbug:['Pill bug','M5 34l0-7 4-7 7-5 8-2 9 2 7 5 3 7 1 6 3 3-1 1-5-2-2 4-1 0-1-4-4 0-1 4-1 0-1-4-4 0-1 4-1 0-1-4-4 0-1 4-1 0-1-4-4 0-2 4-1 0 0-4z'],
  worm:['Worm','M5 38l3-9 6-5 6 2 4 7 4 1 3-5 1-9 5-6 6 1 2 5-4-1-3 3 0 9-5 8-8 2-6-4-4-7-3 1-2 7z'],
  firefly:['Firefly','M21 15l-5-8 2-1 5 8 2 0 5-8 2 1-5 8 2 4 9 2 5 7-3 4-8-2-4-5 0 7-2 0 0 7-4 3-4-3 0-7-2 0 0-7-4 5-8 2-3-4 5-7 9-2z'],
  spider:['Spider','M20 19l1-4 3-1 3 1 1 4 6-7 5 3 3 6-2 0-3-4-3-1-5 6 8-2 5 8-2 0-4-5-5 1 5 5 1 9-2 0-1-8-4-3-1 5-5 3-5-3-1-5-4 3-1 8-2 0 1-9 5-5-5-1-4 5-2 0 5-8 8 2-5-6-3 1-3 4-2 0 3-6 5-3z'],
  // It is one of these until it is not.
  chick:['Chick','M24 6l7 6 5 11 0 9-5 7-7 3-7-3-5-7 0-9 5-11z']
}

// Row by row, near where they live. Sixteen fill it: five above the map, five below it and three on either side.
const around = ['gull','butterfly','ladybird','firefly','bird','crab','chick','bee','spider','ant','rabbit','duck','duckling','dragonfly','pillbug','worm']
const homes = {
  rabbit:[21,2.8], bird:[10.2,-3.2], chick:[5.4,1], bee:[-14.4,5], butterfly:[-6.5,0], dragonfly:[4.6,run(4.6)], duck:[pond.x-1.2,pond.z], duckling:[pond.x+1.8,pond.z+.6], gull:[-24.5,0], crab:[-18.6,5.5],
  ladybird:[-8,-8], ant:[path(3),3], pillbug:[path(-1.5)+1.4,-1.8], worm:[path(10.9)+1.6,10.9], firefly:[4,-9.5], spider:[(webSpan[0].x+webSpan[1].x)/2,webSpan[0].z]
}
// Pixels in a print to one of the photograph, so that they are even at any size.
const coarse = 3

export function book({calm}) {
  const button = document.querySelector('#album'), sheet = document.querySelector('#book'), page = sheet.querySelector('.page'), held = sheet.querySelector('.held')
  // Earlier books had other prints in them.
  for (const old of ['spotted','prints']) if (recall(old)) keep(old,undefined)
  // And then all of them were kept as one.
  const together = recall('fieldbook',{})
  const found = {}, shots = {}
  keep('fieldbook',undefined)
  for (const kind in together) keep('photo.'+kind,together[kind])
  // For a while some were stored before there was anything on them.
  for (const kind in pages) {
    const shot = recall('photo.'+kind)
    if (shot?.print?.length > 2000) found[kind] = shot
  }
  const make = (name, look = '', inside = '') => Object.assign(document.createElement(name),{className:look,innerHTML:inside})
  let wide = 0, tall = 0, latest = null, blank = null, chart = null

  /* ---- What is on it ---- */
  function photograph(kind) {
    const made = make('canvas')
    made.width = across*coarse
    made.height = down*coarse
    const pen = made.getContext('2d')
    const draw = image => {
      pen.imageSmoothingEnabled = false
      pen.drawImage(image,0,0,made.width,made.height)
    }
    shots[kind] ??= new Promise((done, failed) => {
      const image = new Image()
      image.onload = () => done(image)
      image.onerror = failed
      image.src = found[kind].print
    })
    shots[kind].then(draw,() => {})
    return made
  }
  function print(kind) {
    const made = make('button','print')
    made.type = 'button'
    made.setAttribute('aria-label',`${pages[kind][0]}, look closer`)
    made.append(photograph(kind),make('i'),make('i'),make('i'),make('i'))
    made.addEventListener('click',() => hold(kind,made))
    return made
  }
  const sketch = kind => {
    const line = pages[kind][1]
    return `<svg viewBox="0 0 64 48" aria-hidden="true"><g transform="translate(8.5 1)"><clipPath id="in-${kind}"><path d="${line}"/></clipPath>
      <path class="hatch" clip-path="url(#in-${kind})" d="${Array.from({length:19},(_,i) => `M${i*5-34+i%3*.4} 50l${32+i%2} -${52-i%4}`).join('')}"/>
      <path d="${line}"/><path d="${line}" transform="rotate(1.3 24 24) translate(.3 -.2)" opacity=".5"/></g><path class="corners" d="M.7 5V.7H6M58 .7h5.3V5M63.3 43v4.3H58M6 47.3H.7V43"/></svg>`
  }
  function slot(kind, i) {
    const made = make('div','slot')
    made.dataset.kind = kind
    made.style.setProperty('--turn',`${[-1.7,1.3,-1.1,2,-.8][i*2%5]}deg`)
    if (found[kind]) made.append(print(kind))
    else {
      const gap = make('button','gap',sketch(kind))
      gap.type = 'button'
      gap.setAttribute('aria-label',`${pages[kind][0]}, no photograph yet. Where might it be?`)
      gap.addEventListener('click',() => show(kind))
      made.append(gap)
    }
    made.append(make('span','name',written(pages[kind][0])))
    return made
  }
  // Who lives where, and where those in the book were met.
  function marks(wide, tall) {
    const spots = around.map(kind => {
      const [x,z] = found[kind] ? [found[kind].x,found[kind].z] : homes[kind]
      const {u,v} = onMap(x,z,tall/wide)
      return {kind, x:Math.max(.05,Math.min(.95,u)), y:Math.max(.08,Math.min(.92,v))}
    })
    // They would sit on top of each other at the pond.
    for (let turn = 0; turn < 30; turn++) for (const a of spots) for (const b of spots) {
      const dx = b.x-a.x || .001, dy = (b.y-a.y)*tall/wide, d = Math.hypot(dx,dy)
      if (a === b || d > .075) continue
      const push = (.075-d)/d*.5
      a.x -= dx*push; b.x += dx*push; a.y -= dy*push*wide/tall; b.y += dy*push*wide/tall
    }
    return spots.map(({kind, x, y}) => {
      const made = make('button',found[kind] ? 'mark' : 'mark missing',`<svg viewBox="-3 -3 54 54" aria-hidden="true"><path d="${pages[kind][1]}"/></svg>`)
      made.type = 'button'
      made.dataset.kind = kind
      made.setAttribute('aria-label',`${pages[kind][0]} on the map`)
      made.style.cssText = `left:${x*100}%;top:${y*100}%`
      made.addEventListener('click',() => show(kind))
      return made
    })
  }
  // Which picture belongs to which place: both of them stir.
  function show(kind) {
    const stirring = [{scale:1},{scale:1.22,rotate:'-5deg',offset:.3},{scale:1.14,rotate:'4deg',offset:.6},{scale:1}]
    const how = {duration:calm.matches ? 0 : 620,easing:'ease-in-out'}
    for (const one of page.querySelectorAll(`[data-kind=${kind}]`)) one.animate(stirring,how)
  }
  function measure() {
    const upright = innerWidth < innerHeight*1.15
    const room = upright ? [innerWidth-16,innerHeight-96] : [innerWidth-150,innerHeight-40]
    const high = Math.round(Math.min(room[1],upright ? room[0]*1.9 : 1000))
    const broad = Math.round(Math.min(room[0],high*(upright ? .8 : 1.5)))
    if (broad === wide && high === tall) return
    wide = broad
    tall = high
    sheet.classList.toggle('upright',upright)
    // The map has three rows of five with the same of the columns, or the whole width of a narrow page.
    const edge = Math.min(wide,tall)*.02, inner = [wide-edge*2,tall-edge*2]
    const land = upright ? [inner[0],Math.min(inner[0]*.66,inner[1]*.36)] : inner.map(side => side*.6)
    const cell = upright ? [inner[0]/4,(inner[1]-land[1])/4] : inner.map(side => side/5)
    const name = Math.max(14,Math.min(30,cell[1]*.17))
    const shot = Math.min(cell[0]*.88,(cell[1]*.9-name*1.15)*4/3)
    const sizes = {wide, tall, edge, land:land[1], name, shot}
    for (const [key,value] of Object.entries(sizes)) sheet.style.setProperty(`--${key}`,`${value.toFixed(1)}px`)
    blank = paper(wide,tall)
    chart = map(...land)
    chart.land = land
  }
  function lay() {
    // Whatever had the keyboard is gone with what was there before.
    const had = page.contains(document.activeElement), land = make('div','land')
    land.append(chart,...marks(...chart.land))
    page.replaceChildren(blank,land,...around.map(slot))
    if (had) sheet.focus()
  }

  /* ---- One of them, held up ---- */
  let from = null
  function hold(kind, made) {
    const card = make('button','print')
    const size = Math.min(innerWidth-36,(innerHeight-170)*across/down,760)
    card.type = 'button'
    card.setAttribute('aria-label',`${pages[kind][0]}, put it back`)
    card.style.width = `${size}px`
    card.append(photograph(kind))
    held.replaceChildren(card,make('span','name',written(pages[kind][0])))
    from = made
    made.style.visibility = 'hidden'
    sheet.classList.add('looking')
    card.focus({preventScroll:true})
    move(card,made,false)
  }
  function move(card, made, home) {
    if (calm.matches) return Promise.resolve()
    const a = made.getBoundingClientRect(), b = card.getBoundingClientRect()
    const there = {transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${made.offsetWidth/card.offsetWidth}) rotate(var(--from))`}
    const here = {transform:'rotate(-.8deg)'}
    card.style.setProperty('--from',getComputedStyle(made.parentElement).getPropertyValue('--turn'))
    return card.animate(home ? [here,there] : [there,here],{duration:home ? 260 : 380,easing:'cubic-bezier(.3,.7,.2,1)',fill:home ? 'forwards' : 'none'}).finished.catch(() => {})
  }
  async function putBack() {
    const card = held.firstElementChild, made = from
    if (!card || !made) return
    from = null
    sheet.classList.remove('looking')
    await move(card,made,true)
    made.style.visibility = ''
    held.replaceChildren()
    made.focus({preventScroll:true})
  }
  const letGo = () => { held.replaceChildren(); from = null; sheet.classList.remove('looking') }
  held.addEventListener('click',putBack)

  function open() {
    measure()
    lay()
    button.classList.remove('taking')
    if (!sheet.open) sheet.showModal()
    // Whoever opens it after a photograph wants to see that one.
    if (latest) show(latest)
    latest = null
  }
  button.addEventListener('click',() => { open(); button.blur() })
  sheet.addEventListener('click',event => { if (event.target === sheet || event.target.closest('.close')) sheet.close() })
  // Escape puts back what is held up before it shuts the book.
  sheet.addEventListener('cancel',event => { if (held.childElementCount) { event.preventDefault(); putBack() } })
  sheet.addEventListener('close',letGo)
  window.addEventListener('resize',() => {
    if (!sheet.open) return
    letGo()
    measure()
    lay()
  })

  /* ---- A new one ---- */
  let arriving = null
  /* A picture has been taken of `kind`, of that piece of the screen. It comes up out of there,
     is named, and goes away into the book. Only the print is shown, never the page. */
  function receive(kind, image, piece, {x, z}) {
    const page = found[kind] = {x:+x.toFixed(1), z:+z.toFixed(1)}
    shots[kind] = image
    // Only what can be seen on it is worth keeping.
    image.then(print => {
      page.print = print.toDataURL('image/png')
      keep('photo.'+kind,page)
    },() => { delete found[kind] })
    arriving?.()
    if (sheet.open) return
    latest = kind
    const holder = make('div','arriving print')
    const size = Math.round(Math.min(270,innerWidth*.56,innerHeight*.5))
    // Out of the way of whoever it is a picture of.
    const middle = {x:piece.x+piece.wide/2, y:piece.y+piece.tall/2}
    let place = `top:calc(50% - ${Math.round(size*.45)}px)`
    if (innerWidth < innerHeight*1.15) place = middle.y > innerHeight/2 ? 'top:84px' : 'top:auto;bottom:84px'
    else if (middle.x > innerWidth*.55) place = `right:auto;left:22px;${place}`
    holder.style.cssText = `--wide:${size}px;${place}`
    holder.setAttribute('aria-hidden','true')
    const photo = photograph(kind)
    holder.append(photo,make('span','name',written(pages[kind][0])))
    document.body.append(holder)
    const box = holder.getBoundingClientRect(), to = button.getBoundingClientRect()
    let over = false
    const end = () => {
      if (over) return
      over = true
      arriving = null
      holder.remove()
      button.classList.remove('taking')
    }
    arriving = end
    const lasts = 3600
    if (calm.matches) return holder.animate([{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.94},{opacity:0}],{duration:lasts,fill:'forwards'}).finished.catch(() => {}).then(end)
    holder.classList.add('writing')
    const from = (a, b) => `translate(${a-box.x-box.width/2}px,${b-box.y-box.height/2}px)`
    const flight = [
      {transform:`${from(middle.x,middle.y)} scale(${piece.wide/box.width})`,opacity:0,easing:'cubic-bezier(.2,.8,.3,1)'},
      {opacity:1,offset:.06},
      {transform:'rotate(-1.6deg)',offset:.2},
      {transform:'rotate(-.8deg)',offset:.87,easing:'cubic-bezier(.6,0,.5,1)'},
      {transform:`${from(to.x+to.width/2,to.y+to.height/2)} rotate(8deg) scale(.08)`,opacity:.9}
    ]
    holder.animate(flight,{duration:lasts,fill:'both'}).finished.catch(() => {}).then(end)
    // It comes up out of the pale the way they do.
    photo.animate([{filter:'brightness(1.5) saturate(.15) contrast(.45)',opacity:.15},{filter:'brightness(1.12) saturate(.6) contrast(.8)',opacity:.8,offset:.5},{filter:'none',opacity:1}],{duration:1050,delay:150,fill:'backwards',easing:'ease-out'})
    setTimeout(() => { if (!over) button.classList.add('taking') },lasts-120)
    setTimeout(() => button.classList.remove('taking'),lasts+350)
  }

  return {
    get open() { return sheet.open },
    /* Nobody has been photographed yet. */
    get empty() { return !Object.keys(found).length },
    has:kind => kind in found,
    receive
  }
}
