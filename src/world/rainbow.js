import * as THREE from 'three'

/* The colours of a bow, from red at 0 to violet at 1. They run into each other, and there
   is no edge to any of them. */
const spectrumShader = `
  vec3 spectrum(float t) {
    vec3 a = (vec3(t)-vec3(.14,.42,.7))/vec3(.2,.19,.18);
    return (exp(-a*a)+vec3(.3,0.,.12)*exp(-pow((t-.92)/.13,2.)))*vec3(1.,.86,1.1);
  }
`

/* Drawn by the last pass, over everything that is far enough off. Where the bow is depends
   on whoever is looking, and on nothing in the meadow: it lies on the rain in the distance,
   always in the same direction and always as far away. */
export const bowShader = `
  uniform vec3 bow;
  ${spectrumShader}
  // \`beyond\` is how far behind him this is, in metres.
  vec3 bowOver(vec3 color, vec2 uv, float wide, float beyond, float patchy, vec3 sunlight) {
    float big = .25+.32*wide;
    vec2 q = vec2((uv.x-.5)*wide-bow.x*wide,uv.y-.5-bow.y+big);
    float r = length(q)/big;
    if (r > 1.45) return color;
    float there = bow.z*smoothstep(-2.,8.,beyond)*(.55+.75*patchy);
    vec3 light = spectrum((1.035-r)/.08);
    // The second one lies outside the first, upside down, broader and much fainter.
    light += .26*spectrum((r-1.2)/.13);
    // Inside it the rain is brighter, and between the two it is darker.
    float inside = 1.-smoothstep(.9,1.,r), between = smoothstep(1.01,1.06,r)*(1.-smoothstep(1.17,1.24,r));
    color *= 1.-.1*there*between;
    vec3 veil = sunlight*(light*.34+inside*smoothstep(.2,1.,r)*.045)*there;
    return color+veil*(1.-.45*clamp(color,0.,1.));
  }
`

/*
 * After about half of the showers by day there is a rainbow, for as long as there is sun on
 * one side and rain left on the other. Never while it is still falling here, or under cloud.
 */
export function rainbow(sky, weather, random = Math.random) {
  // How far to the side, how high its top is, and how strong it is.
  const light = {value:new THREE.Vector3()}
  let phase = 'none', age = 0, seen = 0, due = 0, chance = false, strength = 0
  const set = next => { phase = next; age = 0 }
  return {
    light,
    get phase() { return phase },
    get ready() { return phase === 'standing' && age > 4 && strength > .7 },
    begin() {
      if (phase === 'standing' || sky.night.value > .35) return false
      set('standing')
      return true
    },
    end() { if (phase !== 'none') set('fading') },
    update(dt, sideways) {
      age += dt
      if (weather.count !== seen) { seen = weather.count; chance = random() < (weather.kind === 'sunshower' ? .85 : .4); due = 7+3*random() }
      if (chance && weather.phase === 'clearing' && weather.age > due && weather.cover.value < .3) { chance = false; this.begin() }
      if (phase === 'standing' && (age > 75 || sky.night.value > .5 || weather.cover.value > .5)) set('fading')
      strength = THREE.MathUtils.clamp(strength+(phase === 'standing' ? dt/7 : -dt/9),0,1)
      if (phase === 'fading' && !strength) set('none')
      // Straight across from the sun, and lower the higher that stands.
      const {value:sun} = sky.toSun
      light.value.set(-.16*sun.dot(sideways),.4-.1*sun.y,strength*strength*(3-2*strength))
    }
  }
}
