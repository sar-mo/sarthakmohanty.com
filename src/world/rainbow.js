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
export const bowShader = `
  // How much like fog it is, how strong, where a shiver in it has got to, and how misty the air is.
  uniform vec4 bow;
  uniform vec3 bowWay, bowAt;
  uniform vec4 bowEnds;
  // From red at 0 to violet at 1, all about as bright as each other: it is light, not paint.
  // Drops as fine as fog mix it all back together, but for the edges.
  vec3 spectrum(float t) {
    vec3 a = (vec3(t)-vec3(.1,.43,.8))/vec3(.27,.23,.25);
    vec3 c = exp(-a*a)+vec3(.5,0.,0.)*exp(-pow((t-1.)/.18,2.));
    c = mix(c/max(c.r,max(c.g,c.b)),vec3(1.),.28);
    return mix(c,mix(vec3(1.,.8,.66),vec3(.7,.85,1.),smoothstep(.1,.9,t)),bow.x*.94);
  }
  // At a point of it, measured from the middle: the colour there, and how much of it. drop is
  // any number from 0 to 1, because no two drops catch the light at quite the same place.
  vec4 bowHere(vec2 q, float drop, float time) {
    float r = length(q)/${radius.toFixed(2)}, along = atan(q.y,q.x), up = q.y-${sunk.toFixed(2)};
    float low = 1.-smoothstep(0.,3.4,up);
    float t = (1.035-r)/(mix(.12,.22,bow.x)*(1.+.2*low))+(drop-.5)*(eyeAt.w > .5 ? .04 : .12);
    float much = smoothstep(0.,.38,t)*(1.-smoothstep(.6,1.1,t));
    // Wherever the sun falls on the most drops it is there first, and stays longest.
    float lit = smoothstep(.34,.64,textureLod(cloudMap,vec2(along*.42+time*.005,r*.5-time*.009),0.).r);
    // Down by the grass the air dries last.
    lit = mix(max(lit,.75*low),.75+.25*lit,bow.x);
    much *= smoothstep(0.,.75,bow.y*1.85-(1.-lit)*.8-(1.-low)*.12)*(.62+.38*lit)*(.8+.08*low)*mix(.35,1.,smoothstep(-.2,1.3,up));
    // The soft edge would swallow the red, so that begins a little further in.
    return vec4(spectrum(clamp((t-.14)/.8,0.,1.)),much*(1.+.8*exp(-pow((along-bow.z)/.07,2.))));
  }
  vec3 bowLay(vec3 color, vec4 c, vec3 sunlight) {
    vec3 lit = color*mix(vec3(1.),c.rgb*.92,.42*c.a)+c.rgb*sunlight*.45*c.a;
    return mix(lit,mix(color,c.rgb*haze*1.35,.6*c.a),bow.x);
  }
  vec3 bowOver(vec3 color, vec3 p, vec3 toEye, float room, vec3 sunlight, float time) {
    vec3 across = vec3(-bowWay.z,0.,bowWay.x), off = p-bowAt;
    // Its colours lie on whatever stands in the end of it.
    float past = abs(dot(off,bowWay)), up = off.y-${sunk.toFixed(2)};
    if (past < 1.6 && up < 3.4) {
      vec4 c = bowHere(vec2(dot(off,across),max(${(sunk+.3).toFixed(2)},off.y)),.5,time);
      c.a *= (1.-smoothstep(.6,1.6,past))*(1.-smoothstep(1.8,3.4,up));
      color = mix(color,color*c.rgb*1.4+c.rgb*sunlight*.2,min(1.,c.a*.8)*(1.-bow.x));
    }
    float facing = dot(toEye,bowWay), t = -dot(off,bowWay)/(abs(facing) < .04 ? .04 : facing);
    if (t < 0. || t > room) return color;
    vec3 q = off+toEye*t;
    vec2 at = vec2(dot(q,across),q.y);
    float r = length(at)/${radius.toFixed(2)};
    if (r > 1.45) return color;
    float there = smoothstep(.04,.3,abs(facing))*smoothstep(0.,.6,t)*mix(.7+.3*cloudLight(bowAt+q),1.,bow.x);
    // Down there it is only seen with the sun behind one. Right before his eyes it is not a
    // bow any more: see bowRound.
    if (eyeAt.w > .5) there *= smoothstep(.4,5.,distance(bowAt+q,eyeAt.xyz))*smoothstep(-.2,.15,dot(toEye,toSun));
    // Inside it the drops send back a little light of every colour.
    color += sunlight*.035*bow.y*there*smoothstep(.45,.93,r)*(1.-smoothstep(.93,1.,r));
    // The drops are too fine to see, but for a glint of one colour here and there.
    float row = floor(at.x/.055), lane = fract(sin(row*91.7)*4375.85);
    vec2 cell = vec2(row,floor((at.y+time*(.4+.25*lane))/.17+lane));
    float drop = fract(sin(dot(cell,vec2(41.3,289.1)))*45758.5453);
    vec4 c = bowHere(at,drop,time);
    c.a *= there*(.62+.32*drop*(1.-bow.x));
    color = bowLay(color,c,sunlight);
    // At its best there is another round it, wider, fainter and the other way about.
    float second = 1.-(1.3-r)/.15;
    float faint = smoothstep(.7,1.,bow.y)*(1.-bow.x)*smoothstep(0.,.3,second)*(1.-smoothstep(.7,1.,second));
    if (faint > .001) color = bowLay(color,vec4(spectrum(second),faint*there*.17),sunlight);
    return color;
  }
  // Looking out from inside it, the drops close by have its colours in them, all the way
  // round. It leans over whoever is in it, so red is still at the top.
  vec3 bowRound(vec3 color, vec3 eye, vec3 ray, float room, vec3 sunlight, float time) {
    float inside = 1.-smoothstep(1.5,3.2,min(distance(eye.xz,bowEnds.xy),distance(eye.xz,bowEnds.zw)));
    if (inside < .01) return color;
    // Near ones fall fast and look long, the rest are only a shimmer behind them.
    float lengthwise = bowWay.x*ray.z-bowWay.z*ray.x, much = 0., t = 0.;
    for (int i = 0; i < 2; i++) {
      float fine = i == 0 ? 90. : 190., row = floor(atan(ray.z,ray.x)*fine), lane = fract(sin(row*91.7)*4375.85);
      float fall = ray.y*fine*.11+time*(1.6-.5*float(i))*(1.+.5*lane)+lane*9.;
      float drop = fract(sin(dot(vec2(row,floor(fall)),vec2(41.3,289.1)))*45758.5453), tail = fract(fall);
      float glint = smoothstep(.55,1.,drop)*smoothstep(0.,.12,tail)*(1.-tail);
      much += glint*(i == 0 ? .42 : .34);
      t += (drop-.5)*.12;
    }
    t += .4-ray.y*1.2;
    // It hangs in veils that drift by, and there is less of it before something close.
    float veil = smoothstep(.34,.64,textureLod(cloudMap,vec2(atan(ray.z,ray.x)*.3183+time*.012,ray.y*.35-time*.03),0.).r);
    much = inside*(much*(.35+.65*veil)+.08+.24*veil)*smoothstep(.6,7.,room)*smoothstep(-.15,.2,t)*(1.-smoothstep(.8,1.2,t))*(.7+.3*lengthwise*lengthwise);
    return bowLay(color,vec4(spectrum(clamp(t,0.,1.)),much*1.3*bow.y),sunlight);
  }
  // The sun on the fine drops everywhere else: a thin bright veil, in drifts, further off.
  vec3 bowMist(vec3 color, vec3 p, vec3 centre, vec3 sunlight, float time) {
    float far = length(p.xz-centre.xz), drift = textureLod(cloudMap,p.xz*.03-vec2(time*.012,-time*.005),0.).r;
    // The sky is too far off to have any drifts of it in front.
    drift = mix(smoothstep(.3,.68,drift),.45,smoothstep(25.,60.,far));
    return mix(color,haze*.7+sunlight*.3,bow.w*(.03+.17*smoothstep(3.,15.,far))*drift);
  }
`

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
