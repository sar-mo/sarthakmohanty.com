import { puddle } from './puddle.js'
import { damp, sandy, share as shore, wade } from './surf.js'
/* The sounds things make. All of it is worked out here: noise, damped
   resonances and a few soft tones. Nothing is loaded. */

const limit = 24
// What gives way first when too much is going on.
const rank = {douse:0, tiny:2, plish:2, step:0, litter:0, puff:1, knock:2, splash:3, creak:1, rustle:1, pebble:1, barrier:2, tumble:2, stamp:2, press:3, voice:3, dusk:3, begin:4, fire:4}
// The least time between two of a kind, in case one is asked for every frame.
const rest = {douse:.25, tiny:.05, plish:.12, litter:1.1, puff:.16, knock:.18, splash:.4, step:.03, creak:.3, rustle:.12, pebble:.03, barrier:.35, tumble:.3, stamp:.08, press:.04, dusk:.3, begin:1, fire:.1}

const between = (a,b) => a+Math.random()*(b-a)
const clamp = (value,low,high) => Math.min(high,Math.max(low,Number(value) || 0))
const decibels = value => 10**(value/20)
const ease = x => .5-.5*Math.cos(Math.PI*clamp(x,0,1))

/* A struck resonance, added into samples. Decay is the time to fall to 1/e. */
function ring(data, rate, {at = 0, pitch, to = pitch, bend = .03, decay, level = 1, attack = .0004}) {
  const from = Math.max(0,Math.floor(at*rate))
  const count = Math.min(data.length-from,Math.ceil((attack+decay*7)*rate))
  let phase = 0
  for (let i=0;i<count;i++) {
    const t = i/rate
    data[from+i] += level*Math.sin(phase)*ease(t/attack)*Math.exp(-t/decay)
    phase += 2*Math.PI*(to+(pitch-to)*Math.exp(-t/bend))/rate
  }
}

/* A breath of noise around one pitch, following a shape over time. */
function brush(data, rate, {at = 0, length, pitch, width = 1, level = 1, shape}) {
  const from = Math.floor(at*rate)
  const count = Math.min(data.length-from,Math.floor(length*rate))
  const f = 2*Math.sin(Math.PI*Math.min(pitch,rate/7)/rate)
  let low = 0, band = 0
  for (let i=0;i<count;i++) {
    low += f*band
    band += f*(Math.random()*2-1-low-width*band)
    data[from+i] += level*band*shape(i/count)
  }
}

/* Many tiny contacts: blades, grit, leaves. Texture comes from these, not from
   steady noise, which always sounds like a tap running. */
function scatter(data, rate, {count, from = 0, over, lean = 1, pitch, decay, level}) {
  for (let i=0;i<count;i++) {
    const x = Math.random()**lean, long = between(...decay)*rate
    const turn = 2*Math.PI*between(...pitch)/rate, hold = Math.exp(-1/long)
    // Mostly faint, a few that stand out, and none that do so late.
    const loud = level*Math.random()**2*(lean > 1 ? 1.05-x : 1)*(Math.random()<.5 ? -1 : 1)
    // Each sample follows from the two before it. There are thousands of
    // these, and working out every sine would hold up a frame.
    const first = Math.floor((from+over*x)*rate), end = Math.min(data.length,first+Math.ceil(long*7))
    const a = 2*hold*Math.cos(turn), b = hold*hold
    let before = 0, value = loud*hold*Math.sin(turn)
    for (let k=first+1;k<end;k++) {
      data[k] += value
      const next = a*value-b*before
      before = value
      value = next
    }
  }
}

/* Rough rise and long fall, for things that brush past. */
const pass = peak => x => x<peak ? ease(x/peak) : (1-ease((x-peak)/(1-peak)))**1.6

const hush = x => Math.sin(Math.PI*x**.6)**2
function pad(data, rate, size = 1, level = 1) {
  const k = size*between(.94,1.06)
  ring(data,rate,{pitch:215*k,to:140*k,bend:.018,decay:.023,attack:.006,level})
  ring(data,rate,{pitch:410*k,to:320*k,bend:.012,decay:.01,attack:.004,level:.22*level})
  ring(data,rate,{at:.014,pitch:690*k,decay:.012,attack:.004,level:.07*level})
}

/* One soft contact: noise between two pitches, up at once and gone. Each edge
   is rolled off twice, so that nothing in it rings or hisses. */
function tread(data, rate, {at = 0, low, high, rise, decay, level}) {
  const k = between(.9,1.1), a = 1-Math.exp(-2*Math.PI*high*k/rate), b = 1-Math.exp(-2*Math.PI*low*k/rate)
  const from = Math.floor(at*rate), count = Math.min(data.length-from,Math.ceil((rise+decay*7)*rate))
  const gain = level*2.6*Math.sqrt(2400/(high-low))
  let one = 0, two = 0, under = 0, below = 0
  // Let the filters settle first, or every one of them starts from nothing.
  for (let i=-400;i<count;i++) {
    one += a*(Math.random()*2-1-one)
    two += a*(one-two)
    under += b*(two-under)
    const high = two-under
    below += b*(high-below)
    if (i < 0) continue
    const t = i/rate
    data[from+i] += gain*(high-below)*(t < rise ? ease(t/rise) : Math.exp(-(t-rise)/decay))
  }
}

