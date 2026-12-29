import { hearty } from './hearty.js'

/*
 * Laid on with a broad brush, in a few long strokes along the wave with the water left dark
 * between them. As it ages each stroke is shorter and drier.
 */
export const strokes = {shader:`
  ${hearty}
  // x is whether there is a stroke here, y its luck, and z how near its lower side.
  vec3 coat(vec2 q, float amount, float seed) {
    float row = floor(q.x), u = q.y+dice(vec2(row,seed))*7., cell = floor(u), luck = dice(vec2(cell,row)+seed);
    float full = smoothstep(luck*.55,luck*.55+.45,amount);
    float along = (u-cell-.5)/max(full*.49,.001), across = (q.x-row-.5)*2.;
    // It starts blunt, and the hairs of the brush part toward the end of it.
    float hair = dice(vec2(floor(q.x*5.),cell*7.+row)), thick = (.5+.38*full)*(1.-.45*smoothstep(0.,1.,along));
    return full > .12 && along > -1.+.12*across*across && along < 1.-.7*hair && abs(across) < thick ? vec3(1.,luck,across/thick) : vec3(0.);
  }
  vec3 painted(vec2 q, float amount) {
    if (amount < .04) return vec3(0.);
    q.x += .9*(soft(q*vec2(.14,.9))-.5);
    vec3 top = amount > .5 ? coat(q*vec2(.8,.9)+.4,amount*1.9-.95,40.) : vec3(0.);
    if (top.x > 0.) return vec3(1.,tones(form+.1-(top.z < -.55 ? .4 : 0.)),0.);
    vec3 under = coat(q,amount*1.25,0.);
    if (under.x > 0.) return vec3(1.,tones(form-.25*under.y-(under.z < -.5 ? .3 : 0.)),0.);
    return vec3(0.,0.,.22*smoothstep(.25,.6,amount));
  }
  vec2 lie(vec2 ride) { return vec2((shoreline(ride.y)-ride.x)/.19,ride.y/1.7); }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    // One bold stroke all along the front.
    vec3 front = lip(p,s,edge,amount,.17+.05*dice(vec2(floor(p.y*2.),floor((s+edge)*30.))));
    if (front.z > 0.) return vec3(0.);
    return front.x > 0. ? front : painted(lie(ride),spilt(p,s,amount,wave,time));
  }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return painted(vec2(way.y/.12,(way.x+time*.4)/.8),amount); }
  // Long ones from the top down.
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    vec3 one = coat(vec2(way.y/.17+drop*31.,past*1.3+time*1.1),held*(.75+.6*drop),3.);
    return vec2(one.x,one.z < -.35 ? .3 : one.y > .5 ? 1. : .75);
  }
  vec2 foamOnSand(vec2 p, float amount) { return painted(lie(ride),amount).xy*vec2(.55,1.); }
`}
