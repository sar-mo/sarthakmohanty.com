import * as THREE from 'three'

/*
 * White water, wherever it is: on the sea, on the sand, or down the steps of the stream.
 * There are several ways to draw it, to choose from in #debug. Each is a piece of shader
 * that answers the same four questions, and only the chosen one is ever compiled:
 *
 * - `foamOnSea`: p is the place and ride the same place in the water that is there now, which
 *   goes up the sand and back with it. s is how far out it is, edge how far up the sand the
 *   water has got, amount how thick the foam lies, and wave the breaker here (see shore.js).
 * - `foamOnBrook`: way is along the stream and across it.
 * - `foamOverStep`: where the stream drops. past is how far below the lip, and held how much
 *   water comes over it.
 * - `foamOnSand`: what the last wave left lying.
 *
 * x is whether there is any here, y how light it is, and z how much it shades the water.
 */
const common = `
  float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
  float soft(vec2 p) {
    vec2 a = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(dice(a),dice(a+vec2(1.,0.)),f.x),mix(dice(a+vec2(0.,1.)),dice(a+1.),f.x),f.y);
  }
`

const current = `
  // Foam is a raft of clumps, each with an edge and a side in the light. Where it is thick
  // they lie close. As it thins, holes open in the middle of them until only lace is left,
  // and then that breaks. It is there or it is not: it never turns to mist.
  // x is whether there is any here, and y how light it is.
  vec2 suds(vec2 p, float amount, float run, vec2 sunny) {
    if (amount < .03) return vec2(0.);
    p += .3*vec2(sin(p.y*1.1),sin(p.x*.9+p.y*.4));
    // Rolled up along the crest, then drawn out down the beach.
    float worn = mix(soft(p*vec2(2.,1.1)),soft(p*vec2(.95,2.4)),run)*.6+soft(p*vec2(2.7,3.6)+7.)*.4;
    float left = amount*1.2-(worn-.12)*1.25;
    if (left < -.08) return vec2(0.);
    vec2 q = p*mix(vec2(1.75,1.35),vec2(1.5,1.8),run)+.3*vec2(soft(p*3.),soft(p*3.+31.)), home = floor(q), at = q-home, lean = vec2(0.);
    float near = 9., next = 9., own = 0.;
    for (int i = 0; i < 9; i++) {
      vec2 c = vec2(i%3-1,i/3-1), spot = home+c;
      float mark = dice(spot);
      vec2 d = at-c-.5-.95*(vec2(mark,dice(spot+17.))-.5);
      float far = dot(d,d);
      if (far < near) { next = near; near = far; own = mark; lean = d; }
      else next = min(next,far);
    }
    float seam = sqrt(next)-sqrt(near);
    float there = 1.-smoothstep(0.,.05,seam-.95*smoothstep(-.12,.5,left));
    float tone = .56+.3*own+.55*dot(lean,sunny)-.22*(1.-smoothstep(0.,.1,seam))*smoothstep(.2,.6,left);
    return vec2(there,floor(clamp(tone,0.,.99)*4.)/3.);
  }
  vec3 foamOnSea(vec2 p, vec2 ride, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    ride = p+vec2(.12*sin(p.y*1.7+time*.4),.1*sin(p.x*2.1-time*.3));
    ride.x -= edge*(1.-smoothstep(-.4,6.,s));
    vec2 raft = suds(ride,amount,1.-smoothstep(.2,2.6,s),sunny);
    // Where the water ends it holds itself up in a bead, thicker in places.
    if (s < .4 && edge > .12 && s+edge < .012+.075*soft(vec2(p.y*2.6,3.))) raft = vec2(1.,max(raft.y,.67));
    return vec3(raft,0.);
  }
  // It is a small stream, and so are its clumps.
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return vec3(suds(vec2(way.x+time*.4,way.y)*2.1,amount,.8,sunny),0.); }
  // Each cord is a run of short strokes, going faster the further it has dropped.
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float cord = floor(way.y/.075+drop*31.), luck = dice(vec2(cord,3.)), go = past*3.2+time*(1.5+.6*luck)+luck*7., bit = dice(vec2(cord,floor(go)));
    return held*(.55+drop) > .2+.5*bit*luck ? vec2(1.,.15+.85*bit) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, vec2 ride, float amount) { vec2 raft = suds(p,amount*.7,.35,vec2(.6,.8)); return vec2(raft.x*.6*smoothstep(.1,.4,amount),raft.y); }
`

