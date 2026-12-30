import * as THREE from 'three'
import { skyShader } from '../world/sky.js'
import { coastShader, hillShader, poolShader } from '../world/terrain.js'
import { waterShader } from '../world/water.js'
import { currentShader } from '../world/stream.js'
import { dimpleShader } from '../world/rain.js'
import { bowShader } from '../world/rainbow.js'
import { heavensShader } from '../world/heavens.js'
import { airShader, beamsShader } from '../world/air.js'
import { ours, suit } from './depth.js'
import { twin } from './twin.js'
import { inside } from './inside.js'
import { both, chosen, instead, made } from '../nodes/trial.js'

const screen = `
  varying vec2 at;
  void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }`

/*
 * The finishing pass: light shafts, bloom, puddle reflections, and a lens that
 * is sharp where the robot is and goes soft toward the edges. The scene is drawn at half size
 * and the shafts at a quarter, so all of it stays cheap.
 *
 * The camera only ever sits on whole pixels of that half-size picture, so the
 * grass lands on the same pixels while it scrolls instead of flickering. The
 * leftover fraction is made up by sliding the finished picture.
 */
export function finish(renderer, scene, camera, sky, sun, coarse) {
  const target = (depth) => new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:depth,stencilBuffer:depth})
  const frame = target(true)
  frame.texture.magFilter = frame.texture.minFilter = THREE.LinearFilter
  frame.depthTexture = new THREE.DepthTexture(4,4,THREE.UnsignedInt248Type)
  frame.depthTexture.format = THREE.DepthStencilFormat
  // WebGPU has four or none.
  const real = !!renderer.backend?.isWebGPUBackend
  frame.samples = coarse && !real ? 2 : 4
  // Only the finished depth is read. A phone would otherwise write all of its samples to memory for nothing.
  // But WebGPU has no finished depth, and reads the samples themselves.
  frame.storeMultisampledDepthBuffer = !!renderer.backend?.isWebGPUBackend
  // Nobody reads the samples of the colors, nor the stencil.
  frame.storeMultisampledColorBuffer = frame.storeMultisampledStencilBuffer = false
  const finished = target(false), focused = target(false)
  const glows = [target(false),target(false)]

  const shared = {
    ...sky,
    image:{value:frame.texture}, depth:{value:frame.depthTexture},
    toWorld:{value:new THREE.Matrix4()}, toScreen:{value:new THREE.Matrix4()},
    view:{value:new THREE.Vector3()}, sideways:{value:new THREE.Vector3()}, upward:{value:new THREE.Vector3()}, texel:{value:new THREE.Vector2()},
    sunColor:{value:sun.color}, haze:{value:scene.background}, clock:{value:0}, centre:{value:new THREE.Vector3()}, focus:{value:.4}, simple:{value:0},
    // Where it is seen from, if that is a place and not just a direction, and how far it reaches.
    eyeAt:{value:new THREE.Vector4()}, range:{value:new THREE.Vector2()}
  }
  const common = `
    varying vec2 at;
    uniform sampler2D image, depth;
    uniform mat4 toWorld, toScreen;
    uniform vec3 view, sideways, upward, sunColor, haze;
    uniform vec2 texel;
    uniform float clock, focus, simple;
    // Nobody looks out from in there while it is seen from above, and all that is for him falls away.
    #ifdef INSIDE
    uniform vec4 eyeAt;
    #else
    const vec4 eyeAt = vec4(0.);
    #endif
    uniform vec2 range;
    ${skyShader}
    vec3 worldAt(vec2 uv, float d) { vec4 p = toWorld*vec4(vec3(uv,d)*2.-1.,1.); return p.xyz/p.w; }
    vec3 toEye(vec3 p) { return eyeAt.w > .5 ? normalize(eyeAt.xyz-p) : view; }
    // How far in it is, in metres. From one place, depth is not evenly spread.
    float metres(float d) { return eyeAt.w > .5 ? range.x*range.y/(range.y-d*(range.y-range.x)) : range.x+d*(range.y-range.x); }
    // An ordered pattern hides the gaps between samples, and suits the pixels.
    float weave(vec2 p) { return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }
  `
  // A value that is not a number would come out as a black speck, and the glow
  // would spread it. Such a pixel takes after its neighbours instead.
  const sane = `
    bool broken(vec4 c) { return any(equal(floatBitsToUint(c)&0x7f800000u,uvec4(0x7f800000u))); }
    vec4 seen(vec2 uv) {
      vec4 c = texture2D(image,uv);
      if (!broken(c)) return c;
      vec4 sum = vec4(0.);
      for (int i = 0; i < 8; i++) {
        vec4 n = texture2D(image,uv+texel*float(1+i/4*2)*vec2[](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1))[i%4]);
        if (!broken(n)) sum += vec4(n.rgb,1.);
      }
      return vec4(sum.rgb/max(1.,sum.a),1.);
    }`
  const pass = (uniforms,fragmentShader) => new THREE.ShaderMaterial({
    uniforms,fragmentShader,vertexShader:screen,depthTest:false,depthWrite:false
  })

  const gather = pass(shared,`
    ${common}
    ${sane}
    #ifdef INSIDE
    ${beamsShader(coarse ? 7 : 14)}
    #endif
    void main() {
      vec3 bright = vec3(0.);
      for (int i = 0; i < 4; i++) {
        vec3 c = seen(at+texel*(vec2(i&1,i>>1)*2.-1.)).rgb;
        float peak = max(c.r,max(c.g,c.b));
        float floorAt = mix(1.25,.5,night);
        bright += min(c,vec3(5.))*smoothstep(floorAt,floorAt+.7,peak)*.25;
      }
      vec3 p = worldAt(at,texture2D(depth,at).r);
      float jitter = weave(gl_FragCoord.xy);
      // Walk back toward the viewer, asking at each step if the sun gets in.
      float shaft = 0.;
      const int steps = ${coarse ? 6 : 10};
      for (int i = 0; i < steps && simple < .99; i++) {
        float t = (float(i)+jitter)/float(steps);
        vec3 q = p+view*t*11.;
        float gap = smoothstep(.47,.6,skyGap(q));
        shaft += gap*shadowAt(q)*(1.-t*.75);
      }
      shaft /= float(steps);
      // Seen side-on, neighboring rays separate along the one direction that
      // is square to both the sun and the eye.
      vec3 across = normalize(cross(toSun,view));
      float ray = dot(p,across);
      float streak = textureLod(cloudMap,vec2(ray*.085+clock*.004,.31+clock*.002),0.).r*.6
        +textureLod(cloudMap,vec2(ray*.21-clock*.006,.77),0.).r*.4;
      // Brightest up where they enter, spent by the time they cross the frame.
      vec3 upstream = toSun-view*dot(toSun,view);
      vec2 entry = normalize(vec2(dot(upstream,sideways),dot(upstream,upward)));
      float fade = smoothstep(-.75,.55,dot(at-.5,entry));
      // Thinner over the sea, or it would drown the light on the water.
      fade *= 1.-.7*(1.-smoothstep(-25.,-19.5,p.x));
      shaft = (.12+1.5*smoothstep(.47,.64,streak))*shaft*(.1*smoothstep(-25.,-19.5,p.x)+fade)*(1.-simple);
      #ifdef INSIDE
      shaft = beamsAt(p,jitter);
      #endif
      // The lantern hangs in the damp air too.
      if (lamp > .01) {
        vec3 back = toEye(p);
        float nearest = dot(lampAt+lampTo*1.6-p,back);
        float beam = 0.;
        for (int i = 0; i < 6; i++) {
          float t = nearest+((float(i)+jitter)/6.-.5)*4.;
          if (t > 0.) beam += lampLight(p+back*t);
        }
        // Against the open sky there is nothing for it to hang in front of. From behind the lamp
        // there is little of it, or dark water would go brown.
        bright += vec3(1.,.5,.2)*beam*(texture2D(depth,at).r > .9999 ? .008 : eyeAt.w > .5 ? .005*clamp(seen(at).a,.06,1.) : .055);
      }
      gl_FragColor = vec4(bright,shaft);
    }`)

  const soften = pass({image:{value:null},along:{value:new THREE.Vector2()}},`
    varying vec2 at;
    uniform sampler2D image;
    uniform vec2 along;
    void main() {
      // True Gaussian weights: anything else leaves glows with square corners.
      vec4 sum = texture2D(image,at)*.227027;
      sum += (texture2D(image,at+along*1.384615)+texture2D(image,at-along*1.384615))*.316216;
      sum += (texture2D(image,at+along*3.230769)+texture2D(image,at-along*3.230769))*.070270;
      gl_FragColor = sum;
    }`)

  const own = twin(renderer,scene,coarse)
  const compose = pass({...shared,...own.shown,glow:{value:glows[0].texture},waves:{value:null},bow:{value:new THREE.Vector4()},bowWay:{value:new THREE.Vector3()},bowAt:{value:new THREE.Vector3()},bowEnds:{value:new THREE.Vector4()},glare:{value:new THREE.Vector3()}},`
    ${common}
    ${sane}
    uniform sampler2D glow;
    uniform vec3 centre;
    ${coastShader}
    ${hillShader}
    ${poolShader}
    ${waterShader}
    ${currentShader}
    ${dimpleShader}
    ${bowShader}
    ${heavensShader}
    #ifdef INSIDE
    ${airShader}
    #endif
    uniform sampler2D ownMap, aroundMap;
    uniform mat4 ownScreen, aroundScreen;
    uniform float ownLevel, ownHere;
    uniform vec4 ownPart;
    uniform vec3 glare;
    // Damp sand only shows what stands right on it; open water shows it all. The last number
    // is how much of what is seen there is himself, which is always worth seeing.
    vec4 mirror(vec3 p, vec2 lie, vec2 slope, float far) {
      bool inside = eyeAt.w > .5;
      vec3 back = toEye(p);
      // Barely moving water, ruffled when a gust goes over it. Far off it is too fine to see.
      float ruffle = (.012+.09*gustAt(lie))/(inside ? 1.+.02*dot(p-eyeAt.xyz,p-eyeAt.xyz) : 1.);
      vec2 stir = vec2(textureLod(cloudMap,lie*.19+clock*vec2(.006,.003),0.).r,textureLod(cloudMap,lie.yx*.19-clock*vec2(.004,.005)+.37,0.).r)-.5;
      vec3 normal = normalize(vec3(stir.x*ruffle*4.,1.,stir.y*ruffle*4.)-vec3(slope.x,0.,slope.y)*.75);
      vec3 ray = reflect(-back,normal);
      // From above, every line of sight is as steep as the next, and a pond would show one spot
      // of the sky. So the clouds lie on it as on a map.
      // Ground that is only damp shows no more than the color of it.
      vec3 up_ = normalize(vec3(ray.x,abs(ray.y)+.02,ray.z));
      vec3 sky = inside ? far < 2. ? skimAt(up_,sunColor) : glimpseAt(up_,sunColor,haze,clock)
        : mix(overheadAt(p.xz+normal.xz*3.,haze),haze,.12)*mix(.85,1.,cloudLight(p));
      if (inside) sky *= 1.+.5*night;
      else sky += sunColor*pow(max(0.,dot(ray,normalize(toSun*vec3(1.,.8,1.)))),40.)*mix(.6,1.4,shafts*3.);
      // The stars up there are finer than a pixel. These are not, and there are few of them.
      if (night > .4) {
        vec2 q = inside ? ray.xz/(ray.y+.35)*13. : (p.xz-centre.xz*.8)*2.6+normal.xz*2., cell = floor(q);
        float luck = starDice(vec3(cell,1.)), off = length(fract(q)-.3-.4*vec2(starDice(vec3(cell,2.)),starDice(vec3(cell,3.))));
        sky += vec3(.7,.82,1.)*step(.86,luck)*(1.-smoothstep(.05,.1,off))*(.5+.5*sin(clock*(.8+luck)+luck*90.))*night*(1.-cover);
      }
      // Fireflies are only points of light, so find them along the ray directly.
      for (int i = 0; i < 8 && night > .05; i++) {
        vec3 v = flies[i].xyz-p;
        float off = length(v-ray*max(0.,dot(v,ray)));
        sky += (vec3(1.,.95,.42)*1.6*(1.-smoothstep(.02,.08,off))+vec3(.62,.8,.14)*.35*exp(-off*off*22.))*flies[i].w;
      }
      if (bow.y > .002) sky = bowOver(sky,p+ray*30.,-ray,30.,ambient*.55+direct*.6,clock);
      if (inside) {
        if (ownHere < .004) return vec4(sky,0.);
        // Water that stands higher or lower than the one the picture was made for.
        vec4 q = aroundScreen*vec4(p.x,2.*ownLevel-p.y,p.z,1.);
        vec2 there = q.xy/q.w*.5+.5, push = vec2(dot(normal.xz,sideways.xz),dot(normal.xz,normalize(upward.xz-view.xz)))*.11;
        there = vec2(1.-there.x-push.x,there.y+push.y);
        // Ripples and a quick turn reach a little past the edge of that picture, and further on
        // there is only sky.
        vec2 off_ = abs(there-.5);
        vec4 stands = texture2D(aroundMap,clamp(there,.004,.996))*(1.-smoothstep(.53,.62,max(off_.x,off_.y)));
        // Ground says in its alpha how wet it is. It is there all the same.
        vec3 shown = mix(sky,sky*(1.-min(1.,stands.a*1.6))+min(stands.rgb,vec3(4.)),ownHere);
        there = ownPart.xy+at*ownPart.zw;
        there = vec2(1.-there.x-push.x,there.y+push.y);
        vec4 him = texture2D(ownMap,clamp(there,vec2(0.),vec2(1.)))*ownHere*(1.-smoothstep(.1,.25,p.y-ownLevel))*(1.-smoothstep(.55,.85,ownLevel-p.y));
        him.a = clamp(him.a,0.,1.);
        // His glow has no edge, and lies over what is there already.
        return vec4(shown*(1.-him.a)+him.rgb*mix(min(1.,him.r*1.4),1.,him.a),him.a);
      }
      // Whatever stands behind the water comes into it bit by bit. A blade of grass that is
      // only just hit is only just there, so nothing jumps when the wind moves it.
      vec3 sum = vec3(0.);
      float t = .1, left = 1., rim = far > 6. ? .9 : far > 3. ? 3. : .2, end = min(far,far > 6. ? 3.4 : 5.);
      vec4 start = toScreen*vec4(p,1.), way = toScreen*vec4(ray,0.);
      for (int i = 0; i < 20; i++) {
        t += .07+.021*float(i);
        // Nothing beyond the end counts, so there is no need to look.
        if (t > end || left < .04) break;
        vec4 q = start+way*t;
        vec3 s = q.xyz/q.w*.5+.5;
        if (s.x < 0. || s.x > 1. || s.y > 1.) break;
        // Only count things that are close behind.
        // A blade is a pixel wide. Looking to both sides at once, and never trusting one look
        // alone, makes a soft shape of a hundred of them and not a hundred dots.
        vec2 beside = vec2(texel.x*(1.+mod(float(i),3.)),0.), behind = metres(s.z)-vec2(metres(texture2D(depth,s.xy-beside).r),metres(texture2D(depth,s.xy+beside).r));
        vec2 hits = smoothstep(.02,.2,behind)*(1.-smoothstep(.5,.85,behind));
        float hit = (hits.x+hits.y)*(1.-smoothstep(rim,end,t))*.27;
        if (hit < .01) continue;
        vec3 seen_ = texture2D(image,s.xy).rgb*.5+(texture2D(image,s.xy+beside).rgb+texture2D(image,s.xy-beside).rgb)*.25;
        sum += min(seen_,vec3(4.))*hit*left;
        left *= 1.-hit;
      }
      vec3 shown = sum+sky*left;
      // And himself, who is too big and too close to be found that way in one piece.
      if (ownHere < .004) return vec4(shown,0.);
      // From the top of the water, which is a little way up from the bottom of it. Two puddles side
      // by side stand at two heights, and he can be in both.
      float top = bankAt(p.xz) < 0. ? streamLevelAt(p.xz) : dipped(p.xz,p.y);
      vec4 q = ownScreen*vec4(p+back*(max(0.,top-p.y)/max(back.y,.2)),1.);
      vec2 there = q.xy/q.w*.5+.5+normal.xz*.09, edge = step(vec2(0.),there)*step(there,vec2(1.));
      vec4 him = texture2D(ownMap,there)*edge.x*edge.y*ownHere;
      him.a = clamp(him.a,0.,1.);
      return vec4(mix(shown,him.rgb,him.a),him.a);
    }
    void main() {
      float d = texture2D(depth,at).r;
      vec4 here = seen(at);
      vec3 color = here.rgb;
      float wet = 1.-clamp(here.a,0.,1.);
      if (eyeAt.w > .5) {
        // Of the open sea only the bed counts as being there, and further out not even that.
        vec3 ray = -toEye(worldAt(at,d));
        color = hazed(color,ray,d < .99999 ? metres(d) : ray.y < 0. ? min(118.,(eyeAt.y+1.)/-ray.y) : 0.,haze,sunColor);
      }
      if (wet > .02) {
        vec3 p = worldAt(at,d);
        // The sea has a sky of its own on it. Toward the mouth the stream hands over to that.
        bool runs = bankAt(p.xz) < .1;
        // Foam is not a mirror. It is the only thing out there that hides the bed altogether.
        if (runs) wet *= (1.-.85*saltAt(p.xz,clock))*(1.-smoothstep(.96,.99,wet));
        vec2 slope = slopeAt(p.xz);
        // His lamp lights up the mud. At night there is more to see on the water than in it.
        color *= 1.-.6*night*smoothstep(.1,.6,wet);
        // The stream shows things in the strokes it is painted in. A puddle lies still, and is smooth.
        vec3 stroke = runs ? strokeAt(p.xz,vec2(.52,.085),clock*.6) : vec3(p.xz,.5);
        vec2 lie = runs ? mix(p.xz,stroke.xy,eyeAt.w > .5 ? .35 : .7) : p.xz;
        if (runs) slope += currentAt(lie);
        vec3 dimples = dimplesAt(p.xz,clock,rain*smoothstep(.36,.6,wet));
        slope += dimples.xy*.75;
        vec4 shown = mirror(p,lie,slope,runs ? 6.4 : wet < .36 ? 1.9 : 5.4);
        // Looked at from the side it is all sky, and from straight above one sees the bottom.
        float across = 1.-clamp(dot(toEye(p),normalize(vec3(-slope.x,1.,-slope.y))),0.,1.);
        float much = max(.36+.6*pow(across,1.25),.72*shown.a);
        much = mix(much,max(much,.8),night);
        // Seen from high up by day, there is mostly the bottom of it.
        if (eyeAt.w < .5) much *= mix(.72,1.,max(night,shown.a));
        color = mix(color,runs ? shown.rgb*vec3(.8,.98,.95) : shown.rgb,wet*much);
        // Waves are shaded like any surface: brighter toward the light.
        float facing = -dot(slope,normalize(toSun.xz));
        color *= 1.+wet*clamp(facing*1.5,-.36,.6);
        color += wet*sunColor*pow(max(0.,facing),3.)*.5;
        if (runs) color *= 1.+(stroke.z-.5)*(eyeAt.w > .5 ? .1 : .2);
        color += dimples.z*(ambient*.42+direct*.2*cloudLight(p));
      }
      #ifdef INSIDE
      // His own shins are pale, and so close that in the sun they would be nothing but white.
      if (eyeAt.w > .5) {
        float peak = max(color.r,max(color.g,color.b)), over = max(0.,peak-.55);
        color *= mix(1.,(.55+over/(1.+2.*over))/max(peak,.55),1.-smoothstep(1.,2.2,metres(d)));
      }
      if (d < .99999) { vec3 p = worldAt(at,d); color = airOver(color,p,toEye(p),distance(p,eyeAt.xyz)); }
      #endif
      // Fog lies in the low places before the sun has got to it. Whatever stands
      // up out of it stays clear, and so does the air around the robot.
      if (dawn > .02) {
        vec3 p = worldAt(at,d);
        float above = max(0.,p.y-hillAt(p.xz));
        vec2 drift = p.xz*.021+vec2(clock*.0042,-clock*.0016);
        float bank = textureLod(cloudMap,drift,0.).r*.65+textureLod(cloudMap,drift*2.7+.3,0.).r*.35;
        float thick = (.07+.44*smoothstep(.4,.68,bank))*exp(-above*1.25);
        thick *= .3+.7*smoothstep(1.2,6.5,length(p.xz-centre.xz));
        color = mix(color,haze*mix(.86,1.04,cloudLight(p)),thick*dawn);
      }
      // Rain hangs between things: the further from him, the paler. With the sun out it is
      // hardly there, and what there is of it shines.
      float sunny = rain*(1.-cover)*(1.-night);
      if (rain > .01) {
        vec3 p = worldAt(at,d);
        float drift = textureLod(cloudMap,p.xz*.035-vec2(clock*.05,-clock*.018),0.).r;
        color = mix(color,haze*.96,rain*mix(.35,1.,cover)*(.02+.14*smoothstep(3.,14.,length(p.xz-centre.xz)))*(.55+.9*drift));
      }
      if (bow.w > .01) color = bowMist(color,worldAt(at,d),centre,ambient*.55+direct*.6,clock);
      if (bow.y > .002) {
        vec3 p = worldAt(at,d);
        color = bowOver(color,p,toEye(p),eyeAt.w > .5 ? distance(p,eyeAt.xyz) : 99.,ambient*.55+direct*.6,clock);
        if (eyeAt.w > .5) color = bowRound(color,eyeAt.xyz,-toEye(p),distance(p,eyeAt.xyz),ambient*.55+direct*.6,clock);
      }
      vec4 light = texture2D(glow,at);
      color += light.rgb*mix(.55,1.1,night);
      color += sunColor*light.a*shafts*mix(vec3(1.),vec3(3.3,2.5,1.45),sunny);
      color = mix(color,haze*1.5,mist);
      // A touch more contrast and color by day.
      color = mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.+.1*(1.-night));
      color = max(vec3(0.),(color-.18)*(1.+.1*(1.-night))+.18);
      vec2 corner = at-.5;
      color *= 1.-dot(corner,corner)*mix(.12,.5,night);
      // The glass he looks through, when he shoots: it glows from the rim inwards, and cools.
      if (glare.x+glare.y > .004) {
        float ring_ = length(corner*vec2(1.7,1.9)), lick = textureLod(cloudMap,corner*.5+vec2(clock*.05,-clock*.13),0.).r-.5;
        float hot = max(glare.x*glare.x,glare.y*.6), rim = smoothstep(1.12-.5*hot,1.5-.35*hot,ring_+lick*.5);
        vec3 ember = mix(vec3(.8,.03,.08),vec3(1.5,.42,.05),rim*(.35+.65*max(glare.x,glare.z)));
        color = mix(color,color*vec3(.5,.22,.12)+ember,rim*min(1.,hot*1.3)*.85);
        color += vec3(1.,.5,.18)*glare.z*(.05+.32*smoothstep(.4,1.4,ring_));
      }
      // How far out of focus it is goes along for the lens: by distance from the robot, and toward
      // the rim. Looking out of his own eyes all of it is sharp.
      vec2 out2 = corner*2.;
      float soft = eyeAt.w > .5 ? 0. : max(smoothstep(.62,1.25,length(out2*vec2(.92,1.))),smoothstep(.04,.12,abs(d-focus))*.6);
      gl_FragColor = vec4(color+(weave(gl_FragCoord.xy+7.)-.5)*.004,soft);
    }`)

  // Out of focus, every point of light becomes a disc the shape of the opening
  // it came through. Dull things only go soft; anything bright enough shows its
  // disc, and that is all there is to it.
  const lens = pass({image:{value:finished.texture},texel:shared.texel,simple:shared.simple},`
    varying vec2 at;
    uniform sampler2D image;
    uniform vec2 texel;
    uniform float simple;
    void main() {
      vec4 looked = texture2D(image,at);
      vec3 here = looked.rgb;
      float wide = looked.a*${coarse ? '4.' : '5.'}*(1.-simple);
      gl_FragColor = vec4(here,1.);
      if (wide < .6) return;
      // A small disc covers few pixels, so it needs fewer looks to fill it.
      int taps = wide < 2.5 ? ${coarse ? 16 : 24} : ${coarse ? 36 : 64};
      vec3 sum = here;
      float all = 1.;
      for (int i = 0; i < taps; i++) {
        float r = sqrt((float(i)+.5)/float(taps)), a = float(i)*2.3999632;
        vec2 uv = at+vec2(cos(a),sin(a))*r*wide*texel;
        vec4 next = texture2D(image,uv);
        vec3 c = min(next.rgb,vec3(12.));
        // Something in focus does not spill over what is behind it.
        float weight = smoothstep(r*wide-1.,r*wide,next.a*${coarse ? '4.' : '5.'}+.5);
        weight *= 1.+4.*smoothstep(1.1,3.5,max(c.r,max(c.g,c.b)));
        sum += c*weight;
        all += weight;
      }
      gl_FragColor = vec4(mix(here,sum/all,smoothstep(.6,1.4,wide)),1.);
    }`)

  // Enlarge with crisp pixels whose edges blend over one screen pixel, which
  // lets the picture slide by any fraction without a jump.
  const enlarge = pass({image:{value:focused.texture},size:{value:new THREE.Vector2()},screen:{value:new THREE.Vector2()},slide:{value:new THREE.Vector2()}},`
    varying vec2 at;
    uniform sampler2D image;
    uniform vec2 size, screen, slide;
    void main() {
      vec2 grid = size-2.;
      vec2 p = at*grid+1.+slide;
      vec2 whole = floor(p+.5);
      p = whole+clamp((p-whole)*screen/grid,-.5,.5);
      gl_FragColor = vec4(texture2D(image,p/size).rgb,1.);
      #include <colorspace_fragment>
    }`)

  instead(gather,() => made.gathering(coarse))
  instead(soften,() => made.softening)
  instead(compose,() => made.composing)
  instead(lens,() => made.lensing(coarse))
  instead(enlarge,() => made.enlarging)
  for (const material of both([gather,compose])) inside.wears(material)
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),gather)
  quad.frustumCulled = false
  const right = new THREE.Vector3()
  const up = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  // Whether the last picture had fresh shadows, and whether it was out of his eyes.
  let shaded = false, inwards = false
  function run(material, into) {
    const one = chosen(material)
    quad.material = one.now ?? one
    renderer.setRenderTarget(into)
    renderer.render(quad,flat)
  }

  return {
    simplify(amount) { shared.simple.value = amount },
    // The pieces it is made of, for a picture of another size: see portrait.js.
    parts:{shared,gather,soften,compose,run},
    own, frame, materials:both([gather,compose,lens,soften]), last:enlarge,
    set waves(value) { compose.uniforms.waves.value = value },
    set bow({light, way, at, stands}) { Object.assign(compose.uniforms,{bow:light, bowWay:way, bowAt:at, bowEnds:stands}) },
    set glare(value) { compose.uniforms.glare.value = value },
    steady:true,
    /* The picture has a spare pixel on every side to slide into. */
    get size() { return `${frame.width}×${frame.height}` },
    resize(width, height, across, down) {
      width += 2
      height += 2
      frame.setSize(width,height)
      finished.setSize(width,height)
      focused.setSize(width,height)
      enlarge.uniforms.size.value.set(width,height)
      enlarge.uniforms.screen.value.set(across,down)
      shared.texel.value.set(1/width,1/height)
      own.resize(width,height)
      for (const glow of glows) glow.setSize(Math.ceil(width/2),Math.ceil(height/2))
    },
    /* Through somebody else's eyes, if there is a second camera. */
    render(time, focus, {eye} = {}) {
      shared.clock.value = time
      shared.centre.value.copy(focus)
      const slide = enlarge.uniforms.slide.value.set(0,0)
      if (this.steady && !eye) {
        const pixel = (camera.top-camera.bottom)/camera.zoom/frame.height
        camera.updateMatrixWorld()
        camera.matrixWorld.extractBasis(right,up,ahead)
        for (const [axis,name] of [[right,'x'],[up,'y']]) {
          const exact = camera.position.dot(axis)/pixel
          slide[name] = exact-Math.round(exact)
          camera.position.addScaledVector(axis,-slide[name]*pixel)
        }
        camera.updateMatrixWorld()
      }
      const seen = eye ?? camera, simple = shared.simple.value
      // Shafts and blur are worked out for looking down from afar.
      if (eye) shared.simple.value = 1
      shared.eyeAt.value.setFromMatrixPosition(seen.matrixWorld).w = eye ? 1 : 0
      shared.range.value.set(seen.near,seen.far)
      suit(seen,renderer)
      ours(shared.toScreen.value.multiplyMatrices(seen.projectionMatrix,seen.matrixWorldInverse),seen)
      shared.toWorld.value.copy(shared.toScreen.value).invert()
      seen.matrixWorld.extractBasis(shared.sideways.value,shared.upward.value,shared.view.value)
      shared.focus.value = (camera.position.clone().sub(focus).dot(shared.view.value)-camera.near)/(camera.far-camera.near)
      const shadows = renderer.shadowMap.autoUpdate
      // Everything is where it is for all of these, so that is worked out once and not for each.
      scene.updateMatrixWorld()
      scene.matrixWorldAutoUpdate = false
      if (eye) own.within(eye,time)
      else own.from(camera,time)
      renderer.setRenderTarget(frame)
      // The shadows are a third of all there is to draw. On a phone they are made every other time.
      renderer.shadowMap.autoUpdate = !coarse || !shaded || inwards !== !!eye
      shaded = renderer.shadowMap.autoUpdate
      inwards = !!eye
      renderer.render(scene,seen)
      scene.matrixWorldAutoUpdate = true
      renderer.shadowMap.autoUpdate = false
      run(gather,glows[0])
      const {along,image} = soften.uniforms
      for (const reach of [1,1.8]) {
        image.value = glows[0].texture
        along.value.set(reach/glows[0].width,0)
        run(soften,glows[1])
        image.value = glows[1].texture
        along.value.set(0,reach/glows[0].height)
        run(soften,glows[0])
      }
      run(compose,finished)
      if (!eye) run(lens,focused)
      enlarge.uniforms.image.value = (eye ? finished : focused).texture
      run(enlarge,null)
      renderer.shadowMap.autoUpdate = shadows
      shared.simple.value = simple
    }
  }
}
