/*
 * The same minutes of the same life, as fast as they can be worked out. The page
 * gets a clock that only moves when it is told to, so a slow computer and a fast
 * one see exactly the same thing. Nothing is drawn. With `driven`, somebody is at
 * the controls every other half minute: walking, running, firing and leaning in.
 */
import { browser } from './browser.js'

const clock = `
  window.queue = []; window.now = 0
  const day = new Date(2026,5,15,13).getTime(), RealDate = Date, later = setTimeout, due = []
  window.Date = class extends RealDate {
    constructor(...args) { args.length ? super(...args) : super(day+now) }
    static now() { return day+now }
  }
  window.requestAnimationFrame = act => queue.push(act)
  performance.now = () => now
  // Short waits only let the page breathe while it loads. The rest go by the clock.
  window.setTimeout = (act, ms = 0, ...args) => ms < 50 ? later(act,ms,...args) : due.push({at:now+ms,act})
  window.tick = ms => {
    now += ms
    for (const one of due.filter(one => one.at <= now)) { due.splice(due.indexOf(one),1); one.act() }
    for (const act of queue.splice(0)) act(now)
  }
  // Sounds are worked out on another thread, in their own time.
  delete window.AudioContext; delete window.webkitAudioContext; delete window.OfflineAudioContext`

export async function replay(origin, {seed = 1, minutes = 5, hour = 13, driven = false} = {}) {
  const page = await browser({size:'small',before:clock})
  try {
    // Nothing is drawn, so it does not matter who would. WebGPU goes on in its own time, not in ours.
    await page.goto(`${origin}/?webgl&seed=${seed}&hour=${hour}`)
    if (!await page.until('window.robot?.wild && robot.renderer.getAnimationLoop()',60)) throw Error(`The world never started. ${page.errors}`)
    const seen = await page.run(`
      robot.renderer.shadowMap.autoUpdate = false
      for (let i = 0; i < 8; i++) tick(25)
      if (document.body.classList.contains('loading')) throw Error('Still loading after eight frames')
      ;[...document.querySelectorAll('button')].find(button => button.textContent === 'Explore').click()
      robot.post.render = robot.renderer.render = () => {}
      const seconds = [], round = n => +n.toFixed(2), canvas = document.querySelector('canvas')
      const key = (type,key) => window.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true}))
      const point = type => canvas.dispatchEvent(new PointerEvent(type,{clientX:420,clientY:180,button:0,buttons:1,pointerId:1,pointerType:'mouse',bubbles:true}))
      // What happens at each second of a minute, for someone who cannot sit still.
      const habits = {
        2:() => key('keydown','d'), 6:() => key('keydown','w'), 9:() => key('keyup','d'), 10:() => key('keydown','Shift'),
        13:() => { key('keyup','Shift'); key('keyup','w') }, 15:() => point('pointermove'), 16:() => point('pointerdown'), 19:() => point('pointerup'),
        20:() => key('keydown','a'), 23:() => { key('keyup','a'); key('keydown','s') }, 27:() => key('keyup','s'),
        28:() => canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-240,bubbles:true,cancelable:true}))
      }
      for (let s = 0; s < ${minutes*60}; s++) {
        if (${driven}) habits[s%60]?.()
        for (let i = 0; i < 40; i++) tick(25)
        const {x,z} = robot.player
        let animals = 0
        for (const {at} of robot.life.all) animals += at.x*1.7+at.z
        // And how all of them hold themselves, as they would be drawn.
        for (const part of robot.wild.world.zoo.mesh._matricesTexture.image.data) animals += part
        seconds.push([robot.mind.activity,round(x),round(z),round(animals),round(robot.camera.zoom),round(robot.fire.charge),
          round(robot.mind.pose.height),round(robot.head.rotation.x),round(robot.head.rotation.z)].join(' '))
        if (s%5 === 0) await new Promise(done => setTimeout(done))
      }
      return seconds`)
    return {seconds:seen, errors:page.errors}
  } finally { await page.close() }
}

/* Where two lives part ways, or null if they never do. */
export function differ(a, b) {
  const at = a.findIndex((line,i) => line !== b[i])
  return at < 0 && a.length === b.length ? null : {second:at, before:a[at], after:b[at]}
}