// What the ones below have in common. HEARTY has the beach remember which bit of water each
// bit of foam was on, so that it is carried along whole, and has more of the waves go white.
const hearty = `
  #define HEARTY
  const float ink = 6.2831853;
  // Out where the sea is deep a tall crest spills a little and leaves it lying behind, and
  // thin old rafts of it drift about.
  float spilt(vec2 p, float s, float amount, vec3 wave, float time) {
    if (s < .8 || s > 14.) return amount;
    float patchy = soft(vec2(p.y*.42,s*.1+time*.04));
    float spill = smoothstep(0.,.05,wave.y)*exp(-wave.y*1.25)*smoothstep(.42,.8,wave.z*.6+patchy*.55)*(1.-smoothstep(4.,9.,s))*smoothstep(.8,2.,s);
    float raft = .4*smoothstep(.52,.8,soft(p*vec2(.42,.2)+vec2(time*.012,3.))*.62+soft(p*vec2(1.1,.5)+9.)*.38)*smoothstep(2.,5.,s)*(1.-smoothstep(10.,14.,s));
    return max(amount,max(spill*.9,raft));
  }
  // Where to ask how much there is. Blocks each ask once, for the whole of themselves.
  #ifndef BLOCKY
  vec2 foamSpot(vec2 p) { return p; }
  #endif
  // The front of the wash is a row of round tongues. How far back from the furthest any of it
  // can be the edge is here, from 0 to 1.
  float tongues(float u) {
    float home = floor(u), back = 1.;
    for (float i = -1.; i < 2.; i++) {
      float d = (u-home-i-.5-.5*(dice(vec2(home+i,5.))-.5))/(.62+.3*dice(vec2(home+i,8.)));
      if (d*d < 1.) back = min(back,1.-sqrt(1.-d*d)*(.6+.4*dice(vec2(home+i,2.))));
    }
    return back;
  }
`

// Rounds of paper, laid over each other, with a bluer sheet of the same shape under them, a
// little to one side. They are cut smaller and smaller, until each lies by itself, and then it is gone.
const paper = `
  vec3 rounds(vec2 p, float amount, float front, vec2 sunny) {
    if (amount < .02) return vec3(0.);
    vec2 home = floor(p);
    float near = 9., below = 9., top = -1., tone = 0.;
    for (int i = 0; i < 9; i++) {
      vec2 spot = home+vec2(i%3-1,i/3-1), luck = vec2(dice(spot),dice(spot+17.));
      // Neighbours last about as long as each other, so it comes apart in islands.
      float due = .62*mix(luck.y,soft(spot*.45+3.),.8)-.02, grown = smoothstep(due,due+.3,amount);
      if (grown <= 0.) continue;
      vec2 d = p-spot-.5-.62*(luck-.5);
      float r = (.42+.5*luck.x*luck.x)*(.3+.7*grown), far = length(d)-r;
      near = min(near,far);
      below = min(below,length(d+.15*sunny)-r);
      if (far < 0. && luck.y > top) { top = luck.y; tone = far > -.12 && dot(d,sunny) < -.12 ? .34 : 1.; }
    }
    near = max(near,-front);
    below = max(below,-front);
    if (near > 0. && below > 0.) return vec3(0.,0.,below < .1 ? .16 : 0.);
    return vec3(1.,near > 0. ? 0. : tone,0.);
  }
  vec3 foamOnSea(vec2 p, vec2 ride, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    float front = s < 1. ? s+edge-.02-.2*tongues(p.y*2.1) : 1.;
    return rounds(ride*vec2(2.7,2.1),spilt(p,s,amount,wave,time),front*2.7,sunny);
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return rounds(vec2(way.x+time*.4,way.y)*vec2(4.6,5.6),amount,1.,sunny); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float cord = floor(way.y/.13+drop*31.), luck = dice(vec2(cord,3.)), go = past*2.6+time*(1.3+.5*luck)+luck*7.;
    vec2 at = vec2(fract(way.y/.13+drop*31.)-.5,fract(go)-.5);
    float bit = dice(vec2(cord,floor(go)));
    if (held*(.55+drop) < .15+.4*luck) return vec2(0.);
    return vec2(1.,at.y > .5-1.6*at.x*at.x-.1 ? .05 : bit > .5 ? 1. : .67);
  }
  vec2 foamOnSand(vec2 p, vec2 ride, float amount) { return rounds(ride*vec2(2.7,2.1),amount,1.,vec2(.6,.8)).xy*vec2(.72,1.); }
`

