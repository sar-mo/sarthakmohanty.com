const style = `
#debug{position:fixed;top:84px;left:20px;z-index:9;width:236px;max-height:calc(100dvh - 104px);overflow:auto;padding:10px 12px 12px;border-radius:10px;background:#17151fe0;color:#e9e6f5;font:12px/1.5 ui-monospace,Menlo,monospace;user-select:none;-webkit-user-select:none}
#debug .fps{display:flex;align-items:baseline;gap:8px;cursor:pointer}
#debug .fps b{font-size:26px;line-height:1.1}
#debug .graph{display:block;position:static;width:100%;height:36px;margin:6px 0;touch-action:auto;image-rendering:auto}
#debug dl{display:grid;grid-template-columns:auto 1fr;gap:0 10px;margin:0}
#debug dt{opacity:.6}#debug dd{margin:0;text-align:right;white-space:nowrap}
#debug h2{margin:10px 0 4px;font:inherit;opacity:.6}
#debug .bill dt{white-space:nowrap}#debug .bill dd{overflow:hidden;text-overflow:ellipsis}#debug .row{display:flex;flex-wrap:wrap;gap:4px}
#debug button{min-height:28px;padding:3px 8px;border:0;border-radius:6px;background:#ffffff1c;color:inherit;font:inherit;cursor:pointer}
#debug button:hover{background:#ffffff33}#debug button[aria-pressed=true]{background:#c4213a}
#debug .slide[hidden]{display:none}#debug .slide{display:flex;align-items:center;gap:8px}#debug .slide input{flex:1;min-width:0;height:28px;margin:0;accent-color:#c4213a;cursor:pointer}
#debug.small{width:auto}#debug.small>:not(.fps,.doing){display:none}
#debug .doing{display:flex;align-items:center;gap:7px;font-size:15px}#debug .doing::before{content:'';width:8px;height:8px;border-radius:50%;background:#7fd08a}#debug .doing.manual::before{background:#f0c356}
@media(max-width:720px),(max-height:600px){#debug{top:calc(76px + env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));width:210px;max-height:calc(55dvh)}}`

/*
 * Numbers and switches for whoever is building this. Opens with #debug in the
 * address, and is only downloaded then. Click the frame rate to fold it away.
 */
