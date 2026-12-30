import * as THREE from 'three'
import { across, down } from '../drawing/portrait.js'
import { book as binding, pages } from './book.js'

/*
 * Touch an animal and it has its picture taken, and goes in the book. There is no mode
 * and nothing to explain. Until somebody has found that out, a viewfinder settles on one
 * of them every now and then, as if about to.
 *
 * Whoever has a hand for a cursor over them is whoever is photographed: both ask `who`.
 */
const restless = ['butterfly','dragonfly','bee','firefly','bird','gull','ladybird']
const patience = {first:6, next:11, again:2, lasts:2.4}
// How much of it has to be in sight.
const enough = .4

export function spotting({eye, canvas, life, butterflies, glowing, wild, portraits, calm, away, click}) {
  const finder = document.querySelector('#finder'), {sight} = portraits
  const point = new THREE.Vector3()
  const insects = [
    ...butterflies.flock.map(fly => ({kind:'butterfly', at:fly.position, size:.6, measure:tell => butterflies.zoo.measure({at:fly.position},tell),
      get hidden() { return fly.group.scale.x < .55 }, touched:from => butterflies.shoo(fly,from)})),
    ...glowing.all.map(fly => ({kind:'firefly', at:fly.position, size:.25, measure:tell => glowing.measure(fly,tell),
      get hidden() { return !glowing.awake || fly.glow < .12 }, touched() { fly.push?.set(0,3,0) }}))
  ]
  // Everybody there is to find.
  let all = [], known = -1
  function everybody() {
    if (known === life.all.length) return all
    known = life.all.length
    const {world, kinds} = wild() ?? {}, ants = kinds?.crawlers?.ants.each ?? []
    all = [...ants,...life.all.filter(({kind}) => pages[kind] && kind !== 'ant')].map(animal => ({
      kind:animal.kind, at:animal.at, size:animal.size,
      measure(tell, clear) { animal.measure ? animal.measure(tell) : world.zoo.measure(animal,tell) },
      clear:tell => world.gauze.measure(animal,tell),
      get hidden() { return 'shown' in animal ? !animal.shown : animal.hidden || animal.here === false },
      // It does something back, or at least looks up.
      touched(from) { if (!animal.reply?.()) animal.startled?.(from,.13,'hello') }
    }))
    all.push(...insects)
    return all
  }
  const book = binding({calm})

  // Pixels of the page to a metre, that far from whoever is looking.
  const scale = at => {
    const camera = eye()
    return innerHeight/2*camera.projectionMatrix.elements[5]/(camera.isPerspectiveCamera ? Math.max(.2,at.distanceTo(camera.position)) : 1)
  }
  /* Where it is on the page and how much of it that takes up, or null if it is not all there. */
  const outline = (animal, x, y) => animal.hidden ? null : sight.outline((tell,clear) => { if (tell) animal.measure(tell); else animal.clear?.(clear) },eye(),x,y)
  // Whoever is near there, the nearest first.
  function near(x, y, finger) {
    const close = []
    for (const animal of everybody()) {
      if (book.has(animal.kind) || animal.hidden) continue
      point.copy(animal.at).project(eye())
      if (Math.abs(point.z) > 1) continue
      const far = Math.hypot((1+point.x)*innerWidth/2-x,(1-point.y)*innerHeight/2-y), reach = animal.size*scale(animal.at)*1.5+60
      if (far < reach) close.push({animal,far})
    }
    const found = []
    for (const {animal} of close.sort((a,b) => a.far-b.far).slice(0,8)) {
      const shape = outline(animal,x,y)
      if (!shape) continue
      // A fingertip is a good deal wider than a snail, and whatever flies has moved on by the
      // time it lands. The smaller it is, the more room there is around it.
      const large = Math.max(shape.right-shape.left,shape.bottom-shape.top), room = Math.max(9,25-large*.4)+(finger ? 9 : 0)+(restless.includes(animal.kind) ? 9 : 0)
      if (large > 2 && shape.near < room) found.push({animal,shape})
    }
    return found.sort((a,b) => a.shape.near-b.shape.near || a.shape.deep-b.shape.deep).slice(0,sight.most)
  }
  const first = (found, shares) => found.find((_,i) => shares[i] > enough)?.animal ?? null
  async function who(x, y, finger) {
    const found = near(x,y,finger)
    return found.length ? first(found,await sight.shares(found.map(({shape}) => shape))) : null
  }

  // Small ones are taken from closer by, but never so close that nothing is round them.
  function framed(animal, shape) {
    const metre = scale(animal.at), much = Math.max(shape.right-shape.left,(shape.bottom-shape.top)*across/down)/metre
    const wide = Math.max(.5+1.25*much,much/.74)*metre, tall = wide*down/across
    // Within the page, as long as all of it is in the picture.
    const within = (from, to, size, page) => {
      const middle = (from+to-size)/2
      return Math.min(Math.max(middle,Math.min(0,from-size*.1)),Math.max(page-size,to-size*.9))
    }
    return {x:within(shape.left,shape.right,wide,innerWidth), y:within(shape.top,shape.bottom,tall,innerHeight), wide, tall}
  }
  const picture = piece => portraits.take(eye(),piece,[wild()?.kinds.spider?.grain].filter(Boolean))
  function frame({x, y, wide, tall}) {
    finder.style.translate = `${x}px ${y}px`
    finder.style.width = `${wide}px`
    finder.style.height = `${tall}px`
  }
  function shoot(animal, from) {
    const shape = outline(animal)
    if (!shape) return
    const piece = framed(animal,shape), image = picture(piece)
    hint.animal = over.animal = null
    canvas.style.cursor = ''
    click(animal.at)
    animal.touched(from)
    // It closes in, and what is inside it goes white for an instant.
    frame(piece)
    finder.classList.remove('on')
    finder.animate([{opacity:0,scale:1.35},{opacity:1,scale:1,offset:.3,easing:'cubic-bezier(.2,.8,.3,1)'},{opacity:1,scale:1,offset:.6},{opacity:0,scale:1}],600)
    if (!calm.matches) finder.firstElementChild.animate([{opacity:0},{opacity:0,offset:.28},{opacity:glowing.awake ? .95 : .6,offset:.32},{opacity:0}],{duration:600,easing:'ease-out'})
    book.receive(animal.kind,image,piece,animal.at)
  }

  /* ---- Letting on ---- */
  const hint = {wait:patience.first, animal:null, left:0, asking:false}
  // Somebody large, near the middle, and not under a button.
  async function likely() {
    const found = []
    for (const animal of everybody()) {
      if (animal.size < .25 || animal.hidden) continue
      point.copy(animal.at).project(eye())
      if (Math.abs(point.z) > 1 || Math.abs(point.x) > .85 || Math.abs(point.y) > .7) continue
      const shape = outline(animal)
      if (shape) found.push({animal,shape,score:Math.min(40,shape.right-shape.left)/(1+Math.hypot(point.x,point.y)*1.5)})
    }
    found.sort((a,b) => b.score-a.score).length = Math.min(found.length,sight.most)
    return found.length ? first(found,await sight.shares(found.map(({shape}) => shape))) : null
  }
  function letOn(dt) {
    if (hint.animal) {
      const shape = (hint.left -= dt) > 0 && outline(hint.animal)
      if (shape) return frame(framed(hint.animal,shape))
      hint.animal = null
      hint.wait = patience.next
      finder.classList.remove('on')
      return
    }
    if (hint.asking || !book.empty || (hint.wait -= dt) > 0) return
    // Nobody is waiting for this one, so neither does the page.
    hint.asking = true
    hint.wait = patience.again
    likely().then(animal => {
      const shape = animal && !away() && !book.open && book.empty && outline(animal)
      if (!shape) return
      hint.animal = animal
      hint.left = patience.lasts
      frame(framed(animal,shape))
      finder.classList.add('on')
    }).catch(() => {}).finally(() => { hint.asking = false })
  }

  /* ---- The cursor ---- */
  const over = {x:0, y:0, here:false, animal:null, asking:false, at:null}
  // Once he has the mouse it is always in the middle.
  canvas.addEventListener('pointermove',event => { if (event.pointerType === 'mouse') Object.assign(over,document.pointerLockElement === canvas ? {x:innerWidth/2,y:innerHeight/2} : {x:event.clientX,y:event.clientY},{here:true}) })
  canvas.addEventListener('pointerleave',() => { over.here = false })
  // They move about under a mouse that does not, so it is asked again all the time.
  async function look() {
    const {x, y} = over
    over.asking = true
    let animal = null
    try { animal = await who(x,y) }
    catch {}
    finally { over.asking = false }
    Object.assign(over,{animal,at:{x,y}})
    canvas.style.cursor = animal ? 'pointer' : ''
  }
  let turn = 0
  return {
    book, everybody, sight, outline, framed, picture,
    /* A finger comes down. Whether there was somebody to take a picture of. */
    async touch(x, y, ground) {
      const animal = away() ? null : await who(x,y,true)
      if (animal) shoot(animal,ground)
      return !!animal
    },
    /* The mouse means what its cursor says, unless it has just come from somewhere else. */
    point(x, y, ground) {
      const {animal, at} = over
      if (away() || !animal || Math.hypot(at.x-x,at.y-y) > 24) return false
      shoot(animal,ground)
      return true
    },
    update(dt) {
      if (away()) { finder.classList.remove('on'); hint.animal = null; return }
      if (!book.open) letOn(dt)
      // Once this frame is on the page, that is what there is to be seen.
      if (over.here && !over.asking && ++turn%3 === 0) queueMicrotask(look)
    }
  }
}
