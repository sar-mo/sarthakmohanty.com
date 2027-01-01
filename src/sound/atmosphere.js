import { between } from '../sums.js'

/* The sound of the meadow. Nothing is loaded: noise, birds, crickets, sparks
   and piano notes are all worked out here and kept as short buffers, because one
   buffer per sound costs far fewer live nodes than a stack of oscillators.
   Working them out takes longer than a frame, so it stops now and then to let one by. */

const horizon = .5
// Half the usual rate is plenty for anything here but sparks and crickets, at half the work.
const coarse = 24000
const level = {air:.047, grass:.016, bird:.044, cricket:.008, owl:.016, rumble:.062, roar:.03, spark:.1, note:.095, pad:.0045, rain:.02, patter:.024, leaf:.1, plip:.05}

const pick = list => list[Math.floor(Math.random()*list.length)]
const clamp = v => Math.min(1,Math.max(0,v || 0))
const ease = (a,b,v) => { const t = clamp((v-a)/(b-a)); return t*t*(3-2*t) }

export function* atmosphere(ctx, out) {
  const rate = ctx.sampleRate

  function gain(value, ...into) {
    const node = ctx.createGain()
    node.gain.value = value
    for (const target of into) node.connect(target)
    return node
  }
  function filter(type, frequency, Q, into) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = Q
    node.connect(into)
    return node
  }
  function pan(at, into) {
    const node = ctx.createStereoPanner()
    node.pan.value = at
    node.connect(into)
    return node
  }
  function buffer(channels, seconds, at = rate) {
    return ctx.createBuffer(channels,Math.ceil(seconds*at),at)
  }

  // Ease a parameter towards a value, and leave it alone if it is already going there.
  const aims = new Map()
  function glide(param, value, time, when = ctx.currentTime) {
    const last = aims.get(param)
    if (last !== undefined && Math.abs(last-value) <= Math.abs(value)*.01+1e-6) return
    aims.set(param,value)
    param.setTargetAtTime(value,when,time)
  }

  /* One sound, once. It takes itself apart when it ends. */
  function play(sound, when, loud, into, speed = 1) {
    const source = ctx.createBufferSource()
    source.buffer = sound
    source.playbackRate.value = speed
    const volume = gain(loud,into)
    source.connect(volume)
    source.onended = () => { source.disconnect(); volume.disconnect() }
    source.start(when)
  }

  const space = yield* room(ctx,buffer)
  space.connect(out)
  // The wind and the rain are the same noise, at another speed and through other filters.
  const noise = yield* pink(buffer(2,6.5,coarse))
  const crackle = yield* pink(buffer(1,4.3,coarse))

  const parts = [
    breeze(), flames(), birds(), crickets(), owl(), shower()
  ]
  yield
  const piano = music()

  /* Air moving through grass. Two loops of different length, so they never line up. */
  function breeze() {
    const low = gain(0,out), high = gain(0,out)
    // No deep end: it is only mud in headphones and nothing at all on a phone.
    const body = filter('bandpass',380,.6,low)
    // The second filter takes the hiss off, which is what tires an ear.
    const blades = filter('bandpass',1700,.5,filter('lowpass',3200,.3,high))
    for (const [into,speed] of [[body,1],[blades,.83]]) {
      const source = ctx.createBufferSource()
      source.buffer = noise
      source.loop = true
      source.playbackRate.value = speed
      source.connect(into)
      source.start(0,between(0,3))
    }
    let next = 0, drift = 0, breath = .5, gust = 0
    return (now,{wind}) => {
      if (now < next) return
      // A gust is followed closely, still air only now and then.
      next = now+(wind > .02 || gust > .02 ? .12 : .5)
      const time = wind > .02 ? .22 : gust > .02 ? .8 : 2.1
      gust = wind
      if (now > drift) {
        drift = now+between(1.6,5.5)
        breath = between(.12,1)**1.4
      }
      const flutter = wind > .02 ? between(-.16,.16)*wind : 0
      glide(low.gain,level.air*(.4+.6*breath+wind*.8+flutter),time)
      glide(high.gain,level.grass*(.16+.84*breath*breath+wind*1.4+flutter*2),time*.8)
      glide(body.frequency,360+180*breath+520*wind,time)
      glide(blades.frequency,1500+400*breath+600*wind,time)
    }
  }

  /* Fire: a low unsteady body, and wood snapping when it feels like it. */
  function flames() {
    const low = gain(0,out), mid = gain(0,out)
    const source = ctx.createBufferSource()
    source.buffer = crackle
    source.loop = true
    source.connect(filter('lowpass',150,.5,low))
    source.connect(filter('bandpass',430,.6,mid))
    source.start()
    const sparks = Array.from({length:12},() => snap(buffer(1,.07),rate))
    const sides = [-.4,.05,.45].map(at => pan(at,out))
    let next = 0, snapAt = 0, burning = false, left = 0
    return (now,{fire},late) => {
      if (fire < .01) {
        if (burning) for (const node of [low,mid]) glide(node.gain,0,.5)
        burning = false
        return
      }
      if (!burning || late) snapAt = now+between(.05,.4)
      burning = true
      if (now >= next) {
        next = now+between(.08,.24)
        glide(low.gain,level.rumble*fire*between(.55,1),.1)
        glide(mid.gain,level.roar*fire*between(.4,1),.08)
      }
      if (snapAt < now-.1) snapAt = now
      while (snapAt < now+.15) {
        // Mostly ticks; a proper crack is rare.
        play(pick(sparks),snapAt,level.spark*(.05+.95*Math.random()**4)*(.35+.65*fire),pick(sides),between(.65,1.35))
        if (!left && Math.random() < .22) left = Math.ceil(between(1,6))
        if (left) { left--; snapAt += between(.012,.07) }
        else snapAt += .02-Math.log(1-Math.random())*.26/(.25+.75*fire)
      }
    }
  }

  /* A bird settles somewhere, says its piece a few times, and is gone for a while. */
  function birds() {
    // Mostly heard off the trees around: far less direct sound than echo.
    const flock = gain(0)
    const air = filter('lowpass',5200,.2,gain(.62,out))
    air.connect(gain(.85,space))
    flock.connect(air)
    let visitor = null, next = ctx.currentTime+between(3,7), before = null
    return (now,{night,rain},late) => {
      // They sit a shower out, and are the first to say it is over.
      const here = (1-ease(.2,.6,night))*(1-ease(.08,.5,rain))
      glide(flock.gain,here,1.2)
      if (late) { next = now+between(2,7); visitor = null }
      if (here < .05) { next = Math.max(next,now+3); return }
      if (now+.1 < next) return
      if (!visitor) {
        const kinds = Object.keys(songs).filter(kind => kind !== before)
        before = pick(kinds)
        visitor = {song:songs[before], tune:between(.93,1.07), at:between(-.85,.85), far:between(.3,1), calls:Math.ceil(between(0,4))}
      }
      const {song,tune,at,far} = visitor
      const sound = sing(buffer,song(),tune)
      const place = pan(at,flock)
      play(sound,now+.12,level.bird*far*between(.75,1),place)
      // The perch goes once the song has.
      const rest = sound.duration
      setAside(place,now+rest+.3)
      next = now+rest+(--visitor.calls > 0 ? between(3.5,10) : between(11,32))
      if (visitor.calls <= 0) visitor = null
    }
  }

  /* Three crickets. Each keeps its own time, tires, and starts again. */
  function crickets() {
    const field = gain(0)
    field.connect(out)
    field.connect(gain(.35,space))
    const singers = [
      // pitch, pulses in a chirp, seconds between pulses, between chirps, loudness, side
      [4350,3,.034,.46,1,-.55],
      [2850,5,.024,.72,.8,.6],
      [4020,4,.031,.61,.42,.15]
    ].map(([pitch,pulses,step,gap,loud,side]) => ({
      sound:chirp(buffer(1,pulses*step+.02),rate,pitch,pulses,step), gap, loud, at:pan(side,field), next:0, until:0
    }))
    return (now,{night,rain},late) => {
      const here = ease(.45,.85,night)*(1-ease(.05,.35,rain))
      glide(field.gain,here,1.5)
      for (const one of singers) {
        if (here < .02 || late || one.next < now-.2) {
          one.next = now+between(.6,7)
          one.until = one.next+between(5,16)
          continue
        }
        while (one.next < now+horizon) {
          // They come in and leave quietly, not at a switch.
          const edge = Math.min(1,.25+(one.until-one.next)*.4)
          play(one.sound,one.next,level.cricket*one.loud*edge*between(.7,1),one.at,between(.995,1.005))
          one.next += one.gap*between(.95,1.06)
          if (one.next > one.until) {
            one.next += between(3.5,14)
            one.until = one.next+between(5,18)
          }
        }
      }
    }
  }

  /* Rain: a soft wash of all the drops too far off to tell apart, and in front of it
     the near ones, a tick on a leaf, a plip in a puddle. Under the oak the wash goes
     dull and the leaves take over, and they go on dripping after it has stopped. */
  function shower() {
    const wash = gain(0,out), body = gain(0,out)
    const veil = filter('lowpass',5200,.2,wash), low = filter('bandpass',620,.5,body)
    const high = filter('highpass',900,.3,veil)
    let sources = null
    const ticks = Array.from({length:8},() => tick(buffer(1,.05),rate))
    const plips = Array.from({length:7},() => plip(buffer(1,.12),rate))
    const sides = [-.7,-.3,.1,.45,.75].map(at => pan(at,filter('lowpass',6500,.2,out)))
    let next = 0, leafAt = 0, waterAt = 0, falling = false
    return (now,{rain,roof,pond,crown,wind},late) => {
      if (rain < .004 && crown < .04) {
        if (falling) for (const node of [wash,body]) glide(node.gain,0,1.2)
        if (sources && !falling && now > next+6) {
          for (const source of sources) { source.stop(); source.disconnect() }
          sources = null
        }
        if (falling) next = now
        falling = false
        return
      }
      if (!sources) {
        sources = [[high,1.18],[low,.9]].map(([into,speed]) => {
          const source = ctx.createBufferSource()
          source.buffer = noise
          source.loop = true
          source.playbackRate.value = speed
          source.connect(into)
          source.start(0,between(0,3))
          return source
        })
      }
      if (!falling || late) leafAt = waterAt = now+.05
      falling = true
      if (now >= next) {
        next = now+.15
        // A passing gust carries the hiss across the field. The oak takes the edge off.
        const gust = wind*(1-roof)
        const strong = rain**.8
        glide(wash.gain,level.rain*strong*(1-.45*roof+.24*gust)*between(.92,1.08),.4)
        glide(body.gain,level.patter*strong*(1+.5*roof),.5)
        glide(veil.frequency,4200+1000*rain+1400*gust-2700*roof,.5)
      }
      // How many of each there are in a second. Only the first few can be counted.
      const leaves = 1.2*Math.min(1,rain*12)+16*rain+(5+9*roof)*crown*(.35+.65*roof)
      const water = (1+8*rain)*pond*Math.min(1,rain*8+.4*crown)
      // After a stall they do not all come down at once.
      if (leafAt < now-.1) leafAt = now
      if (waterAt < now-.1) waterAt = now
      while (leafAt < now+.15) {
        if (leaves > .05) play(pick(ticks),Math.max(now,leafAt),level.leaf*(.12+.88*Math.random()**2.6)*(.8-.3*roof),pick(sides),between(.7,1.35))
        leafAt += leaves > .05 ? Math.min(2,-Math.log(1-Math.random())/leaves) : .3
      }
      while (waterAt < now+.15) {
        if (water > .05) play(pick(plips),Math.max(now,waterAt),level.plip*(.15+.85*Math.random()**2),pick(sides),between(.75,1.45))
        waterAt += water > .05 ? Math.min(2,-Math.log(1-Math.random())/water) : .3
      }
    }
  }

  function owl() {
    const wood = gain(1,gain(.5,out),gain(1.6,space))
    let next = 0
    return (now,{night,rain},late) => {
      if (night < .8 || rain > .1) { next = 0; return }
      if (!next || late) next = now+between(18,60)
      if (now < next) return
      const sound = sing(buffer,hoots(),between(.97,1.03),.16)
      const place = pan(pick([-.7,.75]),wood)
      play(sound,now+.1,level.owl,place)
      setAside(place,now+sound.duration+.3)
      next = now+between(55,150)
    }
  }

  // Panners made for one song, let go when the clock has passed them.
  const aside = []
  function setAside(node, when) { aside.push([node,when]) }

  /* A slow piano that mostly rests, over a pad you notice only when it leaves. */
  function music() {
    const bus = gain(0,out,gain(.5,space))
    const tone = filter('lowpass',2600,.2,bus)
    const sides = [-.28,0,.28].map(at => pan(at,tone))
    const warm = filter('lowpass',620,.2,tone)
    const soft = ctx.createPeriodicWave(new Float32Array(5),new Float32Array([0,1,.3,.12,.04]))
    const strings = new Map()
    let on = false, playing = false, offAt = 0, dark = 0
    let bar = 0, turns = 0, cycle = [], next = 0, idea = null, queue = [], pads = []

    // Every third semitone is worked out; the ones between are stretched a little.
    const stem = midi => Math.round(midi/3)*3
    function string(midi) {
      const key = stem(midi)
      if (!strings.has(key)) {
        const steps = work?.key === key ? work.steps : strike(buffer,key)
        let step = steps.next()
        while (!step.done) step = steps.next()
        strings.set(key,step.value)
        work = null
      }
      return strings.get(key)
    }
    // A string takes a few milliseconds to work out, so it is done a partial a frame, ahead of need.
    let work = null
    function prepare() {
      if (!work) {
        const note = queue.find(note => !strings.has(stem(note.midi)))
        if (!note) return
        work = {key:stem(note.midi)}
        work.steps = strike(buffer,work.key)
      }
      const {done,value} = work.steps.next()
      if (!done) return
      strings.set(work.key,value)
      work = null
    }

    function pad(notes, start, length) {
      const swell = gain(0,warm)
      swell.gain.setValueAtTime(0,start)
      swell.gain.setTargetAtTime(level.pad,start,1.7)
      swell.gain.setTargetAtTime(0,start+length-1.4,.8)
      const voices = notes.map((midi,i) => {
        const voice = ctx.createOscillator()
        voice.setPeriodicWave(soft)
        voice.frequency.value = pitch(midi)
        voice.detune.value = (i%2 ? 1 : -1)*between(2,5)
        voice.connect(swell)
        voice.start(start)
        voice.stop(start+length+2.6)
        return voice
      })
      const one = {voices}
      voices[0].onended = () => {
        for (const node of [...voices,swell]) node.disconnect()
        pads = pads.filter(other => other !== one)
      }
      pads.push(one)
    }

    /* Write the next chord: a hand low down, then perhaps a few notes above it. */
    function compose(start) {
      const evening = dark > .5
      if (bar === 0) {
        cycle = pick(evening ? evenings : days)
        // One small idea is kept for the whole turn, so it sounds meant.
        idea = {shape:pick(shapes), rhythm:pick(rhythms), at:Math.floor(between(0,3)), drift:pick(drifts), hand:pick(hands)}
      }
      const chord = chords[cycle[bar]]
      const beat = evening ? 1.24 : .94
      const length = beat*(evening ? 12 : 10)*between(.97,1.05)
      pad(chord.pad,start,length)
      const hit = (at,midi,loud) => queue.push({at:start+at*beat+between(-.022,.03), midi, loud:loud*between(.82,1.08)})
      const [root,fifth,colour] = chord.hand
      hit(0,root,.62)
      const [second,third] = idea.hand
      if (Math.random() < .8) hit(second*(evening ? 1.5 : 1),fifth,.4)
      if (Math.random() < (evening ? .45 : .85)) hit(third*(evening ? 1.5 : 1),colour,.44)
      if (Math.random() < (evening ? .6 : .8)) {
        const enter = pick(evening ? [4,5] : [3,3.5,4])
        // After dark the tune sits an octave down, just above the hand.
        const down = evening ? 12 : 0, lift = evening ? 2 : 0
        const last = idea.shape.length-(bar === 3 || Math.random() < .25 ? 1 : 0)
        for (let i = 0; i < last; i++) {
          // Past either end it turns back, so it never sits repeating the last note.
          const top = chord.above.length-1, reach = Math.abs(idea.at+idea.shape[i]+idea.drift[bar]+lift)
          const step = reach > top ? 2*top-reach : reach
          hit(enter+idea.rhythm[i],chord.above[step]-down,i ? between(.5,.74) : .8)
        }
        // Once in a while the last note is answered an octave up, barely.
        if (!evening && Math.random() < .22) hit(enter+5.4,chord.above[idea.at]+12,.26)
      }
      queue.sort((a,b) => a.at-b.at)
      bar = (bar+1)%4
      next = start+length
      // Two turns, sometimes one, then nothing at all for a good while.
      if (bar === 0 && ++turns >= 1+(Math.random() < .7)) {
        turns = 0
        next += between(12,28)
      }
    }

    return {
      switch(value) {
        value = !!value
        if (value === on) return
        on = value
        const now = ctx.currentTime
        glide(bus.gain,on ? 1 : 0,on ? 1.1 : .9)
        offAt = now+5
        if (on && !playing) {
          playing = true
          bar = turns = 0
          queue = []
          next = now+1.2
        }
      },
      update(now,{night},late) {
        dark = night
        glide(tone.frequency,2700-1300*night,2)
        glide(warm.frequency,640-200*night,2)
        if (!playing) return
        if (!on && now > offAt) {
          playing = false
          queue = []
          for (const {voices} of pads) for (const voice of voices) voice.stop()
          return
        }
        if (late) {
          queue = queue.filter(note => note.at > now)
          if (next < now) { next = now+between(1,3); bar = 0 }
        }
        if (on && next < now+2) compose(Math.max(next,now+.05))
        prepare()
        while (queue.length && queue[0].at < now+horizon) {
          const {at,midi,loud} = queue.shift()
          if (at < now-.05) continue
          const side = sides[midi < 55 ? 0 : midi < 68 ? 1 : 2]
          play(string(midi),Math.max(at,now),level.note*loud,side,2**((midi-stem(midi))/12))
        }
      }
    }
  }

  let before = -1
  return {
    // dt goes unused: the audio clock is the only one the ear can hear.
    update(dt, {night = 0, wind = 0, fire = 0, rain = 0, roof = 0, pond = 0, crown = 0} = {}) {
      const now = ctx.currentTime
      if (now === before) return
      // Back from a hidden tab: everyone starts afresh rather than catching up.
      const late = before >= 0 && now-before > 1
      before = now
      const state = {night:clamp(night), wind:clamp(wind), fire:clamp(fire), rain:clamp(rain), roof:clamp(roof), pond:clamp(pond), crown:clamp(crown)}
      for (const part of parts) part(now,state,late)
      piano.update(now,state,late)
      while (aside.length && aside[0][1] < now) aside.shift()[0].disconnect()
    },
    music(on) { piano.switch(on) }
  }
}

