import { atmosphere } from './atmosphere.js'
import { effects } from './effects.js'
import { surf } from './surf.js'
import { flood, stepped, tread as height, reclaimed, sand, seaward, shade, tide, verge, waterline, wet } from '../world/terrain.js'

/*
 * Listens to the world and gives it a voice. Browsers stay silent until the
 * visitor does something. Everything is made while the page loads, since that
 * takes long enough to be seen, and the first click or key only wakes it.
 */
// How loud everything is together.
const volume = 1
// What it says when it takes to something.
const moods = {watch:'curious', follow:'curious', romp:'happy', chase:'happy', guilt:'startled', mirror:'curious', comb:'curious'}

export function sound({weather, feet, side, oak, plank, edge, blaze, stones, clocks, puddles, sea}) {
  const button = document.querySelector('#sound')
  let wanted = true
  try { wanted = localStorage.getItem('sound') !== 'off' } catch {}
  let ctx = null, master, air, play, swell, broken = false, woken = false, hello = Infinity, loosed = 0, worn = 0, heavy = false, where = null
  let spoke = -9, clock = 0, doing = null, dozing = false, standing = 0, swung = -9, way = 1, still = null
  let roofed = 0
  const down = []
  const pan = point => Math.max(-1,Math.min(1,side(point)))*.7

  function name() {
    button.setAttribute('aria-pressed',wanted)
    button.setAttribute('aria-label',button.title = wanted ? 'Turn sound off' : 'Turn sound on')
  }
  name()
  // Fades instead of cutting, then rests so it costs nothing.
  function settle() {
    if (!ctx) return
    clearTimeout(still)
    const heard = woken && wanted && !document.hidden
    if (heard && ctx.state !== 'running') ctx.resume()
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(heard ? volume : 0,ctx.currentTime,heard ? .35 : .12)
    if (!heard) still = setTimeout(() => ctx.suspend(),700)
  }
  // Sound is a guest here. If it fails it goes quiet and the world carries on.
  function silence(problem) {
    console.warn('Sound is off:',problem)
    broken = true
    button.hidden = true
    ctx?.close?.().catch(() => {})
    ctx = null
  }
  const safely = act => (...given) => {
    if (broken) return
    try { return act(...given) } catch (problem) { silence(problem) }
  }
  // Made one at a time, each in a turn of its own. The first asks the system for
  // its sound card, which can take longer than everything after it.
  const parts = [() => {
    const Context = window.AudioContext ?? window.webkitAudioContext
    if (!Context) return void (parts.length = 0)
    ctx = new Context({latencyHint:'interactive'})
    master = ctx.createGain()
    master.gain.value = 0
    // Only ever catches several things happening at once.
    const guard = ctx.createDynamicsCompressor()
    guard.threshold.value = -10
    guard.ratio.value = 8
    guard.attack.value = .004
    guard.release.value = .2
    master.connect(guard).connect(ctx.destination)
  },
  () => { air = atmosphere(ctx,master) },
  () => { play = effects(ctx,master) },
  () => {
    swell = surf(ctx,master)
    if (ctx.state === 'running') ctx.suspend()
    const ready = safely(() => { if (ctx && (play.ready() || swell.ready())) setTimeout(ready,160) })
    setTimeout(ready,600)
  }]
  const open = safely(() => { if (wanted && parts.length === 4) parts.shift()() })
  const prepare = safely(() => {
    if (!wanted || !parts.length) return
    parts.shift()()
    setTimeout(prepare,100)
  })
  const begin = safely(() => {
    // Whatever is not there yet is made on the spot.
    if (wanted) while (parts.length) parts.shift()()
    if (!ctx || woken) return
    woken = true
    settle()
    air.music(true)
  })
  button.addEventListener('click', () => {
    wanted = !wanted
    try { localStorage.setItem('sound',wanted ? 'on' : 'off') } catch {}
    name()
    begin()
    settle()
    button.blur()
  })
  document.addEventListener('visibilitychange',settle)
  // A phone call or another app can take the sound away. Any touch brings it back.
  addEventListener('pointerup', () => { if (woken && ctx && wanted && ctx.state !== 'running') settle() })

  const heard = () => woken && ctx && wanted && ctx.state === 'running'
  function say(mood, at, gap = 9) {
    if (!heard() || clock-spoke < gap) return
    spoke = clock
    play.voice(mood,pan(at))
  }
  // Things that already happen elsewhere, overheard.
  const overhear = (thing, act, tell) => {
    const was = thing[act]
    thing[act] = function(...given) { if (heard()) safely(tell)(...given); return was.apply(this,given) }
  }
  overhear(oak,'bump',(x,z,force = 1) => {
    play.knock('trunk',Math.min(1,force*.55),pan(oak.base))
    play.rustle(Math.min(1,.35+force*.45))
  })
  overhear(edge,'hit',(x,y,z,force = 1) => { if (force > 1) play.barrier() })
  // Many let go in one stride, so they are counted and breathe out together.
  clocks.released = safely(head => { if (heard()) { loosed++; where = head } })
  oak.kicked = safely(at => { if (heard()) play.litter(pan(at)) })
  stones.kicked = safely(at => { if (heard()) play.pebble(pan(at),true) })
  puddles.torn = safely(pool => { if (heard()) play.splash(pan(pool)) })
  overhear(puddles,'heave',(x,z,force = 1) => play.splash(pan({x,y:0,z}),.35+.5*force))
  blaze.hissed = safely(at => { if (heard()) play.douse(pan(at)) })
  blaze.stamped = safely(() => { if (heard()) play.stamp() })

  // How near the water is, and where: all of it at the waterline, none of it
  // from the middle of the meadow.
  let near = 0
  sea.broke = safely((force,at) => { if (heard() && near > 0) swell.wave(force,pan(at),near) })

  const under = foot => {
    if (sea.water(foot.x,foot.z) > .015) return 'wade'
    if (sand(foot.x,foot.z) > .5) return seaward(foot.x,foot.z) > -sea.reached-.3 ? 'damp' : 'sand'
    if (stepped(foot.x,foot.z)) return 'path'
    if (wet(foot.x,foot.z) < 1) return 'water'
    if (verge(foot.x,foot.z) < 0 && reclaimed(foot.x,foot.z) < .6) return 'path'
    return shade(foot.x,foot.z) > .35 ? 'litter' : 'grass'
  }

  const api = {
    open, prepare, begin,
    /* The curtain goes up. */
    enter() {
      begin()
      if (!woken) return
      play.begin()
      // Once the chord has settled, it says hello.
      spoke = clock
      hello = clock+2
    },
    press() { if (heard()) play.press() },
    dusk(night) { if (heard()) play.dusk(night) },
    shot(hit) { if (heard()) play.fire({hit}) },
    /* A toe in the water. */
    dab(at, ground = 'water') { if (heard()) play.step({pan:pan(at),weight:1,ground,extra:ground === 'path' ? 11 : 5}) },
    /* A hand through the grass. */
    touch(at) { if (heard()) play.step({pan:pan(at),weight:.35,ground:under(at),extra:-4}) },
    /* Somebody very small. */
    tiny(what, at, force) { if (heard()) play.tiny(what,force,pan(at)) },
    /* Ran into a rock. */
    knock(force, at) { if (heard()) play.knock('rock',force,pan(at)) },
    say,
    /* Old wood turning somewhere. */
    creak(at) { if (heard()) play.creak(pan(at)) },
    update(dt, {pace, night, wind, fires, charge, mind, player}) {
      clock += dt
      if (!heard()) return
      roofed += ((oak.roof(player.x,player.z) ? 1 : 0)-roofed)*(1-Math.exp(-3*dt))
      const pond = Math.max(0,Math.min(1,1.6-.3*wet(player.x,player.z)))
      air.update(dt,{rain:weather.rain.value, crown:weather.crown*Math.max(0,1-Math.hypot(player.x-oak.base.x,player.z-oak.base.z)/9), roof:roofed, pond, night, wind:Math.min(1,wind),fire:Math.min(1,fires.reduce((sum,fire) => sum+fire.w,0)*.4)})
      near = Math.max(0,Math.min(1,1+(seaward(player.x,player.z)+1)/13))
      const coast = waterline(player.z)-1.5
      swell.update(dt,{near,side:Math.max(-1,Math.min(1,side({x:coast,y:tide+flood.value,z:player.z}))),night,wind:Math.min(1,wind)})
      play.charge(charge)

      if (clock > hello) {
        hello = Infinity
        say('hello',player,0)
      }

      const landed = []
      worn = Math.max(0,worn-dt*.16)
      feet().forEach((foot,i) => {
        const up = foot.y-height(foot.x,foot.z)-.185
        if (down[i] && up > .1) down[i] = false
        else if (down[i] === undefined) down[i] = up < .1
        else if (!down[i] && up < .03) {
          down[i] = true
          landed.push(foot)
        }
      })
      // It trots, so two feet come down together. That is one sound, from between them.
      if (landed.length) {
        const foot = landed.reduce((sum,foot) => ({x:sum.x+foot.x/landed.length,z:sum.z+foot.z/landed.length}),{x:0,z:0})
        const grounds = landed.map(under)
        const ground = grounds.includes('wade') ? 'wade' : grounds.includes('water') ? 'water' : grounds[0]
        const from = Math.max(-1,Math.min(1,side({x:foot.x,y:height(foot.x,foot.z),z:foot.z})))*.7
        const push = Math.min(1,pace/6)
        if (ground === 'water') {
          // One pair splashes, the other only follows through.
          heavy = !heavy
          play.plish(push,from,heavy ? 0 : -5)
        } else if (ground === 'path' || ground === 'wade') {
          // Left, right: the second of each pair is lighter.
          heavy = !heavy
          play.step({pan:from,weight:push,ground,extra:heavy ? 0 : -4})
        } else {
          // Every foot is there, and the longer it runs the less they insist.
          const [one,two] = landed.map(pan)
          play.step({pan:one,also:two ?? null,weight:push,ground,extra:-3*worn+(Math.random()*4-2)})
          worn = Math.min(1,worn+.07)
        }
      }

      if (loosed) {
        play.puff(Math.min(1,loosed/7),pan(where))
        loosed = 0
      }
      if (plank.knock > .5) play.knock('board',Math.min(1,plank.knock*.35),pan(plank.seat))

      // Says something now and then, when it takes to something new.
      if (mind && mind.activity !== doing) {
        if (doing === 'guilt') say('sorry',player,3)
        else if (moods[mind.activity]) say(moods[mind.activity],player,mind.activity === 'guilt' ? 2 : 14)
        doing = mind.activity
      }
      if (mind && mind.asleep !== dozing && (dozing = mind.asleep)) say('sleepy',player,3)

      const now = stones.placed()
      if (now > standing) play.pebble(pan(stones.pile))
      else if (now < standing-1) play.tumble()
      standing = now

      // The swing is heard as it turns, if it is going any distance.
      const going = plank.pace(plank.way) < 0 ? -1 : 1
      if (going !== way && Math.abs(plank.along(plank.way)) > .22 && clock-swung > 1.4) {
        swung = clock
        play.creak(pan(plank.seat))
      }
      way = going
    }
  }
  for (const act of Object.keys(api)) api[act] = safely(api[act])
  return api
}
