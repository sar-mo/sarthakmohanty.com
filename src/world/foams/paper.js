import { hearty } from './hearty.js'

/*
 * Rounds of paper, laid over each other, with a bluer sheet of the same shape under them, a
 * little to one side. They are cut smaller and smaller, until each lies by itself, and then it is gone.
 */
export const paper = {shader:`
  ${hearty}
  vec3 rounds(vec2 p, float amount, float front, vec2 sunny) {
    if (amount < .02) return vec3(0.);
    vec2 home = floor(p);
    float near = 9., below = 9., top = -1., tone = 0.;
    for (int i = 0; i < 9; i++) {
      vec2 spot = home+vec2(i%3-1,i/3-1), luck = vec2(dice(spot),dice(spot+17.));
      // Neighbours last about as long as each other, so it comes apart in islands.
      float due = .62*mix(luck.y,soft(spot*.45+3.),.8)-.02, grown = smoothstep(due,due+.3,amount);
      if (grown <= 0.) continue;
      vec2 d = p-spot-.5-.62*(luck-.5);
      float r = (.42+.5*luck.x*luck.x)*(.3+.7*grown), far = length(d)-r;
      near = min(near,far);
      below = min(below,length(d+.15*sunny)-r);
      if (far < 0. && luck.y > top) { top = luck.y; tone = far > -.12 && dot(d,sunny) < -.12 ? .34 : 1.; }
    }
    near = max(near,-front);
    below = max(below,-front);
    if (near > 0. && below > 0.) return vec3(0.,0.,below < .1 ? .16 : 0.);
    return vec3(1.,near > 0. ? 0. : tone,0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    float front = s < 1. ? s+edge-.02-.2*tongues(p.y*2.1) : 1.;
    return rounds(ride*vec2(2.7,2.1),spilt(p,s,amount,wave,time),front*2.7,sunny);
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return rounds(vec2(way.x+time*.4,way.y)*vec2(4.6,5.6),amount,1.,sunny); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float cord = floor(way.y/.13+drop*31.), luck = dice(vec2(cord,3.)), go = past*2.6+time*(1.3+.5*luck)+luck*7.;
    vec2 at = vec2(fract(way.y/.13+drop*31.)-.5,fract(go)-.5);
    float bit = dice(vec2(cord,floor(go)));
    if (held*(.55+drop) < .15+.4*luck) return vec2(0.);
    return vec2(1.,at.y > .5-1.6*at.x*at.x-.1 ? .05 : bit > .5 ? 1. : .67);
  }
  vec2 foamOnSand(vec2 p, float amount) { return rounds(ride*vec2(2.7,2.1),amount,1.,vec2(.6,.8)).xy*vec2(.55,1.); }
`}
