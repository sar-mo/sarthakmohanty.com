import { hearty } from './hearty.js'

/*
 * Cut in wood: a few lines along the wave that swell and narrow. Where it breaks they close up
 * into one white shape, and as it ages each draws out to a point.
 */
export const woodcut = {shader:`
  ${hearty}
  // The narrowest a line may be before it would break up into dots.
  vec3 cut(vec2 q, float amount, float least) {
    if (amount < .04) return vec3(0.);
    q.x += 1.1*(soft(q*vec2(.16,.45))-.5);
    float line = floor(q.x), luck = dice(vec2(line,3.));
    float wide = 1.5*smoothstep(.1,.95,amount)+.75*(soft(vec2(q.y*.5+luck*50.,line*.7))-.55);
    float off = (q.x-line-.5)*2.;
    if (wide < least || abs(off) > wide) return vec3(0.,0.,wide > .3 && off < 0. ? .16 : 0.);
    return vec3(1.,tones(form),0.);
  }
  vec2 grainOf(vec2 ride) { return vec2((shoreline(ride.y)-ride.x)/.4,ride.y); }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec3 front = lip(p,s,edge,amount,.11);
    if (front.z > 0.) return vec3(0.);
    return front.x > 0. ? front : cut(grainOf(ride),spilt(p,s,amount,wave,time),.15);
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return cut(vec2(way.y/.36,(way.x+time*.4)*1.3),amount*1.1,.17); }
  // Tapering tongues, a few to each step.
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float u = way.y/.25+drop*31., line = floor(u), luck = dice(vec2(line,3.)), off = abs(fract(u)-.5)*2.;
    float wide = held*(.75+.4*drop)*(1.05-1.3*max(0.,past)*(.6+luck))-.35*soft(vec2(past*2.2+time*(1.3+.4*luck)+luck*40.,line));
    return off < wide ? vec2(1.,off > wide-.16 ? .5 : 1.) : vec2(0.);
  }
  vec2 foamOnSand(vec2 p, float amount) { return cut(grainOf(ride),amount,.15).xy*vec2(.55,1.); }
`}
