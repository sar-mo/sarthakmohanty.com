import { hearty } from './hearty.js'

/*
 * Square blocks, twice the size of the picture's own. The tones go with the shape of the wave,
 * and it wears away in long drifts, from the edges.
 */
export const blocks = {shader:`
  #define BLOCKY
  // Turned to lie square to the usual view, and as deep as they look tall in it.
  const mat2 square = mat2(.949,-.316,.316,.949);
  const vec2 block = vec2(.066,.129);
  // From down there they would be paving stones.
  float fine() { return isOrthographic ? 1. : .55; }
  vec2 blockAt(vec2 p) { return floor(p*square/block/fine()); }
  vec2 foamSpot(vec2 p) { return square*((blockAt(p)+.5)*block*fine()); }
  ${hearty}
  vec3 crumbs(vec2 ride, vec2 c, float amount) {
    float luck = dice(c), drift = soft(ride*vec2(2.6,.9))*.55+soft(ride*vec2(6.5,2.6)+5.)*.33+luck*.12, over = amount*1.05-.06-drift*.85;
    if (over < 0. || amount < .03) return vec3(0.,0.,over > -.07 && amount > .1 ? .12 : 0.);
    return vec3(1.,tones(form-.45*(1.-smoothstep(0.,.2,over))+.95*(soft(ride*vec2(4.6,1.2)+30.)-.62)+.14*(luck-.5)),0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec3 front = lip(p,s,edge,amount,.14);
    if (front.z > 0.) return vec3(0.);
    return front.x > 0. ? front : crumbs(ride,blockAt(p),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { vec2 c = floor(way/vec2(.07,.1)); return crumbs((c*vec2(.07,.1)+vec2(time*.4,0.)).yx*1.6,c,amount); }
  // Columns of them, dropping a block at a time.
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float column = floor(way.y/.13+drop*31.), luck = dice(vec2(column,3.)), bit = dice(vec2(column,floor((floor(past*11.)+floor(time*(9.+4.*luck)))/2.)));
    return held*(.55+drop) > .3+.62*bit ? vec2(1.,bit > .55 ? .1 : bit > .3 ? .62 : 1.) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, float amount) { return crumbs(ride,blockAt(p),amount).xy*vec2(.55,1.); }
`}
