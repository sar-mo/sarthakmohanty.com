import { keep, recall } from '../keep.js'

/*
 * The book of everybody who has been spotted: a print of each kind, or the shape of
 * one that has not been found yet, and where to look for it. One of a kind is enough:
 * whoever is in the book is left in peace.
 */
// How each is called. Drawn as flat shapes, like everything else here.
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

// Where to find one.
const where = {
  rabbit:'By the burrows, east of the oak',
  bird:'Around the big oak',
  bee:'On the hibiscus and the fireweed',
  butterfly:'Wherever there are flowers',
  dragonfly:'Over the pond, and among the bulrushes',
  duck:'On the pond',
  duckling:'Never far from their mother',
  gull:'Down by the sea',
  crab:'On the sand, if you stand still',
  snail:'On the stones, and more of them after rain',
  ladybird:'Up the stem of a flower, on a dry day',
  ant:'In a line, on the way to somewhere',
  pillbug:'Under the leaves, where it is damp',
  worm:'Comes up when it rains',
  firefly:'After dark',
  spider:'In its web, by the old garden',
  chick:'There is an egg in the oak'
}

export function book() {
  const button = document.querySelector('#album'), sheet = document.querySelector('#book'), page = sheet.querySelector('ul'), one = sheet.querySelector('figure'), score = sheet.querySelector('p'), tally = button.querySelector('i')
  // An earlier book had other prints in it, cut from the screen. They are not worth keeping.
  if (recall('spotted')) keep('spotted',undefined)
  const found = recall('prints',{}), kinds = Object.keys(pages)
  let fading
  const have = () => kinds.filter(kind => found[kind]).length
  const make = (name, text = '') => Object.assign(document.createElement(name),{textContent:text})

  function picture(kind) {
    const face = make('span')
    if (found[kind]) face.append(Object.assign(new Image(),{src:found[kind].print,alt:''}))
    else face.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${pages[kind][1]}"/></svg>`
    return face
  }
  function open() {
    page.replaceChildren(...kinds.map(kind => {
      const cell = make('li'), look = make('button')
      look.type = 'button'
      look.className = found[kind] ? 'paper' : 'paper missing'
      look.append(picture(kind),make('b',pages[kind][0]))
      look.addEventListener('click',() => show(kind))
      cell.append(look)
      return cell
    }))
    score.textContent = `${have()} of ${kinds.length}`
    show(null)
    button.classList.remove('counting')
    if (!sheet.open) sheet.showModal()
    sheet.scrollTop = 0
  }
  // One of them by itself, with what is known about it. Touch it again to go back.
  function show(kind) {
    page.hidden = score.hidden = !!kind
    one.hidden = !kind
    if (!kind) return
    const card = make('div')
    card.className = found[kind] ? 'paper' : 'paper missing'
    card.append(picture(kind),make('b',pages[kind][0]))
    one.replaceChildren(card,make('p',found[kind] ? '' : where[kind]))
  }
  one.addEventListener('click',() => show(null))
  button.addEventListener('click',() => { open(); button.blur() })
  sheet.addEventListener('click',event => { if (event.target === sheet || event.target.closest('.close')) sheet.close() })

  return {
    button,
    get open() { return sheet.open },
    /* Nobody has been spotted yet. */
    get empty() { return !have() },
    has:kind => kind in found,
    add(kind, print) {
      found[kind] = {print:''}
      // Turned into something that can be kept later on, so that nothing waits for it.
      print.toBlob( blob => {
        const reader = new FileReader()
        reader.onload = () => { found[kind].print = reader.result; keep('prints',found) }
        reader.readAsDataURL(blob)
      },'image/jpeg',.86)
    },
    /* Says how far along that is, for a moment. */
    count() {
      tally.textContent = `${have()} of ${kinds.length}`
      button.classList.add('counting')
      clearTimeout(fading)
      fading = setTimeout(() => button.classList.remove('counting'),2200)
    }
  }
}