/* ---- Sounds, worked out sample by sample ---- */

const pitch = midi => 440*2**((midi-69)/12)

/* A drop on a leaf: a tap with a little body, gone in no time. */
function tick(sound) {
  const data = sound.getChannelData(0), rate = sound.sampleRate, tone = between(850,2100), dull = between(.25,.6)
  let low = 0
  for (let i = 0; i < data.length; i++) {
    const t = i/rate
    low += (Math.random()*2-1-low)*dull
    data[i] = Math.min(1,t*2500)*(low*.8*Math.exp(-t*330)+.5*Math.sin(2*Math.PI*tone*t)*Math.exp(-t*190))*Math.min(1,(sound.duration-t)*200)
  }
  return sound
}
/* A drop in water: the bubble it takes under rings, and rises as it closes. */
function plip(sound) {
  const data = sound.getChannelData(0), rate = sound.sampleRate, low = between(620,1150), up = between(4,11)
  let turn = 0
  for (let i = 0; i < data.length; i++) {
    const t = i/rate
    turn += 2*Math.PI*low*(1+up*t)/rate
    data[i] = Math.min(1,t*900)*Math.sin(turn)*Math.exp(-t*38)*Math.min(1,(sound.duration-t)*100)
  }
  return sound
}

/* Noise with the brightness taken off, joined end to start without a seam. */
function* pink(sound) {
  const fade = Math.floor(sound.sampleRate*.5), length = sound.length
  for (let channel = 0; channel < sound.numberOfChannels; channel++) {
    const data = sound.getChannelData(channel)
    const raw = new Float32Array(length+fade)
    let a = 0, b = 0, c = 0
    for (let i = 0; i < raw.length; i++) {
      const white = Math.random()*2-1
      a = .99765*a+white*.099046
      b = .963*b+white*.2965164
      c = .57*c+white*1.0526913
      raw[i] = (a+b+c+white*.1848)*.2
    }
    for (let i = 0; i < length; i++) {
      const t = i/fade
      data[i] = t < 1 ? raw[i]*Math.sqrt(t)+raw[length+i]*Math.sqrt(1-t) : raw[i]
    }
    yield
  }
  return sound
}

