import * as THREE from 'three'

/*
 * After about half of the showers by day a rainbow stands in the meadow, once the sun is
 * out. It is always the same one: it comes up out of the pond, goes over the stream, and
 * comes down in the grass by the trail. It stays where it is, so anybody can go and stand
 * in the end of it.
 */
export const arch = {x:-5.2, y:-.6, z:12.7, r:6.1}

/* Light between the eye and whatever is behind it. The last pass works out where each line
   of sight goes through the arch, so it also shows in the water, and through his eyes. */
export const bowShader = `
  // How much of it has been drawn, how strong it is, and where a shiver in it has got to.
  uniform vec3 bow;
  uniform vec3 bowWay;
  const vec3 bowAt = vec3(${arch.x.toFixed(2)},${arch.y.toFixed(2)},${arch.z.toFixed(2)});
  // From red at 0 to violet at 1. The colours run into each other, with no edge to any.
  vec3 spectrum(float t) {
    vec3 a = (vec3(t)-vec3(.14,.42,.7))/vec3(.2,.19,.18);
    return (exp(-a*a)+vec3(.3,0.,.12)*exp(-pow((t-.92)/.13,2.)))*vec3(1.,.86,1.1);
  }
  // At a point of the arch: how far along from the pond, and the colour there.
  vec3 bowHere(vec2 q, float time) {
    float r = length(q)/${arch.r.toFixed(2)};
    if (r < .8 || r > 1.12) return vec3(0.);
    float along = atan(q.y,q.x)/3.14159;
    if (along < -.2) along += 2.;
    float drawn = 1.-smoothstep(bow.x-.09,bow.x,along);
    float shiver = exp(-pow((along-bow.z)/.07,2.));
    vec3 light = spectrum((1.06-r)/.17)*(1.+1.3*shiver);
    // It is made of drops, and near the ground they can be told apart.
    vec2 cell = floor(vec2(q.x,q.y-time*.22)/.085);
    float glint = step(.955,fract(sin(dot(cell,vec2(41.3,289.1)))*45758.5453))*(1.-smoothstep(.3,2.4,q.y));
    return light*(1.+2.2*glint)*drawn*bow.y;
  }
  vec3 bowOver(vec3 color, vec3 p, vec3 toEye, float room, vec3 sunlight, float time) {
    vec3 across = vec3(-bowWay.z,0.,bowWay.x), off = bowAt-p;
    float facing = dot(toEye,bowWay), t = dot(off,bowWay)/(abs(facing) < .04 ? .04 : facing);
    vec3 light = vec3(0.);
    if (t > 0. && t < room) { vec3 q = p+toEye*t-bowAt; light = bowHere(vec2(dot(q,across),q.y),time)*smoothstep(.04,.3,abs(facing)); }
    // Where it comes down, its colours lie on the grass, and on whoever stands there.
    float past = dot(off,bowWay);
    if (abs(past) < 1.6 && p.y < 2.2) light += bowHere(vec2(-dot(off,across),max(0.,-off.y)),time)*exp(-past*past*1.6)*.7;
    return color*(1.-.42*min(1.,max(light.r,max(light.g,light.b))))+light*sunlight*.62;
  }
`

export function rainbow(sky, weather, view, random = Math.random) {
  const light = {value:new THREE.Vector3(0,0,-9)}, way = {value:new THREE.Vector3(view.x,0,view.z).normalize()}
  const across = {x:-way.value.z, z:way.value.x}
  // The two ends: the one in the water, and the one in the grass.
  const ends = [1,-1].map(side => new THREE.Vector3(arch.x+across.x*arch.r*side,0,arch.z+across.z*arch.r*side))
  let phase = 'none', age = 0, seen = 0, due = 0, chance = false, strength = 0, grown = 0, shiver = 9, from = 0, within = null
  const set = next => { phase = next; age = 0 }
  return {
    light, way, ends,
    get phase() { return phase },
    get ready() { return phase === 'standing' && grown > 1 },
    begin() {
      if (phase === 'standing' || sky.night.value > .35) return false
      if (phase === 'none') grown = 0
      set('standing')
      return true
    },
    end() { if (phase !== 'none') set('fading') },
    update(dt, him) {
      age += dt
      if (weather.count !== seen) { seen = weather.count; chance = random() < (weather.kind === 'sunshower' ? .85 : .4); due = 7+3*random() }
      if (chance && weather.phase === 'clearing' && weather.age > due && weather.cover.value < .3) { chance = false; this.begin() }
      if (phase === 'standing' && (age > 95 || sky.night.value > .5 || weather.cover.value > .5)) set('fading')
      strength = THREE.MathUtils.clamp(strength+(phase === 'standing' ? dt/2.5 : -dt/9),0,1)
      if (phase === 'fading' && !strength) set('none')
      // It goes up out of the pond and over, slower at the top.
      if (phase !== 'none') grown = Math.min(1.12,grown+dt*(.2-.1*Math.sin(Math.min(1,grown)*Math.PI)))
      // Somebody stepping into the end of it sends a shiver up it and over to the other.
      const end = phase === 'none' ? null : ends.findIndex(at => Math.hypot(at.x-him.x,at.z-him.z) < 1)
      if (end !== within && end >= 0 && grown > 1) { shiver = 0; from = end }
      within = end
      shiver = Math.min(9,shiver+dt*.42)
      light.value.set(grown,strength*strength*(3-2*strength),shiver > 1.3 ? -9 : from ? 1-shiver : shiver)
    }
  }
}
