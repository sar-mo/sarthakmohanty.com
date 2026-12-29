import { keep, recall } from '../keep.js'

/*
 * The book of everybody who has been spotted: a print of each kind, or the shape of
 * one that has not been found yet, and where to look for it. One of a kind is enough.
 * Most of them also have something that is worth catching them at, and that is a star.
 */
// How each is called. Drawn as flat shapes, like everything else here.
export const pages = {
  rabbit:['Rabbit','M14 40l-4-7 2-8 8-6 7 1 3-5-5-11 2-2 5 5 2 7 2-9 3 0 0 10 3 5-1 5-5 3 1 6 4 4 0 2-9 0-3-3-5 3z'],
  bird:['Songbird','M4 33l12-7 5-9 8-5 7 1 3 4 6 2-6 2-1 8-7 7-6 2-1 5 3 0 0 2-7 0 1-7-6-2-10 1z'],
  butterfly:['Butterfly','M23 20l-3-8 1-1 3 7 3-7 1 1-3 8 7-7 9-2 2 5-3 9-8 4 5 5-2 6-6 1-5-9-5 9-6-1-2-6 5-5-8-4-3-9 2-5 9 2z'],
  duck:['Duck','M5 26l7 2 11-3 4-5-2-6 3-6 7-1 4 4 6 3-6 2-2 3 2 8-3 8-7 4-13 0-7-4z'],
  duckling:['Duckling','M10 29l5 0 6-3 1-4-2-5 3-6 7-1 5 4 5 2-5 3-3 4 2 6-3 6-5 3 0 3 3 1-6 0 0-4-5 0 0 3 3 1-6 0 0-4-4-4z'],
  gull:['Gull','M2 17l10-5 8 3 5 8 5-10 9-5 7 2-8 4-5 10-4 6 7 3-6 1-6 3-8-1-8 4 3-6-2-7-6-7z'],
  crab:['Crab','M15 24l-6-3-3-7 3-6 2 5 3-3 1 6-2 3 5 3 4-1-1-5 3 0 1 5 1-5 3 0-1 5 4 1 5-3-2-3 1-6 3 3 2-5 3 6-3 7-6 3 1 4 6 3 0 5-3-3-5-1 2 6-5-4-5 2-7 0-5-2-5 4 2-6-5 1-3 3 0-5 6-3z'],
  snail:['Snail','M4 38l5-4 4-3-2-8 5-8 8-3 8 3 4 7 0 6 3-4-1-8-3-5 2-1 3 5 2-6 2 1-1 7 2 6-3 9-6 6z'],
  worm:['Worm','M5 38l3-9 6-5 6 2 4 7 4 1 3-5 1-9 5-6 6 1 2 5-4-1-3 3 0 9-5 8-8 2-6-4-4-7-3 1-2 7z'],
  firefly:['Firefly','M21 15l-5-8 2-1 5 8 2 0 5-8 2 1-5 8 2 4 9 2 5 7-3 4-8-2-4-5 0 7-2 0 0 7-4 3-4-3 0-7-2 0 0-7-4 5-8 2-3-4 5-7 9-2z'],
  spider:['Spider','M20 19l1-4 3-1 3 1 1 4 6-7 5 3 3 6-2 0-3-4-3-1-5 6 8-2 5 8-2 0-4-5-5 1 5 5 1 9-2 0-1-8-4-3-1 5-5 3-5-3-1-5-4 3-1 8-2 0 1-9 5-5-5-1-4 5-2 0 5-8 8 2-5-6-3 1-3 4-2 0 3-6 5-3z'],
  // It is one of these until it is not.
  chick:['Chick','M24 6l7 6 5 11 0 9-5 7-7 3-7-3-5-7 0-9 5-11z']
}

