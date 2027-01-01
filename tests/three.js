/*
 * What we count on in three's own code, though nobody promised it would stay. Either we put something of
 * ours in its place, or we do the same in a shorter way, as src/drawing/quick.js does. If three goes about it
 * another way one day, nothing need fail: the picture is only wrong, or slow. So three.txt has a print of each,
 * from when somebody last read it: who of us counts on it, the file in three, the name (`*` is all of
 * the file) and the print. Once what this names has been read, `node tests/three.js read` takes new prints.
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const list = new URL('three.txt',import.meta.url), three = new URL('../node_modules/three/src/',import.meta.url)
const read = process.argv[2] === 'read', slips = []

async function textOf(file, name) {
  try {
    if (name === '*') return readFileSync(new URL(file,three),'utf8')
    const {value, get} = Object.getOwnPropertyDescriptor((await import(new URL(file,three))).default.prototype,name)
    return String(value ?? get)
  } catch { return null }
}
const lines = []
for (const line of readFileSync(list,'utf8').trim().split('\n')) {
  const [ours, file, name, was] = line.split(' '), text = await textOf(file,name)
  const print = text && createHash('sha256').update(text).digest('hex').slice(0,10)
  // What is gone cannot be read, so that only ends when nobody counts on it any more.
  if (!print) slips.push(`${ours} counts on ${name} in three/src/${file}, and it is gone.`)
  else if (print !== was && !read) slips.push(`${ours} counts on ${name} in three/src/${file}, and it is not what it was.`)
  lines.push([ours,file,name,print ?? was].join(' '))
}
if (read) writeFileSync(list,lines.join('\n')+'\n')
if (slips.length) console.log(slips.join('\n'))
process.exitCode = slips.length ? 1 : 0
