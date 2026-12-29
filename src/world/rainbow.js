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
  // From red at 0 to violet at 1, all about as bright as each other: it is light, not paint.
  vec3 spectrum(float t) {
    vec3 a = (vec3(t)-vec3(.1,.43,.8))/vec3(.27,.23,.25);
    vec3 c = exp(-a*a)+vec3(.55,0.,0.)*exp(-pow((t-1.)/.16,2.));
    return mix(c/max(c.r,max(c.g,c.b)),vec3(1.),.1);
  }
  // At a point of the arch: the colour there, and how much of it. drop is any number from 0 to
  // 1: each drop catches the light a little sooner than the next, and loses it a little later.
  vec4 bowHere(vec2 q, float drop) {
    float along = atan(q.y,q.x)/3.14159;
    if (along < -.2) along += 2.;
    float shiver = exp(-pow((along-bow.z)/.06,2.));
    // It frays where it comes down, and swings out where the shiver goes by.
    float foot = 1.-smoothstep(.6,2.6,q.y);
    float t = (1.06+.03*shiver-length(q)/${arch.r.toFixed(2)})/(.155+.04*foot)+(drop-.5)*(.13+.1*foot);
    float much = smoothstep(0.,.16,t)*(1.-smoothstep(.8,1.05,t));
    much *= 1.-smoothstep(bow.x-.1,bow.x,along+.1*drop);
    // The two ends of it are the last to go.
    much *= smoothstep(0.,.25,bow.y*1.6-drop*.35-(1.-foot)*.25*sin(clamp(along,0.,1.)*3.14159));
    return vec4(mix(spectrum(clamp(t,0.,1.)),vec3(1.),.35*shiver),much*(1.+.6*shiver));
  }
  // The colours lying on whatever is in the end of it.
  vec4 bowFoot(vec3 p) {
    vec3 off = p-bowAt;
    float past = abs(dot(off,bowWay));
    if (past > 1.5 || off.y > 3.4) return vec4(0.);
    vec4 c = bowHere(vec2(off.z*bowWay.x-off.x*bowWay.z,max(.6,off.y)),.5);
    return vec4(c.rgb,c.a*(1.-smoothstep(.6,1.5,past))*(1.-smoothstep(2.2,3.4,off.y)));
  }
  vec3 bowOver(vec3 color, vec3 p, vec3 toEye, float room, vec3 sunlight, float time) {
    vec3 across = vec3(-bowWay.z,0.,bowWay.x);
    float facing = dot(toEye,bowWay), t = dot(bowAt-p,bowWay)/(abs(facing) < .04 ? .04 : facing);
    vec4 c = bowFoot(p);
    color = mix(color,color*c.rgb*1.4+c.rgb*sunlight*.3,min(1.,c.a*.62));
    if (t < 0. || t > room) return color;
    vec3 q = p+toEye*t-bowAt;
    vec2 at = vec2(dot(q,across),q.y);
    float r = length(at)/${arch.r.toFixed(2)};
    if (r < .78 || r > 1.14) return color;
    // It is made of falling drops, each of one colour.
    float row = floor(at.x/.055), lane = fract(sin(row*91.7)*4375.85);
    vec2 cell = vec2(row,floor((at.y+time*(.5+.3*lane))/.19+lane));
    float drop = fract(sin(dot(cell,vec2(41.3,289.1)))*45758.5453);
    c = bowHere(at,drop);
    // The air is not equally damp everywhere.
    float damp = .8+.2*sin(at.x*1.3+time*.13)*sin(at.y*1.7-time*.1+1.);
    c.a *= damp*(.47+.25*drop)*smoothstep(.04,.3,abs(facing))*smoothstep(0.,.6,t);
    // Right before his eyes it is not an arch any more: see bowRound.
    if (eyeAt.w > .5) c.a *= smoothstep(.4,5.,distance(bowAt+q,eyeAt.xyz));
    return mix(color,c.rgb*sunlight*1.25,min(.85,c.a));
  }
  // Looking out from inside it, the drops close by have its colours in them, all the way
  // round. It leans over whoever is in it, so red is still at the top.
  vec3 bowRound(vec3 color, vec3 eye, vec3 ray, vec3 sunlight, float time) {
    vec3 off = eye-bowAt, across = vec3(-bowWay.z,0.,bowWay.x);
    float inside = 1.-smoothstep(1.2,2.4,length(vec2(abs(dot(off,across))-6.07,dot(off,bowWay))));
    if (inside < .01) return color;
    float row = floor(atan(ray.z,ray.x)*64.), lane = fract(sin(row*91.7)*4375.85);
    vec2 cell = vec2(row,floor(ray.y*14.+time*(1.4+.8*lane)+lane));
    float drop = fract(sin(dot(cell,vec2(41.3,289.1)))*45758.5453);
    float t = .4-ray.y*1.3+(drop-.5)*.2, lengthwise = dot(ray,across);
    float much = inside*smoothstep(-.1,.2,t)*(1.-smoothstep(.75,1.1,t))*(.14+.36*drop*drop)*(.7+.3*lengthwise*lengthwise);
    return mix(color,spectrum(clamp(t,0.,1.))*sunlight*1.25,much*smoothstep(0.,.3,bow.y)*step(1.,bow.x));
  }
`

export function rainbow(sky, weather, view, life, random = Math.random) {
  const light = {value:new THREE.Vector3(0,0,-9)}, way = {value:new THREE.Vector3(view.x,0,view.z).normalize()}
  const across = {x:-way.value.z, z:way.value.x}
  // The two ends: the one in the water, and the one in the grass.
  const ends = [1,-1].map(side => new THREE.Vector3(arch.x+across.x*arch.r*side,0,arch.z+across.z*arch.r*side))
  let phase = 'none', age = 0, seen = 0, due = 0, chance = false, strength = 0, grown = 0, shiver = 9, from = 0, within = -1, entered = false
  const set = next => { phase = next; age = 0 }
  return {
    light, way, ends,
    get phase() { return phase },
    get ready() { return phase === 'standing' && grown > 1 },
    /* Whether there is still enough of it at the ends to stand in. */
    get there() { return grown > 1 && strength > .35 },
    /* For one frame, when he steps into an end of it. */
    get entered() { return entered },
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
      // It goes up out of the pond and over, slower at the top. Whoever is near looks up once
      // where it begins, and once where it comes down.
      const before = grown
      if (phase !== 'none') grown = Math.min(1.25,grown+dt*(.2-.1*Math.sin(Math.min(1,grown)*Math.PI)))
      if (before < .15 && grown >= .15) life.startle(ends[0],7,'hello',.4)
      if (before < 1 && grown >= 1) life.startle(ends[1],7,'hello',.4)
      // Somebody stepping into the end of it sends a shiver up it and over to the other.
      const end = grown > 1 && strength > .35 ? ends.findIndex(at => Math.hypot(at.x-him.x,at.z-him.z) < 1) : -1
      entered = end >= 0 && end !== within && shiver > 1.3
      if (entered) { shiver = 0; from = end }
      within = end
      shiver = Math.min(9,shiver+dt*.42)
      light.value.set(grown,strength*strength*(3-2*strength),shiver > 1.3 ? -9 : from ? 1-shiver : shiver)
    }
  }
}
