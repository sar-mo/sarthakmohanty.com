import * as THREE from 'three'
import { bank, coastShader, flood, floodShader, height, levelAt, offshore, seaward, shoreline, streamShader, tide, waterline } from './terrain.js'
import { breaker, breaking, shoreShader, wash as washed, water as standing } from './shore.js'
import { ocean, oceanShader } from './ocean.js'
import { surge, surgeShader } from './surge.js'
import { foam } from './foam.js'
import { heavensShader } from './heavens.js'
import { inside } from '../drawing/inside.js'
import { skyShader } from './sky.js'
import { above } from './burn.js'
import { dimpleShader } from './rain.js'
import { pressed, splashing } from './splash.js'
import { field } from '../drawing/stencil.js'
import { rows } from '../drawing/rows.js'
import { either, made } from '../nodes/trial.js'

// The strip of beach that remembers things: from far up the sand to the edge of
// the world, along the whole coast. Measured across from the usual waterline.
const strip = {from:-10.4, to:18, along:48}
const most = 8
const clamp = THREE.MathUtils.clamp

// The sea's own waves, and the ones a shot sends through them.
const wash = (z, time) => washed(z,time)+surge.lap(z)
function water(x, z, time) {
  const over = standing(x,z,time)
  if (!surge.awake) return over
  const s = seaward(x,z)
  if (s > 0) return Math.max(.02,over+surge.at(x,z)-surge.gap(x,z)*breaker(s,z,time))
  return over || wash(z,time)+s <= 0 ? over : .03
}

/*
 * What the beach remembers. One picture holds ripples, foam and how wet the
 * sand is; another holds footprints. Both are redrawn from themselves each
 * frame, so a wave that has gone leaves the sand dark, and the next one
 * smooths out whatever was walked into it.
 */
