import { growSkin } from '../../shading/foams/skin.js'
import { tide, tideShader } from './tide.js'

/*
 * Foam as a skin that tears. It is there or not there, with a pull along its edges like
 * that of a real film. While it is fresh it closes over its holes. Then bubbles go, their
 * holes widen and run into each other until only threads are left, and those snap and
 * draw themselves up into drops. Its rim is a row of bubbles, with smaller ones let into it.
 */
export const life = `
  // x: the skin. y: its age. z: how far out it was laid, for as long as it lasts.
  void main() {
    ask(at);
    // It keeps its place along the coast, so that its bubbles can be told apart by it.
    flow.y *= 1.-swells;
    vec2 from = at-flow*dt/span, p = vec2(s,z)/fine;
    vec4 here = texture(was,from);
    float skin = here.x, age = here.y+worse(dt)*(covered ? 1. : 1.5)/sqrt(fine);
    float beside = texture(was,from+vec2(cell.x,0.)).x+texture(was,from-vec2(cell.x,0.)).x+texture(was,from+vec2(0.,cell.y)).x+texture(was,from-vec2(0.,cell.y)).x;
    // Where a lot of it lies together it tears, and what is left alone holds on. So a sheet
    // opens into a net, the net into threads, and the threads into drops.
    float uneven = soft(p*1.6+now_*.03)-.5, big = soft(p*.7+17.), reach = fine*(.07+.15*big*big), about = 0.;
    vec2 around = reach/span;
    about += texture(was,from+vec2(1.,0.)*around).x+texture(was,from-vec2(1.,0.)*around).x;
    about += texture(was,from+vec2(.5,.87)*around).x+texture(was,from-vec2(.5,.87)*around).x;
    about += texture(was,from+vec2(-.5,.87)*around).x+texture(was,from-vec2(-.5,.87)*around).x;
    float worn = mix(.16,.54,smoothstep(.1,1.1,age))+.24*smoothstep(4.,13.,age+4.*uneven)+.62*(about/6.-.5)*smoothstep(.2,1.,age)+.2*(soft(vec2(here.z,p.y)*3.)-.5);
    skin += dt*9.6*skin*(1.-skin)*(skin-worn)+min(.2,dt*.0042*fine*fine/(grid*grid))*(beside-4.*skin);
    // A bubble goes here and there.
    if (pop > 0.) {
      vec2 q = p*3.6+pop*vec2(.37,.73), home = floor(q);
      float luck = dice(home+pop*.31);
      if (luck < .16*smoothstep(.2,1.,age)) {
        vec2 spot = home+.25+.5*vec2(dice(home+pop),dice(home-pop));
        skin *= smoothstep(.1,.28+1.1*luck,length((q-spot)*vec2(1.2,.85)));
      }
    }
    skin -= dt*.015;
    float ragged = .62*soft(vec2(p.x*2.6,p.y*1.5)+now_*.7)+.38*soft(vec2(p.x*6.,p.y*4.)-now_*.9);
    float born = smoothstep(.02,.16,beaten-.12-.62*ragged);
    skin = mix(skin,1.,born*(1.-exp(-dt*16.)));
    // Clear water forgets, but not right beside the foam.
    float laid = here.x+about < .05 ? min(1.,dt*3.) : born*(1.-exp(-dt*9.))*step(.8,age);
    age *= 1.-born*(1.-exp(-dt*9.));
    now = vec4(clamp(skin,0.,1.),min(age,60.),mix(here.z,grain()/fine,laid),covered ? 0. : 1.);
  }
`

