import { course, strip, tide, tideShader } from './tide.js'

/*
 * Foam as a skin that tears. It is there or not there, with a pull along its edges like
 * that of a real film. While it is fresh it closes over its holes. Then bubbles go, their
 * holes widen and run into each other until only threads are left, and those snap and
 * draw themselves up into drops.
 */
const life = `
  // x: the skin. y: its age. z: how it is heaped.
  void main() {
    ask(at);
    vec2 from = at-flow*dt/span, p = vec2(s,z)/fine;
    vec4 here = texture(was,from);
    float skin = here.x, age = here.y+dt*(covered ? 1. : 1.5)/sqrt(fine);
    float beside = texture(was,from+vec2(cell.x,0.)).x+texture(was,from-vec2(cell.x,0.)).x+texture(was,from+vec2(0.,cell.y)).x+texture(was,from-vec2(0.,cell.y)).x;
    // Where a lot of it lies together it tears, and what is left alone holds on. So a sheet
    // opens into a net, the net into threads, and the threads into drops.
    float uneven = soft(p*1.6+now_*.03)-.5, big = soft(p*.7+17.), reach = fine*(.09+.26*big*big), about = 0.;
    vec2 around = reach/span;
    about += texture(was,from+vec2(1.,0.)*around).x+texture(was,from-vec2(1.,0.)*around).x;
    about += texture(was,from+vec2(.5,.87)*around).x+texture(was,from-vec2(.5,.87)*around).x;
    about += texture(was,from+vec2(-.5,.87)*around).x+texture(was,from-vec2(-.5,.87)*around).x;
    float worn = mix(.16,.54,smoothstep(.1,1.1,age))+.28*smoothstep(2.5,9.,age+4.*uneven)+.62*(about/6.-.5)*smoothstep(.2,1.,age)+.2*(here.z-.5);
    skin += dt*9.6*skin*(1.-skin)*(skin-worn)+min(.2,dt*.0042*fine*fine/(grid*grid))*(beside-4.*skin);
    // A bubble goes here and there.
    if (pop > 0.) {
      vec2 q = p*2.6+pop*vec2(.37,.73), home = floor(q);
      float luck = dice(home+pop*.31);
      if (luck < .16*smoothstep(.2,1.,age)) {
        vec2 spot = home+.25+.5*vec2(dice(home+pop),dice(home-pop));
        skin *= smoothstep(.1,.28+1.4*luck,length((q-spot)*vec2(1.2,.85)));
      }
    }
    skin -= dt*.03;
    float ragged = .62*soft(vec2(p.x*2.6,p.y*1.5)+now_*.7)+.38*soft(vec2(p.x*6.,p.y*4.)-now_*.9);
    float born = smoothstep(.02,.16,beaten-.12-.62*ragged);
    skin = mix(skin,1.,born*(1.-exp(-dt*16.)));
    age *= 1.-born*(1.-exp(-dt*9.));
    float heap = mix(here.z,ragged,born*(1.-exp(-dt*6.)));
    now = vec4(clamp(skin,0.,1.),min(age,60.),heap,1.);
  }
`

export const lace = {
  shader:`
  #define FOAM_KEPT
  ${tideShader}
  // Flat, with a lit rim on the side of the sun and a cool one away from it. sun is a metre
  // towards it on the picture, and high how thick the skin is.
  vec3 skinAt(sampler2D map, vec2 q, vec2 sun, float high) {
    vec4 here = texture2D(map,q);
    if (here.x < .5) return vec3(0.,0.,.3*step(.5,texture2D(map,q+sun*high*1.4).x));
    float toward = texture2D(map,q+sun*high).x, away = texture2D(map,q-sun*high).x;
    float tone = .74+.1*step(.45,here.z)+.75*(away-toward)-.14*smoothstep(3.,8.,here.y);
    return vec3(1.,floor(clamp(tone,0.,.99)*4.)/3.,0.);
  }
  // Out to sea is west, the other way round from x.
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec2 q = onTide(s,p.y);
    if (q.x > .995) return vec3(0.);
    vec3 raft = skinAt(foamMap,q,vec2(-sunny.x,sunny.y)*vec2(${(1/(strip.to-strip.from)).toFixed(6)},${(1/strip.along/2).toFixed(6)}),.07);
    // The water's own edge, where it holds itself up in a bead.
    if (s < .4 && edge > .12 && s+edge < .01+.05*soft(vec2(p.y*2.6,3.))) raft = vec3(1.,1.,0.);
    return raft;
  }
  vec2 foamOnSand(vec2 p, float amount) { return skinAt(foamMap,onTide(seaward(p),p.y),vec2(-.6,.8)*vec2(${(1/(strip.to-strip.from)).toFixed(6)},${(1/strip.along/2).toFixed(6)}),.07).xy*vec2(.8,1.); }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) {
    return skinAt(brookFoam,onCourse(way),sunny*vec2(${(1/(course.to-course.from)).toFixed(6)},${(1/course.wide/2).toFixed(6)}),.045);
  }
  `,
  makes:world => tide(world,life)
}
