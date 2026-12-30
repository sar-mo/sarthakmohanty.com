import * as THREE from 'three'
import { coastShader, falls, flood, floodShader, run, streamShader } from '../terrain.js'
import { shoreShader } from '../shore.js'
import { surge, surgeShader } from '../surge.js'
import { wake } from '../streambed.js'
import { growing } from './growing.js'
import { course, strip } from './measures.js'
import { spray } from './spray.js'

/*
 * A strip of the beach on which foam lives. Every frame it is worked out from what it was a
 * moment ago: the water carries it, and whichever foam was chosen says how it is born and
 * how it grows old. It is measured from the water's edge out, and along the coast.
 */
const rows = 320, most = 14

// Both kinds of water answer to `ask`, so one foam can live on either.
const common = `
  uniform sampler2D was;
  uniform float dt, pop;
  float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
  float soft(vec2 p) {
    vec2 a = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(dice(a),dice(a+vec2(1.,0.)),f.x),mix(dice(a+vec2(0.,1.)),dice(a+1.),f.x),f.y);
  }
`

// What a foam has to go by: how fast the water goes here, and whether it is being whipped up.
const water = `
  uniform sampler2D edges;
  uniform float seaTime;
  uniform vec4 stands[${most}];
  ${coastShader}
  ${floodShader}
  ${shoreShader}
  ${surgeShader}
  // s and z of this place, how deep it is in the wash, how fast the edge moves up the sand.
  float s, z, over, rushing, now_;
  bool covered;
  vec3 wave;
  // Out to sea and along the coast, in metres a second.
  vec2 flow;
  // How hard the water is beaten white here.
  float beaten;
  // A number that runs across the threads the foam lies in.
  float grain() { return s; }
  // Every swell brings its own.
  const float swells = 1.;
  void ask(vec2 at) {
    s = mix(${strip.from.toFixed(2)},${strip.to.toFixed(2)},at.x);
    z = (at.y*2.-1.)*${strip.along.toFixed(1)};
    now_ = seaTime;
    vec2 edge = texture(edges,vec2(.5,at.y)).xy, place = vec2(shoreline(z)+flood*11.-s,z);
    over = s+edge.x;
    rushing = edge.y;
    covered = over > 0.;
    wave = s > -.5 ? wavesAt(s,place,seaTime) : vec3(0.,99.,0.);
    float lifted = max(0.,surgeAt(place).x)*smoothstep(0.,1.,s);
    wave.x += lifted;
    // Up the sand all of it goes at the pace of the edge, but going back it runs out from
    // under what lies in the shallowest part, and faster in some places than in others.
    float sheet = 1.-smoothstep(-.4,1.8,s), runs = soft(vec2(z*1.7,3.))+.6*soft(vec2(z*4.3,s*.4+9.));
    float inward = rushing*sheet*(rushing < 0. ? smoothstep(.02,.5,over)*(.55+.6*runs) : 1.);
    inward += .55*smoothstep(.12,.34,wave.x)*smoothstep(-.4,1.8,s);
    vec2 turning = vec2(sin(z*1.9+s*.7+seaTime*.31),sin(s*2.3-z*.6-seaTime*.37))+.6*vec2(sin(z*4.1-seaTime*.5),cos(s*4.7+z*1.1+seaTime*.4));
    flow = covered ? vec2(-inward,0.)+turning*.05*smoothstep(0.,.5,over)*(1.+1.5*exp(-wave.y*.7)) : vec2(0.);

    // Going over, and for a moment after. Some stretches of it more than others.
    float patchy = .5+.5*sin(z*1.3+wave.z*9.+.8*sin(z*.53))*sin(z*.71-wave.z*5.);
    beaten = (1.-smoothstep(1.7,3.3,s))*smoothstep(-.2,.5,s)*mix(.62,1.,smoothstep(.1,.45,wave.z))*smoothstep(0.,.12,wave.y)*exp(-wave.y*1.5)*mix(.6,1.,patchy);
    beaten = max(beaten,smoothstep(.16,.32,wave.x-.05*patchy)*(1.-smoothstep(2.2,3.6,s))*smoothstep(-.3,.6,s)*.8);
    // A wave from a shot, where it is steep enough to break.
    beaten = max(beaten,smoothstep(.8,1.5,length(surgeSlope(place)))*smoothstep(.1,.25,lifted)*mix(.4,.8,patchy));
    beaten = max(beaten,covered && rushing > .08 ? exp(-over*4.5)*mix(.5,1.,patchy)*smoothstep(.08,.45,rushing) : 0.);
    // Whatever stands in the water froths it up as it goes by, a bit here and a bit there.
    float dabs = smoothstep(.34,.62,soft(vec2(s,z)*4.+vec2(seaTime*.5,-seaTime*.4)));
    if (covered) for (int i = 0; i < ${most}; i++) {
      if (stands[i].w == 0.) continue;
      float ring = max(0.,length(vec2(s-flood*11.-stands[i].x,z-stands[i].y))-stands[i].z);
      beaten = max(beaten,exp(-ring*ring*70.)*abs(stands[i].w)*dabs*(.35+.5*smoothstep(.05,.3,wave.x)+.3*min(1.,abs(rushing))));
    }
  }
`

