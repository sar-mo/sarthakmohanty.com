import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'

/*
 * Reads the code for slips: names that do not exist, imports that lead nowhere,
 * asking a number for something only an object has. TypeScript does the reading, but
 * nothing here is written in it. It guesses what an object looks like from how it
 * starts out, and then complains about whatever is added later. Those complaints
 * are left out, and only what is nearly always a mistake is shown.
 */
const certain = [
  'TS1', // Does not read as JavaScript at all.
  'TS2300','TS2304','TS2305','TS2307','TS2395','TS2448','TS2451','TS2454','TS2459','TS2552','TS2588','TS2614','TS2724',
  // Made and never used. A name that hides another one of the same name shows up here too.
  'TS6133','TS6192'
]
const plain = /does not exist on type '(number|string|boolean|void|\(.*\) => .*)'/
const {stdout, error} = spawnSync('tsc',['--pretty','false','--noUnusedLocals'],{encoding:'utf8'})
if (error) throw error
const slips = stdout.split('\n').filter(line => {
  const code = /error (TS\d+)/.exec(line)?.[1]
  return code && (certain.some(sure => sure === 'TS1' ? /^TS1\d{3}$/.test(code) : sure === code) || plain.test(line))
})
// Everything the robot does shares one `now`. A local one by that name hides it,
// and nothing complains: he just stops noticing things.
for (const file of readdirSync('src/robot',{recursive:true})) {
  if (!file.endsWith('.js') || file === 'alive.js') continue
  readFileSync(`src/robot/${file}`,'utf8').split('\n').forEach((line,i) => {
    if (/\b(const|let) now\b/.test(line)) slips.push(`src/robot/${file}(${i+1}): 'now' is shared by all of him. Call this something else.`)
  })
}
console.log(slips.join('\n') || 'No slips.')
process.exitCode = slips.length ? 1 : 0