/* The one echo: soft, darkening as it goes. Fed in mono, heard in stereo. */
function* room(ctx, buffer) {
  const sound = buffer(2,2.1)
  for (let channel = 0; channel < 2; channel++) {
    const data = sound.getChannelData(channel)
    let held = 0
    const start = Math.floor(sound.sampleRate*(.014+channel*.005))
    for (let i = start; i < data.length; i++) {
      const t = (i-start)/(data.length-start)
      held += (Math.random()*2-1-held)*(.62*(1-t)**1.5+.06)
      data[i] = held*Math.exp(-5.2*t)*(1-t)*Math.min(1,t*60)
    }
    yield
  }
  const node = ctx.createConvolver()
  node.channelCount = 1
  node.channelCountMode = 'explicit'
  node.buffer = sound
  return node
}

/* A twig giving way: a tick, ringing briefly at the wood's own pitch. */
function snap(sound, rate) {
  const data = sound.getChannelData(0)
  const ring = between(900,3600)*2*Math.PI/rate
  const dry = 1/(between(.0005,.0022)*rate), hollow = 1/(between(.003,.011)*rate)
  let held = 0, top = 0
  for (let i = 0; i < data.length; i++) {
    held += (Math.random()*2-1-held)*.55
    data[i] = Math.min(1,i/12)*(held*Math.exp(-i*dry)+.22*Math.sin(ring*i)*Math.exp(-i*hollow)+.12*held*Math.exp(-i*hollow))
    top = Math.max(top,Math.abs(data[i]))
  }
  for (let i = 0; i < data.length; i++) data[i] *= (1-i/data.length)/top
  return sound
}

