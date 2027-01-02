/* Left alone, or driven about, he should have a good time and nothing should break. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { browser } from './browser.js'
import { differ, replay } from './replay.js'
import { source } from './server.js'

let site
before(async () => { site = await source() })
after(() => site.close())

const dull = new Set(['idle','stroll','scan','pause','settle','home'])
const doing = second => second.split(' ')[0]

test('minutes of life', {concurrency:process.env.CI ? 2 : 5}, async t => {
  await Promise.all([
    ...[{seed:11,hour:13},{seed:12,hour:21}].map(life => t.test(`left alone at ${life.hour}`,async () => {
      const {seconds, errors} = await replay(site.origin,{...life,minutes:8})
      assert.deepEqual(errors,[])
      assert.ok(!seconds.some(second => second.includes('NaN')),'somebody is nowhere')
      const things = new Set(seconds.map(doing))
      assert.ok(things.size >= 10,`only did ${[...things].join(', ')}`)
      assert.ok(things.has('company'),'never visited anybody')
      let still = 0, longest = 0
      for (const second of seconds) {
        still = dull.has(doing(second)) ? still+1 : 0
        longest = Math.max(longest,still)
      }
      assert.ok(longest <= 25,`nothing happened for ${longest} s`)
    })),
    t.test('driven',async () => {
      const {seconds, errors} = await replay(site.origin,{seed:14,minutes:5,driven:true})
      assert.deepEqual(errors,[])
      assert.ok(seconds.some(second => doing(second) === 'manual'))
      assert.ok(seconds.some(second => doing(second) !== 'manual'),'never went back to his own life')
      assert.ok(seconds.some(second => +second.split(' ')[5] > .3),'the laser never charged')
    }),
    t.test('the same seed is the same life',async () => {
      const [a,b] = await Promise.all([0,1].map(() => replay(site.origin,{seed:15,minutes:3})))
      assert.equal(differ(a.seconds,b.seconds),null)
    })
  ])
})

// The two would drift apart without anybody noticing: he would get wet feet where there is no water.
test('the page and the shaders come to the same', async () => {
  const page = await browser({size:'small'})
  try {
    await page.goto(`${site.origin}/robots.txt`)
    assert.deepEqual(await page.run('return (await import("/tests/sums.js")).differences()'),[])
    assert.deepEqual(page.errors,[])
  } finally { await page.close() }
})
