import { keep, recall } from '../keep.js'
import { across, down } from '../drawing/portrait.js'
import { path, pond, run } from '../world/terrain.js'
import { webSpan } from '../plants/plot.js'
import { written } from './hand.js'
import { cover, onMap, page as paper } from './paper.js'

/*
 * The field book: a map of the meadow, and then a place for a photograph of each kind.
 * Until there is one its outline is pencilled in, there and on the map, where it might be.
 * One of a kind is enough. Whoever is in the book is left in peace.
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
  snail:['Snail','M4 38l5-4 4-3-2-8 5-8 8-3 8 3 4 7 0 6 3-4-1-8-3-5 2-1 3 5 2-6 2 1-1 7 2 6-3 9-6 6z'],
  ladybird:['Ladybug','M20 12l-5-6 1-1 6 5 4 0 6-5 1 1-5 6 3 4 5 1 4-3 1 1-5 5 1 5 6 1 0 2-6 0-2 6 4 5-1 1-5-4-5 4-4 1-4-1-5-4-5 4-1-1 4-5-2-6-6 0 0-2 6-1 1-5-5-5 1-1 4 3 5-1z'],
  ant:['Ant','M20 9l-6-5 1-1 8 6 2 0 8-6 1 1-6 5 1 5-3 3 9-5 5 5-2 0-4-3-7 5 10 2 4 7-2 0-3-5-9-2 4 4 1 8-3 7-3 3-3 0-3-3-3-7 1-8 4-4-9 2-3 5-2 0 4-7 10-2-7-5-4 3-2 0 5-5 9 5-3-3z'],
  pillbug:['Pill bug','M5 34l0-7 4-7 7-5 8-2 9 2 7 5 3 7 1 6 3 3-1 1-5-2-2 4-1 0-1-4-4 0-1 4-1 0-1-4-4 0-1 4-1 0-1-4-4 0-1 4-1 0-1-4-4 0-2 4-1 0 0-4z'],
  worm:['Worm','M5 38l3-9 6-5 6 2 4 7 4 1 3-5 1-9 5-6 6 1 2 5-4-1-3 3 0 9-5 8-8 2-6-4-4-7-3 1-2 7z'],
  firefly:['Firefly','M21 15l-5-8 2-1 5 8 2 0 5-8 2 1-5 8 2 4 9 2 5 7-3 4-8-2-4-5 0 7-2 0 0 7-4 3-4-3 0-7-2 0 0-7-4 5-8 2-3-4 5-7 9-2z'],
  spider:['Spider','M20 19l1-4 3-1 3 1 1 4 6-7 5 3 3 6-2 0-3-4-3-1-5 6 8-2 5 8-2 0-4-5-5 1 5 5 1 9-2 0-1-8-4-3-1 5-5 3-5-3-1-5-4 3-1 8-2 0 1-9 5-5-5-1-4 5-2 0 5-8 8 2-5-6-3 1-3 4-2 0 3-6 5-3z'],
  // It is one of these until it is not.
  chick:['Chick','M24 6l7 6 5 11 0 9-5 7-7 3-7-3-5-7 0-9 5-11z']
}

// Two to a page, by where they live. The smallest have one for the three of them.
const leaves = [['butterfly','bee'],['ladybird','ant','pillbug'],['bird','chick'],['rabbit','spider'],['snail','worm'],['duck','duckling'],['dragonfly','firefly'],['gull','crab']]
const count = leaves.length+2, pageOf = kind => leaves.findIndex(kinds => kinds.includes(kind))+2
const homes = {
  rabbit:[21,2.8], bird:[10.2,-3.2], chick:[5.4,1], bee:[-14.4,5], butterfly:[-6.5,0], dragonfly:[4.6,run(4.6)], duck:[pond.x-1.2,pond.z], duckling:[pond.x+1.8,pond.z+.6], gull:[-24.5,0], crab:[-18.6,5.5],
  snail:[12,12.4], ladybird:[-8,-8], ant:[path(3),3], pillbug:[path(-1.5)+1.4,-1.8], worm:[path(10.9)+1.6,10.9], firefly:[4,-9.5], spider:[(webSpan[0].x+webSpan[1].x)/2,webSpan[0].z]
}
// Pixels in a print to one of the photograph, so that they are even at any size.
const coarse = 3

export function book({calm}) {
  const button = document.querySelector('#album'), sheet = document.querySelector('#book'), bound = sheet.querySelector('.bound'), held = sheet.querySelector('.held'), told = sheet.querySelector('[aria-live]')
  const [back,on] = ['.back','.on'].map(name => sheet.querySelector(name))
  // Earlier books had other prints in them.
  for (const old of ['spotted','prints']) if (recall(old)) keep(old,undefined)
  // And then all of them were kept as one.
  const together = recall('fieldbook',{}), found = {}, shots = {}
  keep('fieldbook',undefined)
  for (const kind in together) keep('photo.'+kind,together[kind])
  // For a while some were stored before there was anything on them.
  for (const kind in pages) { const shot = recall('photo.'+kind); if (shot?.print?.length > 2000) found[kind] = shot }
  const make = (name, look = '', inside = '') => Object.assign(document.createElement(name),{className:look,innerHTML:inside})
  let at = 0, single = false, wide = 0, tall = 0, painted = new Map()

  /* ---- What is on a page ---- */
  function photograph(kind) {
    const made = make('canvas')
    made.width = across*coarse
    made.height = down*coarse
    const pen = made.getContext('2d'), draw = image => { pen.imageSmoothingEnabled = false; pen.drawImage(image,0,0,made.width,made.height) }
    shots[kind] ??= new Promise((done, failed) => { const image = new Image(); image.onload = () => done(image); image.onerror = failed; image.src = found[kind].print })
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
  function slot(kind, i, of, lean) {
    const made = make('div','slot'), size = of > 2 ? .45 : single ? .72 : .66, right = (i+lean)%2
    const edge = single ? [.12,.05] : lean ? [.11,.08] : [.08,.11]
    made.dataset.kind = kind
    made.style.cssText = `width:${size*100}%;${right ? `right:${edge[1]*100}` : `left:${edge[0]*100}`}%;top:${(of > 2 ? [.045,.35,.655] : [.05,.525])[i]*100}%;--turn:${[-1.7,1.3,-1.1,2,-.8][(pageOf(kind)*2+i)%5]}deg`
    const name = make('span','name',written(pages[kind][0]))
    if (found[kind]) made.append(print(kind))
    else {
      const gap = make('div','gap',sketch(kind))
      gap.setAttribute('role','img')
      gap.setAttribute('aria-label',`${pages[kind][0]}, no photograph yet`)
      made.append(gap)
    }
    made.append(name)
    return made
  }
  // Who lives where, and where those in the book were met.
  function marks(half) {
    const spots = Object.keys(pages).map(kind => {
      const place = found[kind] ? [found[kind].x,found[kind].z] : homes[kind], {u,v} = onMap(...place,tall/wide), room = .07
      return {kind, half:u < 0 || u > 1 ? 0 : onMap(...place,tall/wide).half, x:Math.max(room,Math.min(1-room,u)), y:Math.max(.06,Math.min(.94,v))}
    }).filter(spot => spot.half === half)
    // They would sit on top of each other at the pond.
    for (let turn = 0; turn < 30; turn++) for (const a of spots) for (const b of spots) {
      const dx = b.x-a.x || .001, dy = (b.y-a.y)*tall/wide, d = Math.hypot(dx,dy)
      if (a === b || d > .1) continue
      const push = (.1-d)/d*.5
      a.x -= dx*push; b.x += dx*push; a.y -= dy*push*wide/tall; b.y += dy*push*wide/tall
    }
    return spots.map(({kind, x, y}) => {
      const made = make('button',found[kind] ? 'mark' : 'mark missing',`<svg viewBox="-3 -3 54 54" aria-hidden="true"><path d="${pages[kind][1]}"/></svg>`)
      made.type = 'button'
      made.setAttribute('aria-label',`${pages[kind][0]}, go to its page`)
      made.style.cssText = `left:${x*100}%;top:${y*100}%`
      made.addEventListener('click',() => go(pageOf(kind)))
      return made
    })
  }
  const spine = n => single || n%2 ? -1 : 1
  function painting(n) {
    if (!painted.has(n)) painted.set(n,paper(wide,tall,spine(n),n+1,n < 2 ? n+1 : 0))
    return painted.get(n)
  }
  function page(n) {
    const made = make('div','page')
    made.setAttribute('role','group')
    if (n < 0 || n >= count) { made.append(paper(wide,tall,1,40)); return made }
    made.setAttribute('aria-label',n < 2 ? 'Map of the meadow' : `Page ${n+1} of ${count}`)
    made.append(painting(n),...(n < 2 ? marks(n+1) : leaves[n-2].map((kind,i,{length}) => slot(kind,i,length,n%2))))
    return made
  }

  /* ---- Turning them ---- */
  const step = () => single ? 1 : 2
  const can = way => way > 0 ? at+step() < count : at > 0
  let leaf = null, boards = null
  function measure() {
    single = innerWidth < innerHeight*1.15
    const aspect = single ? Math.max(1.32,Math.min(1.56,(innerHeight-190)/(innerWidth-26))) : 1.32
    const now = Math.floor(single ? Math.min(innerWidth-26,(innerHeight-150)/aspect,460) : Math.min((innerWidth-150)/2,(innerHeight-64)/aspect,540))
    if (now === wide && Math.round(now*aspect) === tall && boards) return
    wide = now
    tall = Math.round(now*aspect)
    painted = new Map()
    boards = cover(wide*(single ? 1 : 2)+(single ? 10 : 20),tall+20,single)
    boards.className = 'boards'
    for (const [name,value] of [['--wide',wide],['--tall',tall]]) sheet.style.setProperty(name,`${value}px`)
    sheet.classList.toggle('single',single)
  }
  const put = (side, content) => { content.classList.add(side); return content }
  // Whatever had the keyboard may be gone with its page.
  function fill(...all) {
    const had = bound.contains(document.activeElement)
    bound.replaceChildren(boards,...all)
    if (had) sheet.focus()
  }
  function lay() {
    // Two at a time, it opens at a left one.
    if (!single) at -= at%2
    leaf = null
    fill(...(single ? [put('right',page(at))] : [put('left',page(at)),put('right',page(at+1))]))
    back.disabled = !can(-1)
    on.disabled = !can(1)
    told.textContent = single ? `Page ${at+1} of ${count}` : `Pages ${at+1} and ${at+2} of ${count}`
    // The next ones are painted while nobody waits for them.
    setTimeout(() => { if (sheet.open) for (let n = at-step(); n < at+step()*2; n++) if (n >= 0 && n < count) painting(n) },60)
  }
  // Lifts one, the way it is going. How far it has got is from 0 to 1.
  function lift(way) {
    const made = make('div','leaf'), first = way > 0 ? at : at-step()
    const front = page(single ? first : first+1), behind = page(single ? -1 : first+2)
    behind.classList.add('behind')
    made.append(front,behind)
    const below = single ? [put('right',page(way > 0 ? at+1 : at))] : [put('left',page(first)),put('right',page(first+3))]
    fill(...below,made)
    leaf = {made, front, behind, way, far:way > 0 ? 0 : 1, below}
    bend(leaf.far)
  }
  function bend(far) {
    leaf.far = far
    const up = Math.sin(far*Math.PI)
    leaf.made.style.transform = `rotateY(${-180*far}deg) skewY(${-3*up}deg)`
    if (single) leaf.made.style.opacity = Math.min(1,(1-far)*2.5)
    leaf.front.style.setProperty('--shade',up*.35)
    leaf.behind.style.setProperty('--shade',up*.2)
    leaf.below.at(-1).style.setProperty('--shade',(1-far)*up*.5)
  }
  function settle(on) {
    const turning = leaf, from = turning.far, to = on === turning.way > 0 ? 1 : 0, began = performance.now(), lasts = 620*Math.abs(to-from)+60
    turning.on = on
    const next = now => {
      if (leaf !== turning) return
      const t = Math.min(1,(now-began)/lasts)
      bend(from+(to-from)*(from === 0 || from === 1 ? t*t*(3-2*t) : 1-(1-t)**2))
      if (t < 1) return requestAnimationFrame(next)
      if (on) at += turning.way*step()
      lay()
    }
    requestAnimationFrame(next)
  }
  function turn(way) {
    if (held.childElementCount) return
    // Whoever is in a hurry does not wait for the last one to come down.
    if (leaf) { if (leaf.on) at += leaf.way*step(); lay() }
    if (!can(way)) return
    if (calm.matches) { at += way*step(); return lay() }
    lift(way)
    settle(true)
  }
  // Straight to a page, with one turn, however far it is.
  function go(n) {
    const to = single ? n : n-n%2
    if (to === at) return
    const way = Math.sign(to-at)
    at = to-way*step()
    turn(way)
  }
  back.addEventListener('click',() => turn(-1))
  on.addEventListener('click',() => turn(1))
  // By its corner, with a finger or a mouse.
  let grip = null
  bound.addEventListener('pointerdown',event => { if (!event.button && !leaf) grip = {x:event.clientX, y:event.clientY, id:event.pointerId, moved:false} })
  bound.addEventListener('pointermove',event => {
    if (!grip || event.pointerId !== grip.id) return
    const dx = event.clientX-grip.x
    if (!grip.moved) {
      if (Math.abs(dx) < 9) return
      if (Math.abs(event.clientY-grip.y) > Math.abs(dx) || !can(-Math.sign(dx))) { grip = null; return }
      grip.moved = true
      bound.setPointerCapture(event.pointerId)
      if (!calm.matches) lift(-Math.sign(dx))
    }
    grip.speed = (event.clientX-(grip.last ?? grip.x))*.5+(grip.speed ?? 0)*.5
    grip.last = event.clientX
    if (leaf) { const part = Math.max(0,Math.min(1,-dx*leaf.way/(wide*(single ? .9 : 1.6)))); bend(leaf.way > 0 ? part : 1-part) }
  })
  const release = event => {
    if (!grip || event.pointerId !== grip.id) return
    const {moved, x, speed = 0} = grip, way = -Math.sign(event.clientX-x)
    grip = null
    if (!moved) return
    // That was not a click on whatever is under it.
    bound.addEventListener('click',event => { event.stopPropagation(); event.preventDefault() },{capture:true,once:true})
    setTimeout(() => bound.dispatchEvent(new MouseEvent('click')),0)
    if (!leaf) { if (event.type === 'pointerup' && Math.abs(event.clientX-x) > 40) turn(way); return }
    const gone = leaf.way > 0 ? leaf.far : 1-leaf.far
    settle(event.type === 'pointerup' && (gone > .35 || -speed*leaf.way > 5))
  }
  bound.addEventListener('pointerup',release)
  bound.addEventListener('pointercancel',release)

  /* ---- One of them, held up ---- */
  let from = null
  function hold(kind, made) {
    const card = make('button','print'), size = Math.min(innerWidth-36,(innerHeight-170)*across/down,760)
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
    const there = {transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${made.offsetWidth/card.offsetWidth}) rotate(var(--from))`}, here = {transform:'rotate(-.8deg)'}
    card.style.setProperty('--from',getComputedStyle(made.parentElement).getPropertyValue('--turn'))
    return card.animate(home ? [here,there] : [there,here],{duration:home ? 260 : 380,easing:'cubic-bezier(.3,.7,.2,1)',fill:home ? 'forwards' : 'none'}).finished.catch(() => {})
  }
  async function putBack() {
    const [card] = held.children, made = from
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
  }
  button.addEventListener('click',() => { open(); button.blur() })
  sheet.addEventListener('click',event => { if (event.target === sheet || event.target.closest('.close')) sheet.close() })
  // Escape puts back what is held up before it shuts the book.
  sheet.addEventListener('cancel',event => { if (held.childElementCount) { event.preventDefault(); putBack() } })
  sheet.addEventListener('close',letGo)
  sheet.addEventListener('keydown',event => {
    const way = {ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[event.key]
    if (!way) return
    event.preventDefault()
    turn(way)
  })
  window.addEventListener('resize',() => {
    if (!sheet.open) return
    letGo()
    grip = null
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
    image.then(print => { page.print = print.toDataURL('image/png'); keep('photo.'+kind,page) },() => { delete found[kind] })
    arriving?.()
    if (sheet.open) return
    // Whoever opens the book now wants to see this one.
    at = pageOf(kind)
    const holder = make('div','arriving print'), size = Math.round(Math.min(270,innerWidth*.56,innerHeight*.5)), upright = innerWidth < innerHeight*1.15
    // Out of the way of whoever it is a picture of.
    const middle = {x:piece.x+piece.wide/2, y:piece.y+piece.tall/2}, side = !upright && middle.x > innerWidth*.55 ? -1 : 1
    holder.style.cssText = `--wide:${size}px;${side < 0 ? 'right:auto;left:22px;' : ''}${upright ? middle.y > innerHeight/2 ? 'top:84px' : 'top:auto;bottom:84px' : `top:calc(50% - ${Math.round(size*.45)}px)`}`
    holder.setAttribute('aria-hidden','true')
    const photo = photograph(kind)
    holder.append(photo,make('span','name',written(pages[kind][0])))
    document.body.append(holder)
    const box = holder.getBoundingClientRect(), to = button.getBoundingClientRect()
    let over = false
    const end = () => { if (over) return; over = true; arriving = null; holder.remove(); button.classList.remove('taking') }
    arriving = end
    const lasts = 3600
    if (calm.matches) return holder.animate([{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.94},{opacity:0}],{duration:lasts,fill:'forwards'}).finished.catch(() => {}).then(end)
    holder.classList.add('writing')
    const from = (a, b) => `translate(${a-box.x-box.width/2}px,${b-box.y-box.height/2}px)`
    holder.animate([{transform:`${from(middle.x,middle.y)} scale(${piece.wide/box.width})`,opacity:0,easing:'cubic-bezier(.2,.8,.3,1)'},{opacity:1,offset:.06},{transform:'rotate(-1.6deg)',offset:.2},
      {transform:'rotate(-.8deg)',offset:.87,easing:'cubic-bezier(.6,0,.5,1)'},{transform:`${from(to.x+to.width/2,to.y+to.height/2)} rotate(8deg) scale(.08)`,opacity:.9}],{duration:lasts,fill:'both'}).finished.catch(() => {}).then(end)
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
