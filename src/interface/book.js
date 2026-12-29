import { keep, recall } from '../keep.js'

/*
 * The book of everybody who has been spotted: a print of each kind, or the shape of
 * one that has not been found yet. It counts who was seen, not how often.
 */
// How each is called, one and several. Drawn as flat shapes, like everything else here.
export const pages = {
  rabbit:['Rabbit','Rabbits','M14 40l-4-7 2-8 8-6 7 1 3-5-5-11 2-2 5 5 2 7 2-9 3 0 0 10 3 5-1 5-5 3 1 6 4 4 0 2-9 0-3-3-5 3z'],
  bird:['Songbird','Songbirds','M4 33l12-7 5-9 8-5 7 1 3 4 6 2-6 2-1 8-7 7-6 2-1 5 3 0 0 2-7 0 1-7-6-2-10 1z'],
  butterfly:['Butterfly','Butterflies','M23 20l-3-8 1-1 3 7 3-7 1 1-3 8 7-7 9-2 2 5-3 9-8 4 5 5-2 6-6 1-5-9-5 9-6-1-2-6 5-5-8-4-3-9 2-5 9 2z'],
  duck:['Duck','Ducks','M5 26l7 2 11-3 4-5-2-6 3-6 7-1 4 4 6 3-6 2-2 3 2 8-3 8-7 4-13 0-7-4z'],
  duckling:['Duckling','Ducklings','M10 29l5 0 6-3 1-4-2-5 3-6 7-1 5 4 5 2-5 3-3 4 2 6-3 6-5 3 0 3 3 1-6 0 0-4-5 0 0 3 3 1-6 0 0-4-4-4z'],
  gull:['Gull','Gulls','M2 17l10-5 8 3 5 8 5-10 9-5 7 2-8 4-5 10-4 6 7 3-6 1-6 3-8-1-8 4 3-6-2-7-6-7z'],
  crab:['Crab','Crabs','M15 24l-6-3-3-7 3-6 2 5 3-3 1 6-2 3 5 3 4-1-1-5 3 0 1 5 1-5 3 0-1 5 4 1 5-3-2-3 1-6 3 3 2-5 3 6-3 7-6 3 1 4 6 3 0 5-3-3-5-1 2 6-5-4-5 2-7 0-5-2-5 4 2-6-5 1-3 3 0-5 6-3z'],
  snail:['Snail','Snails','M4 38l5-4 4-3-2-8 5-8 8-3 8 3 4 7 0 6 3-4-1-8-3-5 2-1 3 5 2-6 2 1-1 7 2 6-3 9-6 6z'],
  worm:['Worm','Worms','M5 38l3-9 6-5 6 2 4 7 4 1 3-5 1-9 5-6 6 1 2 5-4-1-3 3 0 9-5 8-8 2-6-4-4-7-3 1-2 7z'],
  firefly:['Firefly','Fireflies','M21 15l-5-8 2-1 5 8 2 0 5-8 2 1-5 8 2 4 9 2 5 7-3 4-8-2-4-5 0 7-2 0 0 7-4 3-4-3 0-7-2 0 0-7-4 5-8 2-3-4 5-7 9-2z'],
  spider:['Spider','Spiders','M20 19l1-4 3-1 3 1 1 4 6-7 5 3 3 6-2 0-3-4-3-1-5 6 8-2 5 8-2 0-4-5-5 1 5 5 1 9-2 0-1-8-4-3-1 5-5 3-5-3-1-5-4 3-1 8-2 0 1-9 5-5-5-1-4 5-2 0 5-8 8 2-5-6-3 1-3 4-2 0 3-6 5-3z'],
  // It is one of these until it is not.
  chick:['Chick','Chicks','M24 6l7 6 5 11 0 9-5 7-7 3-7-3-5-7 0-9 5-11z']
}

export function book({totals}) {
  const button = document.querySelector('#album'), sheet = document.querySelector('#book'), page = sheet.querySelector('ul'), tally = button.querySelector('i')
  const found = recall('spotted',{})
  let fading
  const sum = counts => Object.values(counts).reduce((all,one) => all+one,0)
  const seen = kind => found[kind]?.who.length ?? 0

  function open() {
    const all = totals()
    page.replaceChildren(...Object.entries(pages).filter(([kind]) => all[kind] || seen(kind)).map(([kind,[one,many,shape]]) => {
      const cell = document.createElement('li'), name = document.createElement('b'), count = document.createElement('span')
      const of = Math.max(all[kind] ?? 0,seen(kind))
      if (found[kind]) {
        const print = new Image()
        print.src = found[kind].print
        print.alt = ''
        cell.append(print)
      } else cell.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${shape}"/></svg>`
      name.textContent = of === 1 ? one : many
      count.textContent = `${seen(kind)} of ${of}`
      cell.append(name,count)
      return cell
    }))
    button.classList.remove('counting')
    sheet.showModal()
    sheet.scrollTop = 0
  }
  button.addEventListener('click',() => { open(); button.blur() })
  sheet.addEventListener('click',event => { if (event.target === sheet || event.target.closest('button')) sheet.close() })

  return {
    button,
    get open() { return sheet.open },
    /* Nobody has been spotted yet. */
    get empty() { return !sum(Object.fromEntries(Object.keys(found).map(kind => [kind,seen(kind)]))) },
    /* The newest print is the one that is kept. True if this one is new. */
    add(kind, who, print) {
      const entry = found[kind] ??= {who:[]}, fresh = !entry.who.includes(who) && entry.who.length < (totals()[kind] ?? Infinity)
      if (fresh) entry.who.push(who)
      entry.print = print
      keep('spotted',found)
      return fresh
    },
    /* Says how many of them that makes, for a moment. */
    count(kind) {
      tally.textContent = `${seen(kind)} of ${totals()[kind]}`
      button.classList.add('counting')
      clearTimeout(fading)
      fading = setTimeout(() => button.classList.remove('counting'),2200)
    }
  }
}
