import { between } from '../sums.js'
import { bubble, fleck, sized } from './puddle.js'
/*
 * The sea at the edge of the sand, and feet on that sand. As with the puddle,
 * what makes it water is air: thousands of bubbles, each ringing at the pitch
 * its size gives it. Noise is only the mist between them. A wave is two
 * drawings, the roll up the sand and the long fizz back down, and any roll can
 * be followed by any fizz, so a few of each go a long way.
 */

// Half the usual rate: there is nothing up there but hiss, and it halves the work.
const coarse = 24000
const level = {far:.036, lap:.03, wave:.066, fizz:.07}
// How loud each kind of step is, in decibels, on the scale effects.js uses.
export const share = {sand:-38.5, damp:-37.5, wade:-36}

const clamp = v => Math.min(1,Math.max(0,v || 0))
const ease = v => { const t = clamp(v); return t*t*(3-2*t) }
const pole = (pitch,rate) => 1-Math.exp(-2*Math.PI*pitch/rate)
const either = () => Math.random()<.5 ? -1 : 1

/* Noise between two pitches, both free to move. It comes and goes in uneven
   patches, as foam does; held steady it would be a tap running. */
function wash(data, rate, {from = 0, long, low, high, shape, rough = .6, quick = 12}) {
  const start = Math.floor(from*rate), count = Math.min(data.length-start,Math.floor(long*rate))
  const c = pole(quick,rate), lift = Math.sqrt(rate/quick)*.6
  let one = 0, two = 0, under = 0, below = 0, sway = 0, still = 0, a = 0, b = 0, loud = 0, step = 0
  for (let i=-600;i<count;i++) {
    if (i%64 === 0) {
      const t = Math.max(0,i)/rate
      a = pole(high(t),rate); b = pole(low(t),rate)
      // Made up for, so that dulling it does not also quieten it.
      const next = shape(t)*2.6*Math.sqrt(2400/(high(t)-low(t)))
      step = (next-loud)/64
    }
    loud += step
    one += a*(Math.random()*2-1-one)
    two += a*(one-two)
    under += b*(two-under)
    below += b*(two-under-below)
    sway += c*((Math.random()*2-1)*lift-sway)
    still += c*(sway-still)
    if (i < 0) { loud = 0; continue }
    data[start+i] += (two-under-below)*loud*(1-rough+rough*Math.min(2.2,Math.abs(still)*2.4))
  }
}

/* Bubbles, thickest where the shape is highest. */
function foam(data, rate, {count, from = 0, long, small, big, law, shape, loud}) {
  for (let i=0;i<count;i++) {
    let x = Math.random()
    while (Math.random() > shape(x*long)) x = Math.random()
    const radius = sized(small,big,law)
    const part = radius/big
    // The very largest are eased out, or their one shared pitch would be heard.
    bubble(data,rate,from+x*long,radius,loud*1.4*part**.6*(1-part**3)*Math.random()**2*either())
  }
}

/* Up like a breath, then away. */
const swell = (rise,fall) => t => t < rise ? ease(t/rise) : Math.exp(-(t-rise)/fall)

/* The crest folds over, softly and low, and runs up the sand, thinning. */
const rolls = {seconds:5, plan:() => ({k:between(.88,1.14), rise:between(.55,.8), fall:between(.6,.85), run:between(1.05,1.5), lag:between(-.2,.2)}),
  fill(data, rate, {k,rise,fall,run,lag}, side) {
    // It never breaks all along at once: one ear has it a moment before the other.
    const from = Math.max(0,side ? lag : -lag), long = rolls.seconds-from-.1
    const end = t => 1-ease((t-long+1.2)/1.2)
    const tumble = swell(rise,fall), rush = swell(run,1.05)
    wash(data,rate,{from,long,low:() => 90,high:t => k*(360+240*tumble(t)),shape:t => .3*tumble(t)*end(t),rough:.6,quick:7})
    wash(data,rate,{from,long,low:t => k*(300+150*rush(t)),high:t => k*(1000+3400*rush(t)),shape:t => .42*rush(t)*end(t),rough:.2,quick:18})
    foam(data,rate,{count:200,from,long:3,small:.0032/k,big:.0105/k,law:1.6,shape:tumble,loud:.2})
    foam(data,rate,{count:5500,from,long:long-.1,small:.0005,big:.0042/k,law:1.6,shape:t => rush(t)*end(t),loud:.24})
  }}