// A net. Round holes open in it, large ones and small ones, and grow until only threads are
// left between them, thickest where three meet. Then the threads tear, and the knots go last.
const lace = `
  // How near the seam between two holes this is: nought in the middle of one, .7 on a seam
  // and more in a knot.
  float seam(vec2 p, float soft_) {
    vec2 home = floor(p);
    float near = 9., sum = 0.;
    for (int i = 0; i < 9; i++) {
      vec2 spot = home+vec2(i%3-1,i/3-1), luck = vec2(dice(spot),dice(spot+17.));
      float d = length(p-spot-.5-.85*(luck-.5))*(.85+.4*luck.x);
      near = min(near,d);
      sum += exp(-soft_*d);
    }
    return soft_*near+log(sum);
  }
  vec3 threads(vec2 p, float amount, vec2 sunny) {
    if (amount < .03) return vec3(0.);
    p += .2*vec2(sin(p.y*2.3+p.x),sin(p.x*1.9-p.y*.7));
    float worn = 1.-smoothstep(0.,.9,amount)+.4*(soft(p*.7+4.)-.5);
    float big = seam(p,7.)-mix(.02,1.,worn), web = big;
    if (worn < .75) web = max(web,seam(p*2.4+9.,6.)-mix(-.12,1.25,worn/.75));
    if (web < 0.) return vec3(0.,0.,web > -.16 ? .13 : 0.);
    #ifdef HEAPED
    // What stands on it has to show, so the sheet under that is in shade.
    return vec3(1.,web < .1 || worn > .45 ? 1. : .4,0.);
    #endif
    return vec3(1.,web < .09 && worn < .5 ? .67 : 1.,0.);
  }
  vec3 foamOnSea(vec2 p, vec2 ride, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    if (s < .5 && s+edge < .015+.07*tongues(p.y*1.7)) return vec3(edge > .1 ? 1. : 0.,.9,0.);
    return threads(ride*vec2(1.9,1.45),spilt(p,s,amount,wave,time),sunny);
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return threads(vec2(way.x+time*.4,way.y)*vec2(2.7,4.),amount,sunny); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float web = seam(vec2(way.y*7.+drop*31.,past*2.4+time*1.5),6.)-1.+1.1*held*(.5+drop);
    return web > 0. ? vec2(1.,web < .12 ? .5 : 1.) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, vec2 ride, float amount) { return threads(ride*vec2(1.9,1.45),amount,vec2(.6,.8)).xy*vec2(.72,1.); }
`

// Square blocks, a few times the size of the picture's own. It comes apart block by block.
const blocks = `
  #define BLOCKY
  // Turned to lie square to the usual view, and as deep as they look tall in it.
  const mat2 square = mat2(.949,-.316,.316,.949);
  const vec2 block = vec2(.125,.244);
  // From down there they would be paving stones.
  float fine() { return isOrthographic ? 1. : .32; }
  vec2 blockAt(vec2 p) { return floor(p*square/block/fine()); }
  vec2 foamSpot(vec2 p) { return square*((blockAt(p)+.5)*block*fine()); }
`

const crumbs = `
  float order(vec2 c) {
    c = mod(c,4.);
    vec2 a = floor(c*.5), b = mod(c,2.);
    return (mod(2.*b.x+3.*b.y,4.)*4.+mod(2.*a.x+3.*a.y,4.)+.5)/16.;
  }
  vec3 crumbs(vec2 ride, vec2 c, float amount) {
    float want = .2*order(c)+.08*dice(c)+.56*(soft(ride*vec2(1.6,1.2))*.65+soft(ride*vec2(4.3,3.4)+5.)*.35), over = amount-want;
    if (over < 0. || amount < .03) return vec3(0.);
    return vec3(1.,over > .13 ? 1. : over > .05 ? .67 : .3,0.);
  }
  vec3 foamOnSea(vec2 p, vec2 ride, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    return crumbs(ride,blockAt(p),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { vec2 c = floor(way/vec2(.08,.13)); return crumbs((c*vec2(.08,.13)+vec2(time*.4,0.))*1.8,c,amount); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float cord = floor(way.y/.075+drop*31.), luck = dice(vec2(cord,3.)), bit = dice(vec2(cord,floor(past*5.+time*(2.+.8*luck)+luck*7.)));
    return held*(.55+drop) > .2+.6*bit*luck ? vec2(1.,bit > .6 ? 1. : bit > .25 ? .67 : .34) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, vec2 ride, float amount) { vec2 c = foamSpot(p); return crumbs(ride+c-p,blockAt(p),amount).xy*vec2(.72,1.); }
`