// Where to find one, and what to catch it at: how that is called, and what it is doing then.
const about = {
  rabbit:['By the burrows, east of the oak','washing its face',['wash']],
  bird:['Around the big oak','having a bath',['bathe']],
  butterfly:['Wherever there are flowers'],
  duck:['On the pond','fast asleep',['asleep']],
  duckling:['Never far from their mother','following the robot',['adopt']],
  gull:['Down by the sea','fast asleep',['asleep']],
  crab:['On the sand, if you stand still','showing off its claw',['wave','duel']],
  snail:['On the stones, and more of them after rain','climbing',['climbing']],
  worm:['Comes up when it rains'],
  firefly:['After dark'],
  spider:['In its web, by the old garden','spinning',['spin']],
  chick:['There is an egg in the oak']
}
// What the rest of them may be up to. What is not here is not worth a word.
const words = {
  asleep:'asleep', graze:'grazing', grazing:'grazing', chew:'having a bite', eat:'having a bite', feed:'having a bite', feeding:'having a bite', forage:'looking for lunch', crop:'having a bite',
  listen:'all ears', rest:'resting', resting:'resting', stretch:'stretching', dig:'digging', peek:'peeking out', bolt:'running for it', sing:'singing', call:'calling', drink:'having a drink',
  preen:'preening', preening:'preening', brood:'on the nest', weave:'building a nest', flying:'in the air', soar:'in the air', away:'in the air', paddle:'paddling', line:'in line', ride:'getting a lift',
  tuck:'under a wing', near:'with its mother', travelling:'on her way', shut:'not at home', puddle:'at the puddle', held:'in trouble', carried:'in trouble', hunt:'hunting', hub:'waiting', out:'out for a walk'
}
export const caption = (kind, doing) => about[kind][2]?.includes(doing) ? about[kind][1] : words[doing] ?? ''

export function book({finished}) {
  const button = document.querySelector('#album'), sheet = document.querySelector('#book'), page = sheet.querySelector('ul'), one = sheet.querySelector('figure'), score = sheet.querySelector('p'), tally = button.querySelector('i')
  const found = recall('spotted',{}), kinds = Object.keys(pages)
  let fading
  const have = () => kinds.filter(kind => found[kind]).length, stars = () => kinds.filter(kind => found[kind]?.star).length
  const make = (name, text = '') => Object.assign(document.createElement(name),{textContent:text})

  function picture(kind) {
    if (found[kind]) return Object.assign(new Image(),{src:found[kind].print,alt:''})
    const shape = make('div')
    shape.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${pages[kind][1]}"/></svg>`
    return shape.firstChild
  }
  function open() {
    page.replaceChildren(...kinds.map(kind => {
      const cell = make('li'), look = make('button')
      look.type = 'button'
      look.append(picture(kind),make('b',pages[kind][0]))
      if (found[kind]?.star) look.append(make('i','★'))
      look.addEventListener('click',() => show(kind))
      cell.append(look)
      return cell
    }))
    score.textContent = `${have()} of ${kinds.length}${stars() ? `, and ${stars()} ★` : ''}`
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
    const [where,wish] = about[kind], entry = found[kind]
    one.replaceChildren(picture(kind),make('b',pages[kind][0]+(entry?.star ? ' ★' : '')),
      make('span',!entry ? where : entry.star || !wish ? entry.note ?? '' : `Can you catch one ${wish}?`))
  }
  one.addEventListener('click',() => show(null))
  button.addEventListener('click',() => { open(); button.blur() })
  sheet.addEventListener('click',event => { if (event.target === sheet || event.target.closest('.close')) sheet.close() })

  return {
    button,
    get open() { return sheet.open },
    /* Nobody has been spotted yet. */
    get empty() { return !have() },
    /* The newest print is the one that is kept, unless there was a star on the last.
       Says whether there is anything new about this one: 'kind', 'star' or nothing. */
    add(kind, doing, print) {
      const old = found[kind], star = !!about[kind][2]?.includes(doing)
      if (old?.star && !star) return ''
      found[kind] = {print,note:caption(kind,doing),star}
      keep('spotted',found)
      if (!old && have() === kinds.length) finished()
      return !old ? 'kind' : star && !old.star ? 'star' : ''
    },
    /* Says how far along that is, for a moment. */
    count(news) {
      tally.textContent = news === 'star' ? `${stars()} ★` : `${have()} of ${kinds.length}`
      button.classList.add('counting')
      clearTimeout(fading)
      fading = setTimeout(() => button.classList.remove('counting'),2200)
    }
  }
}