/* What it leaves behind: foam bursting, thinner and thinner, while the water
   seeps away between the grains. */
const drains = {seconds:5.6, plan:() => ({k:between(.88,1.14), rise:between(1.2,1.6), fall:between(1,1.4), lag:between(0,.2)}),
  fill(data, rate, {k,rise,fall,lag}, side) {
    const from = side ? lag : 0, long = drains.seconds-from-.1
    const left = swell(rise,fall), thin = t => left(t)*(1-ease((t-long+1.8)/1.8))
    wash(data,rate,{from,long,low:() => 380*k,high:t => k*(1700+2900*thin(t)),shape:t => .2*thin(t),rough:.2,quick:9})
    foam(data,rate,{count:5500,from,long,small:.00042,big:.0036/k,law:2.1,shape:thin,loud:.19})
  }}

/* Everything past the end belongs at the beginning, so a loop has no seam. */
function looped(data, rate, extra, fill) {
  const run = new Float32Array(data.length+Math.floor(extra*rate))
  fill(run)
  const over = run.length-data.length
  for (let i=0;i<data.length;i++) {
    const t = i/over
    data[i] = t < 1 ? run[i]*Math.sqrt(t)+run[data.length+i]*Math.sqrt(1-t) : run[i]
  }
}

/* The rest of the sea, further out: low, and never quite still. */
const deep = {seconds:11.3, plan:() => ({turns:[0,1,2].map(() => between(0,7))}),
  fill(data, rate, {turns}, side) {
    const w = 2*Math.PI/deep.seconds
    const slow = t => .62+.2*Math.sin(2*w*t+turns[0]+side*.7)+.18*Math.sin(3*w*t+turns[1]-side*.5)
    looped(data,rate,1.2,run => wash(run,rate,{long:deep.seconds+1.2,low:() => 110,high:t => 420+420*slow(t),shape:t => .4*slow(t),rough:.3,quick:3}))
  }}

/* Small water against the edge: little runs of bubbles, no two alike. */
const laps = {seconds:13.7, plan() {
  const runs = []
  for (let at = 0; at < laps.seconds-1; at += between(.35,1.3)) runs.push({at,long:between(.3,.9),size:between(.8,1.5),loud:between(.25,1),side:Math.random()})
  return {runs}
}, fill(data, rate, {runs}, side) {
  looped(data,rate,.6,run => {
    for (const {at,long,size,loud,side:way} of runs) {
      const near = loud*(side ? .35+.65*way : 1-.65*way), shape = swell(long*.3,long*.25)
      foam(run,rate,{count:160,from:at,long,small:.0013*size,big:.0046*size,law:1.5,shape,loud:.2*near})
      wash(run,rate,{from:at,long:long*1.6,low:() => 300,high:() => 1300/size,shape:t => .1*near*shape(t)*(1-ease(t/long/1.6)),rough:.3,quick:14})
    }
  })
}}

const kinds = {deep, laps, rolls, drains}
/* All that is needed, in the order it is. */
export const waves = ['deep','laps',...Array(4).fill(['rolls','drains']).flat(),'rolls']
/* One of them, for both ears. */
export function wave(name) {
  const kind = kinds[name], form = kind.plan()
  return [0,1].map(side => {
    const data = new Float32Array(Math.ceil(kind.seconds*coarse))
    kind.fill(data,coarse,form,side)
    return data
  })
}

