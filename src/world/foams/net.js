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
    // Fresh it is a sheet with hardly a hole in it, and at the last it is thin as string.
    float worn = 1.-smoothstep(.02,.8,amount)+.4*(soft(p*.7+4.)-.5);
    float big = seam(p,7.)-mix(-.12,1.02,worn), web = big;
    if (worn < .7) web = max(web,seam(p*2.4+9.,6.)-mix(-.2,1.25,worn/.7));
    if (web < 0.) return vec3(0.,0.,web > -.16 ? .2*(1.-.6*worn) : 0.);
    // Where it is thick the holes have sides to them.
    return vec3(1.,tones(form-(web < .11 && worn < .5 ? .35 : 0.)+.3*(soft(p*1.3+20.)-.5)),0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec3 front = lip(p,s,edge,amount,.07);
    if (front.z > 0.) return vec3(0.);
    return front.x > 0. ? front : threads(ride*vec2(1.7,1.4),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return threads(vec2(way.x+time*.4,way.y)*vec2(2.4,3.4),amount); }
  // A torn sheet, with long holes in it that open as they fall.
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float web = seam(vec2(way.y*4.4+drop*31.,past*3.4+time*1.7),7.)-mix(.98,.22,held*(.55+.45*drop))-.5*max(0.,past);
    return web > 0. ? vec2(1.,web < .14 ? .35 : 1.) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, float amount) { return threads(ride*vec2(1.7,1.4),amount).xy*vec2(.55,1.); }
`}
