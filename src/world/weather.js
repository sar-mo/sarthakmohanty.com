import { Vector4 } from 'three'
import { smooth } from '../sums.js'

/*
 * Showers. The clouds and the rain keep to themselves, so the sun can shine through
 * a shower and a grey minute can come to nothing. What has fallen is counted three
 * times over: how damp the ground is, how much stands on it, and how much the oak is
 * still holding on to. Each comes and goes at a pace of its own, which is why it goes
 * on having rained long after the last drop. The finest drops hang in the air for a
 * minute more, with a last few falling through them.
 */
const kinds = {
  drizzle:{hard:.34, cover:.6, lasts:34, over:new Vector4(.2,.12,1,.15), rays:0},
  sunshower:{hard:.55, cover:.3, lasts:34, over:new Vector4(.5,.84,0,.6), away:new Vector4(.5,.9,0,.75), rays:1},
  shower:{hard:.72, cover:.72, lasts:38, over:new Vector4(.5,.8,.2,.9), rays:0},
  downpour:{hard:1, cover:1, lasts:42, over:new Vector4(.35,1,.3,1), rays:0}
}
// `over` is what there is to see up there: heaps, heavy cloud, a thin sheet, and rain hanging
// from it further off, and `away` the same on the far side from the sea. It goes from one to the next by itself, in the west before the east.
const fair = new Vector4(.42,0,0,0), parting = new Vector4(.8,.5,.06,.6), leaving = new Vector4(.85,.4,0,.35)
const gathers = 15, clears = 20
const clamp = (v, a = 0, b = 1) => Math.max(a,Math.min(b,v))

export function showers(sky, gusts) {
  const {rain, soaked, brim, cover} = sky, between = (a, b) => a+Math.random()*(b-a)
  // One visit in five has a shower almost at once. The rest have to wait for theirs.
  let wait = Math.random() < .2 ? between(35,100) : between(240,480)
  let phase = 'clear', kind = null, age = 0, crown = 0, fine = 0, sprinkling = 0, count = 0, blown = false, from = 0, veil = 0, parts = 999
  function overhead(dt) {
    const split = phase === 'raining' && age > parts && age < parts+9
    const easing = phase === 'clearing'
    // As long as a last drop falls there has to be something left for it to fall from. So it
    // breaks up first, and only goes when there is next to nothing coming out of it.
    const over = phase === 'clear' || easing && age > clears-4
    let goal
    if (over && rain.value < .015) goal = fair
    else if (over || easing && rain.value < .07) goal = leaving
    else if (split || easing) goal = parting
    else goal = kinds[kind].over
    const [west,east] = sky.skies.value
    let shine = .8
    if (goal === fair) shine = 0
    else if (!split && !easing && goal !== leaving) shine = kinds[kind].rays
    // Rain has to have a cloud to come out of, so it does not dawdle on the way in.
    let pace = 4.5
    if (goal === fair) pace = 9
    else if (phase === 'gathering') pace = 5.5
    west.lerp(goal,1-Math.exp(-dt/pace))
    east.lerp(goal === kinds[kind]?.over && kinds[kind].away || goal,1-Math.exp(-dt/(pace*1.7)))
    sky.rays.value.x += (shine-sky.rays.value.x)*(1-Math.exp(-dt/4))
  }
  const set = next => { phase = next; age = 0 }
  /* It goes on from as hard and as grey as it is. */
  const clear = () => { from = rain.value; veil = cover.value; set('clearing') }
  return {
    rain, wet:soaked, brim, cover,
    /* 'clear', 'gathering', 'raining' or 'clearing', and how long it has been that. */
    get phase() { return phase },
    get age() { return age },
    get kind() { return kind },
    /* How many there have been. */
    get count() { return count },
    /* What the leaves of the oak are still holding, from 0 to 1. */
    get crown() { return crown },
    /* The fine drops hanging in the air, from 0 to 1. */
    get fine() { return fine },
    /* Nothing in the air any more, and nothing on its way. */
    get dry() { return phase === 'clear' && !sprinkling && fine < .1 },
    /* Hard enough to want a roof. */
    get pouring() { return phase === 'raining' && kinds[kind].hard > .9 },
    begin(name) {
      if (phase === 'gathering' || phase === 'raining') { kind = name ?? kind; return }
      const draw = Math.random()
      let drawn = 'downpour'
      if (draw < .24 && sky.night.value < .3) drawn = 'sunshower'
      else if (draw < .4) drawn = 'drizzle'
      else if (draw < .7) drawn = 'shower'
      kind = name ?? drawn
      veil = cover.value
      blown = false
      // Now and then the clouds part in the middle of it, and the sun comes down through the rain.
      parts = kind === 'sunshower' || Math.random() < .4 ? 999 : between(9,18)
      count++
      set('gathering')
    },
    /* Somebody has shaken some of it out of the oak. Says how much. */
    shed(share) { const lost = crown*Math.min(1,share); crown -= lost; return lost },
    /* A few fine drops out of a clear sky, too few to call it a shower. */
    sprinkle(seconds) { sprinkling = seconds },
    /* Lets up early. */
    stop() {
      sprinkling = 0
      if (phase === 'gathering' || phase === 'raining') clear()
    },
    update(dt) {
      age += dt
      if (phase === 'clear') {
        cover.value = Math.max(0,cover.value-dt/12)
        if ((wait -= dt) < 0) this.begin()
      } else {
        const {hard,cover:thick,lasts} = kinds[kind]
        if (phase === 'gathering') {
          // First the wind, then the light goes, and then a drop.
          if (!blown && age > 1.5) { blown = true; gusts.blow() }
          cover.value = veil+(thick-veil)*smooth(1,11,age)
          rain.value = age < 8.5 ? 0 : .012+.05*smooth(8.5,gathers,age)
          if (age > gathers) set('raining')
        } else if (phase === 'raining') {
          // It comes on in a few seconds, and then harder and softer by turns.
          const surge = 1-.2*(.5+.5*Math.sin(age*.55+count))
          rain.value = .06+(hard*surge-.06)*smooth(0,5,age)
          cover.value = thick*(1-.88*smooth(parts,parts+3,age)*(1-smooth(parts+8,parts+12,age)))
          if (age > lasts) clear()
        } else {
          // With the sun out it thins slowly, down to the last few drops.
          rain.value = from*(1-smooth(0,kind === 'sunshower' ? 16 : 8,age))**1.6
          cover.value = veil*(1-smooth(3,clears-2,age))
          if (age > clears) { rain.value = 0; wait = between(600,900); set('clear') }
        }
      }
      overhead(dt)
      // Drizzle fills the air as well as a downpour does. It takes a minute to clear.
      sprinkling = Math.max(0,sprinkling-dt)
      if (phase !== 'raining') rain.value = Math.max(phase === 'clear' ? 0 : rain.value,.075*smooth(0,9,sprinkling)*smooth(0,.35,fine),.05*smooth(.25,.7,fine))
      const falling = rain.value, full = sprinkling ? 1 : smooth(.02,.2,falling)
      fine += (full-fine)*(1-Math.exp(-dt/(full > fine ? 7 : 42)))
      // Quick to wet and slow to dry; and only what the ground will not take stands on it.
      soaked.value = clamp(soaked.value+(falling > .01 ? falling*dt/13*(1.15-soaked.value) : -dt/330))
      brim.value = clamp(brim.value+(falling > .1 ? falling*smooth(.25,.7,soaked.value)*dt/24 : -dt/(phase === 'clearing' ? 900 : 260)))
      crown = clamp(crown+(falling > .1 ? falling*dt/14 : -crown*dt/38))
    }
  }
}