export function debug({eyes, ready, renderer, state, doing, acts, act, choices, places, visit, whereabouts, animals, closed, light, moon, zoom, canvas, measure}) {
  const sheet = document.createElement('style')
  sheet.textContent = style
  const panel = document.createElement('section')
  panel.id = 'debug'
  panel.setAttribute('aria-label','Debug panel')
  panel.innerHTML = `<div class="fps" title="Fold away"><b>--</b><span>fps</span><span class="worst"></span></div><div class="doing" title="What the robot is doing"></div>
    <canvas class="graph" width="424" height="72"></canvas><dl></dl>
    <h2>Hour <output class="time"></output></h2><div class="slide hour"><input type="range" min="0" max="24" step=".05" aria-label="Hour of day"></div><h2>Tide <output class="level"></output></h2><div class="slide tide"><input type="range" min="-.3" max=".3" step=".01" aria-label="Height of the tide"></div><h2>Camera</h2><div class="row camera"></div><div class="slide sight" hidden><input type="range" min="40" max="110" step="1" aria-label="How wide he sees"><output></output></div><h2>Zoom <output class="near"></output></h2><div class="slide zoom"><input type="range" min="-2" max="1" step=".02" value="0" aria-label="Camera zoom"></div><h2>Speed</h2><div class="row speed"></div><h2>Make it</h2><div class="row acts"></div><h2>Take him to</h2><div class="row places"></div><div class="choices"></div><h2>What costs what</h2><div class="row prices"></div><dl class="bill"></dl><h2>Who is about</h2><dl class="wild"></dl>`
  document.head.append(sheet)
  document.body.append(panel)
  const find = name => panel.querySelector(name)
  const button = (row, name, run) => {
    const made = document.createElement('button')
    made.type = 'button'
    made.textContent = name
    // Lets go of the focus, so the keyboard still drives the robot.
    made.addEventListener('click',() => { run(made); made.blur() })
    find(row).append(made)
    return made
  }
  // Starts folded where it would cover the robot.
  panel.classList.toggle('small',Math.min(innerWidth,innerHeight) < 600)
  find('.fps').addEventListener('click',() => panel.classList.toggle('small'))
  const speeds = [1,.5,.25,.1].map(rate => [rate,button('.speed',rate === 1 ? 'normal' : `${rate}×`,() => { api.rate = rate; mark() })])
  const mark = () => speeds.forEach(([rate,made]) => made.setAttribute('aria-pressed',rate === api.rate))
  const buttons = acts.map(name => [name,button('.acts',name,() => act(name))])
  // What it is up to, and which button that is.
  let said
  const say = () => {
    const now = doing()
    if (now === said) return
    said = now
    find('.doing').textContent = now
    find('.doing').classList.toggle('manual',now === 'manual')
    for (const [name,made] of buttons) made.setAttribute('aria-pressed',name === now)
  }
  // In each of these rows the button that is lit is how things are now.
  const rows = [[whereabouts,places.map(name => [name,button('.places',name,() => visit(name))])]]
  Object.entries(choices).forEach(([title,[options,now]],i) => {
    find('.choices').insertAdjacentHTML('beforeend',`<h2>${title}</h2><div class="row" id="choice${i}"></div>`)
    rows.push([now,Object.entries(options).map(([name,run]) => [name,button(`#choice${i}`,name,run)])])
  })
  // Whoever asks for his eyes too soon sees here how far they are.
  const wait = () => {
    const [,made] = cameras[1], much = eyes.awaited && ready() < 1 ? Math.round(ready()*100) : null, text = much === null ? 'his eyes' : `Getting ready ${much}%`
    if (made.textContent === text) return
    made.textContent = text
    made.title = much === null ? '' : 'Press again to stay up here'
    made.style.background = much === null ? '' : `linear-gradient(90deg,#c4213a ${much}%,#ffffff1c 0)`
  }
  const lit = () => { for (const [now,made] of rows) { const on = now(); for (const [name,one] of made) { const so = String(name === on); if (one.getAttribute('aria-pressed') !== so) one.setAttribute('aria-pressed',so) } } }

  // Drag through the day.
  const slider = find('.hour input'), told = find('.time')
  const tell = () => {
    const minutes = Math.round(light.hour*60)%1440
    told.textContent = `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`
  }
  slider.addEventListener('input',() => { light.hour = Number(slider.value); tell() })
  slider.addEventListener('change',() => slider.blur())

  // The sea takes a moment to follow. `auto` gives it back to the moon.
  const float = find('.tide input'), depth = find('.level')
  const sound = () => {
    const level = moon.level
    depth.textContent = `${level < 0 ? '−' : '+'}${Math.abs(level).toFixed(2)} ${moon.held ? 'held' : moon.rising ? 'rising' : 'falling'}`
  }
  float.addEventListener('input',() => { moon.level = Number(float.value) })
  float.addEventListener('change',() => float.blur())
  button('.tide','auto',() => { moon.level = null })

  // Each step of the slider doubles or halves it. The wheel does the same.
  const lens = find('.zoom input')
  const look = value => {
    lens.value = value
    const times = 2**Number(lens.value)
    find('.near').textContent = `${times.toFixed(2)}×`
    zoom(times)
  }
  lens.addEventListener('input',() => look(lens.value))
  lens.addEventListener('change',() => lens.blur())
  button('.zoom','reset',() => look(0))
  const wheel = event => { event.preventDefault(); look(Number(lens.value)-event.deltaY*.0025) }
  canvas.addEventListener('wheel',wheel,{passive:false})
  look(0)

  // From above, or from where the beam comes out of his head.
  const sight = find('.sight'), wide = sight.querySelector('input'), degrees = sight.querySelector('output')
  const cameras = [['from above',false],['his eyes',true]].map(([name,on]) => [on,button('.camera',name,() => see(on && !eyes.awaited))])
  function see(on) {
    eyes.enter(on)
    sight.hidden = !on
    for (const [which,made] of cameras) made.setAttribute('aria-pressed',which === on)
    wide.value = eyes.wide
    degrees.textContent = `${eyes.wide}°`
  }
  wide.addEventListener('input',() => { eyes.wide = Number(wide.value); degrees.textContent = `${eyes.wide}°` })
  wide.addEventListener('change',() => wide.blur())
  see(eyes.on)

  // Everything stands still for some seconds while it is worked out.
  button('.prices','measure',async made => {
    if (made.disabled) return
    made.disabled = true
    // What cost most comes first, and that may have changed since the last time.
    for (const label of find('.bill').querySelectorAll('dt')) delete values[label.textContent]
    find('.bill').replaceChildren()
    try {
      const {whole,script,parts,gpu} = await measure(share => { made.textContent = `${share}%` })
      const ms = value => `${value.toFixed(2)} ms`
      show('a picture',ms(whole),'.bill')
      show('its script',ms(script),'.bill')
      for (const [name,value] of parts) show(name,ms(value),'.bill')
      show('WebGPU',gpu,'.bill')
    } catch (error) { show('failed',error.message,'.bill') }
    made.disabled = false
    made.textContent = 'measure'
  })

  const values = {}
  function show(name, value, list = 'dl') {
    if (!values[name]) {
      const label = document.createElement('dt')
      label.textContent = name
      values[name] = document.createElement('dd')
      find(list).append(label,values[name])
    }
    if (values[name].textContent !== value) values[name].textContent = value
  }
  const graph = find('.graph'), pen = graph.getContext('2d')
  const history = []
  let began = 0, last = 0, since = 0, frames = 0, worst = 0, work = 0
  renderer.info.autoReset = false

  const api = {
    rate:1,
    begin(now) {
      began = performance.now()
      renderer.info.reset()
      const took = now-last
      last = now
      // The first frame, and the gap after a hidden tab comes back.
      if (took > 1000 || took <= 0) { since = now; frames = worst = work = 0; return }
      history.push(took)
      if (history.length > 106) history.shift()
      frames++
      worst = Math.max(worst,took)
    },
    end() {
      work += performance.now()-began
      say()
      lit()
      wait()
      const span = last-since
      if (span < 500 || !frames) return
      find('b').textContent = Math.round(frames*1000/span)
      find('.worst').textContent = `slowest ${worst.toFixed(0)} ms`
      const {calls,triangles} = renderer.info.render
      show('script per frame',`${(work/frames).toFixed(1)} ms`)
      show('draws',`${calls}`)
      show('triangles',`${(triangles/1000).toFixed(0)}k`)
      for (const [name,value] of Object.entries(state())) show(name,value)
      for (const [name,value] of Object.entries(animals())) show(name,value,'.wild')
      if (document.activeElement !== slider) slider.value = light.hour
      tell()
      if (document.activeElement !== float && !moon.held) float.value = moon.level
      sound()
      since = last
      frames = worst = work = 0
      if (panel.classList.contains('small')) return
      // One bar a frame; the lines are 60 and 30 frames a second.
      pen.clearRect(0,0,graph.width,graph.height)
      history.forEach((took,i) => {
        pen.fillStyle = took < 20 ? '#7fd08a' : took < 36 ? '#f0c356' : '#ee5a5a'
        const tall = Math.min(72,took*1.44)
        pen.fillRect(i*4,72-tall,3,tall)
      })
      pen.fillStyle = '#ffffff50'
      for (const mark of [16.7,33.3]) pen.fillRect(0,72-mark*1.44,graph.width,1)
    },
    close() {
      // Nothing it changed about the view outlives it.
      see(false)
      zoom(1)
      moon.level = null
      closed()
      canvas.removeEventListener('wheel',wheel)
      renderer.info.autoReset = true
      panel.remove()
      sheet.remove()
    }
  }
  mark()
  return api
}