/* A cricket's chirp: a few scrapes of the wing, each one sagging slightly in pitch. */
function chirp(sound, rate, pitch, pulses, step) {
  const data = sound.getChannelData(0)
  for (let pulse = 0; pulse < pulses; pulse++) {
    const start = Math.floor(pulse*step*rate), length = Math.floor(step*.66*rate)
    const loud = .55+.45*Math.min(1,(pulse+1)/2.5)
    let phase = 0
    for (let i = 0; i < length; i++) {
      const t = i/length
      phase += 2*Math.PI*pitch*(1.012-.03*t)/rate
      data[start+i] = loud*Math.sin(Math.PI*t**.8)**2*(Math.sin(phase)+.06*Math.sin(phase*2))
    }
  }
  return sound
}

/* A song is a list of notes: {at, length, tones in kHz, loud, flutter, depth}.
   The voice slides through its tones, never quite steady, with a trace of breath. */
function sing(buffer, notes, tune, second = .07) {
  const rate = coarse
  const end = Math.max(...notes.map(note => note.at+note.length))
  const sound = buffer(1,end+.03,rate)
  const data = sound.getChannelData(0)
  for (const {at,length,tones,loud = 1,flutter = 0,depth = 0} of notes) {
    const start = Math.floor(at*rate), count = Math.floor(length*rate)
    const edge = Math.min(.45,.022/length)
    let phase = 0, waver = 0, breath = 0
    for (let i = 0; i < count; i++) {
      const t = i/count, x = t*(tones.length-1), k = Math.min(tones.length-2,Math.floor(x))
      const f = x-k, s = f*(.5+f*(1.5-f))
      waver += (Math.random()-.5-waver)*.004
      breath += (Math.random()-.5-breath)*.35
      const wobble = 1+waver*.12+depth*Math.sin(2*Math.PI*flutter*i/rate)
      phase += 2*Math.PI*1000*tune*(tones[k]+(tones[k+1]-tones[k])*s)*wobble/rate
      const shape = Math.min(1,t/edge,(1-t)/(edge*1.8))
      // Louder in the middle, as a beak opens and closes.
      const swell = shape*shape*(3-2*shape)*(.55+.45*Math.sin(Math.PI*t))
      data[start+i] += loud*swell*(Math.sin(phase)+second*Math.sin(phase*2)+second*.3*Math.sin(phase*3)+breath*.08)
    }
  }
  return sound
}