// The stream, straightened out: s is along it and z across, from the middle.
const running = `
  uniform sampler2D wakeMap, cloudMap;
  uniform float clock, brim;
  uniform vec2 bores[3];
  ${streamShader}
  const vec2 falls[${falls.length}] = vec2[](${falls.map(f => `vec2(${f.x.toFixed(2)},${f.drop.toFixed(2)})`).join(',')});
  float s, z, over, rushing, now_, beaten;
  float grain() { return z*.95; }
  const float swells = 0.;
  bool covered;
  vec2 flow;
  void ask(vec2 at) {
    now_ = clock;
    s = mix(${course.from.toFixed(1)},${course.to.toFixed(1)},at.x);
    z = (at.y*2.-1.)*${course.wide.toFixed(1)};
    float wide = breadthAt(s), turn = streamTurn(s), way = s+turn/length(vec2(1.,turn))*z;
    float e = abs(z)-wide;
    over = -e;
    covered = e < .04;
    rushing = .3;
    beaten = 0.;
    flow = vec2(0.);
    if (e > .3) return;
    float fold = textureLod(cloudMap,vec2(s*.16+clock*.05,z*.42),0.).r*.6+textureLod(cloudMap,vec2(s*.43+clock*.06,z*.88+.37),0.).r*.4;
    // Slower along the banks, and slowest in the pond.
    float side = z/wide, pace = clamp(.55/wide,.13,.8)*(1.15-.7*side*side)*(1.+.5*brim);
    float quick = (1.-smoothstep(.68,.92,wide))*(.45+.45*brim), fan = 1.-smoothstep(-18.6,-15.2,s);
    beaten = .75*quick*smoothstep(.5,.72,fold);
    float stone = textureLod(wakeMap,vec2((way-(${wake.from.toFixed(1)}))/${wake.long.toFixed(1)},z/${(wake.wide*2).toFixed(2)}+.5),0.).r;
    beaten = max(beaten,stone*(.35+.6*smoothstep(.36,.6,fold))*(1.-fan));
    for (int i = 0; i < ${falls.length}; i++) {
      float past = way-falls[i].x;
      if (past < -1.7 || past > .5) continue;
      pace += 1.1*smoothstep(-.7,.1,past)*(1.-smoothstep(.15,.4,past))*(.4+falls[i].y);
      beaten = max(beaten,smoothstep(.12,-.05,past)*exp(min(0.,past)*2.4)*(.62+.5*falls[i].y)*(.75+.5*textureLod(cloudMap,vec2(s,z)*.42+vec2(clock*.09,-clock*.07),0.).r));
    }
    for (int i = 0; i < 3; i++) {
      float d = bores[i].x-way-.16*z*z+.1*sin(z*3.1+bores[i].x);
      beaten = max(beaten,bores[i].y*(d > 0. ? exp(-d*5.) : exp(-d*d*90.))*(.5+.6*smoothstep(.36,.62,fold)));
    }
    float widens = (breadthAt(s+.1)-wide)/.1;
    flow = vec2(-pace,-pace*widens*side)+.09*pace*vec2(sin(z*7.+s*2.),sin(s*4.3+z*3.-clock*.6));
    // It foams along the edges less, and has nowhere to go beyond them.
    beaten *= 1.-smoothstep(-.22,.02,e);
  }
`

/* Two pictures that take turns, each drawn from the other. Only the part in use is drawn. `made`
   is the shader, or a whole material. */
