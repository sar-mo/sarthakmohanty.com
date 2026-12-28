import * as THREE from 'three'
import { coastShader, flood, floodShader, height, offshore, seaward, shoreline, tide } from './terrain.js'
import { breaker, breaking, shoreShader, wash, water } from './shore.js'
import { ocean, oceanShader } from './ocean.js'
import { skyShader } from './sky.js'
import { field } from './stencil.js'

// The strip of beach that remembers things: from far up the sand to the edge of
// the world, along the whole coast. Measured across from the usual waterline.
const strip = {from:-10.4, to:18, along:48}
const most = 8
const clamp = THREE.MathUtils.clamp

/*
 * What the beach remembers. One picture holds ripples, foam and how wet the
 * sand is; another holds footprints. Both are redrawn from themselves each
 * frame, so a wave that has gone leaves the sand dark, and the next one
 * smooths out whatever was walked into it.
 */
export function coast(coarse) {
  const cell = coarse ? .078 : .056
  const wide = Math.round((strip.to-strip.from)/cell), tall = Math.round(strip.along*2/cell)
  const page = () => {
    const target = new THREE.WebGLRenderTarget(wide,tall,{count:2,type:THREE.HalfFloatType,depthBuffer:false})
    for (const map of target.textures) map.minFilter = map.magFilter = THREE.LinearFilter
    return target
  }
  let old = page(), fresh = page()
  const uniforms = {
    seaTime:{value:0}, flood, shoreMap:{value:null}, printMap:{value:null}
  }
  const hits = Array.from({length:most}, () => new THREE.Vector4(0,0,1,0))
  const soles = Array.from({length:4}, () => new THREE.Vector4(0,0,0,0))
  // Whatever stands in the water: four legs, and then rocks.
  const stands = Array.from({length:most+4}, () => new THREE.Vector4(0,0,0,0))
  const material = new THREE.ShaderMaterial({
    depthTest:false, depthWrite:false, glslVersion:THREE.GLSL3,
    uniforms:{seaTime:uniforms.seaTime, flood, was:{value:null}, marks:{value:null}, dt:{value:0}, hits:{value:hits}, soles:{value:soles}, stands:{value:stands}},
    vertexShader:`out vec2 at; void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      layout(location = 0) out vec4 shore;
      layout(location = 1) out vec4 marked;
      in vec2 at;
      uniform sampler2D was, marks;
      uniform float seaTime, dt;
      uniform vec4 hits[${most}], soles[4], stands[${most+4}];
      ${coastShader}
      ${floodShader}
      ${shoreShader}
      void main() {
        const vec2 cell = vec2(${(1/wide).toFixed(8)},${(1/tall).toFixed(8)});
        // b is the place on the beach, s how far that is from the water's edge now.
        float b = mix(${strip.from.toFixed(2)},${strip.to.toFixed(2)},at.x), s = b+flood*11., z = (at.y*2.-1.)*${strip.along.toFixed(1)};
        float edge = washAt(z,seaTime), before = washAt(z,seaTime-dt);
        float over = s+edge, move = (edge-before)/max(dt,.001);
        bool covered = over > 0.;
        // The sheet carries its foam with it, up the sand and back down.
        float drag = move*(1.-smoothstep(-.4,1.8,s))*(covered ? 1. : 0.);
        vec4 here = texture(was,at);
        float foam = texture(was,at+vec2(drag*dt/${(strip.to-strip.from).toFixed(2)},0.)).z;

        // Ripples: a simple wave equation, alive only where there is water.
        float around = texture(was,at+vec2(cell.x,0.)).x+texture(was,at-vec2(cell.x,0.)).x+texture(was,at+vec2(0.,cell.y)).x+texture(was,at-vec2(0.,cell.y)).x-4.*here.x;
        float rise = here.y, level = here.x;
        float beat = min(dt,.026);
        rise = (rise+around*beat*${(1.3/(cell*cell)).toFixed(2)})*exp(-1.7*dt);
        for (int i = 0; i < ${most}; i++) {
          vec2 d = vec2(b-hits[i].x,z-hits[i].y)/hits[i].z;
          float q = dot(d,d);
          if (q < 7.) rise -= hits[i].w*(1.-q)*exp(-q);
        }
        level = (level+rise*beat);
        float alive = covered ? smoothstep(0.,.35,over)*smoothstep(0.,.06,min(at.y,1.-at.y))*smoothstep(1.,.93,at.x) : 0.;
        level = clamp(level*alive,-.5,.5);
        rise = clamp(rise*alive,-9.,9.);

        // Water leaves the sand soaked. It drains, then dries from the top down.
        float wet = covered ? 1. : here.w*exp(-dt*mix(.05,.34,smoothstep(-.7,-2.6,s)));
        wet = max(wet,smoothstep(-1.1,-.1,s)*.72);

        // Foam is made where a wave breaks and along the front of the wash.
        vec3 wave = breakerAt(s,z,seaTime);
        float broken = (1.-smoothstep(1.9,3.1,s))*smoothstep(.36,.7,wave.z)*exp(-wave.y*.95)*smoothstep(0.,.1,wave.y);
        foam *= exp(-dt*(covered ? .5 : .62));
        // It comes apart into lace as it spreads, never a plain sheet.
        float lace = .5+.5*sin(z*2.9+1.7*sin(s*2.3+z*.6)+wave.y*.9)*sin(s*3.7+1.3*sin(z*1.9)-wave.y*.7);
        broken *= mix(1.,.28+.72*lace,smoothstep(.12,.9,wave.y));
        foam = max(foam,broken*(covered ? .92 : 0.));
        // A lip of white runs along the crest just before it goes over.
        float lip = smoothstep(.17,.34,wave.x)*(1.-smoothstep(2.4,3.6,s));
        foam = max(foam,lip*.8);
        float front = covered ? exp(-over*4.2) : 0.;
        foam = max(foam,front*(move > 0. ? .92 : .5*smoothstep(-1.4,-.1,move)));
        // A little froth clings to anything standing in it, more as it goes by.
        if (covered) for (int i = 0; i < ${most+4}; i++) {
          if (stands[i].w <= 0.) continue;
          float ring = length(vec2(b-stands[i].x,z-stands[i].y))-stands[i].z;
          foam = max(foam,exp(-ring*ring*90.)*stands[i].w*(.34+.5*smoothstep(.05,.3,wave.x)+.3*min(1.,abs(move))));
        }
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
          float hollow = -smoothstep(.035,-.05,away);
          float lip = .42*exp(-(away-.055)*(away-.055)*420.);
          print = mix(print,min(print,0.)*step(.03,away)+hollow+lip,soles[i].w*smoothstep(.16,.09,away));
        }
        marked = vec4(print,0.,0.,1.);
      }`
  })
  const scene = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  quad.frustumCulled = false
  scene.add(quad)
  let used = 0
  let started = false
  return {
    uniforms, soles, stands,
    /* Shove the surface down at a point. */
    push(x, z, radius, force) {
      const s = offshore(x,z)
      if (s < strip.from || s > strip.to || used >= most) return
      hits[used++].set(s,z,Math.max(radius,cell*1.6),force)
    },
    render(renderer, dt, middle = 0, reach = strip.along) {
      if (!started) {
        started = true
        for (const page of [old,fresh]) { renderer.setRenderTarget(page); renderer.clear() }
      }
      const u = material.uniforms
      u.was.value = old.textures[0]
      u.marks.value = old.textures[1]
      u.dt.value = dt
      const target = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate
      renderer.shadowMap.autoUpdate = false
      // Only the stretch in view is worth working out. The rest waits.
      const from = clamp(Math.floor((middle-reach+strip.along)/cell),0,tall), to = clamp(Math.ceil((middle+reach+strip.along)/cell),0,tall)
      for (const page of [old,fresh]) { page.scissorTest = true; page.scissor.set(0,from,wide,Math.max(1,to-from)) }
      renderer.setRenderTarget(fresh)
      renderer.render(scene,flat)
      renderer.setRenderTarget(target)
      renderer.shadowMap.autoUpdate = shadows
      ;[old,fresh] = [fresh,old]
      uniforms.shoreMap.value = old.textures[0]
      uniforms.printMap.value = old.textures[1]
      for (let i = 0; i < used; i++) hits[i].w = 0
      used = 0
      for (const sole of soles) sole.w = 0
    }
  }
}

