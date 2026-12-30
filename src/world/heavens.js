import * as THREE from 'three'
import { skyShader } from './sky.js'
import { base, lookUp, painted } from './clouds.js'
import { vaultMaterial } from './vault.js'

/*
 * What is overhead, for whoever looks up. From above nobody ever sees it, so it costs
 * nothing until somebody looks through his eyes. It is worked out from the direction alone.
 *
 * Fair-weather cloud stands in banks, one behind the other, each on a flat base of its own:
 * the further off, the lower and smaller. What is right overhead is seen from below. The
 * weather comes in from the sea, so it says how things are in the west and in the east.
 */
// How high each bank has its base, how many squares of the sheet go round it, how small they
// are drawn, and how soon it fills up. The nearest come first.
const banks = [[.44,9,.1,.12],[.27,11,.4,0],[.2,17,.9,-.05],[.125,19,1.1,.08],[.085,25,1.5,0],[.052,26,1.7,.0],[.024,31,2.,.02]]
const f = n => n.toFixed(4)
// How much cloud a hole takes: the lower, the more of them.
const torn = .715

export const heavensShader = `
  uniform vec3 zenith;
  uniform vec3 dome[7];      // overhead, halfway, toward the sun, away from it; clouds lit, shaded, underneath
  uniform vec4 orb, luna;    // where the sun and the moon stand, and how large the sun is
  uniform vec4 skies[2];     // in the west and in the east: heaps, heavy cloud, a thin sheet, rain hanging from it
  uniform vec2 rays;         // how much the sun comes through in shafts, and how much of it is hidden
  uniform sampler2D heapMap, bellyMap, billowMap;
  const vec4 banks[${banks.length}] = vec4[](${banks.map(bank => `vec4(${bank.map(f).join(',')})`).join(',')});
  float starDice(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
  // The same throw of the dice as in thrown() further down, to the last bit.
  float thrown(float home, float k, float n) {
    uint h = uint(home)*374761393u+uint(k)*668265263u+uint(n)*2246822519u;
    h = (h^(h>>13u))*1274126177u;
    return float((h^(h>>16u))&65535u)/65535.;
  }
  // Water shows only the large things. Whoever sets this gets no more than that.
  bool brief = false;
  // The color of the haze all the way out, on that side.
  vec3 rimAt(vec3 ray) {
    vec2 a = normalize(ray.xz+1e-5), b = normalize(orb.xz);
    float k = dot(a,b)*.5+.5;
    vec3 color = mix(dome[3],dome[2],k*k*(3.-2.*k));
    // A low sun colors the air on its own side, and less and less of it to either hand.
    color = mix(color,dome[1],(1.-smoothstep(.08,.42,orb.y))*(1.-night)*mix(.8,.3,smoothstep(.75,1.,k)));
    // Behind rain even a red evening is only a paler place.
    return mix(color,vec3(dot(color,vec3(.33))),.6*cover)*mix(vec3(1.),vec3(.6,.68,.76),cover);
  }
  // In a sunshower the cloud is shut, but for a few holes. How thin it is where a line of sight
  // meets it: a hole from torn on. They tear open and close again while they go by, and around
  // the sun it is thinner, though not always enough to see it.
  float thinAt(vec2 spot) {
    vec2 q = spot*.24+cloudDrift*vec2(-1.6,-.8), off = spot-orb.xz/(max(orb.y,.12)+.1);
    return textureLod(cloudMap,q*.8+.37,0.).r+(textureLod(cloudMap,q*2.6+cloudDrift*vec2(2.1,-1.7)+.11,0.).r-.5)*.24+.17*exp(-dot(off,off)*3.);
  }
  float holeAt(vec2 spot) { return smoothstep(${f(torn)},${f(torn+.07)},thinAt(spot)); }
  // The sun comes down through those in shafts, which spread out from where it stands. There is
  // one wherever the way from here up to the sun leads past a hole.
  vec3 shaftsAt(vec3 ray, vec3 sunlight) {
    // Without a cloud for it to come through there is nothing to see of it.
    float shut = smoothstep(.3,.7,(skies[0].y+skies[1].y)*.5);
    if (rays.x*shut < .01 || orb.y < .02) return vec3(0.);
    vec3 side = normalize(cross(orb.xyz,vec3(0.,1.,0.))), over = cross(side,orb.xyz);
    vec2 fan = vec2(dot(ray,side),dot(ray,over));
    float toward = dot(ray,orb.xyz), below = smoothstep(.0,.16,-fan.y);
    if (below < .01 || toward < -.2) return vec3(0.);
    // Every hole on the way has a shaft of its own below it, and thin cloud lets a little by.
    float sum = 0.;
    for (int i = 0; i < 12; i++) {
      vec3 way = mix(ray,orb.xyz,float(i)/12.);
      if (way.y > .05) sum += smoothstep(${f(torn-.24)},${f(torn+.07)},thinAt(way.xz/(way.y+.1)));
    }
    float angle = atan(fan.x,-fan.y);
    float beam = textureLod(cloudMap,vec2(angle*.9+.1,cloudDrift.x*1.4),0.).r*.6+textureLod(cloudMap,vec2(angle*2.6,.4+cloudDrift.x),0.).r*.4;
    beam = .14+.86*smoothstep(.4,.58,beam);
    return mix(sunlight,vec3(1.),.2)*rays.x*shut*beam*(1.-exp(-sum*.9))*below*(.07+.2*smoothstep(-.2,.95,toward))*smoothstep(.02,.2,orb.y);
  }
  float step3(float v) { v *= 3.; float whole = floor(v); return (whole+smoothstep(.42,.58,v-whole))/3.; }
  vec3 heavensAt(vec3 ray, vec3 sunlight, vec3 low, float time) {
    float up = max(ray.y,0.), near = max(0.,dot(ray,orb.xyz));
    float rise = ray.y/max(length(ray.xz),.02), round_ = atan(ray.z,ray.x);
    vec4 here = mix(skies[0],skies[1],smoothstep(-.8,.8,ray.x/max(length(ray.xz),.4)));
    float grey = max(here.y,here.z*.8);
    float break_ = rays.x*smoothstep(.1,.52,here.w)*smoothstep(-.04,.15,orb.y);
    float opening = smoothstep(.76,.995,near);
    float late = 1.-smoothstep(.08,.42,orb.y);
    vec3 rim = rimAt(ray);
    vec3 sky = mix(rim,dome[1],smoothstep(0.,.3,up));
    sky = mix(sky,dome[0],smoothstep(.12,.8,up));
    // Low down the light has come a long way through the air, and lies in a broad band.
    sky += dome[2]*late*pow(near,5.)*.34*exp(-up*3.2)*(1.-grey*.7);
    sky += sunlight*(pow(near,30.)*.12+pow(near,160.)*.3)*smoothstep(-.12,.06,orb.y)*(1.-.75*grey);
    vec3 brink = sky;
    if (night > .05 && up > .01 && !brief) {
      float clear = (1.-grey)*night*night;
      // The milky way: a pale river from one side to the other, with dark islands in it.
      float off = dot(ray,vec3(.52,.36,.775)), along = dot(ray,vec3(-.83,.42,.36));
      vec2 flow = vec2(along,off)*.9;
      float cloudy = textureLod(cloudMap,flow+.2,0.).r, isle = textureLod(cloudMap,flow*2.3+.63,0.).r;
      float way = exp(-off*off*11.)*smoothstep(.2,.75,cloudy*.8+isle*.35);
      way *= 1.-.8*smoothstep(.47,.6,isle*.6+cloudy*.25+.24*exp(-off*off*90.)-.02);
      way = (floor(way*5.)+smoothstep(.3,.7,fract(way*5.)))/5.*smoothstep(.34,.72,up);
      sky += mix(vec3(.12,.17,.42),vec3(.3,.34,.5),way)*way*.62*clear;
      for (int i = 0; i < 2; i++) {
        float fine = i == 0 ? 34. : 74.;
        vec3 cell = floor(ray*fine), in_ = fract(ray*fine)-.5-.5*(vec3(starDice(cell+1.),starDice(cell+2.),starDice(cell+3.))-.5);
        float luck = starDice(cell+float(i)*7.), size = i == 0 ? .1+.13*pow(fract(luck*91.),4.) : .16;
        float star = step(i == 0 ? .945 : .95-.2*way,luck)*(1.-smoothstep(size*.6,size,length(in_)));
        vec3 tint = mix(vec3(1.,.82,.66),vec3(.74,.85,1.),step(.25,fract(luck*37.)));
        sky += tint*star*(i == 0 ? 1.1 : .42)*smoothstep(.01,.22,up)*(.72+.28*sin(time*(1.+luck*3.)+luck*90.))*clear;
      }
    }
    // The sun is a plain disc, and grows softer and larger on its way down.
    if (near > .9 && orb.w > .001) {
      vec3 side = normalize(cross(orb.xyz,vec3(0.,1.,0.))), over = cross(side,orb.xyz);
      float d = length(vec2(dot(ray,side),dot(ray,over)*(1.+.16*late)))/orb.w;
      sky += sunlight*exp(-max(0.,d-1.)*1.5)*(.3+.25*late)*(1.-.8*grey);
      sky = mix(sky,mix(sunlight*1.7+.2,sunlight*vec3(1.75,1.15,.8)+vec3(.1,.05,0.),late),(1.-smoothstep(.93,1.04+.1*late,d))*(1.-.45*grey));
    }
    float moonward = dot(ray,luna.xyz);
    if (moonward > .8 && luna.w > .01) {
      vec3 side = normalize(cross(luna.xyz,vec3(0.,1.,0.))), over = cross(side,luna.xyz);
      vec2 face = vec2(dot(ray,side),dot(ray,over))/.05;
      float d = length(face), shade = smoothstep(.8,.9,length(face-vec2(.5,.28)));
      float seas = smoothstep(.5,.62,textureLod(cloudMap,face*.13+.3,0.).r);
      sky += vec3(.42,.52,.85)*luna.w*(exp(-max(0.,d-1.)*.55)*.22+.05*exp(-d*.25));
      // Through thin cloud there is a ring round it.
      sky += vec3(.5,.56,.78)*luna.w*(.012+.15*here.z)*(1.-smoothstep(.0,.6,abs(d-6.2)));
      sky = mix(sky,vec3(.96,.97,.9)*mix(.2,1.1-.16*seas,shade),(1.-smoothstep(.94,1.03,d))*luna.w);
    }
    if (ray.y < .004) return mix(rim,sky,smoothstep(-.01,.004,ray.y));

    vec2 flat_ = ray.xz/(ray.y+.1), wind = cloudDrift*vec2(-1.,-.5);
    vec3 lit = dome[4], shade = dome[5], under = dome[6];
    float dull = dot(shade,vec3(.3,.5,.2));
    vec3 slate = mix(shade,vec3(dull),.4+.3*here.z)*mix(.52,.31,here.y), pewter = mix(mix(lit,vec3(dot(lit,vec3(.33))),.3+.4*here.z),shade,.42)*mix(.95,.74,here.y);
    vec3 veil = mix(lit,vec3(dull),.72)*vec3(.95,1.,1.03);
    // High up, and thin: combed out by the wind.
    if (!brief && up > .12) {
      float comb = textureLod(bellyMap,mat2(.9,.42,-.42,.9)*flat_*.2+wind*.5+.3,max(0.,-2.9-2.*log2(up+.1))).a;
      float patch_ = smoothstep(.42,.66,textureLod(cloudMap,flat_*.045+wind*.4+.6,0.).r+.16*here.z);
      sky = mix(sky,mix(lit,sunlight,.25*late),smoothstep(.1,.75,comb)*patch_*(.5-.36*night)*smoothstep(.12,.4,up)*(1.-here.y)*(1.-here.y)*(1.-here.z));
    }
    // An even sheet, in a few wide bands.
    if (here.z > .01) {
      float fold = textureLod(cloudMap,flat_*vec2(.045,.09)+wind,0.).r*.7+textureLod(cloudMap,flat_*vec2(.13,.2)+wind*2.,0.).r*.3;
      // It hangs in soft rolls, and thins out toward the rim of each.
      float roll = textureLod(billowMap,-flat_.yx*.17+wind*1.3+.2*fold,max(0.,-2.4-2.*log2(up+.1))).r;
      vec3 sheet = veil*(.78+.3*step3(clamp((fold*.55+roll*.5-.22)*1.7,0.,1.)));
      sheet += sunlight*pow(near,14.)*.16*smoothstep(-.05,.1,orb.y);
      sky = mix(sky,mix(rim,sheet,smoothstep(.0,.22,up)),here.z*.93*smoothstep(1.02-here.z,1.3-here.z,fold+.45));
    }
    // Where a rain cloud has a gap there is more damp behind it, and not a summer's day.
    float laden = smoothstep(.48,.85,here.y);
    float thin = rays.x > .01 ? thinAt(flat_) : 0., high = rays.x*laden*smoothstep(.03,.12,up);
    float hole = high*smoothstep(${f(torn)},${f(torn+.07)},thin);
    sky = mix(sky,mix(veil*.9,pewter,.55),laden*.94*(1.-hole));
    float sunward = pow(near,7.)*smoothstep(-.1,.05,orb.y), left = 1.;
    vec3 sum = vec3(0.);
    // The banks, from the nearest back. Whatever is behind something need not be looked at.
    vec2 a = vec2(cos(round_),sin(round_));
    vec3 L = vec3(dot(toSun.xz,vec2(-a.y,a.x)),toSun.y,-dot(toSun.xz,a));
    // A continuous low deck hides the separate heaps above it.
    for (int i = 0; i < ${banks.length} && left > .02 && laden < 1.; i++) {
      vec4 bank = banks[i];
      if (rise < bank.x*.7 || rise > bank.x+5./bank.y) continue;
      // Each cloud is flat and stands square to the line of sight, so its base is level.
      float k = float(i), turn = (round_/6.2831853+k*.613+cloudDrift.x*(.5-.06*k))*bank.y, home = floor(turn);
      float which = mod(home,bank.y), dice1 = thrown(which,k,1.), dice2 = thrown(which,k,2.), dice3 = thrown(which,k,3.), dice4 = thrown(which,k,4.);
      float half_ = 3.14159265/bank.y, off = (turn-home-.5)*2.*half_, wide = tan(half_)*2.;
      // They swell and shrink, one after another, and most where the bank in front has a gap.
      float grown = smoothstep(0.,.3,max(here.x,here.y*.75)*.92+bank.w-.02-dice1+.1*sin(time*.021+dice2*40.)+.34*cos((round_-off)*5.+k*2.3));
      if (grown < .02) continue;
      float big = (.42+.58*dice2*(2.-dice2))*(.2+.8*grown);
      vec2 at = vec2(tan(off)/wide-(dice3-.5)*(1.-big),(rise/cos(off)-bank.x*(.74+.52*dice3))*(.72+.8*dice4*dice4+.09*k+.7*smoothstep(.3,.8,here.y))/wide)/big+vec2(.5,${f(base)});
      if (abs(at.x-.5) > .5 || at.y < ${f(base-.02)} || at.y > .98) continue;
      float flip = dice2 > .5 ? -1. : 1.;
      at.x = .5+(at.x-.5)*flip;
      vec4 lump = textureLod(heapMap,(vec2(mod(floor(dice3*8.),4.),floor(dice3*2.))+at)*vec2(.25,.5),bank.z);
      float brim = at.y-${f(base)}-.01*lump.g;
      float in_ = lump.r-.5-.08*(1.-grown), on = smoothstep(0.,.015+.012*bank.z,in_)*smoothstep(0.,.01+.01*bank.z,brim);
      on *= (1.-laden)*(1.-rays.x*smoothstep(.985,.999,near));
      // Loose shreds of cloud drift below the level base as it gets wet.
      on *= mix(1.,smoothstep(.0,.09,brim+.055*(lump.g-.5)),here.w);
      if (on < .01) continue;
      lump.g = .5+(lump.g-.5)*flip;
      vec2 n = lump.gb*2.-1.;
      float face = dot(vec3(n,sqrt(max(0.,1.-dot(n,n)))),L)*.5+.5;
      float tone = step3(clamp(face*1.15+lump.a*.42-.5,0.,1.));
      vec3 color = mix(mix(under,shade,smoothstep(.1,.34,lump.a+face*.3)),lit,tone);
      // Before rain they are heavy at the bottom, and dark right through when it comes.
      float load = clamp(max(here.y*1.25,(here.w+here.x-.75)*.9),0.,1.);
      color = mix(color,mix(slate,pewter,tone),load*mix(.95,.5,tone*(1.-here.y)));
      // With the sun behind it a cloud is dark, and its edge is on fire.
      float hem = (1.-smoothstep(.03,.045,in_))*sunward;
      color = mix(color,sunlight*1.5+.12,hem*(1.-smoothstep(.25,.6,here.y)));
      color = mix(color,rim,min(.72,.1*k));
      color = mix(color,veil*mix(.86,.98,tone),here.z*.95);
      on *= 1.-.55*here.z;
      sum += color*on*left;
      left *= 1.-on;
    }
    // Overhead, from below. Heavy cloud reaches all the way down to where the land begins.
    float gloomy = smoothstep(.05,.5,here.y), reach = max(smoothstep(.4,.75,up),gloomy);
    if (reach > .01 && left > .02) {
      float lod = max(0.,-2.7-2.*log2(up+.1));
      vec2 q = flat_*.24+wind*1.6;
      vec4 lump = textureLod(bellyMap,q,lod);
      float luck = textureLod(cloudMap,q*.25+.2,0.).r;
      float line = max(.5,.5+(luck-.2-.36*here.x)*2.4);
      line = mix(line,.74-.82*here.y-.5*smoothstep(.75,1.,here.y)+(luck-.5)*1.5-.45*smoothstep(.5,.8,here.y)*smoothstep(.35,.7,up),gloomy);
      // A patch of blue around the sun, with a rain bank beyond its lip.
      line += (rays.x*exp((near-1.)*18.)*.9-break_*(1.-opening)*.28)*(1.-laden);
      // Further down the fair-weather ones are seen from the side instead, so here they shrink away.
      line += (1.-reach)*.6;
      float in_ = lump.r-line;
      float on = mix(smoothstep(-.06*laden,.018+.04*laden,in_),1.,laden*.85)*mix(1.,smoothstep(.015,.07,up),gloomy);
      on *= 1.-hole;
      if (on > .01) {
        vec2 n = lump.gb*2.-1.;
        float face = dot(n,toSun.xz)*.5+.5, tone, thick = smoothstep(.0,.42,in_);
        tone = step3(clamp(face*.8+.45-thick*.65,0.,1.));
        vec3 color = mix(shade,lit,tone);
        if (here.y > .02) {
          // Billows, dark over the whole of the belly and light on the shoulder.
          vec2 hung = -q.yx*.8+(vec2(textureLod(cloudMap,q*.6+.1,2.).r,textureLod(cloudMap,q*.6+.6,2.).r)-.5)*.3;
          vec2 billow = vec2(textureLod(billowMap,hung,lod).r,textureLod(billowMap,hung*1.2+.4,lod).g);
          float storm = -.13+.27*here.y+.68*billow.x+.32*billow.y+(luck-.5)*.8;
          storm = mix(.5,storm,smoothstep(.0,.12,up))-.2*near*near;
          storm = clamp(storm,0.,.999)*4.;
          storm = (floor(storm)+smoothstep(.15,.85,fract(storm)))/4.;
          color = mix(color,mix(slate,pewter,1.-storm),gloomy);
          // The thinner edge catches light through the rain.
          float fringe = break_*(1.-smoothstep(.01,.23,in_))*smoothstep(.32,.92,near);
          color = mix(color,mix(lit,sunlight,.35),max(fringe*.85*(1.-laden),smoothstep(0.,.8,hole)*.55));
          // Where it is thin the sun shines into it, in a few flat tones, and most near the sun.
          float glow = high*step3(clamp((thin-${f(torn-.24)})/.24,0.,1.))*(.16+.34*pow(near,3.)+.4*pow(near,30.))*smoothstep(-.02,.2,orb.y);
          color = mix(color,mix(lit,sunlight,.5),min(.8,glow));
        }
        color = mix(color,sunlight*1.5+.12,(1.-smoothstep(.022,.03,in_))*sunward*(1.-smoothstep(.25,.6,here.y))*(1.-here.z));
        color = mix(rim,color,smoothstep(-.02,.2,up));
        sum += color*on*left;
        left *= 1.-on;
      }
    }
    sky = sum+sky*left;
    // Under the edge of it, far out over the sea, it is light.
    if (here.y > 0. && up < .11 && ray.x < 0.) {
      float slit = up+.05*(textureLod(cloudMap,a*.4+.3,1.).r-.5);
      sky = mix(sky,mix(rim,lit,.4)*mix(1.,1.12,here.y),here.y*(1.-smoothstep(.03,.085,slit))*(1.-smoothstep(-.75,.0,ray.x))*.75);
    }
    // Hills a long way off, inland. To the west there is only sea.
    float inland = 1.-smoothstep(1.75,2.5,abs(round_));
    if (inland > .01 && up < .12) for (int i = 0; i < 2; i++) {
      float k = float(i), tall = inland*(.115-.045*k)*(.45+.35*sin(round_*(2.3+1.9*k)+k*2.+.6)+.3*textureLod(cloudMap,vec2(round_*.11+k*.37,.2),0.).r);
      sky = mix(sky,mix(rim,mix(dome[0],vec3(.2,.36,.3)*(ambient+direct),.4),.3+.17*k),(1.-smoothstep(-.002,.002,ray.y-tall))*step(.004,tall));
    }
    // Rain that is falling somewhere else hangs from the cloud in slanted strokes.
    if (here.w > .01 && rise < .5 && !brief) {
      // Trace each slanted shaft back upwind to the same moving bank.
      // Sampling round the ring keeps the rain continuous across west.
      vec2 ring = a-gust.xy*(.23-rise)*.28;
      vec2 source = ring*.72+wind*1.6;
      float bank = textureLod(bellyMap,source,1.).r;
      float stroke = textureLod(cloudMap,ring*3.2+wind*1.6,0.).r;
      float fold = textureLod(cloudMap,source*.65,0.).r;
      float load = bank*.56+fold*.44+here.y*.21;
      float hang = smoothstep(.48,.75,load+.14*(stroke-.5))*(1.-smoothstep(.16,.35,rise+.12*(fold-.5)));
      float wet_ = .35+.42*step3(clamp(stroke*1.8-.4,0.,1.));
      sky = mix(sky,mix(slate,rim,.47-.32*here.y),hang*wet_*here.w*(1.-opening*break_));
    }
    if (!brief) sky += shaftsAt(ray,sunlight)*(1.-.8*hole);
    // It all goes into the haze at the bottom.
    return mix(brink,sky,smoothstep(-.004,.05,ray.y));
  }
  vec3 glimpseAt(vec3 ray, vec3 sunlight, vec3 low, float time) {
    brief = true;
    vec3 seen_ = heavensAt(ray,sunlight,low,time);
    brief = false;
    return seen_;
  }
  // For the sea, where the waves break it all up, and for damp ground: the colors, and one
  // layer of cloud.
  vec3 skimAt(vec3 ray, vec3 sunlight) {
    vec4 here = mix(skies[0],skies[1],smoothstep(-.8,.8,ray.x));
    float up = max(ray.y,0.), near = max(0.,dot(ray,orb.xyz)), dull = dot(dome[5],vec3(.3,.5,.2)), grey = smoothstep(.05,.5,here.y);
    vec3 sky = mix(mix(rimAt(ray),dome[1],smoothstep(0.,.3,up)),dome[0],smoothstep(.12,.8,up));
    sky += dome[2]*(1.-smoothstep(.08,.42,orb.y))*pow(near,5.)*.34*exp(-up*3.2)*(1.-grey*.7);
    sky += sunlight*pow(near,30.)*.12*smoothstep(-.12,.06,orb.y)*(1.-.75*grey);
    sky = mix(sky,mix(dome[4],vec3(dull),.72),max(here.z*.9,grey*.6));
    vec4 lump = textureLod(bellyMap,ray.xz/(ray.y+.1)*.24+cloudDrift*vec2(-1.6,-.8),2.);
    float on = smoothstep(0.,.06,lump.r-mix(.62-.25*here.x,.3-.5*here.y,grey))*smoothstep(.02,.2,up)*(1.-.7*here.z);
    return mix(sky,mix(mix(dome[5],dome[4],lump.b),vec3(dull)*mix(.6,1.,lump.b),grey),on);
  }
  // For the puddles seen from above, where the sky itself never shows. spot is a place on
  // the ground. The same colors and the same clouds from below, but not where they really are.
  vec3 overheadAt(vec2 spot, vec3 low) {
    vec4 here = mix(skies[0],skies[1],.5);
    vec3 lit = dome[4], shade = dome[5], sky = mix(dome[1],dome[0],.15);
    float late = max(dusk,dawn)*(1.-night), dull = dot(shade,vec3(.3,.5,.2)), grey = smoothstep(.35,.75,here.y);
    // Pale, as from far up: it must not be the strongest color in the meadow.
    sky = mix(mix(sky,vec3(dot(sky,vec3(.3,.5,.2))),.3),low,.25);
    sky = mix(sky,low*vec3(1.,.84,.96),late*.8);
    vec2 q = spot*.12+cloudDrift*vec2(-1.6,-.8);
    vec4 lump = textureLod(bellyMap,q,1.5);
    float luck = textureLod(cloudMap,q*.25+.2,0.).r;
    sky = mix(sky,mix(lit,vec3(dull),.72)*.9,max(here.z*.93,grey*.65));
    float in_ = lump.r-mix(.5+(luck-.45-.2*here.x)*1.6,.3-.6*here.y+(luck-.5),grey), on = smoothstep(0.,.05,in_);
    float tone = step3(clamp(dot(lump.gb*2.-1.,toSun.xz)*.4+.85-.65*smoothstep(0.,.42,in_),0.,1.));
    vec3 color = mix(mix(shade,lit,tone),mix(vec3(dull)*.55,vec3(dull)*1.05,tone),grey);
    color = mix(color,low*vec3(1.3,1.04,.98),late*.7);
    return mix(sky,color,on*(1.-.7*here.z));
  }
  // What is far enough off takes on the color of the sky behind it, on whichever side that is.
  vec3 hazed(vec3 color, vec3 ray, float far, vec3 low, vec3 sunlight) {
    return color+(rimAt(ray)-low)*smoothstep(14.,118.,far)+shaftsAt(ray,sunlight)*smoothstep(5.,70.,far);
  }
`

