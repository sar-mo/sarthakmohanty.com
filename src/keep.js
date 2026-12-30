/*
 * What the meadow remembers between visits, such as how far the nest has got.
 * It stays in this browser and goes nowhere else. Private windows may refuse,
 * and then every visit is the first. Each thing is written by itself, so that a
 * footpath does not write all the photographs again, and two windows do not
 * undo each other.
 */
const under = key => 'meadow.'+key
const waiting = new Map()
let due = 0
// There may be no later: a phone can drop the page as soon as it is out of sight.
export function save() {
  clearTimeout(due)
  due = 0
  for (const [key,value] of waiting) try {
    value === undefined ? localStorage.removeItem(under(key)) : localStorage.setItem(under(key),JSON.stringify(value))
    waiting.delete(key)
  } catch { /* No room for this one. There may be next time. */ }
}
export function recall(key, otherwise) {
  if (waiting.has(key)) return waiting.get(key) ?? otherwise
  try { return JSON.parse(localStorage.getItem(under(key))) ?? otherwise } catch { return otherwise }
}
export function keep(key, value) {
  waiting.set(key,value)
  // Several changes close together are written once.
  due ||= setTimeout(save,4000)
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',() => { if (document.hidden) save() })

// It used to be one thing, under one name.
try {
  const old = JSON.parse(localStorage.getItem('meadow'))
  localStorage.removeItem('meadow')
  for (const key in old) waiting.set(key,old[key])
  save()
} catch {}