export const skin = {
  shader:`
  #define FOAM_KEPT
  ${tideShader}
  // How far to the nearest bubble, in bubbles. Some count for more than others.
  float bubble(vec2 p) {
    vec2 home = floor(p), at = p-home;
    float near = 9.;
    for (int i = 0; i < 9; i++) {
      vec2 c = vec2(i%3-1,i/3-1);
      float luck = dice(home+c);
      near = min(near,length(at-c-.5-.75*(vec2(luck,dice(home+c+17.))-.5))*(.75+.7*fract(luck*7.)));
    }
    return near;
  }
  // The same with the bubbles as many times as close as they need to be to stay round. Where
  // it goes from one number to the next, the ones melt into the others.
  float bubbles(vec2 m, float pulled, float size) {
    float home = floor(pulled), next = smoothstep(.3,.7,pulled-home), near = 0.;
    if (next < 1.) near += (1.-next)*bubble(vec2(m.x*exp2(home),m.y)*size+size);
    if (next > 0.) near += next*bubble(vec2(m.x*exp2(home+1.),m.y)*size+size);
    return near;
  }
  // Flat, and paler or darker by the side the light is on. metre is one on the picture, sun
  // one towards it, along how far along the coast this is, and out which way the sea is.
  vec3 skinAt(sampler2D map, vec2 q, vec2 metre, vec2 sun, float along, float fine, float out_) {
    // What would be only a pixel or two across is left out, or it would twinkle.
    float dot_ = fwidth(along)/fine, near = 1.-smoothstep(.12,.24,dot_*8.), wavy = 1.-smoothstep(.12,.3,dot_*4.6);
    vec4 here = texture2D(map,q), toward = texture2D(map,q+sun*metre*.12*fine), away = texture2D(map,q-sun*metre*.12*fine);
    vec4 seaward_ = texture2D(map,q+vec2(.1*metre.x*fine,0.)), landward = texture2D(map,q-vec2(.1*metre.x*fine,0.));
    float ahead = seaward_.x, deep = (toward.x+away.x+ahead+landward.x)*.25;
    // Along its front the water is held up a little, and looks darker for it.
    vec3 bare = vec3(0.,0.,max(.42*step(.5,ahead)*out_,.24*step(.5,toward.x)));
    // No crumbs.
    if (deep < .3 || here.x+deep < .6) return bare;
    // Where the water has pulled it long, there are more bubbles instead of longer ones.
    float pulled = out_ > 0. ? clamp(-log2(max(.01,abs(seaward_.z-landward.z)/.2)),-2.,4.) : 0.;
    vec2 m = vec2(here.z,along/fine);
    // Two waves meet here, and what they brought does not fit together.
    float whole = step(abs(seaward_.z-landward.z),.9)*step(abs(toward.z-away.z),.9);
    float film = .4*here.x+.6*deep+whole*mix(.22,.5,wavy)*smoothstep(.25,.6,deep)*(.46-bubbles(m,pulled,4.6));
    if (film < .5) return bare;
    float hole = .5*(1.-smoothstep(.55,1.,deep))+.27*smoothstep(1.,5.,here.y);
    if (whole*near > .1 && deep > .45 && bubbles(m,pulled,8.) < hole*near) return vec3(0.,0.,.12);
    float thin = soft(m*vec2(1.6,1.1)+5.)+.12*smoothstep(1.,6.,here.y)+.55*(toward.x-away.x);
    return vec3(1.,thin > .62 ? .6 : 1.,0.);
  }
  // Out to sea is west, the other way round from x.
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec2 q = onTide(s,p.y);
    if (q.x > .995) return vec3(0.);
    vec3 raft = skinAt(foamMap,q,tideMetre,vec2(-sunny.x,sunny.y),p.y,1.,1.);
    raft.y = tumbling(raft.y,wave);
    // The water's own edge, where it holds itself up in a bead.
    if (beaded(s,edge,p.y)) raft = vec3(1.,1.,0.);
    return raft;
  }
  vec2 foamOnSand(vec2 p, float amount) { vec2 q = onTide(seaward(p),p.y); return bared(q)*skinAt(foamMap,q,tideMetre,vec2(-.6,.8),p.y,1.,1.).xy*vec2(.8,1.); }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) {
    return skinAt(brookFoam,onCourse(way),courseMetre,sunny,way.x+time*.45,.5,0.);
  }
  `,
  makes:world => tide(world,life,growSkin)
}
