import * as THREE from 'three'
import { book as binding, pages } from './book.js'

/*
 * Touch an animal and it has its picture taken, and goes in the book. There is no mode
 * and nothing to explain. Until somebody has found that out, a viewfinder settles on one
 * of them every now and then, as if about to.
 */
const flying = ['butterfly','dragonfly','bee','firefly','bird','gull']
const tiny = ['ant','ladybird','pillbug','bee','dragonfly']
const patience = {first:6, next:11, lasts:2.4}

export function spotting({camera, view, canvas, life, butterflies, glowing, solid, him, wild, portraits, calm, away, click}) {
  const finder = document.querySelector('#finder')
  const point = new THREE.Vector3(), ray = new THREE.Raycaster()
  const {flock} = butterflies, parts = []
  // Everybody there is to find.
  let all = [], known = -1
  // Points all over it, and how it is turned: what a picture of it has to take in.
  const around = (matrix, low, high) => {
    const corners = []
    for (const x of [low[0],high[0]]) for (const y of [low[1],high[1]]) for (const z of [low[2],high[2]]) corners.push(new THREE.Vector3(x,y,z).applyMatrix4(matrix))
    return {corners, turned:matrix}
  }
  function whole(animal, {zoo, gauze} = {}) {
    const {at, size, facing} = animal, corners = []
    animal.corners?.(corners)
    // Ants are drawn by themselves, and know their own.
    const turned = corners.length ? null : zoo?.measure(animal,corners)
    gauze?.measure(animal,corners)
    const way = facing === undefined ? null : new THREE.Matrix4().makeRotationY(facing)
    if (corners.length) return {corners, turned:way ?? turned}
    const stand = (way?.clone() ?? new THREE.Matrix4()).setPosition(at.x,at.y,at.z)
    return {...around(stand,[-size*.5,0,-size*.62],[size*.5,size*.4,size*.55]), turned:way}
  }
  // A light far off has no body to speak of, so the picture is of the best lit one that has.
  const lit = () => {
    const {group} = glowing.bodies[0]
    group.updateMatrixWorld(true)
    return around(group.matrixWorld,[-.056,-.04,-.132],[.056,.032,.1])
  }
  const insects = [
    ...flock.map(fly => ({kind:'butterfly', at:fly.position, size:.25, zoo:butterflies.zoo, posed:() => fly.posed(), whole() { return whole(this,this) }, get hidden() { return !fly.group.visible || fly.group.scale.x < .55 }, touched:from => butterflies.shoo(fly,from)})),
    ...[...flock,...glowing.strays].map(fly => ({kind:'firefly', at:fly.position, size:.16, posed:() => glowing.posed(), whole:lit, get hidden() { return !glowing.awake || fly.glow < .12 }, touched() { fly.push?.set(0,3,0) }}))
  ]
  function everybody() {
    if (known === life.all.length) return all
    known = life.all.length
    all = life.all.filter(animal => pages[animal.kind]).map(animal => ({
      kind:animal.kind, at:animal.at, size:animal.size, thing:animal, posed:() => animal.posed?.(), whole:() => whole(animal,wild()?.world),
      get hidden() { return 'shown' in animal ? !animal.shown : animal.hidden || animal.here === false },
      // It does something back, or at least looks up.
      touched(from) { if (!animal.reply?.()) animal.startled?.(from,.13,'hello') }
    }))
    all.push(...insects)
    return all
  }
  const book = binding()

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
      if (book.has(animal.kind)) continue
      const at = locate(animal)
      if (!at) continue
      const far = Math.hypot(at.x-x,at.y-y)
      // A fingertip is a good deal wider than a snail, and whatever flies has moved on
      // by the time it lands. But whoever is under it comes before an ant beside it.
      if (far < Math.max(flying.includes(animal.kind) ? 36 : 24,at.size*1.3)) near.push({animal,far,on:far < at.size*.8})
    }
    return near.sort((a,b) => b.on-a.on || a.far-b.far).find(({animal}) => !covered(animal))?.animal
  }
  // Everybody else steps aside for a moment, and it holds still. All of that is over by the
  // time the page is drawn.
  function photograph(animal) {
    const {zoo,gauze,flora} = wild()?.world ?? {}, own = animal.zoo ?? zoo, back = animal.posed?.()
    if (back) own?.redraw(animal.thing ?? animal)
    const subject = {...animal.whole(),outward:animal.thing?.outward}, centre = new THREE.Vector3(), room = new THREE.Box3().setFromPoints(subject.corners).getBoundingSphere(new THREE.Sphere(centre)).radius*1.25
    const crowd = life.all.filter(other => other !== animal.thing && other.kind !== 'ant' && other.at.distanceTo(centre) < room*1.8+other.size*.6)
    const aside = seen => { for (const other of crowd) { zoo?.redraw(other,seen); gauze?.redraw(other,seen) } }
    aside(false)
    const print = portraits.take({kind:animal.kind,others:zoo ? [zoo.mesh,...flora.meshes] : [],...subject})
    aside(true)
    back?.()
    if (back) own?.redraw(animal.thing ?? animal)
    return print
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
    const {x,y} = at, wide = side(at.size), image = document.createElement('canvas')
    const taken = photograph(animal)
    image.width = taken.width
    image.height = taken.height
    image.getContext('2d').drawImage(taken,0,0)
    book.add(animal.kind,image)
    hint.animal = null
    click(animal.at)
    animal.touched(from)
    // It closes in, and what is inside it goes white for an instant.
    frame({x,y},wide)
    finder.classList.remove('on')
    finder.animate([{opacity:0,scale:1.35},{opacity:1,scale:1,offset:.3,easing:'cubic-bezier(.2,.8,.3,1)'},{opacity:1,scale:1,offset:.6},{opacity:0,scale:1}],600)
    if (!calm.matches) finder.firstElementChild.animate([{opacity:0},{opacity:0,offset:.28},{opacity:glowing.awake ? .95 : .6,offset:.32},{opacity:0}],{duration:600,easing:'ease-out'})
    post(image,pages[animal.kind][0],x,y,wide,() => {
      book.count()
      if (!calm.matches) book.button.animate([{scale:1},{scale:1.22},{scale:.95},{scale:1}],420)
    })
  }
  // The print is held up for long enough to have a good look at it, and then goes into
  // the book by itself. It comes up beside whoever is on it, who may be doing something.
  function post(image, name, x, y, wide, landed) {
    const card = document.createElement('div'), title = document.createElement('b'), face = document.createElement('span')
    const across = Math.round(Math.min(348,innerWidth-56,(innerHeight-150)/1.2)), tall = Math.round(across*1.2), gap = 16
    title.textContent = name
    face.append(image)
    card.append(face,title)
    card.className = 'print'
    const beside = x+wide/2+gap+across+gap < innerWidth ? x+wide/2+gap : x-wide/2-gap-across
    const left = Math.round(beside > gap ? beside : (innerWidth-across)/2), top = Math.round(Math.max(78,Math.min(innerHeight-tall-gap*1.5,y-tall/2)))
    card.style.cssText = `left:${left}px;top:${top}px;width:${across}px;height:${tall}px;--across:${across}px`
    document.body.append(card)
    const to = book.button.getBoundingClientRect(), dx = to.x+to.width/2-left-across/2, dy = to.y+to.height/2-top-tall/2
    const steps = calm.matches ? [{opacity:1},{opacity:1,offset:.95},{opacity:0}] : [
      {transform:`translate(${x-left-across/2}px,${y-top-tall/2}px) rotate(5deg) scale(${wide/across*.8})`,opacity:0,easing:'cubic-bezier(.2,.85,.3,1)'},
      {opacity:1,offset:.05},
      {transform:'rotate(-2.2deg)',offset:.17,easing:'ease-in-out'},
      {transform:'rotate(-1.2deg)',opacity:1,offset:.86,easing:'cubic-bezier(.6,0,.4,1)'},
      {transform:`translate(${dx}px,${dy}px) rotate(9deg) scale(${22/across})`,opacity:.9}]
    // The picture comes up out of the pale, the way they do.
    if (!calm.matches) image.animate([{filter:'brightness(1.5) saturate(.15) contrast(.45)',opacity:.12},{filter:'brightness(1.12) saturate(.6) contrast(.8)',opacity:.8,offset:.5},{filter:'none',opacity:1}],{duration:1150,delay:180,fill:'backwards',easing:'ease-out'})
    card.animate(steps,{duration:3900,fill:'forwards'}).finished.catch(() => {}).then(() => { card.remove(); landed() })
  }

  /* ---- Letting on ---- */
  const hint = {wait:patience.first, animal:null, left:0}
  // Somebody large, near the middle, and not under a button.
  function likely() {
    let best = null, most = 0
    for (const animal of everybody()) {
      if (['worm','spider','firefly',...tiny].includes(animal.kind)) continue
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
    book, everybody, locate, photograph,
    /* Whether there was somebody there. The picture is taken with the next frame. */
    touch(x, y, ground) {
      if (away()) return false
      subject = under(x,y) ?? null
      from = ground
      return !!subject
    },
    /* Right before the page is drawn, which then covers up what a photograph leaves behind. */
    update(dt) {
      if (away()) { subject = null; finder.classList.remove('on'); hint.animal = null; return }
      if (subject) take()
      if (!book.open) letOn(dt)
      // They move about under a mouse that does not.
      if (pointer.over && ++turn%6 === 0) canvas.style.cursor = under(pointer.x,pointer.y) ? 'pointer' : ''
    }
  }
}
