import * as THREE from 'three'
import { clearing, height, level, run } from '../world/terrain.js'
import { album } from './album.js'
import './notes.css'

const entries = {
  swing:'Rope swing · A push on the way out sends it higher.',
  oak:'Oak · Give the branches a shake and watch the leaves fall.',
  flies:'Fireflies · Tap the grass to lead them. Catch five together on camera.',
  wind:'Wildflowers · A gust travels all the way across the meadow.',
  wish:'Dandelions · In a minute there’ll be seeds here again.',
  stone:'Pebbles · Even a carefully built tower can tumble.',
  leaf:'Leaf boat · Tap the water beside it to help it along.'
}
const moments = {sun:'Rain in sunshine', storm:'Downpour', bow:'Rainbow', fliesTogether:'Five fireflies together'}

export function fieldNotes({shutter, canvas, camera, glowing, flock, flowers, clocks, gusts, plank, oak, stones, life, weather, light, bow, boat}) {
  const get = id => document.getElementById(id)
  const places = get('places'), find = get('find'), book = get('book'), found = get('found')
  const seen = new Set()
  try {
    for (const key of JSON.parse(localStorage.getItem('meadow-notes') || '[]')) seen.add(key)
  } catch { /* This visit still counts. */ }
  let timer, snap = false
  function say(text, print) {
    clearTimeout(timer)
    found.textContent = text
    if (print) {
      const thumbnail = new Image(42,42)
      thumbnail.src = print
      thumbnail.alt = ''
      found.prepend(thumbnail)
    }
    timer = setTimeout(() => { found.textContent = '' },3600)
  }
  const animals = album({camera,canvas,life,flock,say,shutter})
  canvas.addEventListener('pointermove',event => {
    if (!places.hidden && event.pointerType === 'mouse') animals.hover(event.clientX,event.clientY)
  })
  function collect(key) {
    if (seen.has(key)) return
    seen.add(key)
    try { localStorage.setItem('meadow-notes',JSON.stringify([...seen])) } catch {}
    say(entries[key] || 'Photographed · '+moments[key])
  }
  function open() {
    const pages = get('pages'), shots = get('moments')
    pages.replaceChildren()
    shots.replaceChildren()
    function line(parent, text) {
      const row = document.createElement('p')
      row.textContent = text
      parent.append(row)
    }
    for (const key in entries) if (seen.has(key)) line(pages,entries[key])
    if (!pages.childElementCount) line(pages,'Follow the sparkles as you walk to fill these pages.')
    for (const key in moments) line(shots,(seen.has(key) ? '✓ ' : '○ ')+moments[key])
    animals.show()
    book.showModal()
    book.scrollTop = 0
  }
  get('notes').onclick = open
  get('snap').onclick = () => { snap = true }
  find.onclick = () => {
    places.hidden = !places.hidden
    canvas.style.cursor = ''
    say(places.hidden ? '' : 'Tap an animal for a photo or a sparkle to play.')
    find.setAttribute('aria-expanded',String(!places.hidden))
    find.textContent = places.hidden ? 'Find things' : 'Hide hints'
  }

  const point = new THREE.Vector3(), stream = new THREE.Vector3(2.5,level(2.5),run(2.5))
  const branch = oak.base.clone().lerp(oak.crown,.56)
  const patch = new THREE.Vector3(clearing.x,height(clearing.x,clearing.z)+.6,clearing.z)
  function picture() {
    snap = false
    const photo = get('photo')
    photo.querySelector('a').href = photo.querySelector('img').src = canvas.toDataURL('image/jpeg',.93)
    photo.hidden = false
    shutter()
    if (weather.rain.value > .2 && weather.cover.value < .24 && light.night < .3) collect('sun')
    if (weather.pouring && weather.rain.value > .7) collect('storm')
    if (glowing.together(camera)) collect('fliesTogether')
    point.copy(bow.foot).project(camera)
    if (bow.strength > .35 && Math.abs(point.x) < 1 && Math.abs(point.y) < 1) collect('bow')
    open()
  }

  function push() {
    plank.nudge(plank.speed.dot(plank.way) < 0 ? -1.6 : 1.6)
    collect('swing')
  }
  function shake() {
    oak.bump(-.11,-.33,.28)
    life.startle(oak.base,2.5,null,.3)
    collect('oak')
  }
  function launch(x,z) {
    if (boat()?.launch(x,z)) collect('leaf')
  }
  function wish(at, reach) {
    if (clocks.puff(at,reach,Math.random()*2-1,Math.random()*2-1)) collect('wish')
  }
  let flower, stone
  function label(text, act) {
    const tag = document.createElement('button')
    const name = document.createElement('span')
    name.textContent = text
    tag.append(name)
    tag.setAttribute('aria-label',text)
    tag.onclick = act
    tag.hidden = true
    places.append(tag)
    return tag
  }
  const swing = label('Push swing',push), tree = label('Shake oak',shake)
  const seeds = label('Make a wish',() => wish(patch,clearing.radius*1.5))
  const leaf = label('Sail a leaf',() => launch(stream.x,stream.z))
  const pebble = label('Kick pebble',() => {
    stones.disturb(stone.position,.5,1,.4,3)
    collect('stone')
  })
  const lamps = label('Call fireflies',() => {
    glowing.gather(flower)
    collect('flies')
  })
  const breeze = label('Stir the wind',() => {
    flower.nudge(6,-2)
    gusts.blow()
    collect('wind')
  })

  // Keep a clear patch around each label. Only look for another flower when this
  // one has gone out of view, so the target stays put under a finger.
  const tags = [...places.children], shown = []
  function place(tag, at) {
    if (!at || shown.length === 3) return false
    point.copy(at).project(camera)
    const x = Math.round((1+point.x)*innerWidth/2), y = Math.round((1-point.y)*innerHeight/2)
    if (x < 70 || x > innerWidth-70 || y < (x < 335 ? 180 : 133) || y > innerHeight-Math.min(130,innerHeight*.2)) return false
    for (const other of shown) if (Math.abs(x-other.x) < 136 && Math.abs(y-other.y) < 72) return false
    if (tag.x !== x || tag.y !== y) {
      tag.style.transform = 'translate('+x+'px,'+y+'px)'
      tag.x = x
      tag.y = y
    }
    shown.push(tag)
    return true
  }
  let next = 0
  const loose = s => !s.held && s.velocity.lengthSq() < .1 && place(pebble,s.position)
  function flowersInView(tag) {
    if (flower && flower.health > .6 && place(tag,flower.top(point))) return
    flower = null
    for (let i = 0; i < 12; i++) {
      // Skip across clumps so the first dozen cover more than one corner.
      const f = flowers[Math.floor(next*flowers.length)]
      next = (next+.618034)%1
      if (f.health > .6 && place(tag,f.top(point))) { flower = f; break }
    }
  }
  return {push, shake, launch, wish,
    lead(at) { if (glowing.following) glowing.gather(at) },
    touch(x,y) {
      if (places.hidden) return false
      if (animals.touch(x,y)) return true
      for (const tag of shown) if (Math.hypot(x-tag.x,y-tag.y) < 22) {
        tag.click()
        return true
      }
      return false
    },
    frame() {
      animals.frame()
      if (snap) picture()
      if (places.hidden || book.open) return
      shown.length = 0
      if (!glowing.following) {
        if (glowing.awake) flowersInView(lamps)
        place(swing,plank.seat)
        place(tree,branch)
        if (clocks.ready) place(seeds,patch)
        place(leaf,boat()?.phase === 'none' && stream)
        if (!stone || !loose(stone)) stone = stones.stones.find(loose)
        if (!glowing.awake && !gusts.blowing && shown.length < 3) flowersInView(breeze)
      }
      for (const tag of tags) {
        const hide = !shown.includes(tag)
        if (tag.hidden !== hide) tag.hidden = hide
      }
    }
  }
}
