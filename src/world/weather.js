/*
 * Showers. The clouds and the rain keep to themselves, so the sun can shine through
 * a shower and a grey minute can come to nothing. What has fallen is counted three
 * times over: how damp the ground is, how much stands on it, and how much the oak is
 * still holding on to. Each comes and goes at a pace of its own, which is why it goes
 * on having rained long after the last drop.
 */
const kinds = {
  drizzle:{hard:.34, cover:.6, lasts:34},
  sunshower:{hard:.55, cover:.1, lasts:34},
  shower:{hard:.72, cover:.72, lasts:38},
  downpour:{hard:1, cover:1, lasts:42}
}
export const gathers = 15, clears = 20
const clamp = (v, a = 0, b = 1) => Math.max(a,Math.min(b,v))
const smooth = (a, b, v) => { v = clamp((v-a)/(b-a)); return v*v*(3-2*v) }

export function showers(sky, gusts, random = Math.random) {
  const {rain, soaked, brim, cover} = sky, between = (a, b) => a+random()*(b-a)
  // One visit in five has a shower almost at once. The rest have to wait for theirs.
  let wait = random() < .2 ? between(35,100) : between(240,480)
  let phase = 'clear', kind = null, age = 0, dry = Infinity, crown = 0, count = 0, blown = false, from = 0, veil = 0, parts = 999
  const set = next => { phase = next; age = 0 }
  return {
    rain, wet:soaked, brim, cover,
    /* 'clear', 'gathering', 'raining' or 'clearing', and how long it has been that. */
    get phase() { return phase },
    get age() { return age },
    get kind() { return kind },
    /* How many there have been, and how long ago the last drop of one fell. */
    get count() { return count },
    get dry() { return dry },
    /* What the leaves of the oak are still holding, from 0 to 1. */
    get crown() { return crown },
    /* Hard enough to want a roof. */
    get pouring() { return phase === 'raining' && kinds[kind].hard > .9 },
    begin(name) {
      if (phase === 'gathering' || phase === 'raining') return
      const draw = random()
      kind = name ?? (draw < .24 && sky.night.value < .3 ? 'sunshower' : draw < .4 ? 'drizzle' : draw < .7 ? 'shower' : 'downpour')
      veil = cover.value
      blown = false
      // Now and then the clouds part in the middle of it, and the sun comes down through the rain.
      parts = kind === 'sunshower' || random() < .4 ? 999 : between(9,18)
      count++
      set('gathering')
    },
    /* Somebody has shaken some of it out of the oak. Says how much. */
    shed(share) { const lost = crown*Math.min(1,share); crown -= lost; return lost },
    /* Lets up early. */
    stop() {
      if (phase === 'gathering' || phase === 'raining') { from = rain.value; veil = cover.value; set('clearing') }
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
          if (age > lasts) { from = rain.value; veil = cover.value; set('clearing') }
        } else {
          rain.value = from*(1-smooth(0,8,age))**1.6
          cover.value = veil*(1-smooth(3,clears-2,age))
          if (age > clears) { rain.value = 0; wait = between(600,900); set('clear') }
        }
      }
      const falling = rain.value
      dry = falling > .01 ? 0 : dry+dt
      // Quick to wet and slow to dry; and only what the ground will not take stands on it.
      soaked.value = clamp(soaked.value+(falling > .01 ? falling*dt/13*(1.15-soaked.value) : -dt/330))
      brim.value = clamp(brim.value+(falling > .1 ? falling*smooth(.25,.7,soaked.value)*dt/24 : -dt/(phase === 'clearing' ? 900 : 260)))
      crown = clamp(crown+(falling > .1 ? falling*dt/14 : -crown*dt/38))
    }
  }
}
