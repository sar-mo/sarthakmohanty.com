import { hearty } from './hearty.js'

/*
 * Sheets of cut paper with scalloped edges, and a bluer sheet of the same shape under each, a
 * little to one side. They shrink and come apart, and only small rounds of it are left behind.
 */
export const paper = {shader:`
  ${hearty}
  // How far outside all of the rounds of one size this is, how far outside their shadows, and
  // whether it is on the shaded rim of the topmost.
  vec3 pile(vec2 p, float amount, float least, float most, vec2 sunny, float shade) {
    vec2 home = floor(p);
    vec3 sum = vec3(9.,9.,0.);
    float top = -1.;
    for (int i = 0; i < 9; i++) {
      vec2 spot = home+vec2(i%3-1,i/3-1), luck = vec2(dice(spot),dice(spot+17.));
      // Neighbours last about as long as each other, so it comes apart in islands.
      float due = mix(least,most,mix(luck.y,soft(spot*.6+3.),.7)), grown = smoothstep(due,due+.25,amount);
      if (grown <= 0.) continue;
      vec2 d = p-spot-.5-.6*(luck-.5);
      float r = (.32+.52*luck.x*luck.x)*(.35+.65*grown), far = length(d)-r;
      sum.x = min(sum.x,far);
      sum.y = min(sum.y,length(d+shade*sunny)-r);
      if (far < 0. && luck.y > top) { top = luck.y; sum.z = far > -.45*shade && dot(d,sunny) < -.4*r ? 1. : 0.; }
    }
    return sum;
  }
  vec3 rounds(vec2 p, float amount, float front, vec2 sunny, float fine) {
    if (amount < .02) return vec3(0.);
    p *= fine;
    vec3 one = vec3(9.,9.,0.);
    if (amount > .16) one = pile(p*1.6,amount,.16,.6,sunny,.13)*vec3(.62,.62,1.);
    // A few small ones at the end, in the wake of the large.
    float few = min(amount,(.55-amount)*1.4)-.3*soft(p*.9+40.);
    if (one.x > 0. && few > 0.) {
      vec3 two = pile(p*3.4+7.,few,.0,.3,sunny,.2)*vec3(.29,.29,0.);
      one = vec3(min(one.xy,two.xy),two.x < 0. ? 0. : one.z);
    }
    float near = max(one.x,-front), below = max(one.y,-front);
    if (near > 0. && below > 0.) return vec3(0.,0.,below < .05 ? .16 : 0.);
    return vec3(1.,near > 0. ? 0. : tones(form-.3*one.z),0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    float front = s < 1. ? s+edge-.02-.22*tongues(p.y*1.5) : 1.;
    // Under the front of it, too, the lower sheet looks out.
    if (s < .7 && edge > .1 && front < .0 && front > -.06 && amount > .5) return vec3(1.,.05,0.);
    return rounds(ride,spilt(p,s,amount,wave,time),front,sunny,1.);
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return rounds(vec2(way.x+time*.4,way.y),amount,1.,sunny,1.9); }
  // Row upon row of round scales, slipping down over each other.
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    if (held*(.6+.5*drop) < .3) return vec2(0.);
    float go = past*7.+time*3., row = floor(go), u = way.y/.24+drop*31.+.5*mod(row,2.), d = fract(u)-.5, hang = 1.9*d*d-fract(go);
    if (dice(vec2(floor(u),row)) > .45+held*(.4+.4*drop)) return vec2(0.);
    return vec2(1.,hang > 0. ? .1 : hang > -.25 ? 1. : .75);
  }
  vec2 foamOnSand(vec2 p, float amount) { return rounds(ride,amount,1.,vec2(.6,.8),1.).xy*vec2(.55,1.); }
`}