export const beachShader = `
  uniform sampler2D shoreMap, printMap;
  uniform float seaTime;
  ${floodShader}
  vec2 onStrip(vec2 p) { return vec2((offshore(p)-(${strip.from.toFixed(2)}))/${(strip.to-strip.from).toFixed(2)},p.y/${(strip.along*2).toFixed(1)}+.5); }
  bool inStrip(vec2 q) { return all(greaterThan(q,vec2(.002))) && all(lessThan(q,vec2(.998))); }
  float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
  // Foam is dabs, not a photograph: each has its place and shrinks to nothing.
  float dabs(vec2 p, float amount, float size) {
    if (amount < .02) return 0.;
    vec2 g = p/size, a = floor(g);
    float near = 0.;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = a+vec2(i,j);
      float r = dice(c), q = dice(c+31.7);
      vec2 d = g-c-.5-.42*(vec2(r,q)*2.-1.);
      float wide = clamp(amount*1.55-q*.85,0.,1.)*(.5+.42*r);
      near = max(near,wide*wide-dot(d,d*vec2(1.25,.8)));
    }
    return step(.0001,near);
  }
  // Foam on the water is a net: solid where it is thick, then holes open in it
  // and it thins to threads, and the threads come apart.
  float lace(vec2 p, float amount) {
    if (amount < .03) return 0.;
    vec2 g = p*vec2(3.1,2.);
    g += .55*vec2(sin(g.y*.9+.6*g.x),sin(g.x*.8-.5*g.y))+.2*vec2(sin(g.y*2.7),sin(g.x*3.1));
    vec2 a = floor(g);
    float first = 9., second = 9., luck = 0.;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = a+vec2(i,j);
      float r = dice(c), q = dice(c+31.7);
      vec2 d = g-c-.5-.4*(vec2(r,q)*2.-1.);
      float away = dot(d,d);
      if (away < first) { second = first; first = away; luck = r; } else second = min(second,away);
    }
    float thread = sqrt(second)-sqrt(first);
    float worn = .5+.5*sin(p.x*5.3+2.*sin(p.y*3.1))*sin(p.y*4.3+1.7*sin(p.x*2.7));
    // Bubbles are round and no two the same, so foam gathers where they meet.
    float hole = (1.08-amount*.95)*(.42+.72*luck)+.12*worn;
    float web = amount*(.2+.14*luck)-.2*worn*(1.-amount*.7);
    return max(step(hole,sqrt(first)),step(thread,web)*step(.09,web));
  }
`

