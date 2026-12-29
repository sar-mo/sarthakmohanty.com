import { hearty } from './hearty.js'

/*
 * Square blocks, a few times the size of the picture's own. It comes apart block by block.
 */
export const blocks = {shader:`
  #define BLOCKY
  // Turned to lie square to the usual view, and as deep as they look tall in it.
  const mat2 square = mat2(.949,-.316,.316,.949);
  const vec2 block = vec2(.125,.244);
  // From down there they would be paving stones.
  float fine() { return isOrthographic ? 1. : .32; }
  vec2 blockAt(vec2 p) { return floor(p*square/block/fine()); }
  vec2 foamSpot(vec2 p) { return square*((blockAt(p)+.5)*block*fine()); }
  ${hearty}
  float order(vec2 c) {
    c = mod(c,4.);
    vec2 a = floor(c*.5), b = mod(c,2.);
    return (mod(2.*b.x+3.*b.y,4.)*4.+mod(2.*a.x+3.*a.y,4.)+.5)/16.;
  }
  vec3 crumbs(vec2 ride, vec2 c, float amount) {
    float want = .2*order(c)+.08*dice(c)+.56*(soft(ride*vec2(1.6,1.2))*.65+soft(ride*vec2(4.3,3.4)+5.)*.35), over = amount-want;
    if (over < 0. || amount < .03) return vec3(0.);
    return vec3(1.,over > .13 ? 1. : over > .05 ? .67 : .3,0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    return crumbs(ride,blockAt(p),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { vec2 c = floor(way/vec2(.08,.13)); return crumbs((c*vec2(.08,.13)+vec2(time*.4,0.))*1.8,c,amount); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float cord = floor(way.y/.075+drop*31.), luck = dice(vec2(cord,3.)), bit = dice(vec2(cord,floor(past*5.+time*(2.+.8*luck)+luck*7.)));
    return held*(.55+drop) > .2+.6*bit*luck ? vec2(1.,bit > .6 ? 1. : bit > .25 ? .67 : .34) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, float amount) { return crumbs(ride,blockAt(p),amount).xy*vec2(.55,1.); }
`}
