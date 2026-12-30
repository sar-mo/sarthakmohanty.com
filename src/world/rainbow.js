import * as THREE from 'three'
import { height } from './terrain.js'

/*
 * Sometimes, while the last fine drops of a shower hang in the air and the sun is on them,
 * there is a rainbow. It is only as strong as there are drops and sun, from one moment to
 * the next. In the mist at first light it is a fogbow instead, broad and nearly white. It
 * is always in the same place, from the grass beside the trail over to the hill behind the
 * oak, and never comes along with anybody, so one can go and stand in the end of it.
 */
const foot = {x:-3.7, z:.1}
export const radius = 7.6, sunk = 2.6

/* Light between the eye and whatever is behind it. The last pass works out where each line
   of sight goes through the bow, so it also shows in the water, and through his eyes. */

const {clamp, smoothstep:smooth} = THREE.MathUtils

export function rainbow(sky, weather, view, life, random = Math.random) {
  const light = {value:new THREE.Vector4(0,0,-9,0)}, way = {value:new THREE.Vector3(view.x,0,view.z).normalize()}
  const span = Math.sqrt(radius**2-sunk**2), across = {x:way.value.z, z:-way.value.x}
  const ground = height(foot.x,foot.z), at = {value:new THREE.Vector3(foot.x+across.x*span,ground-sunk,foot.z+across.z*span)}
  // The two ends: the one on the hill, which is met sooner because it is higher, and the one
  // in the grass, where he goes.
  const ends = [1,-1].map(side => {
    let part = Math.asin(sunk/radius), spot
    do {
      spot = new THREE.Vector3(at.value.x+side*across.x*radius*Math.cos(part),0,at.value.z+side*across.z*radius*Math.cos(part))
      spot.y = height(spot.x,spot.z)
      part += .01
    } while (at.value.y+radius*Math.sin(part) < spot.y)
    return spot
  })
  const stands = {value:new THREE.Vector4(ends[0].x,ends[0].z,ends[1].x,ends[1].z)}
  const between = (a, b) => a+random()*(b-a)
  let seen = 0, due = false, strength = 0, pale = 0, time = 0, shiver = 9, within = false, entered = false, noticed = false
  // Banks of mist go by at first light, and there is something to see in some of them.
  let bank = -between(60,300)
  // He stands a little behind the light, under where it leans over.
  ends[1].x += across.x*.65-way.value.x*.4
  ends[1].z += across.z*.65-way.value.z*.4
  return {
    light, way, at, stands, ends,
    /* 'none', 'coming' or 'fading' or, while it is at its best, 'standing'. */
    get phase() { return strength > .5 ? 'standing' : strength < .02 && !due ? 'none' : due ? 'coming' : 'fading' },
    /* Worth going to: it will be there for a while yet. */
    get ready() { return strength > .55 && (pale > .5 ? bank < 55 : weather.fine > .5) },
    /* Whether there is still enough of it to stand in. */
    get there() { return strength > .28 },
    /* For one frame, when he steps into the end of it. */
    get entered() { return entered },
    /* Brings what it takes to have one, which is never dry air. */
    begin() {
      if (sky.night.value > .35 && sky.dawn.value < .3) return false
      due = true
      if (sky.dawn.value > .45) bank = Math.max(bank,0)
      else if (weather.phase === 'clear' || weather.phase === 'clearing') weather.sprinkle(35)
      return true
    },
    end() { due = false; bank = -between(200,500) },
    update(dt, him) {
      time += dt
      if (weather.count !== seen) { seen = weather.count; due = random() < (weather.kind === 'sunshower' ? .65 : .35) }
      // The light end of the rain, and what hangs in the air after it. Harder rain is only grey.
      const {rain, cover, night, dawn} = sky, wet = smooth(weather.fine,.12,.7)*(1-smooth(rain.value,.18,.42))
      const sun = (1-smooth(cover.value,.25,.6))*(1-smooth(night.value,.2,.5))
      if (dawn.value > .45 || bank > 0) {
        if (bank < 0 && bank+dt >= 0) due = random() < .4
        bank += dt
      }
      if (bank > 110) bank = -between(300,700)
      const mist = smooth(bank,0,22)*(1-smooth(bank,70,108))*smooth(dawn.value,.3,.6)*(1-cover.value)
      // Thin cloud goes over the sun, and it comes and goes with that.
      const breath = .86+.14*Math.sin(time*.31)*Math.sin(time*.17+1), goal = (due ? Math.max(wet*sun,mist) : 0)*breath
      strength += (goal-strength)*(1-Math.exp(-dt/(goal > strength ? 4 : 5)))
      if (strength < .05) pale = mist > wet*sun ? 1 : 0
      if (weather.dry && bank < 0) due = false
      // Whoever is near looks up once.
      if (strength < .1) noticed = false
      if (!noticed && strength > .5) { noticed = true; life.startle(ends[1],6,'hello',.3) }
      // Stepping into it stirs the drops, and that runs a little way up it.
      const inside = this.there && Math.hypot(ends[1].x-him.x,ends[1].z-him.z) < 1
      entered = inside && !within && shiver > 1.3
      if (entered) shiver = 0
      within = inside
      shiver = Math.min(9,shiver+dt*.42)
      light.value.set(pale,strength,shiver > 1.3 ? -9 : Math.PI-.3-shiver*1.6,Math.max(clamp(weather.fine,0,1)*sun*(1-smooth(rain.value,.18,.42)),mist))
    }
  }
}