/* The water itself, and everything that gets wet in it. */
export function sea(scene, sky, shore, sparks, coarse) {
  let seed = 9091
  const swell = ocean(() => (seed = seed*16807%2147483647)/2147483647)
  const uniforms = {
    ...sky, ...shore.uniforms, ...swell.uniforms,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)
  }
  const material = new THREE.ShaderMaterial({
    uniforms, fog:true, transparent:true, ...field,
    // Colour is laid over what is below. Alpha marks puddles for the last pass,
    // so deep water wipes the mark and a thin film lets it through.
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.OneFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`
      #include <fog_pars_vertex>
      attribute float bed;
      uniform float seaTime;
      varying vec2 spot;
      varying vec3 at;
      varying float deep;
      ${coastShader}
      ${floodShader}
      ${shoreShader}
      ${oceanShader}
      void main() {
        vec2 p = position.xz;
        float s = seaward(p);
        float open = chopAt(s);
        vec4 swell = swellAt(p)*open;
        vec3 wave = breakerAt(s,p.y,seaTime);
        float film = .025+.055*smoothstep(0.,1.2,washAt(p.y,seaTime)+s);
        float y = max(${tide}+flood+wave.x+swell.x*.62,bed+film);
        spot = p;
        deep = y-bed;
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
      ${skyShader}
      ${coastShader}
      ${shoreShader}
      ${oceanShader}
      ${beachShader}
      const vec3 view = vec3(.2723,.5083,.8170);
      // The big waves alone: how high here, and how steep toward the beach.
      vec2 roller;
      // Slope and foam of the whole surface, open sea and breakers together.
      vec3 slopeAt(vec2 p, float s, float open) {
        const float e = .16;
        vec2 slope = vec2(0.);
        float froth = 0.;
        if (open > .004) {
          vec4 here = swellAt(p);
          slope = vec2(swellAt(p+vec2(e,0.)).x-here.x,swellAt(p+vec2(0.,e)).x-here.x)/e*.62*open;
          froth = here.w*open;
        }
        float here = breakerAt(s,p.y,seaTime).x;
        roller = vec2(here,(here-breakerAt(s+.09,p.y,seaTime).x)/.09);
        slope.x += roller.y;
        // Only the tallest crests out there blow over into white.
        froth *= smoothstep(.1,.26,here);
        slope.y += (breakerAt(s,p.y+.2,seaTime).x-here)/.2;
        return vec3(slope,froth);
      }
      void main() {
        float s = seaward(spot);
        float edge = washAt(spot.y,seaTime);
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

        vec3 normal = normalize(vec3(-slope.x,1.,-slope.y));
        float lit = shadowAt(at)*mix(.35,1.,cloudLight(at));
        vec3 light = ambient+direct*lit*(.35+.75*max(0.,dot(normal,toSun)));

        // Green over sand, teal further out, ink in the troughs.
        float d = max(0.,deep);
        // It turns with distance and never at a line, for the bed does not show.
        float out1 = max(0.,s+1.6*sin(spot.y*.21+1.)+1.1*sin(spot.y*.5+spot.x*.23));
        vec3 body = mix(vec3(.16,.52,.4),vec3(.02,.27,.26),1.-exp(-out1/5.));
        body = mix(body,vec3(.008,.13,.19),1.-exp(-out1*out1/700.));
        float lift = at.y-(${tide.toFixed(2)})-flood;
        body *= (.95+.4*clamp(lift,-.3,.4))*(.91+.18*luck);
        // The side facing the beach stands in its own shade, and the long back
        // of the wave lies open to the sky.
        float face = smoothstep(.01,.2,-roller.y), back = smoothstep(.0,.16,roller.y);
        body = mix(body,mix(vec3(.02,.2,.15),vec3(.008,.1,.13),1.-exp(-out1/9.))*(.8+.4*luck),face*.78);
        body = mix(body,body*1.12+vec3(.01,.02,.02),back);
        // Thin crests let the light through from behind.
        float thin = smoothstep(.2,.5,roller.x)*smoothstep(-.06,-.4,roller.y)*smoothstep(-1.5,-.5,roller.y);
        vec3 color = body*light*1.25+vec3(.12,.5,.36)*(ambient*.4+direct*lit)*thin*.42;

        // The sky lies on it, more the flatter it is seen.
        float facing = clamp(dot(normal,view),0.,1.);
        float sheen = .03+.5*pow(1.-facing,2.6);
        vec3 above = mix(fogColor,ambient*mix(vec3(.95,1.3,1.75),vec3(1.5),night),.7);
        color = mix(color,above,sheen);
        // Along the top of each swell the sky lies flat: broken pale strokes.
        float top = smoothstep(.1,.3,roller.x)*(1.-smoothstep(.02,.16,abs(roller.y-.02)));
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
        // And the sun, broken up: whole strokes catch it or do not.
        vec3 low = normalize(mix(reflect(-view,vec3(0.,1.,0.)),toSun,.3));
        float glint = pow(max(0.,dot(reflect(-view,normal),low)),30.);
        vec2 dash = (fract(lay)-.5)*vec2(1.,.62/.15);
        dash.y -= (dice(cell+4.)-.5)*2.4;
        // Each a short fleck that swells and closes, not a whole stroke.
        float fleck = smoothstep(.5,.8,glint*(.4+luck*.7)-.3*night+.14*shafts*(1.-night))*(1.-.35*night);
        color += direct*lit*mix(.75,1.5,shafts)*step(length(dash*vec2(1.1,.62)),fleck*.5)*smoothstep(.2,1.,d)*(1.-.85*late);
        color *= 1.-.3*squall;

        // Foam rides on top.
        float froth = max(memory.z,smoothstep(.35,.95,lie.z)*.62);
        vec2 ride = spot+vec2(.12*sin(spot.y*1.7+seaTime*.4),.1*sin(spot.x*2.1-seaTime*.3));
        // In the shallows the net slides up the sand with the sheet it lies on.
        ride.x -= edge*(1.-smoothstep(-.4,6.,s));
        float dab = lace(ride,froth);
        // A bright bead where the water ends: it holds itself up there.
        float rim = s < .4 ? smoothstep(.085,.03,s+edge) : 0.;
        dab = max(dab,rim*step(.12,edge));
        vec3 white = vec3(.93,.95,.9)*(ambient*1.05+direct*lit*.92);
        color = mix(color,white,dab*.94);

        color += (color*2.1+.02)*vec3(.75,.85,.2)*flyLight(at);
        color += (color*1.6+.03)*vec3(1.,.62,.34)*lampLight(at)*(1.4+dab);
        color += (color+.03)*vec3(1.,.4,.12)*fireLight(at)*mix(.8,1.6,night);
        // On the darkest nights something in the water answers a footstep.
        color += vec3(.05,.55,.6)*night*smoothstep(.012,.12,abs(memory.x))*.55;

        float cover = mix(.16+.84*(1.-exp(-d*5.)),1.,smoothstep(8.,16.,s));
        cover = max(cover,face*.9*smoothstep(.03,.2,roller.x));
        cover = max(cover,dab*.96);
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb*cover,cover);
      }`
  })

  // Fine across the beach, coarse out at sea, and cut into lengths so that only
  // the stretch on screen is drawn.
  const across = [-9]
  while (across.at(-1) < 44) across.push(across.at(-1)+Math.min(1.1,(coarse ? .15 : .1)+Math.max(0,across.at(-1)-4)*.035))
  const step = coarse ? .42 : .3, length = 11
  const meshes = []
  const split = across.findIndex(s => s > 18)
  for (const span of [across.slice(0,split+1),across.slice(split)]) for (let from = -44; from < 44; from += length) {
    const position = [], bed = [], index = [], rows = Math.round(length/step)
    for (let j = 0; j <= rows; j++) for (let i = 0; i < span.length; i++) {
      const z = from+length*j/rows, x = shoreline(z)-span[i]
      position.push(x,0,z)
      bed.push(height(x,z))
      if (j < rows && i < span.length-1) {
        const a = j*span.length+i, b = a+span.length
        index.push(a,a+1,b,b,a+1,b+1)
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    geometry.setAttribute('bed',new THREE.Float32BufferAttribute(bed,1))
    geometry.setIndex(index)
    geometry.computeBoundingSphere()
    geometry.boundingSphere.center.y = tide
    geometry.boundingSphere.radius += 2
    const mesh = new THREE.Mesh(geometry,material)
    mesh.renderOrder = 1
    scene.add(mesh)
    meshes.push(mesh)
  }

  const pale = new THREE.Color()
  const shade = (light = 1) => pale.copy(sky.direct.value).multiplyScalar(.34).add(sky.ambient.value).multiplyScalar(light).clone()
  const between = (a,b) => a+Math.random()*(b-a)
  let time = 40
  function drops(x, z, amount, out, up, dx = 0, dz = 0) {
    const y = height(x,z)+Math.max(.03,water(x,z,time))
    for (let i = 0; i < amount; i++) {
      const angle = Math.random()*Math.PI*2, pace = out*between(.35,1)
      sparks.droplet(x+Math.cos(angle)*.1,y,z+Math.sin(angle)*.1,Math.cos(angle)*pace+dx,up*between(.4,1),Math.sin(angle)*pace+dz,shade(between(.85,1.15)))
    }
  }
  const landed = sparks.landed
  sparks.landed = (x,z) => { landed?.(x,z); if (water(x,z,time) > .01) shore.push(x,z,.09,.5) }
  let feet = [], count = null, reached = 1
  const falls = []
  const boils = []

  return {
    uniforms,
    // Running even when nobody is close enough to the water to see it.
    always:false,
    get time() { return time },
    /* How far up the last wave got, which is how far the sand is still wet. */
    get reached() { return reached },
    water:(x,z) => water(x,z,time),
    wash:z => wash(z,time),
    /* Which way the wash is carrying things here, up the sand or back. */
    drag:(x,z) => {
      const s = seaward(x,z)
      if (s > 1.8) return .16+.5*(breaker(s,z,time) > .1 ? 1 : 0)
      return (wash(z,time)-wash(z,time-.05))/.05*(1-THREE.MathUtils.smoothstep(s,-.2,1.8))
    },
    push:shore.push, drops,
    /* Rocks and such, which stay where they are. */
    around(things) { things.slice(0,most).forEach(({x,z,r},i) => shore.stands[i+4].set(offshore(x,z),z,r,1)) },
    wade(positions) { feet = positions.map(position => ({position,at:position.clone(),down:true,pace:0})) },

    /* A shot out over the water: it tears a line of spray along the surface. */
    shock(from, direction, length, leaves) {
      const spots = []
      for (let s = .5; s < Math.min(length,26); s += .17) {
        const x = from.x+direction.x*s, z = from.z+direction.z*s
        if (water(x,z,time) > .015) spots.push({x,z,s})
      }
      if (!spots.length) return
      const first = spots[0].s
      boils.push({spots,age:0,due:0})
      for (const {x,z} of spots) leaves?.burst(x,z,3)
      for (const {x,z,s} of spots) falls.push({x,z,wait:(s-first)*.02,dx:direction.x,dz:direction.z,tall:.45+.55*Math.min(1,(s-first)*.6)})
      return spots
    },

    update(dt, player, yaw) {
      const near = this.always || player.x < -4
      for (const mesh of meshes) mesh.visible = near
      if (!near) return
      time += dt
      shore.uniforms.seaTime.value = time
      swell.update(time)
      const {n,force} = breaking(player.z,time)
      if (n !== count) { if (count !== null) this.broke?.(force,{x:shoreline(player.z)+flood.value*11-2.4,y:tide,z:player.z}); count = n }
      reached = Math.max(wash(player.z,time),reached-dt*.12)

      let made = 0
      for (let i = falls.length-1; i >= 0; i--) {
        const fall = falls[i]
        if ((fall.wait -= dt) > 0 || made > 3) continue
        made++
        falls.splice(i,1)
        const {x,z,dx,dz,tall} = fall
        shore.push(x,z,.24,2.4)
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
            const force = clamp(foot.pace*.16,.25,1)
            shore.push(position.x,position.z,.17,1.4+2.4*force)
            if (force > .32) drops(position.x,position.z,2+Math.round(force*6*Math.min(1,over*6)),.8*force,1.1+1.4*force)
          } else if (pace > .5) shore.push(position.x,position.z,.15,Math.min(3.4,pace*.8)*dt*16)
        } else if (foot.wet && up >= over && s > -4) {
          // Coming out it drips.
          if (over > .05) drops(position.x,position.z,2,.25,.9)
        }
        foot.wet = over > .012 && up < over
        if (!down) foot.pace = Math.max(pace,foot.pace*.8)
        foot.down = down
        at.copy(position)
      })
    }
  }
}