const songs = {
  // Rich, liquid slurs, up and down by turns, as a robin does from a treetop.
  carol() {
    const notes = []
    let at = 0
    for (let i = Math.ceil(between(3,6)); i > 0; i--) {
      const low = between(1.95,2.45), high = between(2.65,3.25), length = between(.13,.25)
      const tones = pick([[low,high,low*1.08],[high,low,high*.94],[low,high],[high,low*1.05,low]])
      notes.push({at,length,tones,loud:between(.6,1)})
      at += length+between(.05,.17)
    }
    return notes
  },
  // Two clear notes, the second lower.
  whistle() {
    return [
      {at:0,length:between(.32,.4),tones:[3.78,3.74,3.7],loud:.8},
      {at:between(.47,.53),length:between(.36,.44),tones:[3.24,3.2,3.19],loud:.7}
    ]
  },
  // A small seesaw.
  seesaw() {
    const notes = [], pace = between(.29,.35)
    for (let i = 0, n = Math.ceil(between(2,5)); i < n; i++) {
      notes.push({at:i*pace,length:.085,tones:[4.7,4.55,4.3],loud:.6+.1*i})
      notes.push({at:i*pace+.12,length:.12,tones:[3.3,3.55,3.4],loud:.75+.06*i})
    }
    return notes
  },
  // Unhurried chirps, no two spaced alike.
  chirps() {
    const notes = []
    let at = 0
    for (let i = Math.ceil(between(1,5)); i > 0; i--) {
      notes.push({at,length:between(.05,.085),tones:[3.1,4.9*between(.92,1.06),3.9,3.2],loud:between(.5,1)})
      at += between(.24,.75)
    }
    return notes
  },
  // Quick falling notes run together.
  trill() {
    const notes = [], pace = between(.066,.085), n = Math.ceil(between(9,17))
    for (let i = 0; i < n; i++) notes.push({at:i*pace*between(.99,1.01),length:pace*.62,tones:[5.1,4.4,3.5],loud:.75*Math.sin(Math.PI*(.12+.8*i/n))})
    return notes
  },
  // A tumble of short notes that ends on a burr, like a finch.
  tumble() {
    const notes = []
    let at = 0, tone = between(3,3.8)
    for (let i = Math.ceil(between(7,12)); i > 0; i--) {
      const length = between(.045,.12), to = between(2.4,4.6)
      notes.push({at,length,tones:[tone,(tone+to)/2*between(.85,1.2),to],loud:between(.45,.9)})
      at += length+between(.012,.05)
      tone = to*between(.85,1.15)
    }
    notes.push({at:at+.02,length:.24,tones:[4.1,3.5,2.7],loud:.6,flutter:62,depth:.045})
    return notes
  }
}