export function surf(ctx, out) {
  function gain(value, into) {
    const node = ctx.createGain()
    node.gain.value = value
    if (into) node.connect(into)
    return node
  }
  function filter(type, frequency, into) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = .4
    node.connect(into)
    return node
  }
  function pan(at, into) {
    const node = ctx.createStereoPanner()
    node.pan.value = at
    node.connect(into)
    return node
  }
  const aims = new Map()
  function glide(param, value, time) {
    const last = aims.get(param)
    if (last !== undefined && Math.abs(last-value) <= Math.abs(value)*.01+1e-6) return
    aims.set(param,value)
    param.setTargetAtTime(value,ctx.currentTime,time)
  }

  const done = {deep:[], laps:[], rolls:[], drains:[]}

  // Everything goes through one place, so walking away takes all of it along.
  const bus = gain(0), air = filter('lowpass',900,bus)
  const place = pan(0,air), far = gain(level.far,place), lap = gain(0,place)
  let loops = [], quiet = 0, next = 0, drift = 0, breath = .6, breeze = 0
  const last = {}

  function open() {
    if (loops.length || !done.laps.length) return
    bus.connect(out)
    loops = [[done.deep[0],far],[done.laps[0],lap]].map(([sound,into]) => {
      const source = ctx.createBufferSource()
      source.buffer = sound
      source.loop = true
      source.connect(into)
      source.start(0,between(0,sound.duration))
      return source
    })
  }
  function close() {
    for (const source of loops) { source.stop(); source.disconnect() }
    loops = []
    bus.disconnect()
  }

  function take(name) {
    const set = done[name]
    if (!set.length) return null
    let i = Math.floor(Math.random()*set.length)
    if (i === last[name]) i = (i+1)%set.length
    last[name] = i
    return set[i]
  }

  return {
    keep(name, sides) {
      const sound = ctx.createBuffer(2,sides[0].length,coarse)
      sides.forEach((data,side) => sound.copyToChannel(data,side))
      done[name].push(sound)
    },

    // dt goes unused: the audio clock is the only one the ear can hear.
    update(dt, {near = 0, side = 0, night = 0, wind = 0} = {}) {
      near = clamp(near)
      night = clamp(night)
      breeze = clamp(wind)
      const now = ctx.currentTime
      if (near) { quiet = now; open() }
      if (!loops.length) return
      // Long out of earshot: let go, so that it costs nothing.
      if (!near && now-quiet > 3) return close()
      if (now < next) return
      next = now+.08
      if (now > drift) { drift = now+between(2,5); breath = between(.45,1) }
      glide(bus.gain,near**1.6*(1-.2*night),.35)
      // Distance takes the sparkle first.
      glide(air.frequency,(700+7300*near**1.5)*(1-.25*night),.35)
      glide(place.pan,Math.max(-1,Math.min(1,side || 0))*.6,.3)
      glide(lap.gain,level.lap*(breath+.6*breeze),1.2)
      glide(far.gain,level.far*(.8+.6*breeze),1.2)
    },

    wave(strength = .6, at = 0, near = 1) {
      if (!clamp(near) || !loops.length) return
      const roll = take('rolls'), drain = take('drains')
      if (!roll || !drain) return
      const force = Math.min(1.1,Math.max(.2,strength || 0)), now = ctx.currentTime+.01
      const way = pan(Math.max(-1,Math.min(1,at || 0))*.6,air)
      // A small one is not just quieter but duller: it folds less air under.
      const shade = filter('lowpass',1800+5200*force,way)
      const nodes = [way,shade], pace = between(.94,1.06)*(1.05-.08*force)
      const play = (sound,when,loud,speed) => {
        const source = ctx.createBufferSource(), volume = gain(loud,shade)
        source.buffer = sound
        source.playbackRate.value = speed
        source.connect(volume)
        nodes.push(source,volume)
        source.start(when)
        return source
      }
      play(roll,now,level.wave*force**1.1*(1+.25*breeze),pace)
      play(drain,now+between(.9,1.3)/pace,level.fizz*force**.6*between(.8,1.1),between(.92,1.08))
        .onended = () => { for (const node of nodes) node.disconnect() }
    }
  }
}

/* ---- Feet on sand ---- */

