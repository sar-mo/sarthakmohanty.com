/* Whatever happens to the visitor's connection, the doorstep must not be the end of it. */
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { browser } from './browser.js'
import { built } from './server.js'

// Drawing without a graphics card takes its time.
const patience = process.env.CI ? 90 : 25
let site
before(async () => { site = await built() })
after(() => site.close())

async function visit({size, script = '', stop, block, hour = 13, way = ''}, look) {
  const page = await browser({size,before:script})
  try {
    if (stop) await page.send('Fetch.enable',{patterns:[{urlPattern:stop}]})
    if (block) { await page.send('Network.enable'); await page.send('Network.setBlockedURLs',{urls:block}) }
    await page.goto(`${site.origin}/?hour=${hour}${way}`)
    await look(page)
  } finally { await page.close() }
}
const opens = async page => {
  assert.ok(await page.until('!document.body.classList.contains("loading")',patience),`still loading after ${patience} s: ${page.errors}`)
  assert.equal(await page.run('return document.querySelector("#error").textContent'),'')
  await page.run('[...document.querySelectorAll("button")].find(button => button.textContent === "Explore").click()')
  assert.ok(await page.until('!document.body.classList.contains("intro") && !document.body.classList.contains("leaving")',patience),'the way in never finished')
}

test('the site opens', {concurrency:process.env.CI ? 1 : 3}, async t => {
  await Promise.all([
    // As it is now, the way it is going to be, and that without WebGPU: see src/drawing/renderer.js.
    ...[{size:'desk',hour:13},{size:'phone',hour:21},{size:'desk',hour:13,way:'&webgl'},{size:'phone',hour:21,way:'&webgl'}].map(how => t.test(`${how.size} at ${how.hour}${how.way ?? ''}`,() => visit(how,async page => {
      await opens(page)
      assert.deepEqual(page.errors,[])
    }))),
    t.test('the animals never arrive',() => visit({stop:'*wildlife*'},async page => {
      await opens(page)
      // Nor does looking out of his eyes wait for them. Without a graphics card that takes minutes.
      if (process.env.CI) return
      await page.run('document.querySelector("#eyes").click()')
      assert.ok(await page.until('document.body.classList.contains("inside")',patience),'his eyes never opened')
    })),
    t.test('the packed robot never arrives',() => visit({script:`
      const ask = fetch
      window.fetch = (url, how) => String(url.url ?? url).includes('.bin') ? new Promise((_,fail) => how?.signal?.addEventListener('abort',() => fail(how.signal.reason))) : ask(url,how)`},opens)),
    t.test('the graphics card never says it is ready',() => visit({way:'&webgl',script:`
      const ask = WebGL2RenderingContext.prototype.getProgramParameter
      WebGL2RenderingContext.prototype.getProgramParameter = function(program, what) { return what === 0x91B1 ? false : ask.call(this,program,what) }`},opens)),
    t.test('WebGPU is taken away meanwhile',() => visit({script:`
      const ask = window.GPUAdapter?.prototype.requestDevice
      if (ask) GPUAdapter.prototype.requestDevice = async function(what) {
        const device = await ask.call(this,what)
        Object.defineProperty(device,'lost',{value:new Promise(done => setTimeout(done,500,{reason:'unknown',message:'a test'}))})
        return device
      }`},async page => {
      await page.until('document.querySelector("canvas") && performance.now() > 1500',patience)
      await opens(page)
    })),
    t.test('no robot at all says so',() => visit({block:['*robot*.bin','*robot.glb']},async page => {
      assert.ok(await page.until('document.querySelector("#error").textContent',patience))
      assert.ok(await page.run('return [...document.querySelectorAll("button")].some(button => button.textContent === "Try again" && !button.disabled)'))
      assert.deepEqual(page.errors.filter(error => error.includes('TypeError')),[])
    }))
  ])
})