const hoots = () => [
  {at:0,length:.34,tones:[.31,.335,.325],loud:.7},
  {at:.52,length:.13,tones:[.32,.335],loud:.5},
  {at:.7,length:.46,tones:[.325,.35,.33],loud:1},
  {at:1.5,length:.4,tones:[.325,.335,.32],loud:.75},
  {at:2.2,length:.46,tones:[.325,.33,.31],loud:.7}
]

/* A felted string. Each partial is two strings a hair apart: one speaks and dies,
   the other hangs on, which is what makes a piano note bloom rather than just fade. */
function* strike(buffer, midi) {
  const rate = coarse, base = pitch(midi)
  const hold = 2.5*2**((48-midi)/20)
  const sound = buffer(1,Math.min(5.5,hold*3.4),rate)
  const data = sound.getChannelData(0), length = data.length
  const felt = [1,.42,.17,.085,.035,.016]
  for (let n = 1; n <= felt.length; n++) {
    const tone = base*n*Math.sqrt(1+.0004*n*n)
    if (tone > 5000) break
    for (const [share,life,off] of [[.68,.3,-.16],[.32,1,.17]]) {
      const w = 2*Math.PI*(tone+off)/rate
      const lasts = hold*life/(1+.45*(n-1))*rate
      const r = Math.exp(-1/lasts), until = Math.min(length,Math.ceil(lasts*9))
      const turn = 2*r*Math.cos(w), fall = r*r
      let now = 0, last = -felt[n-1]*share*Math.sin(w)/r
      for (let i = 0; i < until; i++) {
        data[i] += now
        const then = turn*now-fall*last
        last = now
        now = then
      }
    }
    yield
  }
  // The hammer: more a touch than a knock.
  let thud = 0, top = 0
  for (let i = 0; i < rate*.25; i++) {
    const t = i/rate
    thud += (Math.random()*2-1-thud)*.07
    data[i] = data[i]*(1-Math.cos(Math.PI*Math.min(1,t/.011)))*.5+thud*.5*Math.min(1,t/.004)*Math.exp(-t/.028)
    top = Math.max(top,Math.abs(data[i]))
  }
  const tail = Math.floor(length*.2)
  for (let i = 0; i < length; i++) {
    const end = Math.min(1,(length-i)/tail)
    data[i] *= end*end/top
  }
  return sound
}