/* A soft breath whose pitch sinks as the foot does. */
function give(data, rate, {at = 0, from:start, to, bend, rise, fall, level = 1}) {
  let one = 0, two = 0, under = 0, below = 0
  const b = pole(Math.min(to*.4,160),rate), first = Math.floor(at*rate)
  for (let i=0;first+i<data.length;i++) {
    const t = i/rate, a = pole(to+(start-to)*Math.exp(-t/bend),rate)
    one += a*(Math.random()*2-1-one)
    two += a*(one-two)
    under += b*(two-under)
    below += b*(two-under-below)
    data[first+i] += level*(two-under-below)*(t < rise ? ease(t/rise) : Math.exp(-(t-rise)/fall))
  }
}

/* Grains shifting against each other, too faint and too many to count. */
function grit(data, rate, {count, over, low, high, loud}) {
  for (let n=0;n<count;n++) {
    // Thickest a little after the foot arrives, never at the start.
    const at = .008+over*(Math.random()+Math.random())*Math.random()
    const long = between(.0008,.0022)*rate, turn = 2*Math.PI*low*(high/low)**Math.random()/rate
    const hold = Math.exp(-1/long), a = 2*hold*Math.cos(turn), b = hold*hold
    const from = Math.floor(at*rate), end = Math.min(data.length,from+Math.ceil(long*7))
    let before = 0, value = loud*Math.random()**2*ease(at/.03)*(1-at/over/2)*either()*Math.sin(turn)
    for (let i=from;i<end;i++) {
      data[i] += value
      const next = a*value-b*before
      before = value
      value = next
    }
  }
}

// Dry sand gives twice: under the heel, then under the toes as they push off.
export const sandy = [.44,(data,rate) => {
  const k = between(.85,1.18)
  give(data,rate,{from:900*k,to:330*k,bend:.07,rise:between(.034,.05),fall:between(.045,.065)})
  give(data,rate,{at:between(.07,.11),from:1000*k,to:420*k,bend:.06,rise:.05,fall:between(.04,.055),level:between(.45,.7)})
  grit(data,rate,{count:400,over:.17,low:800*k,high:2900*k,loud:.13})
}]

// Wet sand holds: firmer and darker, with a little water pressed out of it.
export const damp = [.4,(data,rate) => {
  const k = between(.88,1.14)
  give(data,rate,{from:850*k,to:300*k,bend:.08,rise:between(.034,.044),fall:between(.05,.066)})
  grit(data,rate,{count:400,over:.17,low:600*k,high:2000*k,loud:.14})
  foam(data,rate,{count:220,from:.015,long:.36,small:.0009/k,big:.0026/k,law:1,shape:swell(.06,.09),loud:.16})
}]

export const wade = [1.15,(data,rate) => {
  const k = between(.88,1.14), rise = between(.06,.09), back = between(.34,.46)
  // Pushed aside, then closing in behind the leg.
  const push = swell(rise,.11), close = t => t < back-.2 ? 0 : swell(.2,.12)(t-back+.2)
  const both = t => Math.min(1,push(t)+.5*close(t))
  wash(data,rate,{long:1.1,low:() => 170,high:t => k*(500+1100*both(t)),shape:t => .05*both(t)*(1-ease((t-.8)/.3)),rough:.5,quick:16})
  foam(data,rate,{count:900,long:1,small:.001/k,big:.004/k,law:1.3,shape:t => both(t)**2.2,loud:.42})
  // The hollow it leaves, filling. Without these few low ones it is no longer water.
  for (let i=0;i<7;i++) bubble(data,rate,between(.06,back+.15),between(.0035,.009)/k,between(.05,.16))
  for (let i=0;i<500;i++) fleck(data,rate,.05+.8*Math.random()**1.5,.12*Math.random()**3)
  // The last of it runs off the leg.
  for (let i=0;i<40;i++) bubble(data,rate,.15+.8*Math.random()**1.2,sized(.0013,.0045,1.3),.35*Math.random()**2)
}]
