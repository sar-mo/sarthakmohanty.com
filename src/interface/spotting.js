import * as THREE from 'three'
import { book as binding, caption, pages } from './book.js'

/*
 * Touch an animal and it has its picture taken, and goes in the book. There is no mode
 * and nothing to explain. Until somebody has found that out, a viewfinder settles on one
 * of them every now and then, as if about to.
 */
const flying = ['butterfly','firefly','bird','gull']
const patience = {first:6, next:11, lasts:2.4}

export function spotting({camera, view, canvas, life, butterflies, glowing, solid, him, calm, away, click, finished}) {
  const finder = document.querySelector('#finder')
  const point = new THREE.Vector3(), ray = new THREE.Raycaster()
  const crop = document.createElement('canvas')
  crop.width = crop.height = 192
  const pen = crop.getContext('2d')
  pen.imageSmoothingEnabled = false
  const {flock} = butterflies, parts = []
  // Everybody there is to find.
  let all = [], known = -1
  const insects = [
    ...flock.map(fly => ({kind:'butterfly', at:fly.position, size:.25, get hidden() { return !fly.group.visible || fly.group.scale.x < .55 }, touched:from => butterflies.shoo(fly,from)})),
    ...[...flock,...glowing.strays].map(fly => ({kind:'firefly', at:fly.position, size:.16, get hidden() { return !glowing.awake || fly.glow < .12 }, touched() { fly.push?.set(0,3,0) }}))
  ]
  function everybody() {
    if (known === life.all.length) return all
    known = life.all.length
    all = life.all.filter(animal => pages[animal.kind]).map(animal => ({
      kind:animal.kind, at:animal.at, size:animal.size,
      get hidden() { return 'shown' in animal ? !animal.shown : animal.hidden || animal.here === false },
      get doing() { return Number(animal.asleep) > .5 ? 'asleep' : animal.doing },
      // It does something back, or at least looks up.
      touched(from) { if (!animal.reply?.()) animal.startled?.(from,.13,'hello') }
    }))
    all.push(...insects)
    return all
  }
  const book = binding({finished})

  // Where it is on the page, and how large, or nothing if it is not in the picture.
  const spot = {x:0, y:0, size:0}
  function locate(animal) {
    if (animal.hidden) return null
    point.copy(animal.at)
    point.y += animal.kind === 'butterfly' || animal.kind === 'firefly' ? 0 : animal.size*.5
    point.project(camera)
    if (Math.abs(point.x) >= 1 || Math.abs(point.y) >= 1 || Math.abs(point.z) > 1) return null
    spot.x = (1+point.x)*innerWidth/2
    spot.y = (1-point.y)*innerHeight/2
    spot.size = animal.size*camera.zoom*innerHeight/(2*camera.top)
    return spot
  }
  // A picture of the rock it is sitting behind would not count, nor one of his back.
  function covered({at, size}) {
    ray.set(point.copy(at).addScaledVector(view,.3).setY(at.y+size*.5+view.y*.3),view)
    ray.far = 12
    // All of him but the glow, which is only light.
    if (!parts.length) him()?.traverse(part => { if (part.isMesh) parts.push(part) })
    return ray.intersectObjects(solid,false).length > 0 || ray.intersectObjects(parts,false).length > 0
  }
  function under(x, y) {
    const near = []
    for (const animal of everybody()) {
      const at = locate(animal)
      if (!at) continue
      const far = Math.hypot(at.x-x,at.y-y)
      // A fingertip is a good deal wider than a snail, and whatever flies has moved on
      // by the time it lands.
      if (far < Math.max(flying.includes(animal.kind) ? 36 : 24,at.size*1.3)) near.push({animal,far})
    }
    return near.sort((a,b) => a.far-b.far).find(({animal}) => !covered(animal))?.animal
  }
  const side = size => Math.min(innerWidth,innerHeight,Math.max(72,size*4.2))
  function frame(at, wide) {
    finder.style.translate = `${at.x-wide/2}px ${at.y-wide/2}px`
    finder.style.width = finder.style.height = `${wide}px`
  }

  let subject = null, from = null
  const pointer = {x:-1, y:-1, over:false}
  function take() {
    const animal = subject, at = locate(animal)
    subject = null
    if (!at) return
    const wide = side(at.size), size = canvas.width/innerWidth
    const x = Math.min(innerWidth-wide,Math.max(0,at.x-wide/2)), y = Math.min(innerHeight-wide,Math.max(0,at.y-wide/2))
    pen.drawImage(canvas,x*size,y*size,wide*size,wide*size,0,0,crop.width,crop.height)
    // At night there is a flash.
    if (glowing.awake) {
      pen.globalCompositeOperation = 'screen'
      pen.drawImage(crop,0,0)
      pen.globalCompositeOperation = 'source-over'
    }
    const print = crop.toDataURL('image/jpeg',.88)
    const {kind,doing} = animal, news = book.add(kind,doing,print), said = caption(kind,doing)
    hint.animal = null
    click(animal.at)
    animal.touched(from)
    frame({x:x+wide/2,y:y+wide/2},wide)
    finder.animate([{opacity:1,scale:1.12},{opacity:1,scale:1,offset:.25},{opacity:0,scale:1}],520)
    post(print,`${pages[kind][0]}${news === 'star' ? ' ★' : ''}`,said,x,y,wide,() => {
      book.count(news)
      if (news && !calm.matches) book.button.animate([{scale:1},{scale:1.22},{scale:.95},{scale:1}],420)
    })
  }
  // The print is held up for long enough to read what is written under it, and then goes
  // into the book by itself.
  function post(print, name, note, x, y, wide, landed) {
    const card = document.createElement('div'), title = document.createElement('b'), line = document.createElement('span'), image = new Image()
    const across = Math.max(148,wide), tall = across+(note ? 46 : 30)
    image.src = print
    image.alt = ''
    title.textContent = name
    line.textContent = note
    card.append(image,title,line)
    card.className = 'print'
    const left = Math.max(10,Math.min(innerWidth-across-10,x+wide/2-across/2)), top = Math.max(10,Math.min(innerHeight-tall-10,y+wide/2-across/2))
    card.style.cssText = `left:${left}px;top:${top}px;width:${across}px;height:${tall}px`
    document.body.append(card)
    const to = book.button.getBoundingClientRect(), dx = to.x+to.width/2-left-across/2, dy = to.y+to.height/2-top-tall/2
    const steps = calm.matches ? [{opacity:1},{opacity:1,offset:.9},{opacity:0}] : [
      {transform:`scale(${wide/across})`,easing:'cubic-bezier(.2,.8,.3,1)'},
      {transform:'translateY(-8px) rotate(-3deg)',offset:.16},
      {transform:'translateY(-8px) rotate(-2deg)',offset:.74,easing:'cubic-bezier(.6,0,.3,1)'},
      {transform:`translate(${dx}px,${dy}px) rotate(8deg) scale(${26/across})`}]
    card.animate(steps,{duration:2300,fill:'forwards'}).finished.catch(() => {}).then(() => { card.remove(); landed() })
  }

  /* ---- Letting on ---- */
  const hint = {wait:patience.first, animal:null, left:0}
  // Somebody large, near the middle, and not under a button.
  function likely() {
    let best = null, most = 0
    for (const animal of everybody()) {
      if (['worm','spider','firefly'].includes(animal.kind)) continue
      const at = locate(animal)
      if (!at || at.x < 60 || at.x > innerWidth-60 || at.y < 120 || at.y > innerHeight-120) continue
      const score = Math.min(40,at.size)/(1+Math.hypot(at.x/innerWidth-.5,at.y/innerHeight-.5)*3)
      if (score > most && !covered(animal)) { most = score; best = animal }
    }
    return best
  }
  function letOn(dt) {
    if (hint.animal) {
      const at = (hint.left -= dt) > 0 && locate(hint.animal)
      if (at) return frame(at,side(at.size))
      hint.animal = null
      hint.wait = patience.next
      finder.classList.remove('on')
      return
    }
    if (!book.empty || (hint.wait -= dt) > 0) return
    hint.animal = likely()
    hint.left = patience.lasts
    if (!hint.animal) { hint.wait = 1; return }
    const at = locate(hint.animal)
    frame(at,side(at.size))
    finder.classList.add('on')
  }

  canvas.addEventListener('pointermove',event => { if (event.pointerType === 'mouse') { pointer.x = event.clientX; pointer.y = event.clientY; pointer.over = true } })
  canvas.addEventListener('pointerleave',() => { pointer.over = false })
  let turn = 0
  return {
    book, everybody, locate,
    /* About to take one, so the next picture had better be sharp. */
    get ready() { return !!subject },
    /* Whether there was somebody there. The picture is taken once it has been drawn. */
    touch(x, y, ground) {
      if (away()) return false
      subject = under(x,y) ?? null
      from = ground
      return !!subject
    },
    /* Right after the picture was drawn, while it can still be read. */
    update(dt) {
      if (away()) { subject = null; finder.classList.remove('on'); hint.animal = null; return }
      if (subject) take()
      if (!book.open) letOn(dt)
      // They move about under a mouse that does not.
      if (pointer.over && ++turn%6 === 0) canvas.style.cursor = under(pointer.x,pointer.y) ? 'pointer' : ''
    }
  }
}