const drawings = {
  // Grass is a breath, like the dandelions, only shorter: it swells as the foot
  // goes in and lets go, and its pitch sinks. Nothing in it starts sharply.
  grass: [.44,(data,rate) => {
    const k = between(.8,1.2), rise = between(.032,.044), fall = between(.056,.076)
    let low = 0, band = 0, soft = 0, softer = 0
    for (let i=0;i<data.length;i++) {
      const t = i/rate, pitch = k*(600+660*Math.exp(-t/.09))
      const f = 2*Math.sin(Math.PI*pitch/rate)
      low += f*band
      band += f*(Math.random()*2-1-low-1.25*band)
      soft += .26*(band-soft)
      softer += .26*(soft-softer)
      data[i] += softer*(t < rise ? ease(t/rise) : Math.exp(-(t-rise)/fall))
    }
  }],
  // Bare ground is weight and almost nothing else: a low push, felt more than
  // heard, with just enough above it for small speakers.
  path: [.3,(data,rate) => {
    const k = between(.95,1.05)
    ring(data,rate,{pitch:98*k,to:62*k,bend:.03,decay:.036,attack:.009,level:.8})
    tread(data,rate,{low:60,high:230,rise:.011,decay:.032,level:.55})
    tread(data,rate,{low:210,high:430,rise:.009,decay:.022,level:.24})
  }],
  litter: [.24,(data,rate) => {
    tread(data,rate,{low:240,high:1300,rise:.008,decay:.024,level:.7})
    tread(data,rate,{at:.004,low:1100,high:3600,rise:.014,decay:.036,level:.6})
  }],
  // A shoulder against the trunk: a deep, short knock and the wood behind it.
  trunk: [.4,(data,rate) => {
    const k = between(.95,1.05)
    ring(data,rate,{pitch:128*k,to:88*k,bend:.03,decay:.055,attack:.004})
    for (const [pitch,decay,level] of [[236,.036,.5],[417,.02,.32],[690,.011,.16]]) ring(data,rate,{pitch:pitch*k,decay,level,attack:.002})
    brush(data,rate,{length:.05,pitch:700,width:1,level:.2,shape:pass(.1)})
  }],
  // The same against rock: harder, and it does not ring.
  rock: [.22,(data,rate) => {
    const k = between(.94,1.06)
    ring(data,rate,{pitch:175*k,to:120*k,bend:.015,decay:.028,attack:.002})
    for (const [pitch,decay,level] of [[620,.009,.3],[1130,.006,.2],[1870,.004,.1]]) ring(data,rate,{pitch:pitch*k,decay,level,attack:.001})
    brush(data,rate,{length:.04,pitch:950,width:1,level:.25,shape:pass(.08)})
  }],
  // The seat of the swing: a light board.
  board: [.25,(data,rate) => {
    const k = between(.95,1.06)
    for (const [pitch,decay,level] of [[312,.03,1],[588,.02,.5],[961,.011,.28],[1480,.006,.12]]) ring(data,rate,{pitch:pitch*k,decay,level,attack:.0015})
  }],
  // A foot into a shallow puddle: water pushed aside, which starts bright and
  // dulls at once, one small gulp as it closes, then a drop or two falling back.
  water: [.55,(data,rate) => {
    const k = between(.9,1.1)
    let one = 0, two = 0
    for (let i=0;i<.3*rate;i++) {
      const t = i/rate
      const open = 1-Math.exp(-2*Math.PI*(420+2300*Math.exp(-t/.045))*k/rate)
      one += open*(Math.random()*2-1-one)
      two += open*(one-two)
      data[i] += two*2.2*ease(t/.014)*Math.exp(-t/.06)*(1-ease((t-.2)/.1))
    }
    ring(data,rate,{at:.035,pitch:330*k,to:560*k,bend:.03,decay:.026,attack:.008,level:.3})
    for (let i=0;i<2+Math.floor(Math.random()*2);i++) {
      const pitch = between(900,1500)
      ring(data,rate,{at:between(.13,.4),pitch,to:pitch*1.25,bend:.012,decay:.008,attack:.002,level:between(.03,.09)})
    }
  }],
  plish: [.6,puddle],
  sand: sandy, damp, wade,
  stone: [.09,(data,rate) => {
    const size = between(.88,1.14)
    const knock = (at,level) => {
      for (const [pitch,decay,share] of [[1180,.0045,.5],[2140,.005,1],[3370,.0035,.6],[4890,.0022,.3],[6700,.0014,.14]]) {
        ring(data,rate,{at,pitch:pitch*size*between(.97,1.03),decay,level:level*share*between(.7,1.1),attack:.0003})
      }
    }
    knock(0,1)
    // Two stones rarely touch just once.
    knock(between(.017,.034),between(.18,.34))
    if (Math.random()<.5) knock(between(.042,.056),between(.05,.12))
  }],
  // A crown shaken once. Each branch swishes in its own time and at its own
  // pitch, and its leaves flutter against each other rather than hiss. Then the
  // loose ones tick their way down.
  crown: [2.6,function* (data,rate) {
    const dark = .85, flutter = .7, dry = .3, taps = 9
    for (let n=0;n<11;n++) {
      // Over it goes, and back again with less in it.
      const back = n > 6, at = back ? between(.42,.62) : n ? between(.02,.24) : .015
      const loud = back ? between(.22,.42) : n ? between(.5,.9) : 1
      const rise = back ? between(.12,.2) : between(.06,.13), fade = back ? between(.18,.3) : between(.12,.22)
      const top = between(2400,5200)*dark, bottom = between(500,1100), quick = between(22,48)
      const a = 1-Math.exp(-2*Math.PI*top/rate), b = 1-Math.exp(-2*Math.PI*bottom/rate), c = 1-Math.exp(-2*Math.PI*quick/rate)
      let one = 0, two = 0, low = 0, sway = 0, still = 0
      const from = Math.floor(at*rate), count = Math.min(data.length-from,Math.floor((rise+fade*6)*rate))
      for (let i=0;i<count;i++) {
        const t = i/rate, w = Math.random()*2-1
        one += a*(w-one); two += a*(one-two); low += b*(two-low)
        // A slow, uneven shiver, sharper on its way up than down.
        sway += c*((Math.random()*2-1)*Math.sqrt(rate/quick)*.6-sway)
        still += c*(sway-still)
        const shiver = 1-flutter+flutter*Math.min(2.2,Math.abs(still)*2.4)
        data[from+i] += (two-low)*loud*shiver*ease(t/rise)*(t < rise ? 1 : Math.exp(-(t-rise)/fade))
      }
      // Long enough to hold up a frame, so it can be drawn in parts.
      if (n%3 === 2) yield
    }
    scatter(data,rate,{count:420,from:.07,over:1.3,lean:1.7,pitch:[1700,5600*dark],decay:[.0008,.0032],level:dry})
    for (let i=0;i<taps;i++) {
      const at = .7+1.6*Math.random()
      scatter(data,rate,{count:4,from:at,over:.03,pitch:[1600,3800],decay:[.0015,.004],level:dry*.6*(1.25-at/2.3)})
    }
  }],
  creak: [.85,(data,rate) => {
    // Rope holding and slipping: a run of small tugs, never quite even, each
    // one knocking on the wood it is tied to.
    const length = between(.42,.68)
    const start = between(24,34), top = start*between(1.7,2.3)
    const wood = [[between(330,390),.012,1],[between(610,700),.009,.75],[between(1080,1250),.006,.42],[between(1900,2200),.003,.16]]
    for (let at=.01;at<length;) {
      const x = at/length
      const pull = Math.sin(Math.PI*x**.8)**1.4*between(.4,1)
      for (const [pitch,decay,share] of wood) ring(data,rate,{at,pitch,decay,level:pull*share,attack:.0012})
      at += between(.78,1.24)/(start+(top-start)*Math.sin(Math.PI*x*.85))
    }
    brush(data,rate,{length,pitch:900,width:1,level:.1,shape:x => Math.sin(Math.PI*x)**2})
  }],
  glass: [1.1,(data,rate) => {
    ring(data,rate,{pitch:120,to:82,decay:.045,level:.8,attack:.008})
    const base = between(173,176)
    for (const [ratio,decay,share] of [[1,.17,.62],[1.006,.15,.3],[2.32,.1,.3],[4.25,.045,.1],[6.63,.02,.04]]) {
      ring(data,rate,{pitch:base*ratio,decay,level:share,attack:.007})
    }
  }],
  tick: [.05,(data,rate) => {
    ring(data,rate,{pitch:between(700,760),decay:.0055,attack:.0014})
    ring(data,rate,{pitch:between(1650,1800),decay:.003,level:.35,attack:.0008})
  }]
}
const takes = {litter:5, trunk:3, rock:4, board:4, grass:14, path:9, water:6, plish:9, sand:12, damp:9, wade:8, stone:6, crown:3, creak:4, glass:2, tick:2}