function thrown(home, k, n) {
  let h = Math.imul(home,374761393)+Math.imul(k,668265263)+Math.imul(n,2246822519)
  h = Math.imul(h^h>>>13,1274126177)
  return ((h^h>>>16)&65535)/65535
}
const {smoothstep, lerp} = THREE.MathUtils

/*
 * How much cloud there is in front of a place in the sky, from 0 to 1. The same sum as in
 * the shader, without the paint: the meadow has to get dark when the sun goes in.
 */
function cloudAt({x,y,z}, sky, sheets, time) {
  const {skies, cloudDrift, cloudMap, rays} = sky, drift = cloudDrift.value, flat = Math.hypot(x,z), rise = y/Math.max(flat,.02)
  if (y < .004) return 0
  const west = skies.value[0], east = skies.value[1], side = smoothstep(x/Math.max(flat,.4),-.8,.8)
  const heaped = lerp(west.x,east.x,side), heavy = lerp(west.y,east.y,side)
  const laden = smoothstep(heavy,.48,.85), angle = Math.atan2(z,x)
  let left = 1
  for (let k = 0; k < banks.length && left > .02 && laden < 1; k++) {
    const [low,times,,soon] = banks[k]
    if (rise < low*.7 || rise > low+5/times) continue
    const turn = (angle/6.2831853+k*.613+drift.x*(.5-.06*k))*times, home = Math.floor(turn), which = (home%times+times)%times
    const one = thrown(which,k,1), two = thrown(which,k,2), three = thrown(which,k,3), four = thrown(which,k,4)
    const half = Math.PI/times, off = (turn-home-.5)*2*half, wide = Math.tan(half)*2
    const grown = smoothstep(Math.max(heaped,heavy*.75)*.92+soon-.02-one+.1*Math.sin(time*.021+two*40)+.34*Math.cos((angle-off)*5+k*2.3),0,.3)
    if (grown < .02) continue
    const big = (.42+.58*two*(2-two))*(.2+.8*grown)
    let u = (Math.tan(off)/wide-(three-.5)*(1-big))/big
    const v = (rise/Math.cos(off)-low*(.74+.52*three))*(.72+.8*four*four+.09*k+.7*smoothstep(heavy,.3,.8))/wide/big+base
    if (Math.abs(u) > .5 || v < base || v > .98) continue
    if (two > .5) u = -u
    if (lookUp(sheets.heaps,(Math.floor(three*8)%4+u+.5)*.25,(Math.floor(three*2)%2+v)*.5) > .52) left *= 1-(1-laden)*(1-rays.value.x)
  }
  const gloomy = smoothstep(heavy,.05,.5), reach = Math.max(smoothstep(y,.4,.75),gloomy)
  const qx = x/(y+.1)*.24-drift.x*1.6, qz = z/(y+.1)*.24-drift.y*.8
  const luck = lookUp(cloudMap.value.image,qx*.25+.2,qz*.25+.2)
  const line = lerp(Math.max(.5,.5+(luck-.2-.36*heaped)*2.4),.74-.82*heavy-.5*smoothstep(heavy,.75,1)+(luck-.5)*1.5-.45*smoothstep(heavy,.5,.8)*smoothstep(y,.35,.7),gloomy)+rays.value.x*.9*(1-laden)+(1-reach)*.6
  const {x:sx,y:sy,z:sz} = sky.orb.value, far = (x/(y+.1)-sx/(Math.max(sy,.12)+.1))**2+(z/(y+.1)-sz/(Math.max(sy,.12)+.1))**2
  const thin = lookUp(cloudMap.value.image,qx*.8+.37,qz*.8+.37)+(lookUp(cloudMap.value.image,qx*2.6+drift.x*2.1+.11,qz*2.6-drift.y*1.7+.11)-.5)*.24+.17*Math.exp(-far*3)
  // Through thin cloud there is still half a sun.
  const open = Math.max(smoothstep(thin,torn,torn+.07),.55*smoothstep(thin,torn-.2,torn))
  const on = lerp(smoothstep(lookUp(sheets.bellies,qx,qz)-line,-.06*laden,.018+.04*laden),1,laden*.85)*(1-rays.value.x*laden*open)
  return 1-left*(1-on*lerp(1,smoothstep(y,.015,.07),gloomy))
}

