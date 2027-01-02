/*
 * For changes that should change nothing. Before starting:   pnpm replay save
 * and after every step:                                      pnpm replay
 * Any difference, down to where a crab stands, is pointed out to the second.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { differ, replay } from './replay.js'
import { source } from './server.js'

const folder = new URL('../node_modules/.replays/',import.meta.url)
const lives = [
  {seed:1,hour:13,minutes:10}, {seed:2,hour:21,minutes:10}, {seed:3,hour:18.4,minutes:10}, {seed:4,hour:7.2,minutes:10},
  {seed:5,hour:13,minutes:10}, {seed:6,hour:13,minutes:6,driven:true}, {seed:7,hour:21,minutes:6,driven:true}
]
const saving = process.argv[2] === 'save'
const site = await source()
mkdirSync(folder,{recursive:true})
let wrong = 0
await Promise.all(lives.map(async life => {
  const file = new URL(`${life.seed}.json`,folder)
  const name = `seed ${life.seed} at ${life.hour}${life.driven ? ', driven' : ''}`
  const {seconds, errors} = await replay(site.origin,life)
  if (saving) writeFileSync(file,JSON.stringify(seconds))
  const other = differ(JSON.parse(readFileSync(file,'utf8')),seconds)
  if (other || errors.length) wrong++
  let verdict = 'the same'
  if (saving) verdict = 'saved'
  else if (other) verdict = `differs at ${other.second} s\n  was ${other.before}\n  now ${other.after}`
  console.log(name,verdict,...errors.slice(0,2))
}))
await site.close()
process.exit(wrong ? 1 : 0)