/* B flat, gently. The upper notes stay clear of any half step against the hand below. */
const chords = {
  home:{hand:[46,53,62],pad:[46,53,58,62],above:[65,67,70,72,74,77]},
  sixth:{hand:[43,50,58],pad:[43,50,58,65],above:[62,65,67,70,72,74]},
  fourth:{hand:[39,46,55],pad:[51,55,58,65],above:[65,67,70,72,74,77]},
  fifth:{hand:[41,48,57],pad:[48,53,57,60],above:[65,67,69,72,74,77]},
  third:{hand:[38,45,53],pad:[50,57,60,65],above:[65,67,69,72,74,77]},
  second:{hand:[36,43,58],pad:[48,55,58,62],above:[62,65,67,70,72,74]}
}
const days = [
  ['home','sixth','fourth','fifth'], ['fourth','home','second','fifth'],
  ['home','third','fourth','home'], ['sixth','fourth','home','fifth']
]
const evenings = [
  ['sixth','fourth','home','second'], ['fourth','home','sixth','second'], ['second','fourth','sixth','home']
]
const shapes = [[2,1,0],[0,2,1],[3,1,2,0],[1,0,2,1],[0,1,3],[2,3,1]]
// When the hand's second and third notes fall, in beats.
const hands = [[1,2],[2,1],[1.5,2.5],[.07,2]]
// Where the idea sits in each of the four bars.
const drifts = [[0,1,0,-1],[0,-1,1,0],[1,0,-1,0],[0,0,1,-1]]
const rhythms = [[0,1,2.5,4],[0,1.5,2.5,4],[0,.5,2,3.5],[0,2,3,4.5]]