export function coast(coarse, drawn) {
  const cell = coarse ? .078 : .056
  const wide = Math.round((strip.to-strip.from)/cell), tall = Math.round(strip.along*2/cell)
  const page = () => {
    const target = new THREE.WebGLRenderTarget(wide,tall,{count:2,type:THREE.HalfFloatType,depthBuffer:false})
    for (const map of target.textures) map.minFilter = map.magFilter = THREE.LinearFilter
    return target
  }
  let old = page(), fresh = page()
  const uniforms = {
    seaTime:{value:0}, flood, ...surge.uniforms, shoreMap:{value:null}, printMap:{value:null}
  }
  const hits = Array.from({length:most}, () => new THREE.Vector4(0,0,1,0))
  const soles = Array.from({length:4}, () => new THREE.Vector4(0,0,0,0))
  // Webbed feet: where, which way, and how long.
  const webs = Array.from({length:4}, () => new THREE.Vector4(0,0,0,0))
  // Whatever stands in the water: four legs, then rocks, and then the boat, which only the
  // later kinds of foam know about.
  const stands = Array.from({length:most+6}, () => new THREE.Vector4(0,0,0,0))
  const material = new THREE.ShaderMaterial({
    depthTest:false, depthWrite:false, glslVersion:THREE.GLSL3,
    uniforms:{seaTime:uniforms.seaTime, flood, ...surge.uniforms, was:{value:null}, marks:{value:null}, dt:{value:0}, hits:{value:hits}, soles:{value:soles}, webs:{value:webs}, stands:{value:stands}},
    vertexShader:`out vec2 at; void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      layout(location = 0) out vec4 shore;
      layout(location = 1) out vec4 marked;
      in vec2 at;
      uniform sampler2D was, marks;
      uniform float seaTime, dt;
      uniform vec4 hits[${most}], soles[4], webs[4], stands[${most+6}];
      ${coastShader}
      ${floodShader}
      ${shoreShader}
      ${surgeShader}
      #include <foam>
      void main() {
        const vec2 cell = vec2(${(1/wide).toFixed(8)},${(1/tall).toFixed(8)});
        // b is the place on the beach, s how far that is from the water's edge now.
        float b = mix(${strip.from.toFixed(2)},${strip.to.toFixed(2)},at.x), s = b+flood*11., z = (at.y*2.-1.)*${strip.along.toFixed(1)};
        vec2 place = vec2(shoreline(z)-b,z);
        vec3 surge = surgeAt(place);
        float edge = washAt(z,seaTime)+surge.y, before = washAt(z,seaTime-dt)+surge.y-surge.z*dt;
        float over = s+edge, move = (edge-before)/max(dt,.001);
        bool covered = over > 0.;
        // The sheet carries its foam with it, up the sand and back down, and a
        // breaking wave shoves what is already there ahead of it.
        vec3 wave = wavesAt(s,place,seaTime);
        // Where a wave from a shot meets one from the sea the two heights add up,
        // and together they can go over where neither would alone.
        float steep = length(surgeSlope(place));
        wave.x += max(0.,surge.x)*smoothstep(0.,1.,s);
        #ifdef HEARTY
        // It is drawn in from further out, or it would be pulled into long streaks.
        const float reach = 5.;
        #else
        const float reach = 1.8;
        #endif
        float drag = move*(1.-smoothstep(-.4,reach,s))*(covered ? 1. : 0.);
        drag += .5*smoothstep(.1,.35,wave.x)*smoothstep(-.4,1.8,s);
        #ifdef HEARTY
        // Drawing back, the water runs out from under it, and some is left lying.
        if (move < 0.) drag *= .3;
        #endif
        vec4 here = texture(was,at);
        vec2 from = at+vec2(drag*dt/${(strip.to-strip.from).toFixed(2)},0.);
        float foam = texture(was,from).z;
        // It spreads a little as it goes, more along the beach than across it.
        float beside = texture(was,from+vec2(cell.x,0.)).z+texture(was,from-vec2(cell.x,0.)).z, along = texture(was,from+vec2(0.,cell.y)).z+texture(was,from-vec2(0.,cell.y)).z;
        foam += covered ? min(.2,dt*1.6)*(beside*.3+along*.7-foam*2.) : 0.;

        // Ripples: a simple wave equation, alive only where there is water.
        float around = texture(was,at+vec2(cell.x,0.)).x+texture(was,at-vec2(cell.x,0.)).x+texture(was,at+vec2(0.,cell.y)).x+texture(was,at-vec2(0.,cell.y)).x-4.*here.x;
        float rise = here.y, level = here.x;
        float beat = min(dt,.026);
        // Quick over deep water and slow in the shallows.
        rise = (rise+around*beat*${(1.3/(cell*cell)).toFixed(2)}*mix(.22,1.3,smoothstep(0.,.5,over)))*exp(-(1.2+2.4*exp(-max(0.,over)*14.))*dt);
        for (int i = 0; i < ${most}; i++) {
          vec2 d = vec2(b-hits[i].x,z-hits[i].y)/hits[i].z;
          float q = dot(d,d);
          if (q < 7.) rise -= hits[i].w*(1.-q)*exp(-q);
        }
        level = (level+rise*beat);
        float alive = covered ? smoothstep(0.,.35,over)*smoothstep(0.,.06,min(at.y,1.-at.y))*(1.-smoothstep(.93,1.,at.x)) : 0.;
        level = clamp(level*alive,-.5,.5);
        rise = clamp(rise*alive,-9.,9.);

        // Water leaves the sand soaked. It drains, then dries from the top down.
        float wet = covered ? 1. : here.w*exp(-dt*mix(.05,.34,(1.-smoothstep(-2.6,-.7,s))));
        wet = max(wet,smoothstep(-1.1,-.1,s)*.72);
        // What a low tide has bared never quite dries.
        wet = max(wet,smoothstep(-1.4,.9,b)*.5);

        // Foam is made where a wave goes over and along the front of the wash.
        // Thick foam lasts, and thin foam goes quickly.
        #ifdef HEARTY
        foam = max(0.,foam*exp(-dt*(covered ? .12 : .5))-dt*.035);
        #else
        foam = max(0.,foam*exp(-dt*(covered ? .16 : .75))-dt*.06);
        #endif
        float patchy = .5+.5*sin(z*1.3+wave.z*9.+.8*sin(z*.53))*sin(z*.71-wave.z*5.);
        #ifdef HEARTY
        float tall = smoothstep(.05,.4,wave.z);
        #else
        float tall = smoothstep(.3,.75,wave.z);
        #endif
        float broken = (1.-smoothstep(1.7,3.3,s))*tall*smoothstep(0.,.12,wave.y)*exp(-wave.y*1.5);
        foam = max(foam,broken*mix(.5,1.,patchy)*(covered ? 1. : 0.));
        // The crest whitens just before it goes over.
        #ifdef HEARTY
        // It goes over from the top, and tumbles down the front.
        foam = max(foam,smoothstep(.13,.3,wave.x-.1*patchy)*(1.-smoothstep(3.2,5.2,s+patchy))*.95);
        #else
        foam = max(foam,smoothstep(.2,.36,wave.x)*(1.-smoothstep(2.2,3.6,s))*.8);
        #endif
        foam = max(foam,smoothstep(.8,1.5,steep)*smoothstep(.1,.25,surge.x)*smoothstep(0.,.6,s)*mix(.25,.6,patchy));
        float front = covered ? exp(-over*2.6) : 0.;
        foam = max(foam,front*(move > 0. ? mix(.62,1.,patchy) : .4*smoothstep(-1.2,-.05,move)));
        // A little froth clings to anything standing in it, more as it goes by.
        #ifdef FOAM_KEPT
        // Those that live on the water keep their own.
        foam = 0.;
        #else
        if (covered) for (int i = 0; i < ${most+6}; i++) {
          #ifndef HEARTY
          if (stands[i].w <= 0.) continue;
          #endif
          float ring = max(0.,length(vec2(b-stands[i].x,z-stands[i].y))-stands[i].z);
          #ifdef HEARTY
          foam = max(foam,(1.-smoothstep(.03,.22,ring))*abs(stands[i].w)*(.6+.4*smoothstep(.03,.2,wave.x)+.3*min(1.,abs(move))));
          #else
          foam = max(foam,exp(-ring*ring*110.)*stands[i].w*(.4+.4*smoothstep(.05,.3,wave.x)+.2*min(1.,abs(move))));
          #endif
        }
        #endif
        shore = vec4(level,rise,foam,wet);

        // Footprints: a hollow with the sand pushed up around it.
        float print = texture(marks,at).x;
        print *= exp(-dt*(covered ? 1.7+2.*smoothstep(0.,.8,over) : .012));
        float x = shoreline(z)-b;
        for (int i = 0; i < 4; i++) {
          if (soles[i].w <= 0.) continue;
          vec2 d = vec2(x,z)-soles[i].xy;
          float c = cos(soles[i].z), n = sin(soles[i].z);
          d = abs(mat2(c,n,-n,c)*d)-vec2(.13,.15);
          float away = length(max(d,0.))+min(max(d.x,d.y),0.)-.035;
          float hollow = -(1.-smoothstep(-.05,.035,away));
          float lip = .42*exp(-(away-.055)*(away-.055)*420.);
          print = mix(print,min(print,0.)*step(.03,away)+hollow+lip,soles[i].w*(1.-smoothstep(.09,.16,away)));
        }
        // A gull's: three toes spread to the front, and the skin between them.
        for (int i = 0; i < 4; i++) {
          if (webs[i].w <= 0.) continue;
          vec2 d = vec2(x,z)-webs[i].xy;
          float c = cos(webs[i].z), n = sin(webs[i].z);
          d = mat2(c,n,-n,c)*d/webs[i].w;
          if (dot(d,d) > 2.) continue;
          float away = max(d.y-.5+.25*abs(d.x),abs(d.x)-.3*(d.y+.62));
          print = min(print,-.8*(1.-smoothstep(-.1,.2,away)));
        }
        marked = vec4(print,0.,0.,1.);
        #ifdef HEARTY
        // How far the water here has come. It is forgotten where nobody would see: where there
        // is no foam, or nothing but foam.
        // At the front it is asked of the water just behind, never of the dry sand.
        vec2 behind = vec2(max(from.x,at.x+(1.5*cell.x-(s+before)/${(strip.to-strip.from).toFixed(2)})),at.y);
        float come = covered ? texture(marks,s+before < ${(cell*1.5).toFixed(3)} ? behind : from).y+drag*dt : texture(marks,at).y;
        // Two places side by side go nearly as far as each other, or what lies there is pulled askew.
        const float beyond = ${(.45/(strip.along*2)).toFixed(6)};
        if (covered) come = mix(come,.5*(texture(marks,from+vec2(0.,beyond)).y+texture(marks,from-vec2(0.,beyond)).y),min(.3,dt*5.)*smoothstep(.05,.3,over));
        // Evened out, or strokes and lines laid by it would swell and close into rings.
        vec2 off = 4.*cell;
        come = mix(come,.25*(texture(marks,at+vec2(0.,off.y)).y+texture(marks,at-vec2(0.,off.y)).y+texture(marks,at+vec2(off.x,0.)).y+texture(marks,at-vec2(off.x,0.)).y),min(.2,dt*6.)*smoothstep(.3,1.,over));
        marked.y = come*exp(-dt*(.1+2.5*(1.-smoothstep(.0,.06,foam))+.9*smoothstep(.8,1.,foam)*smoothstep(1.,2.,s)));
        #endif
      }`
  })
  foam.wears(material)
  const scene = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  quad.frustumCulled = false
  scene.add(quad)
  let used = 0
  let started = false, nodes = null
  return {
    uniforms, soles, stands, material,
    /* A bird's foot comes down on the sand. */
    web(x, z, yaw, size) { webs.find(web => web.w <= 0)?.set(x,z,yaw,size) },
    /* Shove the surface down at a point. */
    push(x, z, radius, force) {
      const s = offshore(x,z)
      if (s < strip.from || s > strip.to || used >= most) return
      hits[used++].set(s,z,Math.max(radius,cell*1.6),force)
    },
    render(renderer, dt, middle = 0, reach = strip.along) {
      const u = material.uniforms, drawing = !renderer.isWebGPURenderer
      if (!started && drawing) {
        started = true
        for (const page of [old,fresh]) { renderer.setRenderTarget(page); renderer.clear() }
      }
      u.dt.value = dt
      // Only the stretch in view is worth working out. The rest waits.
      const from = clamp(Math.floor((middle-reach+strip.along)/cell),0,tall), to = clamp(Math.ceil((middle+reach+strip.along)/cell),0,tall)
      if (drawing) {
        u.was.value = old.textures[0]
        u.marks.value = old.textures[1]
        const target = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate
        renderer.shadowMap.autoUpdate = false
        for (const page of [old,fresh]) { page.scissorTest = true; page.scissor.set(0,from,wide,Math.max(1,to-from)) }
        renderer.setRenderTarget(fresh)
        renderer.render(scene,flat)
        renderer.setRenderTarget(target)
        renderer.shadowMap.autoUpdate = shadows
        ;[old,fresh] = [fresh,old]
      } else {
        nodes ??= made.strand(renderer,u,{strip,cell,wide,tall},drawn)
        nodes.step(from,Math.max(1,to-from))
      }
      ;[uniforms.shoreMap.value,uniforms.printMap.value] = drawing ? old.textures : nodes.maps
      for (let i = 0; i < used; i++) hits[i].w = 0
      used = 0
      for (const sole of soles) sole.w = 0
      for (const web of webs) web.w = 0
    }
  }
}

