import { hearty } from './hearty.js'

/*
 * A net. Round holes open in it, large ones and small ones, and grow until only threads are
 * left between them, thickest where three meet. Then the threads tear, and the knots go last.
 */
export const net = {shader:`
  ${hearty}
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
  vec3 threads(vec2 p, float amount) {
    if (amount < .03) return vec3(0.);
    p += .2*vec2(sin(p.y*2.3+p.x),sin(p.x*1.9-p.y*.7));
    float worn = 1.-smoothstep(0.,.9,amount)+.4*(soft(p*.7+4.)-.5);
    float big = seam(p,7.)-mix(.02,1.,worn), web = big;
    if (worn < .75) web = max(web,seam(p*2.4+9.,6.)-mix(-.12,1.25,worn/.75));
    if (web < 0.) return vec3(0.,0.,web > -.16 ? .13 : 0.);
    return vec3(1.,web < .09 && worn < .5 ? .67 : 1.,0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    if (s < .5 && s+edge < .015+.07*tongues(p.y*1.7)) return vec3(edge > .1 ? 1. : 0.,.9,0.);
    return threads(ride*vec2(1.9,1.45),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return threads(vec2(way.x+time*.4,way.y)*vec2(2.7,4.),amount); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float web = seam(vec2(way.y*7.+drop*31.,past*2.4+time*1.5),6.)-1.+1.1*held*(.5+drop);
    return web > 0. ? vec2(1.,web < .12 ? .5 : 1.) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, float amount) { return threads(ride*vec2(1.9,1.45),amount).xy*vec2(.55,1.); }
`}
