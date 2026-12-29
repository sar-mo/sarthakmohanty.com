import { hearty } from './hearty.js'

/*
 * Cut in wood: lines along the wave, thick enough to close up where there is much of it, then
 * thinner and thinner, and broken in the end.
 */
export const woodcut = {shader:`
  ${hearty}
  vec3 cut(vec2 q, float amount) {
    if (amount < .03) return vec3(0.);
    q.x += 1.5*(soft(q*vec2(.13,.5))-.5)+.45*(soft(q*vec2(.4,1.7)+5.)-.5);
    float line = floor(q.x), luck = dice(vec2(line,3.));
    float wide = amount*1.35-.62*soft(vec2(q.y*.9+luck*50.,line*.5))-.1*luck;
    float off = abs(q.x-line-.5)*2.;
    return off < wide ? vec3(1.,wide > .85 ? 1. : .8,0.) : vec3(0.,0.,wide > .2 ? .12 : 0.);
  }
  vec2 grainOf(vec2 ride) { return vec2((shoreline(ride.y)-ride.x)/.2,ride.y); }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    if (s < .5 && edge > .1 && s+edge < .05) return vec3(1.,1.,0.);
    return cut(grainOf(ride),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return cut(vec2(way.y/.27,(way.x+time*.4)*1.3),amount*1.1); }
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float line = floor(way.y/.15+drop*31.), luck = dice(vec2(line,3.));
    float wide = held*(.7+drop)*1.1-.7*soft(vec2(past*3.+time*(1.6+.5*luck)+luck*40.,line));
    return abs(fract(way.y/.15+drop*31.)-.5)*2. < wide ? vec2(1.,.9) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, float amount) { return cut(grainOf(ride),amount).xy*vec2(.55,1.); }
`}