export const beachShader = `
  uniform sampler2D shoreMap, printMap;
  uniform float seaTime;
  ${floodShader}
  vec2 onStrip(vec2 p) { return vec2((offshore(p)-(${strip.from.toFixed(2)}))/${(strip.to-strip.from).toFixed(2)},p.y/${(strip.along*2).toFixed(1)}+.5); }
  bool inStrip(vec2 q) { return all(greaterThan(q,vec2(.002))) && all(lessThan(q,vec2(.998))); }
  #include <foam>
`

/* The water itself, and everything that gets wet in it. */
export function sea(scene, sky, shore, sparks, coarse) {
  let seed = 9091
  const swell = ocean(() => (seed = seed*16807%2147483647)/2147483647)
  const uniforms = {
    ...sky, ...shore.uniforms, ...swell.uniforms, ...foam.uniforms,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)
  }
  const laid = {
    transparent:true,
    // Colour is laid over what is below. Alpha marks puddles for the last pass,
    // so deep water wipes the mark and a thin film lets it through.
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.OneFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor
  }
  let material = new THREE.ShaderMaterial({
    uniforms, fog:true, ...laid, ...field,
    vertexShader:`
      #include <fog_pars_vertex>
      attribute float bed, fresh;
      uniform float seaTime;
      varying vec2 spot;
      varying vec3 at;
      varying float deep;
      varying vec3 stray;
      ${coastShader}
      ${floodShader}
      ${shoreShader}
      ${surgeShader}
      ${oceanShader}
      void main() {
        vec2 p = position.xz;
        float s = seaward(p);
        float open = chopAt(s);
        stray = strayAt(p,s,seaTime);
        vec4 swell = swellAt(p+stray.xy*3.5)*open;
        vec3 wave = wavesAt(s,p,seaTime);
        vec3 surge = surgeAt(p);
        float film = .025+.055*smoothstep(0.,1.2,washAt(p.y,seaTime)+surge.y+s);
        // Over the stream it runs on top of what is there already.
        float y = max(${tide}+flood+wave.x+swell.x*.62+surge.x*smoothstep(0.,.8,s),max(bed,fresh)+film);
        spot = p;
        deep = y-mix(max(bed,fresh),bed,smoothstep(.2,2.4,s));
        // Crests lean the way they are going.
        float lean = max(0.,wave.x);
        p.x += lean*(.3+.75*lean*(1.-smoothstep(3.,7.,s))*smoothstep(1.2,3.,s))*smoothstep(0.,1.2,s);
        p += swell.yz*.6;
        at = vec3(p.x,y,p.y);
        vec4 mvPosition = viewMatrix*vec4(at,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      varying vec2 spot;
      varying vec3 at;
      varying float deep;
      varying vec3 stray;
      ${skyShader}
      ${coastShader}
      ${beachShader}
      ${shoreShader}
      ${surgeShader}
      ${dimpleShader}
      ${oceanShader}
      ${streamShader}
      #ifdef INSIDE
      ${heavensShader}
      #endif
      vec3 view = vec3(.2723,.5083,.8170);
      // How the small ripples lie: the same sea again, a fraction of the size,
      // twice over and drifting apart so that it never sits still.
      vec2 rippleAt(vec2 p) {
        // Longer across than they are deep, so what they throw back is a dash.
        p.x *= .55;
        vec2 a = p*.47+vec2(seaTime*.045,seaTime*.02), b = mat2(.6,.8,-.8,.6)*p*.31-vec2(seaTime*.027,-seaTime*.038);
        const mat2 back = mat2(.6,-.8,.8,.6);
        return steepIn(a).xy*(.47*.07)+back*steepIn(b).xy*(.31*.1);
      }
      // The big waves alone: how high here, and how steep toward the beach.
      vec2 roller;
      float raised;
      vec3 crest;
      // Slope and foam of the whole surface, open sea and breakers together.
      vec3 slopeAt(vec2 p, float s, float open) {
        vec2 slope = vec2(0.);
        float froth = 0.;
        if (open > .004) {
          vec3 here = steepAt(p+stray.xy*3.5);
          slope = here.xy*.62*open;
          froth = here.z*open;
        }
        // The front of a breaker bends across the strokes, and so do the edges of
        // a gap shot in one. Read at the stroke they would come out as steps.
        vec2 by = mix(p,spot,.8);
        s = seaward(by);
        crest = wavesAt(s,by,seaTime);
        float here = crest.x;
        roller = vec2(here,(here-wavesAt(s+.09,by-vec2(.09,0.),seaTime).x)/.09);
        slope.x += roller.y;
        // Only the tallest crests out there blow over into white.
        froth *= smoothstep(.1,.26,here);
        slope.y += (wavesAt(s,by+vec2(0.,.2),seaTime).x-here)/.2;
        // A wave from a shot is as solid as the rest, whichever way it is going.
        // Its near side is the one we see in shade.
        vec2 pushed = surgeSlope(by)*smoothstep(0.,.8,s);
        slope += pushed;
        raised = surgeAt(by).x;
        roller += vec2(raised,dot(pushed,vec2(.55,.83)));
        return vec3(slope,froth);
      }
      void main() {
        float s = seaward(spot);
        if (!isOrthographic) view = normalize(cameraPosition-at);
        float edge = washAt(spot.y,seaTime)+surgeAt(spot).y;
        if (s+edge < 0.) discard;
        float open = chopAt(s);
        // Painted in short strokes that lie along the waves. Each is one colour,
        // the way each blade of grass is.
        vec2 lay = vec2(spot.x+.25*sin(spot.y*.5),spot.y)/vec2(.15,.62);
        float row = floor(lay.x);
        lay.y += dice(vec2(row,3.))*7.;
        vec2 cell = floor(lay);
        float luck = dice(cell);
        vec2 middle = vec2((row+.5)*.15-.25*sin(spot.y*.5),(cell.y+.5-dice(vec2(row,3.))*7.)*.62);
        vec2 stroke = mix(spot,middle,.45);
        vec3 lie = slopeAt(stroke,seaward(stroke),open);
        vec2 slope = lie.xy;

        vec2 q = onStrip(spot);
        vec4 memory = inStrip(q) ? texture2D(shoreMap,q) : vec4(0.);
        if (inStrip(q)) {
          const vec2 c = vec2(${(.0625/(strip.to-strip.from)).toFixed(6)},${(.0625/(strip.along*2)).toFixed(6)});
          slope += 2.*vec2(texture2D(shoreMap,q-vec2(c.x,0.)).x-texture2D(shoreMap,q+vec2(c.x,0.)).x,texture2D(shoreMap,q+vec2(0.,c.y)).x-texture2D(shoreMap,q-vec2(0.,c.y)).x)/.125;
        }
        // A gust darkens the water and roughens it as it crosses.
        float squall = gustAt(spot);
        slope += squall*.22*vec2(sin(spot.x*7.+seaTime*5.+luck*6.),cos(spot.y*5.-seaTime*4.+luck*5.));
        slope += (vec2(luck,dice(cell+9.))-.5)*.085;

        vec3 dimples = dimplesAt(spot,seaTime,rain*smoothstep(-.2,.8,s+edge));
        slope += dimples.xy*.5;
        vec3 normal = normalize(vec3(-slope.x,1.,-slope.y));
        float lit = shadowAt(at)*mix(.35,1.,cloudLight(at+vec3(stray.x,0.,stray.y)*8.));
        vec3 light = ambient+direct*lit*(.35+.75*max(0.,dot(normal,toSun)));

        // Green over sand, teal further out, ink in the troughs.
        float d = max(0.,deep);
        // It turns with distance and never at a line, for the bed does not show.
        float out1 = max(0.,s+1.6*sin(spot.y*.21+1.)+1.1*sin(spot.y*.5+spot.x*.23));
        vec3 body = mix(vec3(.16,.52,.4),vec3(.02,.27,.26),1.-exp(-out1/5.));
        body = mix(body,vec3(.008,.13,.19),1.-exp(-out1*out1/700.));
        // What the stream brings down trails out into it, browner, in drifts, until it is lost.
        float plume = s < 7. && abs(spot.y-17.) < 7. ? (1.-smoothstep(-.4,2.6,bankAt(vec2(max(spot.x,-20.),spot.y))+.5*sin(spot.x*.8+seaTime*.13)+.35*sin(spot.y*1.9-spot.x*1.3)))*(1.-smoothstep(.2,6.5,s+.8*sin(spot.y*1.1+seaTime*.17))) : 0.;
        body = mix(body,vec3(.17,.4,.29),plume*.6);
        float lift = at.y-(${tide.toFixed(2)})-flood;
        body *= (.95+.4*clamp(lift,-.3,.4))*(.91+.18*luck);
        // The side facing the beach stands in its own shade, and the long back
        // of the wave lies open to the sky.
        float face = smoothstep(.01,.2,-roller.y), back = smoothstep(.0,.16,roller.y);
        body = mix(body,mix(vec3(.02,.2,.15),vec3(.008,.1,.13),1.-exp(-out1/9.))*(.8+.4*luck),face*.78);
        body = mix(body,body*1.12+vec3(.01,.02,.02),back);
        // Thin crests let the light through from behind.
        float thin = smoothstep(.2,.5,roller.x)*(1.-smoothstep(-.4,-.06,roller.y))*smoothstep(-1.5,-.5,roller.y);
        vec3 color = body*light*1.25+vec3(.12,.5,.36)*(ambient*.4+direct*lit)*thin*.42;

        // The sky lies on it, more the flatter it is seen.
        float facing = clamp(dot(normal,view),0.,1.);
        float sheen = .03+.5*pow(1.-facing,2.6);
        vec3 above = mix(fogColor,ambient*mix(vec3(.95,1.3,1.75),vec3(1.5),night),.7);
        #ifdef INSIDE
        if (!isOrthographic) {
          // From down here it is the very sky that is over it, clouds and all, in strokes.
          vec3 ray = reflect(-view,normal);
          above = skimAt(normalize(vec3(ray.x,abs(ray.y)+.03,ray.z)),direct*1.35);
          sheen = .05+.8*pow(1.-facing,3.);
        }
        #endif
        color = mix(color,above,sheen);
        // Along the top of each swell the sky lies flat: broken pale strokes.
        float top = smoothstep(.1,.3,roller.x)*(1.-smoothstep(.02,.16,abs(roller.y-.02)))*(1.-.85*smoothstep(.02,.1,abs(raised)));
        color = mix(color,above*.8+direct*lit*.3,top*smoothstep(.3,.75,luck+.3*smoothstep(.2,.5,roller.x)-.15)*.42);
        // Low sun lies along the sea: strokes tipped toward it go copper, and the
        // ones tipped away keep the violet of the sky behind.
        float late = smoothstep(.1,.9,dusk)*smoothstep(.1,.8,d);
        float west = smoothstep(-.06,.27,slope.x+(luck-.5)*.16);
        color *= 1.-.5*late;
        color = mix(color,mix(ambient*vec3(.3,.25,.44),direct*vec3(.34,.3,1.05)*(.5+.5*lit),west),late*mix(.5,.55,west));
        // At first light it is milky, with pink on the sides that face the land.
        float east = smoothstep(-.04,.24,-slope.x+(luck-.5)*.14);
        color = mix(color,mix(ambient*vec3(.62,.78,.88),direct*vec3(.72,.64,.74)*(.4+.6*lit),east),dawn*smoothstep(.1,.8,d)*mix(.34,.5,east));
        color *= 1.-.3*squall;

        color += dimples.z*(ambient*.3+direct*lit*.25);
        // The sun on the water. Ripples too fine to draw tip every way at once,
        // and wherever one is tipped just so it throws the sun straight back.
        float glint = 0., shimmer = 0., least = .12;
        float clear = lit*smoothstep(.2,1.4,s+edge);
        if (clear > .02) {
          // Far off, a wave that rises a little hides or shows a good stretch of water. There they
          // lie where the sea would be if it were flat, or each would be gone in a blink.
          float afar = isOrthographic ? 0. : length(cameraPosition-at);
          vec2 fine = rippleAt(isOrthographic ? spot : mix(spot,at.xz+view.xz*(${tide.toFixed(2)}+flood-at.y)/view.y,smoothstep(6.,20.,afar)));
          // Flatter than it ought to be, or a sea this calm would never catch it.
          vec3 between = normalize(view+toSun);
          vec2 want = -between.xz/between.y*.4;
          vec2 off = slope*vec2(1.,.6)+fine-want;
          // Close to his own eyes each would be as big as a plate, so there they are smaller.
          float close = isOrthographic ? 0. : 1.-smoothstep(1.5,9.,afar);
          glint = exp(-dot(off,off)*mix(60.,42.,shafts)*(1.+9.*close))*clear;
          shimmer = exp(-dot(off,off)*11.*(1.+3.*close))*clear*(1.-.6*close);
          // The breeze ruffles some stretches and leaves others smooth. Towards the light more of
          // it shows: a path that is narrow far off and wide at his feet, and broken all the way.
          float aside = dot(between.xz,normalize(toSun.zx+.001)*vec2(1.,-1.))/between.y;
          float path = isOrthographic ? 0. : .3*exp(-aside*aside*5.)-.12-.12*smoothstep(20.,90.,afar);
          float breeze = smoothstep(.36,.7,textureLod(cloudMap,(spot+stray.xy*11.)*.045+vec2(seaTime*.004,0.),0.).r+stray.z*.24+path);
          // Fewer where it is smooth, and not fainter ones.
          least = mix(.9,.12,breeze);
          shimmer *= breeze;
        }
        glint = smoothstep(least,1.,glint);
        glint *= glint;

        // Foam rides on top, sliding up the sand with the sheet it lies on.
        float froth = memory.z;
        vec2 place = spot;
        #ifdef HEARTY
        place = ride = foamSpot(spot);
        if (inStrip(q)) {
          vec2 there = onStrip(place);
          froth = texture2D(shoreMap,there).z;
          ride.x -= texture2D(printMap,there).y;
        }
        #endif
        #ifdef HEARTY
        brink = smoothstep(.04,.14,-roller.y)*smoothstep(.09,.2,roller.x);
        form = .82+1.5*min(0.,roller.y)+.5*min(.2,max(0.,roller.x-.25));
        #endif
        vec3 raft = foamOnSea(place,s,edge,froth,crest,seaTime,normalize(toSun.xz+.001));
        float dab = raft.x, tone = raft.y;
        #ifdef HEARTY
        // Too far off to draw one by one, they run together into a paler sea and do not flicker.
        float grain = smoothstep(.05,.22,length(fwidth(spot)));
        dab = mix(dab,.75*smoothstep(.1,.9,laid),grain);
        tone = mix(tone,form,grain);
        #endif
        // It stands up out of the water, and shades what is just in front of it.
        float ahead = inStrip(q) ? texture2D(shoreMap,q-vec2(${(.16/(strip.to-strip.from)).toFixed(6)},0.)).z : 0.;
        color *= 1.-.22*smoothstep(.12,.5,ahead-froth)*(1.-dab);
        color *= 1.-raft.z*(1.-dab);
        vec3 white = mix(vec3(.5,.69,.75),vec3(.9,.92,.87),tone)*(ambient*.95+direct*lit*.72);
        color = mix(color,white,dab*.96);
        // Far brighter than white, which is what the lens has to work with.
        color += mix(direct,vec3(1.,.31,.05),dusk)*(glint*mix(mix(15.,8.,dusk),3.5,night)+shimmer*.22)*(1.-dab);

        color += (color*2.1+.02)*vec3(.75,.85,.2)*flyLight(at);
        #ifdef HEARTY
        // Not so much that it burns out, or there would be nothing left to see of it.
        color += (color*1.6+.03)*vec3(1.,.62,.34)*lampLight(at)*(1.4-.8*dab);
        #else
        color += (color*1.6+.03)*vec3(1.,.62,.34)*lampLight(at)*(1.4+dab);
        #endif
        color += (color+.03)*vec3(1.,.4,.12)*fireLight(at)*mix(.8,1.6,night);
        // On the darkest nights something in the water answers a footstep.
        color += vec3(.05,.55,.6)*night*smoothstep(.012,.12,abs(memory.x))*.55;

        float cover = mix(.16+.84*(1.-exp(-d*5.)),1.,smoothstep(6.,12.,s));
        cover = max(cover,face*.9*smoothstep(.03,.2,roller.x));
        cover = max(cover,dab*.96);
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb*cover,cover);
      }`
  })

  inside.wears(foam.wears(material))
  material = either('sea',material,() => inside.wears(foam.wears(made.brineMaterial(laid,uniforms,scene,strip))))

  // Fine across the beach, coarse out at sea, and cut into lengths so that only
  // the stretch on screen is drawn.
  const across = [-9]
  while (across.at(-1) < 44) across.push(across.at(-1)+Math.min(1.1,(coarse ? .15 : .1)+Math.max(0,across.at(-1)-4)*.035))
  const step = coarse ? .42 : .3, length = 11
  const inshore = new Map(), beyond = new Map()
  function lay(span, from, length, step, list) {
    const position = [], bed = [], fresh = [], index = [], rows = Math.round(length/step)
    for (let j = 0; j <= rows; j++) for (let i = 0; i < span.length; i++) {
      const z = from+length*j/rows, x = shoreline(z)-span[i]
      position.push(x,0,z)
      bed.push(height(x,z))
      fresh.push(bank(x,z) < .1 ? levelAt(x,z) : -9)
      if (j < rows && i < span.length-1) {
        const a = j*span.length+i, b = a+span.length
        index.push(a,a+1,b,b,a+1,b+1)
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    geometry.setAttribute('bed',new THREE.Float32BufferAttribute(bed,1))
    geometry.setAttribute('fresh',new THREE.Float32BufferAttribute(fresh,1))
    geometry.setIndex(index)
    list.set(span[0]+','+from,geometry)
  }
  const split = across.findIndex(s => s > 18)
  for (const span of [across.slice(0,split+1),across.slice(split)]) for (let from = -44; from < 44; from += length) lay(span,from,length,step,inshore)
  // The rest of it, as far as the haze, for whoever looks out from the shore.
  const open = [across.at(-1),49,56,65,77,92,112]
  for (const from of [-122,44]) {
    lay(across.filter((_,i) => i%3 === 0 || i === across.length-1),from < 0 ? -70 : from,26,1,beyond)
    lay([-9,-6,-3,0,3,6,10,15,21,28,36,...open],from < 0 ? from : 70,52,4,beyond)
  }
  lay(open,-96,192,4,beyond)
  const [meshes,outer] = [inshore,beyond].map(list => {
    const group = new THREE.Group()
    rows(scene,list,material,{room:2-tide,parent:group,order:1,shadow:false})
    scene.add(group)
    return group
  })

  const pale = new THREE.Color()
  const shade = (light = 1) => pale.copy(sky.direct.value).multiplyScalar(.34).add(sky.ambient.value).multiplyScalar(light).clone()
  const between = (a,b) => a+Math.random()*(b-a)
  // Never the same waves to begin with.
  let time = 40+Math.random()*600
  function drops(x, z, amount, out, up, dx = 0, dz = 0) {
    const y = height(x,z)+Math.max(.03,water(x,z,time))
    for (let i = 0; i < amount; i++) {
      const angle = Math.random()*Math.PI*2, pace = out*between(.35,1)
      sparks.droplet(x+Math.cos(angle)*.1,y,z+Math.sin(angle)*.1,Math.cos(angle)*pace+dx,up*between(.4,1),Math.sin(angle)*pace+dz,shade(between(.85,1.15)))
    }
  }
  const splash = splashing(sparks,shade)
  const landed = sparks.landed
  sparks.landed = (x,z) => { landed?.(x,z); if (water(x,z,time) > .01) shore.push(x,z,.09,.5) }
  let feet = [], waded = 0, count = null, reached = 1
  const falls = []
  const boils = []

  return {
    uniforms,
    // Running even when nobody is close enough to the water to see it.
    always:false,
    /* Whether anybody can see all the way out. */
    far:false,
    get time() { return time },
    /* How far up the last wave got, which is how far the sand is still wet. */
    get reached() { return reached },
    water:(x,z) => water(x,z,time),
    /* Now, or so many seconds from now. */
    wash:(z, later = 0) => wash(z,time+later),
    /* Which way the wash is carrying things here, up the sand or back. */
    drag:(x,z) => {
      const s = seaward(x,z)
      if (s > 1.8) return .16+.5*(breaker(s,z,time) > .1 ? 1 : 0)
      return (wash(z,time)-wash(z,time-.05))/.05*(1-THREE.MathUtils.smoothstep(s,-.2,1.8))
    },
    push:shore.push, web:shore.web, drops, flow:surge.flow,
    /* The graphics card does the swell from here on, where it can. */
    hand:swell.hand,
    /* Rocks and such, which stay where they are. */
    around(things, boat) { surge.rocks(things); boat.forEach(({x,z,r},i) => shore.stands[i+most+4].set(offshore(x,z),z,r,-1)); things.slice(0,most).forEach(({x,z,r},i) => shore.stands[i+4].set(offshore(x,z),z,r,1)) },
    get waded() { return waded },
    wade(positions) { feet = positions.map(position => ({position,at:position.clone(),down:true,pace:0,dx:0,dz:0})) },

    /* A shot out over the water: it tears a line of spray along the surface. */
    shock(from, direction, length, leaves) {
      const spots = []
      for (let s = .5; s < Math.min(length,26); s += .17) {
        const x = from.x+direction.x*s, z = from.z+direction.z*s
        const over = water(x,z,time)
        // From up the hill it can pass far overhead, and the sea never knows.
        if (over > .015 && above(from,direction,s)-over < 3.4) spots.push({x,z,s})
      }
      if (!spots.length) return
      const first = spots[0].s
      surge.strike(from,direction,first,spots.at(-1).s,time)
      boils.push({spots,age:0,due:0})
      for (const {x,z} of spots) leaves?.burst(x,z,3)
      for (const {x,z,s} of spots) falls.push({x,z,wait:(s-first)*.02,dx:direction.x,dz:direction.z,tall:.45+.55*Math.min(1,(s-first)*.6)})
      return spots
    },

    /* The open water. Only asked for while somebody can see it. */
    roll() { swell.update(time) },

    update(dt, player, yaw) {
      const near = this.always || player.x < -4
      meshes.visible = near
      outer.visible = this.far
      if (!near) return
      time += dt
      shore.uniforms.seaTime.value = time
      surge.update(dt,time)
      const {n,force} = breaking(player.z,time)
      if (n !== count) { if (count !== null) this.broke?.(force,{x:waterline(player.z)-2.4,y:tide+flood.value,z:player.z}); count = n }
      reached = Math.max(wash(player.z,time),reached-dt*.12)

      let made = 0
      for (let i = falls.length-1; i >= 0; i--) {
        const fall = falls[i]
        if ((fall.wait -= dt) > 0 || made > 3) continue
        made++
        falls.splice(i,1)
        const {x,z,dx,dz,tall} = fall
        shore.push(x,z,.2,1)
        const y = height(x,z)+water(x,z,time)
        for (let n = 0; n < (coarse ? 6 : 10); n++) {
          const side = Math.random()+Math.random()-1, up = (6.4-3.8*Math.abs(side))*(.3+.7*Math.sqrt(Math.random()))*tall, slip = between(.5,1.4)
          sparks.droplet(x+between(-.07,.07),y,z+between(-.07,.07),-dz*side*2.1+dx*slip,up,dx*side*2.1+dz*slip,shade(between(.75,1.4)),1.7,.03+.06*Math.random()**2)
        }
        for (let n = 0; n < 2; n++) sparks.steam(x+between(-.17,.17),y+between(.1,.9),z+between(-.17,.17),shade(1.1),between(.08,.16))
      }
      for (let i = boils.length-1; i >= 0; i--) {
        const boil = boils[i]
        boil.age += dt
        boil.due += dt*Math.min(18,boil.spots.length*.7)*Math.exp(-boil.age*.8)
        for (; boil.due > 1; boil.due--) {
          const {x,z} = boil.spots[Math.floor(Math.random()*boil.spots.length)]
          sparks.steam(x+between(-.3,.3),height(x,z)+water(x,z,time)+.05,z+between(-.3,.3),shade(1.05),between(.14,.26))
        }
        if (boil.age > 4.5) boils.splice(i,1)
      }

      splash.update(dt,shore.push)
      waded = 0
      feet.forEach((foot,i) => {
        const {position,at} = foot
        const s = offshore(position.x,position.z), stand = shore.stands[i]
        stand.w = 0
        if (s < strip.from || s > strip.to) { foot.down = true; at.copy(position); return }
        const up = position.y-height(position.x,position.z)-.185, over = water(position.x,position.z,time)
        const down = up < .03
        if (over > .03 && up < over) stand.set(s,position.z,.17,.85)
        const pace = Math.hypot(position.x-at.x,position.z-at.z)/dt
        if (down && over < .012) shore.soles[i].set(position.x,position.z,yaw,foot.down ? .12 : 1)
        if (over > .012 && up < over) {
          // In it: the leg shoulders water aside, and a step makes a splash.
          if (down && !foot.down) {
            const force = pressed(foot.pace*.25,over)
            shore.push(position.x,position.z,.11+.3*Math.min(.45,over),(1.2+3*force)*between(.75,1.25))
            splash.at(position.x,position.y-up-.185+over+.02,position.z,{force,depth:over,dx:foot.dx,dz:foot.dz})
          } else if (pace > .5) shore.push(position.x,position.z,.15,Math.min(3.4,pace*.8)*dt*16)
        } else if (foot.wet && up >= over && s > -4) {
          // Coming out it drips.
          if (over > .03) splash.drip(position.x,position.y-.12,position.z,3)
        }
        foot.wet = over > .012 && up < over
        if (foot.wet) waded = Math.max(waded,over)
        if (!down) { foot.pace = Math.max(pace,foot.pace*.8); if (pace > .5) { foot.dx = (position.x-at.x)/dt; foot.dz = (position.z-at.z)/dt } }
        foot.down = down
        at.copy(position)
      })
    }
  }
}