export function heavens(scene, sky, sun) {
  const uniforms = {...sky, sunlight:{value:sun.color}, low:{value:scene.background}, clock:{value:0}, toFar:{value:new THREE.Matrix4()}}
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms, depthWrite:false,
    vertexShader:`
      varying vec3 far;
      uniform mat4 toFar;
      void main() { gl_Position = vec4(position.xy,1.,1.); far = (toFar*vec4(position.xy,0.,1.)).xyz; }`,
    fragmentShader:`
      varying vec3 far;
      uniform vec3 sunlight, low;
      uniform float clock;
      ${skyShader}
      ${heavensShader}
      void main() {
        vec3 ray = normalize(far), color = heavensAt(ray,sunlight,low,clock);
        // Below the horizon hazed() comes over it as well, and once is enough.
        gl_FragColor = vec4(ray.y < 0. ? color-rimAt(ray)+low : color,1.);
      }`
  }))
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes it, to compare.
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    window.vault = {old:mesh.material,neu:vaultMaterial(uniforms)}
    if (!trial) mesh.material = window.vault.neu
  }
  const turned = new THREE.Matrix4()
  const sheets = painted()
  let hidden = 0
  sky.heapMap.value = sheets.heaps.map
  sky.bellyMap.value = sheets.bellies.map
  sky.billowMap.value = sheets.billows.map
  mesh.frustumCulled = false
  // After everything solid, so that nothing is painted that something stands in front of.
  mesh.renderOrder = 99
  mesh.visible = false
  scene.add(mesh)
  // Only which way whoever is looking is turned matters. Nobody gets any nearer to the sky.
  mesh.onBeforeRender = (_, __, camera) => {
    const {elements:e} = camera.projectionMatrix
    uniforms.toFar.value.set(1/e[0],0,0,e[8]/e[0], 0,1/e[5],0,e[9]/e[5], 0,0,0,-1, 0,0,0,1).premultiply(turned.extractRotation(camera.matrixWorld))
    mesh.material.uniformsNeedUpdate = true
  }
  return {
    get shown() { return mesh.visible },
    set shown(on) { mesh.visible = on },
    update(dt, time) {
      uniforms.clock.value = time
      // It takes a moment to go behind something.
      hidden += (cloudAt(sky.orb.value,sky,sheets,time)-hidden)*(1-Math.exp(-dt*1.4))
      sky.rays.value.y = hidden
    }
  }
}