// Notes of the robot's voice: when, how long, the pitches passed through, how
// open the mouth is, how loud. Hertz and seconds.
const moods = {
  hello:[[0,.17,[300,311,294],.45,.75],[.21,.38,[349,440,392],.8,1]],
  curious:[[0,.46,[294,284,330,418],.7,1]],
  happy:[[0,.13,[294,311],.5,.75],[.16,.14,[349,362],.65,.85],[.33,.36,[420,466,440],.9,1]],
  sorry:[[0,.3,[318,311,290],.35,.9],[.38,.52,[262,250,218],.22,.8]],
  sleepy:[[0,1.05,[218,238,206,165],.2,1]],
  startled:[[0,.2,[330,520,466],.9,1]],
  relief:[[0,.16,[330,370],.4,.6],[.17,.95,[392,330,262,208],.16,.9]]
}

export function effects(ctx, out) {
  const rate = ctx.sampleRate
  const live = new Set()
  const last = {}
  const kept = {}
  let woken = -Infinity
  // The one that ready() is in the middle of.
  let half = null

  // Everything leaves through one of two doors: close by, or with more of the
  // open air behind it.
  const near = ctx.createGain(), far = ctx.createGain()
  const air = ctx.createConvolver(), little = ctx.createGain(), much = ctx.createGain()
  little.gain.value = .1
  much.gain.value = .42
  air.buffer = outdoors()
  near.connect(out)
  far.connect(out)
  near.connect(little).connect(air)
  far.connect(much).connect(air)
  air.connect(out)

  const white = noise(false), pink = noise(true)

  /* Two seconds of noise, blended at the seam so that it can go round. */
  function noise(soft) {
    const count = Math.floor(rate*2), seam = Math.floor(rate*.05)
    const run = new Float32Array(count+seam)
    let a = 0, b = 0, c = 0
    for (let i=0;i<run.length;i++) {
      const w = Math.random()*2-1
      if (!soft) { run[i] = w*.5; continue }
      a = .99765*a+w*.099046; b = .963*b+w*.2965164; c = .57*c+w*1.0526913
      run[i] = (a+b+c+w*.1848)*.16
    }
    const buffer = ctx.createBuffer(1,count,rate)
    const data = buffer.getChannelData(0)
    for (let i=0;i<count;i++) data[i] = run[i]
    for (let i=0;i<seam;i++) {
      const x = i/seam
      data[i] = run[i]*Math.sqrt(x)+run[count+i]*Math.sqrt(1-x)
    }
    return buffer
  }

  /* A meadow gives little back: a few faint returns, then almost nothing. */
  function outdoors() {
    const buffer = ctx.createBuffer(2,Math.floor(rate*.6),rate)
    for (let side=0;side<2;side++) {
      const data = buffer.getChannelData(side)
      let dull = 0
      for (let i=0;i<data.length;i++) {
        const t = i/rate
        dull += .16*(Math.random()*2-1-dull)
        data[i] = t<.012 ? 0 : dull*.5*Math.exp(-t/.11)*ease((t-.012)/.03)*(1-ease(t/.6))
      }
      for (const [at,level] of [[.013,.3],[.021,.22],[.034,.17],[.052,.1]]) {
        data[Math.floor((at+side*.0017)*rate)] += level*(side ? -1 : 1)
      }
    }
    return buffer
  }

  /* One of a few versions of a sound, drawn the first time it is wanted and
     never the same one twice running. */
  function take(name) {
    const set = kept[name] ??= {buffers:[], last:-1}
    let i = Math.floor(Math.random()*takes[name])
    if (i === set.last) i = (i+1)%takes[name]
    set.last = i
    return set.buffers[i] ??= draw(...drawings[name])
  }
  function draw(seconds, fill) {
    const steps = drawing(seconds,fill)
    for (;;) { const {done, value} = steps.next(); if (done) return value }
  }
  function* drawing(seconds, fill) {
    const buffer = ctx.createBuffer(1,Math.ceil(seconds*rate),rate)
    const data = buffer.getChannelData(0)
    yield* fill(data,rate) ?? []
    let peak = 1e-6
    for (const value of data) peak = Math.max(peak,Math.abs(value))
    const tail = Math.floor(rate*.012)
    for (let i=0;i<data.length;i++) data[i] *= Math.min(1,(data.length-1-i)/tail)/peak
    return buffer
  }

  /* Before anyone has clicked, the clock stands still and anything started
     would wait and then all sound at once. */
  function asleep() {
    return ctx.state !== 'running' && !ctx.startRendering && performance.now()-woken > 1500
  }

  function room(kind) {
    const staying = [...live].filter(one => !one.leaving)
    if (staying.length < limit) return true
    const least = staying.reduce((a,b) => rank[b.kind] < rank[a.kind] ? b : a)
    if (rank[least.kind] > rank[kind]) return false
    least.leave()
    return true
  }

  /* One sound: its parts are let go of when the last of them has finished. */
  function sound(kind, {level = 1, pan = 0, door = near} = {}) {
    const now = ctx.currentTime
    if (asleep() || now-(last[kind] ?? -9) < rest[kind] || !room(kind)) return null
    last[kind] = now
    const volume = ctx.createGain()
    volume.gain.value = level
    const nodes = [volume], sources = []
    let end = volume
    if (pan) {
      end = ctx.createStereoPanner()
      // Nothing is ever all the way to one side.
      end.pan.value = clamp(pan,-1,1)*.65
      volume.connect(end)
      nodes.push(end)
    }
    end.connect(door)
    let playing = 0
    const one = {
      // A hair ahead, so that no envelope starts in the past.
      kind, start:now+.004, leaving:false,
      play(source, from, until, offset = 0) {
        playing++
        nodes.push(source)
        sources.push(source)
        source.onended = () => {
          if (--playing) return
          for (const node of nodes) node.disconnect()
          live.delete(one)
        }
        if (source.buffer) source.start(from,offset)
        else source.start(from)
        source.stop(until)
        return source
      },
      // Join parts in a row, and remember them so that they can be let go.
      join(...chain) {
        for (let i=1;i<chain.length;i++) chain[i-1].connect(chain[i])
        for (const node of chain) if (!nodes.includes(node)) nodes.push(node)
      },
      through(...chain) {
        one.join(...chain,volume)
      },
      leave() {
        one.leaving = true
        const now = ctx.currentTime
        volume.gain.setTargetAtTime(0,now,.012)
        for (const source of sources) source.stop(now+.08)
      }
    }
    live.add(one)
    return one
  }

  function filter(type, frequency, Q = .7, gain = 0) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = Q
    node.gain.value = gain
    return node
  }
  function side(pan) {
    const node = ctx.createStereoPanner()
    node.pan.value = pan
    return node
  }
  function level(at, attack, peak, decay) {
    const node = ctx.createGain()
    node.gain.setValueAtTime(0,at)
    node.gain.linearRampToValueAtTime(peak,at+attack)
    node.gain.setTargetAtTime(0,at+attack,decay)
    return node
  }
  function tone(type, frequency) {
    const node = ctx.createOscillator()
    node.type = type
    node.frequency.value = frequency
    return node
  }
  function fall(param, at, from, to, bend) {
    param.setValueAtTime(from,at)
    param.setTargetAtTime(to,at,bend)
  }
  function hiss(one, buffer, from, until) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    return one.play(source,from,until,Math.random()*1.9)
  }
  function strike(one, name, at, speed = 1) {
    const source = ctx.createBufferSource()
    source.buffer = take(name)
    source.playbackRate.value = speed
    return one.play(source,at,at+source.buffer.duration/speed+.02)
  }

  let hum = null
  /* The laser gathering itself. One value from nought to one bends every
     pitch by the same three octaves, so it climbs as one thing, and beats
     faster and faster until it is a single tight note. It stays ready. */
  function humming() {
    const amount = ctx.createConstantSource(), end = ctx.createGain()
    amount.offset.value = 0
    end.gain.value = 0
    const curve = (power,peak) => {
      const node = ctx.createWaveShaper()
      node.curve = Float32Array.from({length:257},(_,i) => peak*Math.max(0,(i-128)/128)**power)
      amount.connect(node)
      return node
    }
    const drive = (param,scale) => {
      const node = ctx.createGain()
      node.gain.value = scale
      amount.connect(node).connect(param)
    }
    curve(.7,1).connect(end.gain)
    const beat = ctx.createGain(), pulse = tone('triangle',9), depth = ctx.createGain()
    beat.gain.value = .72
    depth.gain.value = .28
    drive(pulse.frequency,34)
    drive(depth.gain,-.2)
    pulse.connect(depth).connect(beat.gain)
    pulse.start()
    // The coil: two rough voices a hair apart, opened up as they climb.
    const coil = filter('lowpass',300,5)
    drive(coil.detune,3500)
    for (const [pitch,share] of [[116.54,.3],[117.3,.3],[58.27,.2]]) {
      const voice = tone('sawtooth',pitch), part = ctx.createGain()
      part.gain.value = share
      drive(voice.detune,3600)
      voice.connect(part).connect(coil)
      voice.start()
    }
    coil.connect(beat)
    // The whine on top, in tune with it.
    const whine = ctx.createGain()
    whine.gain.value = 0
    curve(1.5,.2).connect(whine.gain)
    for (const pitch of [349.6,351.4]) {
      const voice = tone('sine',pitch)
      drive(voice.detune,3600)
      voice.connect(whine)
      voice.start()
    }
    whine.connect(beat)
    // Air drawn in.
    const breath = ctx.createBufferSource(), band = filter('bandpass',420,2.2), thin = ctx.createGain()
    breath.buffer = pink
    breath.loop = true
    thin.gain.value = 0
    curve(2,.7).connect(thin.gain)
    drive(band.detune,3600)
    breath.connect(band).connect(thin).connect(beat)
    breath.start()
    beat.connect(end)
    amount.start()
    const volume = ctx.createGain()
    volume.gain.value = decibels(-25)
    end.connect(volume)
    return {amount:amount.offset, volume, value:0, since:0, joined:false}
  }

  return {
    /* Work out the big one before it is needed. Returns whether more is left. */
    ready() {
      for (const name of ['crown','plish','wade']) {
        const {buffers} = kept[name] ??= {buffers:[], last:-1}
        if (buffers.length === takes[name]) continue
        if (half?.name !== name) half = {name, steps:drawing(...drawings[name])}
        const {done, value} = half.steps.next()
        if (done) { buffers.push(value); half = null }
        return true
      }
      return false
    },

    /* Soft, but there, once for every time feet come down. */
    step({pan = 0, weight = 0, ground = 'grass', extra = 0, also = null} = {}) {
      const share = {grass:-36.5, path:-30, water:-33, litter:-36.5, ...shore}[ground] ?? -36.5
      const one = sound('step',{pan,level:decibels(share+extra+3*clamp(weight,0,1)+between(-1.5,.5))})
      if (!one) return
      one.through(strike(one,ground === 'water' ? 'plish' : ground,one.start,between(.94,1.06)),filter('highpass',ground === 'path' ? 38 : 90,.5))
      if (also === null) return
      // The other foot of the pair, a hair behind and on its own side.
      const other = ctx.createGain()
      other.gain.value = between(.55,.85)
      one.through(strike(one,ground,one.start+between(.016,.028),between(.86,1.12)),filter('highpass',90,.5),other,side(clamp(also-pan,-1,1)))
    },

    /* A foot into a puddle at a run. */
    plish(force = 1, pan = 0, extra = 0) {
      const one = sound('plish',{pan,level:decibels(-33+extra+5*clamp(force,0,1)+between(-2,0))})
      if (one) one.through(strike(one,'plish',one.start,between(.92,1.08)),filter('lowpass',7500,.5))
    },

    /* Someone very small: `peep` and `beg`, a `tap` from inside a shell, the `crack` of it, and a `flap`.
       A camera's `shutter`.
       Or next to nothing: the `shimmer` of a rainbow moving off, and of it coming to `settle`. */
    tiny(what = 'peep', force = 1, pan = 0) {
      const share = {peep:-31, beg:-33, tap:-23, crack:-25, flap:-22, shimmer:-33, settle:-33, shutter:-25}[what] ?? -31
      const one = sound('tiny',{pan,level:decibels(share+5*(clamp(force,0,1.3)-1))})
      if (!one) return
      const at = one.start
      if (what === 'peep' || what === 'beg') {
        const base = between(3000,3300), count = what === 'beg' ? 3 : 1
        for (let i = 0; i < count; i++) {
          const from = at+i*between(.1,.125), note = tone('sine',base)
          note.frequency.setValueAtTime(base*.86,from)
          note.frequency.exponentialRampToValueAtTime(base*(what === 'beg' ? 1.12 : 1.3),from+.035)
          note.frequency.exponentialRampToValueAtTime(base*.95,from+.1)
          one.through(one.play(note,from,from+.4),level(from,.012,.5,.028))
        }
      } else if (what === 'shimmer' || what === 'settle') {
        // Up when it goes, and down when it comes.
        const notes = [1175,1397,1568,1760,2093,2349]
        if (what === 'settle') notes.reverse()
        notes.forEach((pitch,i) => {
          const from = at+i*(what === 'settle' ? .15 : .075)
          one.through(one.play(tone('sine',pitch),from,from+1.6),level(from,.02,.34,what === 'settle' ? .34 : .2))
        })
      } else if (what === 'shutter') {
        // Open, and shut again.
        for (const [from,pitch] of [[at,2600],[at+.062,1900]]) one.through(hiss(one,white,from,from+.1),filter('bandpass',pitch*between(.96,1.04),1.6),level(from,.001,.8,.009))
      } else if (what === 'flap') {
        for (let i = 0; i < 9; i++) one.through(hiss(one,pink,at+i*.062,at+i*.062+.2),filter('bandpass',between(900,1300),.8),level(at+i*.062,.012,.7-.05*i,.014))
      } else {
        const shell = what === 'crack'
        for (let i = 0; i < (shell ? 4 : 1); i++) {
          const from = at+(i ? i*between(.012,.03) : 0)
          one.through(hiss(one,white,from,from+.12),filter('bandpass',shell ? between(2600,4400) : 1500,3.5),level(from,.001,i ? .45 : .9,shell ? .009 : .014))
        }
        const body = tone('sine',shell ? 640 : 420)
        one.through(one.play(body,at,at+.15),level(at,.001,.35,.014))
      }
    },

    /* It ran into something solid: the trunk, a rock, or the swing. */
    knock(what = 'rock', force = 1, pan = 0) {
      const hard = clamp(force,0,1)
      const one = sound('knock',{pan,level:decibels(({trunk:-24,rock:-21,board:-31}[what] ?? -21)+9*hard)})
      if (one) one.through(strike(one,what,one.start,between(.95,1.05)),filter('lowpass',1100+2600*hard,.5))
    },

    /* Dandelions letting go: a breath, more of it the more of them there are. */
    puff(force = .5, pan = 0) {
      const push = clamp(force,0,1)
      const one = sound('puff',{pan,level:decibels(-17+6*push)})
      if (!one) return
      const at = one.start, long = .22+.3*push, soft = ctx.createGain(), air = filter('bandpass',2300,.8)
      soft.gain.setValueAtTime(0,at)
      soft.gain.linearRampToValueAtTime(.5,at+.05+.04*push)
      soft.gain.setTargetAtTime(0,at+.06+.04*push,long*.4)
      fall(air.frequency,at,between(2300,2900),1000,long*.6)
      one.through(hiss(one,pink,at,at+long*3),air,soft)
    },

    /* Dry leaves kicked up. */
    litter(pan = 0) {
      const one = sound('litter',{pan,level:decibels(-24)})
      if (one) one.through(strike(one,'litter',one.start,between(1,1.2)),filter('highpass',500,.5))
    },

    /* A puddle torn open by a shot. */
    splash(pan = 0, force = 1) {
      const one = sound('splash',{pan,level:decibels(-10-16*(1-force))})
      if (!one) return
      const at = one.start, sheet = filter('lowpass',4200,.5)
      fall(sheet.frequency,at,4600,700,.16)
      one.through(hiss(one,pink,at,at+1.6),sheet,level(at,.03,.5,.2))
      // What went up comes down.
      for (let i=0;i<9;i++) {
        const small = ctx.createGain()
        small.gain.value = between(.12,.35)
        one.through(strike(one,'water',at+.25+.75*Math.random(),between(1.1,1.7)),small,side(between(-.5,.5)))
      }
    },

    charge(amount) {
      const now = ctx.currentTime
      let value = Math.round(clamp(amount,0,1)*64)/64
      if (!hum) {
        if (!value || asleep()) return
        hum = humming()
      }
      if (value !== hum.value) {
        if (!hum.joined) { hum.volume.connect(near); hum.joined = true }
        // Let go early, it winds back down.
        hum.amount.setTargetAtTime(value,now,value ? .025 : .11)
        hum.value = value
        hum.since = now
      } else if (!value && hum.joined && now-hum.since > 1) {
        // Long silent: let go, so that it costs nothing.
        hum.volume.disconnect()
        hum.joined = false
      }
    },

    fire({hit = false} = {}) {
      if (hum) {
        // All of it leaves at once.
        hum.amount.cancelScheduledValues(ctx.currentTime)
        hum.amount.setTargetAtTime(0,ctx.currentTime,.012)
        hum.value = 0
        hum.since = ctx.currentTime
      }
      const one = sound('fire',{level:decibels(-13.5),door:far})
      if (!one) return
      const at = one.start
      const low = tone('sine',120)
      fall(low.frequency,at,132,43,.075)
      one.through(one.play(low,at,at+1.5),level(at,.008,.62,hit ? .2 : .16))
      // The same an octave up, for speakers too small to move that slowly.
      const mid = tone('triangle',240)
      fall(mid.frequency,at,255,88,.07)
      one.through(one.play(mid,at,at+1),filter('lowpass',620),level(at,.006,.3,.095))
      for (const way of [-.8,.8]) {
        const shade = filter('lowpass',2600,.5)
        fall(shade.frequency,at,3000,190,.1)
        one.through(hiss(one,pink,at,at+1.3),shade,level(at,.009,.95,.13),side(way))
        // What is left rolls off over the meadow.
        one.through(hiss(one,pink,at,at+2.6),filter('lowpass',260,.5),level(at,.09,.34,.38),side(-way))
      }
      // The bolt: it drops from where the charge had climbed to.
      const open = filter('lowpass',5200,3)
      fall(open.frequency,at,5200,300,.09)
      for (const [pitch,share] of [[1865,.06],[1880,.06],[932,.09]]) {
        const bolt = tone('sawtooth',pitch)
        fall(bolt.frequency,at,pitch,pitch/16,.055)
        one.through(one.play(bolt,at,at+.8),open,level(at,.003,share,.1))
      }
      // The beam while it stands, thin and unsteady.
      const beam = filter('bandpass',2600,3)
      fall(beam.frequency,at,3400,1300,.2)
      one.through(hiss(one,pink,at,at+.9),beam,level(at,.01,.3,.15))
      if (hit) {
        const then = at+.045, blow = tone('sine',90)
        fall(blow.frequency,then,96,36,.09)
        one.through(one.play(blow,then,then+1.6),level(then,.01,.36,.2))
        for (let i=0;i<5;i++) {
          const small = ctx.createGain()
          small.gain.value = between(.015,.05)
          one.through(strike(one,'path',at+.12+.6*Math.random()**1.3,between(.7,1.3)),small,side(between(-.7,.7)))
        }
      }
    },

    stamp() {
      const one = sound('stamp',{level:decibels(-20),pan:between(-.1,.1)})
      if (!one) return
      const at = one.start, damp = at+.03
      one.through(strike(one,'path',at,between(1.05,1.2)),filter('lowpass',2600,.5))
      const steam = filter('bandpass',4200,.6)
      fall(steam.frequency,damp,between(4600,5400),2700,.16)
      one.through(hiss(one,white,damp,damp+.9),steam,level(damp,.035,.75,between(.09,.13)))
    },

    /* Rain getting the better of a fire. Only the steam of it. */
    douse(pan = 0) {
      const one = sound('douse',{pan,level:decibels(-32+between(-3,0))})
      if (!one) return
      const at = one.start, steam = filter('bandpass',3200,.6)
      fall(steam.frequency,at,between(2900,3500),1800,.25)
      one.through(hiss(one,white,at,at+1.2),steam,level(at,.04,.75,between(.15,.25)))
    },

    voice(mood = 'hello', pan = 0) {
      // It has one mouth: a new thought cuts the last one short.
      for (const other of live) if (other.kind === 'voice' && !other.leaving) other.leave()
      const one = sound('voice',{level:decibels(-31),pan})
      if (!one) return
      const notes = moods[mood] ?? moods.hello
      const at = one.start, key = 2**(between(-.4,.4)/12), pace = between(.94,1.08)
      const sharp = mood === 'startled'
      const reed = ctx.createOscillator(), breath = ctx.createGain(), loud = ctx.createGain()
      const mouth = filter('lowpass',700,1.6), wind = filter('bandpass',900,1.4)
      reed.setPeriodicWave(timbre())
      loud.gain.setValueAtTime(0,at)
      let end = at
      for (const [offset,length,pitches,open,strength] of notes) {
        const from = at+offset*pace, long = length*pace
        end = from+long
        const count = 12
        for (let i=0;i<=count;i++) {
          const x = i/count*(pitches.length-1), k = Math.min(pitches.length-2,Math.floor(x))
          const pitch = key*pitches[k]*(pitches[k+1]/pitches[k])**ease(x-k)
          const when = from+long*i/count
          const move = i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'
          reed.frequency[move](pitch,when)
          wind.frequency[move](pitch*2.6,when)
          mouth.frequency[move](420+1500*open*(.35+.65*Math.sin(Math.PI*(.12+.76*i/count))),when)
        }
        const rise = Math.min(sharp ? .018 : .06,long*.4)
        loud.gain.setValueAtTime(0,from)
        loud.gain.linearRampToValueAtTime(strength,from+rise)
        loud.gain.linearRampToValueAtTime(strength*.72,from+long*.62)
        loud.gain.linearRampToValueAtTime(0,end)
      }
      const waver = tone('sine',between(4.6,5.4)), depth = ctx.createGain()
      depth.gain.setValueAtTime(0,at)
      depth.gain.linearRampToValueAtTime(mood === 'sleepy' ? 16 : 9,end)
      one.play(waver,at,end+.02)
      one.play(reed,at,end+.02)
      one.join(waver,depth)
      depth.connect(reed.detune)
      breath.gain.value = mood === 'sleepy' || mood === 'sorry' ? .5 : .3
      one.join(hiss(one,pink,at,end+.02),wind,breath,loud)
      // A small wooden box with a small cone in it.
      one.through(reed,mouth,loud,filter('highpass',170),filter('peaking',640,1.1,4))
    },

    pebble(pan = 0, faint = false) {
      const one = sound('pebble',{pan,level:decibels(between(-22,-18.5)-(faint ? 8 : 0))})
      if (one) one.through(strike(one,'stone',one.start,between(.85,1.12)))
    },

    tumble() {
      const one = sound('tumble',{level:decibels(-16)})
      if (!one) return
      let at = one.start, force = 1
      for (let i=0;i<8;i++) {
        const small = ctx.createGain()
        small.gain.value = force*between(.5,1)
        one.through(strike(one,'stone',at,between(.62,1.05)),small,side(between(-.3,.3)))
        if (i%3 === 1) {
          const soft = ctx.createGain()
          soft.gain.value = force*.5
          one.through(strike(one,'grass',at+.01,between(1.1,1.4)),soft)
        }
        // Close together as it goes over, then the last few find their places.
        at += between(.035,.075)*(1+i*i*.055)
        force *= .84
      }
    },

    /* The crown of the tree, knocked. A harder knock reaches more of it. */
    rustle(force = .5) {
      const push = clamp(force,0,1)
      if (!push) return
      const one = sound('rustle',{level:decibels(-28+8*push)})
      if (!one) return
      // Two sides of it, never quite together.
      for (const way of [-.5,.5]) {
        const shade = filter('lowpass',2600+4200*push,.4)
        one.through(strike(one,'crown',one.start+between(0,.03),between(.92,1.06)),shade,side(way))
      }
    },

    creak(pan = 0) {
      const one = sound('creak',{pan,level:decibels(between(-30,-27))})
      if (one) one.through(strike(one,'creak',one.start,between(.88,1.1)),filter('lowpass',2400,.5))
    },

    barrier() {
      const one = sound('barrier',{level:decibels(-18),door:far})
      if (one) one.through(strike(one,'glass',one.start,between(.97,1.03)),filter('lowpass',1300,.5))
    },

    begin() {
      woken = performance.now()
      const one = sound('begin',{level:decibels(-13.8),door:far})
      if (!one) return
      const at = one.start
      for (const way of [-.7,.7]) {
        const shade = filter('bandpass',420,.7), swell = ctx.createGain()
        shade.frequency.setValueAtTime(380,at)
        shade.frequency.linearRampToValueAtTime(1250,at+1.35)
        shade.frequency.linearRampToValueAtTime(520,at+3)
        rise(swell.gain,at,1.4,.62,.42)
        one.through(hiss(one,pink,at,at+4.4),shade,swell,side(way))
      }
      // B flat, where the music lives, open and low.
      for (const [pitch,share,wait,way] of [[58.27,.13,0,0],[116.54,.25,.05,-.3],[174.61,.21,.12,.3],[233.08,.1,.3,-.45],[293.66,.09,.38,.45],[523.25,.018,.55,0]]) {
        for (const drift of [-1.6,1.6]) {
          const string = tone('triangle',pitch), swell = ctx.createGain()
          string.detune.value = drift
          rise(swell.gain,at+wait,1.35,share*.5,.62)
          one.through(one.play(string,at+wait,at+6.4),filter('lowpass',pitch*2.4,.5),swell,side(way+drift*.1))
        }
      }
    },

    press() {
      woken = performance.now()
      const one = sound('press',{level:decibels(-34)})
      if (one) one.through(strike(one,'tick',one.start,between(.97,1.03)))
    },

    dusk(night = true) {
      const one = sound('dusk',{level:decibels(-27),door:far})
      if (!one) return
      ;(night ? [466.16,349.23] : [349.23,466.16]).forEach((pitch,i) => {
        const at = one.start+i*.34
        // A felt hammer: round at the front, the upper part gone early.
        one.through(one.play(tone('sine',pitch),at,at+3.4),level(at,.022,i ? .62 : .55,.42))
        one.through(one.play(tone('sine',pitch*2.003),at,at+1.4),level(at,.014,.11,.16))
        one.through(one.play(tone('sine',pitch/2),at,at+3),level(at,.04,.16,.36))
      })
    }
  }

  /* Up like a breath, not like a ramp, then away. */
  function rise(param, at, time, peak, away) {
    param.setValueAtTime(0,at)
    for (let i=1;i<=10;i++) param.linearRampToValueAtTime(peak*ease(i/10)**1.4,at+time*i/10)
    param.setTargetAtTime(0,at+time,away)
  }

  function timbre() {
    return kept.reed ??= ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.46,.24,.1,.07,.03,.015]))
  }
}