export function tank(wide, tall, made, uniforms) {
  const page = () => {
    const target = new THREE.WebGLRenderTarget(wide,tall,{type:THREE.HalfFloatType,depthBuffer:false})
    target.texture.minFilter = target.texture.magFilter = THREE.LinearFilter
    target.scissorTest = true
    return target
  }
  let old = page(), fresh = page(), empty = true
  const material = made.isMaterial ? made : new THREE.ShaderMaterial({
    depthTest:false, depthWrite:false, glslVersion:THREE.GLSL3, uniforms,
    vertexShader:'out vec2 at; void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader:made
  })
  const scene = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  quad.frustumCulled = false
  scene.add(quad)
  return {
    get map() { return old.texture },
    clear() { for (const thing of [old,fresh,material,quad.geometry]) thing.dispose() },
    // The part to draw, in pixels.
    step(renderer, x, y, w, h) {
      const target = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate
      renderer.shadowMap.autoUpdate = false
      if (empty) for (const page of [old,fresh]) { page.scissor.set(0,0,wide,tall); renderer.setRenderTarget(page); renderer.clear() }
      empty = false
      // The other renderer counts from the top.
      for (const page of [old,fresh]) page.scissor.set(x,renderer.isWebGPURenderer ? tall-y-h : y,w,h)
      uniforms.was.value = old.texture
      renderer.setRenderTarget(fresh)
      renderer.render(scene,flat)
      renderer.setRenderTarget(target)
      renderer.shadowMap.autoUpdate = shadows
      ;[old,fresh] = [fresh,old]
    }
  }
}

/* The strip itself, and the stream. `life` is the shader that says what becomes of each spot, and
   `grow` the same made of nodes. */
