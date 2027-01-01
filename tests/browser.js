/*
 * A real browser, driven from Node with nothing to install: it talks to Chrome
 * directly. Set CHROME to the path of the browser if it is somewhere unusual.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const places = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
]
export const sizes = {desk:{width:1280,height:800,mobile:false}, phone:{width:390,height:844,mobile:true}, small:{width:640,height:480,mobile:false}}
// Three only warns of what it is about to take away.
const leaving = ({type, args}) => type === 'warning' && /THREE\..*(deprecated|renamed|replaced|removed)/.test(args[0]?.value)
export const sleep = ms => new Promise(done => setTimeout(done,ms))

/* An empty page. `before` runs in it ahead of anything the site does. */
export async function browser({size = 'desk', before = ''} = {}) {
  const chrome = places.find(place => place && existsSync(place))
  if (!chrome) throw Error('No Chrome found. Set CHROME to its path.')
  const {width,height,mobile} = sizes[size]
  const profile = mkdtempSync(join(tmpdir(),'meadow-'))
  // Machines without a graphics card, such as GitHub's, draw in software.
  const software = process.env.CI ? ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] : []
  const child = spawn(chrome,['--headless=new','--mute-audio','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run',...software,`--window-size=${width},${height}`,'about:blank'],{stdio:['ignore','ignore','pipe']})
  // However the test ends, the browser goes with it.
  process.on('exit',() => child.kill())
  const port = await new Promise((done,fail) => {
    child.on('exit',() => fail(Error('Chrome stopped before it started')))
    child.stderr.on('data',data => {
      const found = /127\.0\.0\.1:(\d+)/.exec(data)
      if (found) done(found[1])
    })
  })
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(target => target.type === 'page')
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise(done => { socket.onopen = done })
  const waiting = new Map(), errors = []
  let id = 0
  socket.onmessage = ({data}) => {
    const {id:to, method, params, result, error} = JSON.parse(data)
    if (to) {
      const {done,fail} = waiting.get(to)
      waiting.delete(to)
      if (error) fail(Error(error.message))
      else done(result)
    } else if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text)
    else if (method === 'Runtime.consoleAPICalled' && (params.type === 'error' || leaving(params))) errors.push(params.args.map(arg => arg.description ?? arg.value).join(' '))
  }
  const send = (method, params = {}) => new Promise((done,fail) => {
    waiting.set(++id,{done,fail})
    socket.send(JSON.stringify({id,method,params}))
  })
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile})
  if (mobile) await send('Emulation.setTouchEmulationEnabled',{enabled:true})
  if (before) await send('Page.addScriptToEvaluateOnNewDocument',{source:before})
  return {
    send, errors,
    goto:url => send('Page.navigate',{url}),
    /* Runs the body of an async function in the page and brings back what it returns. */
    async run(body) {
      const {result, exceptionDetails:wrong} = await send('Runtime.evaluate',{expression:`(async()=>{${body}})()`,awaitPromise:true,returnByValue:true})
      if (wrong) throw Error(wrong.exception?.description ?? wrong.text)
      return result.value
    },
    /* Asks again until the answer is yes. Gives back whether it ever was. */
    async until(question, seconds) {
      const end = Date.now()+seconds*1000
      while (Date.now() < end) {
        if (await this.run(`return !!(${question})`).catch(() => false)) return true
        await sleep(100)
      }
      return false
    },
    async picture(file) {
      const {data} = await send('Page.captureScreenshot',{format:'png'})
      writeFileSync(file,Buffer.from(data,'base64'))
    },
    async close() {
      socket.close()
      const gone = new Promise(done => child.on('exit',done))
      child.kill()
      await gone
      // Some of it may still be writing in there. What is left behind does no harm.
      try { rmSync(profile,{recursive:true,force:true,maxRetries:5}) } catch {}
    }
  }
}
