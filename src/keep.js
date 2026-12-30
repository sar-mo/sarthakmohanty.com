/*
 * What the meadow remembers between visits, such as how far the nest has got.
 * It stays in this browser and goes nowhere else. Private windows may refuse,
 * and then every visit is the first.
 */
const name = 'meadow'
let kept = {}
try { kept = JSON.parse(localStorage.getItem(name)) ?? {} } catch {}
let due = 0
// There may be no later: a phone can drop the page as soon as it is out of sight.
const save = () => { clearTimeout(due); due = 0; try { localStorage.setItem(name,JSON.stringify(kept)) } catch {} }
export const recall = (key, otherwise) => kept[key] ?? otherwise
export function keep(key, value) {
  kept[key] = value
  // Several changes close together are written once.
  due ||= setTimeout(save,4000)
}
export function forget() { kept = {}; save() }
const leaving = () => { if (due) save() }
addEventListener('pagehide',leaving)
document.addEventListener('visibilitychange',() => { if (document.hidden) leaving() })