export function tide({renderer, sea, shore, brook, clock, sky, sparks, coarse}, life, grow, cell = coarse ? .06 : .042) {
  const inNodes = renderer?.isWebGPURenderer || new URLSearchParams(location.search).get('tsl') === ''
  const shader = (water, wide, tall, span, cell, fine) => `
    layout(location = 0) out vec4 now;
    in vec2 at;
    const vec2 cell = vec2(${(1/wide).toFixed(8)},${(1/tall).toFixed(8)}), span = vec2(${span.map(v => v.toFixed(2)).join(',')});
    // How big a spot is, and how small the foam is made: a stream is a small thing.
    const float grid = ${cell.toFixed(4)}, fine = ${fine.toFixed(2)};
    ${common}
    ${water}
    // Foam pulled wide apart is soon gone: so many seconds older for each it is pulled.
    float worse(float dt) { return dt*(1.+2.6*clamp(dFdx(flow.x)/(span.x*cell.x),0.,3.)); }
    ${life}
  `
  const wide = Math.round((strip.to-strip.from)/cell), tall = Math.round(strip.along*2/cell)
  const data = new Uint16Array(rows*4), edges = new THREE.DataTexture(data,1,rows,THREE.RGBAFormat,THREE.HalfFloatType)
  edges.minFilter = edges.magFilter = THREE.LinearFilter
  const uniforms = {seaTime:{value:0}, flood, ...surge.uniforms, was:{value:null}, edges:{value:edges}, dt:{value:0}, pop:{value:0}, stands:{value:shore.stands}}
  const make = (kind, sums, uniforms, wide, tall, span, cell, fine) => tank(wide,tall,inNodes ? growing(kind,grow,uniforms,{wide,tall,span,cell,fine}) : shader(sums,wide,tall,span,cell,fine),uniforms)
  const pool = make('sea',water,uniforms,wide,tall,[strip.to-strip.from,strip.along*2],cell,1)

  const small = coarse ? .045 : .032, long = Math.round((course.to-course.from)/small), across = Math.round(course.wide*2/small)
  const {wakeMap, bores} = brook.uniforms
  const runs = {clock:{value:0}, wakeMap, bores, cloudMap:sky.cloudMap, brim:sky.brim, was:{value:null}, dt:{value:0}, pop:{value:0}}
  const bed = make('stream',running,runs,long,across,[course.to-course.from,course.wide*2],small,.5)

  const throws = spray({sparks,sky}), before = new Float32Array(rows).fill(NaN), half = THREE.DataUtils.toHalfFloat
  let far = 0, last = -99, seen = -99
  // Bubbles go a few at a time, so many times a second however fast it is drawn.
  const popping = (uniform, time) => {
    const next = Math.floor(time*5)
    uniform.value = next === uniform.last ? 0 : 1+next%977
    uniform.last = next
  }
  // Just chosen, or long out of sight: then it is as if it had been there all along.
  const catchUp = (gone, dt, step) => { if (gone > 1.5) for (let k = 40; k > 0; k--) step(.2,-dt-.2*(k-1)) }
  function wash(renderer, dt, middle, reach, later) {
    const from = Math.max(0,middle-reach+strip.along), to = Math.min(strip.along*2,middle+reach+strip.along)
    if (to <= from) return
    const a = Math.max(0,Math.floor(from/strip.along/2*rows)-1), b = Math.min(rows,Math.ceil(to/strip.along/2*rows)+1)
    for (let j = 0; j < rows; j++) {
      if (j < a || j >= b) { before[j] = NaN; continue }
      const edge = sea.wash(((j+.5)/rows*2-1)*strip.along,later), was = before[j]
      data[j*4] = half(edge)
      data[j*4+1] = half(was === was ? THREE.MathUtils.clamp((edge-was)/dt,-4,4) : 0)
      before[j] = edge
    }
    edges.needsUpdate = true
    uniforms.dt.value = dt
    uniforms.seaTime.value = sea.time+later
    popping(uniforms.pop,sea.time+later)
    // Further out there is only foam where a shot has been, and for a while after.
    far = surge.awake ? 12 : far-dt
    const y = Math.floor(from/cell), out = far > 0 ? wide : Math.round((4.8-strip.from)/cell)
    pool.step(renderer,0,y,out,Math.max(1,Math.min(tall,Math.ceil(to/cell))-y))
  }
  return {
    get map() { return pool.map },
    get runs() { return bed.map },
    clear() { pool.clear(); bed.clear(); edges.dispose() },
    render(renderer, dt, {z:middle}, reach) {
      const gone = sea.time-last
      last = sea.time
      if (gone > 1.5) before.fill(NaN)
      catchUp(gone,dt,(dt, later) => wash(renderer,dt,middle,reach,later))
      wash(renderer,dt,middle,reach,0)
      throws(dt,middle-reach,middle+reach,sea.time)
    },
    brook(renderer, dt, {x, z}, reach) {
      // Up on the hill nobody sees it.
      if (Math.abs(z-run(x)) > 16) return
      const from = Math.max(0,x-reach-course.from), to = Math.min(course.to-course.from,x+reach-course.from)
      if (to <= from) return
      const at = Math.floor(from/small), gone = clock.value-seen
      const go = (dt, later) => {
        runs.dt.value = dt
        runs.clock.value = clock.value+later
        popping(runs.pop,runs.clock.value)
        bed.step(renderer,at,0,Math.max(1,Math.min(long,Math.ceil(to/small))-at),across)
      }
      seen = clock.value
      catchUp(gone,dt,go)
      go(dt,0)
    }
  }
}

// For the water and the sand, to find their place in it.
export const tideShader = `
  uniform sampler2D foamMap, brookFoam;
  vec2 onTide(float s, float z) { return vec2((s-(${strip.from.toFixed(2)}))/${(strip.to-strip.from).toFixed(2)},z/${(strip.along*2).toFixed(1)}+.5); }
  // Where the water ends it holds itself up in a bead, here and there.
  bool beaded(float s, float edge, float z) { return s < .4 && edge > .12 && s+edge < .075*soft(vec2(z*2.6,3.))*smoothstep(.2,.45,soft(vec2(z*.9,11.))); }
  // Tumbling down the front of a wave it has the light behind it.
  float tumbling(float tone, vec3 wave) { return wave.y > 2.2 && wave.x > .13 ? max(.1,tone-.36) : tone; }
  // What lies on the sand. While water is over it the sea draws it.
  float bared(vec2 q) { return step(.5,texture2D(foamMap,q).w); }
  const vec2 tideMetre = vec2(${(1/(strip.to-strip.from)).toFixed(6)},${(1/strip.along/2).toFixed(6)}), courseMetre = vec2(${(1/(course.to-course.from)).toFixed(6)},${(1/course.wide/2).toFixed(6)});
  vec2 onCourse(vec2 way) { return vec2((way.x-(${course.from.toFixed(1)}))/${(course.to-course.from).toFixed(1)},way.y/${(course.wide*2).toFixed(2)}+.5); }
`
