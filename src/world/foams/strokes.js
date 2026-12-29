import { hearty } from './hearty.js'

/*
 * Laid on with a brush, along the wave, two coats of it. As it ages each stroke is shorter
 * and drier.
 */
export const strokes = {shader:`
  ${hearty}
  vec2 coat(vec2 q, float amount, float seed) {
    float row = floor(q.x), u = q.y+dice(vec2(row,seed))*7., cell = floor(u), luck = dice(vec2(cell,row)+seed);
    float full = smoothstep(luck*.5,luck*.5+.4,amount)*.54;
    float along = abs(u-cell-.5)/max(full,.001), across = abs(q.x-row-.5)*2.;
    // The hairs of the brush part toward the end of it.
    float hair = dice(vec2(floor(q.x*4.),cell*7.+row));
    return full > .04 && along < 1.-.5*hair*hair && across < 1.02-.5*along*along*along ? vec2(1.,luck) : vec2(0.);
  }
  vec3 painted(vec2 q, float amount) {
    if (amount < .03) return vec3(0.);
    vec2 one = coat(q*vec2(1.25,1.1)+.4,amount*1.1-.16,40.), two = coat(q,amount,0.);
    if (one.x > 0.) return vec3(1.,one.y > .3 ? 1. : .8,0.);
    return two.x > 0. ? vec3(1.,two.y > .5 ? .6 : .34,0.) : vec3(0.);
  }
  vec2 lie(vec2 ride) { return vec2((shoreline(ride.y)-ride.x)/.1,ride.y/.85); }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    return painted(lie(ride),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return painted(vec2(way.y/.055,(way.x+time*.4)/.34),amount); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    vec2 one = coat(vec2(way.y/.07+drop*31.,past*1.7+time*1.3),held*(.7+drop),3.);
    return vec2(one.x,one.y > .4 ? 1. : .6);
  }
  vec2 foamOnSand(vec2 p, float amount) { return painted(lie(ride),amount).xy*vec2(.55,1.); }
`}