// Laid on with a brush, along the wave, two coats of it. As it ages each stroke is shorter
// and drier.
const strokes = `
  vec2 coat(vec2 q, float amount, float seed) {
    float row = floor(q.x), u = q.y+dice(vec2(row,seed))*7., cell = floor(u), luck = dice(vec2(cell,row)+seed);
    float full = smoothstep(luck*.5,luck*.5+.4,amount)*.54;
    float along = abs(u-cell-.5)/max(full,.001), across = abs(q.x-row-.5)*2.;
    // The hairs of the brush part toward the end of it.
    float hair = dice(vec2(floor(q.x*4.),cell*7.+row));
    return full > .04 && along < 1.-.5*hair*hair && across < 1.02-.5*along*along*along ? vec2(1.,luck) : vec2(0.);
  }
  vec3 painted(vec2 q, float amount) {
    if (amount < .03) return vec3(0.);
    vec2 one = coat(q*vec2(1.25,1.1)+.4,amount*1.1-.16,40.), two = coat(q,amount,0.);
    if (one.x > 0.) return vec3(1.,one.y > .3 ? 1. : .8,0.);
    return two.x > 0. ? vec3(1.,two.y > .5 ? .6 : .34,0.) : vec3(0.);
  }
  vec2 lie(vec2 ride) { return vec2((shoreline(ride.y)-ride.x)/.1,ride.y/.85); }
  vec3 foamOnSea(vec2 p, vec2 ride, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    return painted(lie(ride),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return painted(vec2(way.y/.055,(way.x+time*.4)/.34),amount); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    vec2 one = coat(vec2(way.y/.07+drop*31.,past*1.7+time*1.3),held*(.7+drop),3.);
    return vec2(one.x,one.y > .4 ? 1. : .6);
  }
  vec2 foamOnSand(vec2 p, vec2 ride, float amount) { return painted(lie(ride),amount).xy*vec2(.72,1.); }
`

// Cut in wood: lines along the wave, thick enough to close up where there is much of it, then
// thinner and thinner, and broken in the end.
const woodcut = `
  vec3 cut(vec2 q, float amount) {
    if (amount < .03) return vec3(0.);
    q.x += 1.7*(soft(q*vec2(.13,.5))-.5)+.6*(soft(q*vec2(.4,1.7)+5.)-.5);
    float line = floor(q.x), luck = dice(vec2(line,3.));
    float wide = amount*1.35-.62*soft(vec2(q.y*.9+luck*50.,line*.5))-.1*luck;
    float off = abs(q.x-line-.5)*2.;
    return off < wide ? vec3(1.,wide > .85 ? 1. : .8,0.) : vec3(0.,0.,wide > .2 ? .12 : 0.);
  }
  vec2 grainOf(vec2 ride) { return vec2((shoreline(ride.y)-ride.x)/.2,ride.y); }
  vec3 foamOnSea(vec2 p, vec2 ride, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    if (s < .5 && edge > .1 && s+edge < .05) return vec3(1.,1.,0.);
    return cut(grainOf(ride),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return cut(vec2(way.y/.19,(way.x+time*.4)*1.6),amount); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float line = floor(way.y/.15+drop*31.), luck = dice(vec2(line,3.));
    float wide = held*(.7+drop)*1.1-.7*soft(vec2(past*3.+time*(1.6+.5*luck)+luck*40.,line));
    return abs(fract(way.y/.15+drop*31.)-.5)*2. < wide ? vec2(1.,.9) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, vec2 ride, float amount) { return cut(grainOf(ride),amount).xy*vec2(.72,1.); }
`

export const foams = {
  current:{shader:current},
  paper:{shader:hearty+paper},
  lace:{shader:hearty+lace},
  blocks:{shader:blocks+hearty+crumbs},
  strokes:{shader:hearty+strokes},
  woodcut:{shader:hearty+woodcut},
  // The rest of this one is in heaps.js.
  heaps:{shader:`#define HEAPED
${hearty+lace}`}
}

const worn = new Set()
let chosen = 'current'
const lay = () => { THREE.ShaderChunk.foam = common+foams[chosen].shader }
lay()
export const foam = {
  names:Object.keys(foams),
  get choice() { return chosen },
  set choice(name) {
    if (name === chosen || !foams[name]) return
    chosen = name
    lay()
    for (const material of worn) { material.defines.FOAM = foam.names.indexOf(name); material.needsUpdate = true }
  },
  /* For a material with `#include <foam>` in it, so that it changes along with the choice. */
  wears(material) {
    worn.add(material)
    material.defines = {...material.defines,FOAM:foam.names.indexOf(chosen)}
    return material
  }
}
