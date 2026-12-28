import { flood, height, seaward, tide } from './terrain.js'

/*
 * When each wave reaches the beach, and how far up it runs. The shaders draw
 * it and the robot's feet, the leaves and the sounds all ask about it, so it is
 * written twice, once for each side, and the two have to agree.
 */
export const period = 6.2
const run = 5.3

const clamp = (v, a, b) => Math.max(a,Math.min(b,v))
const smooth = (a, b, v) => { v = clamp((v-a)/(b-a),0,1); return v*v*(3-2*v) }

// A wave comes in at a slant, and is not quite straight.
export const slant = z => .55*Math.sin(z*.19+1.3)+.3*Math.sin(z*.47+.4)+.045*z
// No two are the same size, or the same all the way along.
export const strength = (n, z) => clamp(.66+.24*Math.sin(n*2.4+1)+.2*Math.sin(n*1.7+z*.21),.25,1.1)
// Seconds from here to the waterline. They slow down as it gets shallow.
const travel = s => 2.5*(Math.sqrt(Math.max(0,s)+.35)-.5916)

/* How far up the sand the water has got, at one place along the beach. */
export function wash(z, time) {
  const u = (time+slant(z))/period, n = Math.floor(u), p = (u-n)*period/run
  if (p >= 1) return 0
  // A high tide meets the steeper sand, and the waves run less far up it.
  const far = 2.7*(1-1.4*Math.max(0,flood.value))*strength(n,z)*(1+.2*Math.sin(z*.9+n*2.1)+.12*Math.sin(z*2.3+n*4.7)+.045*Math.sin(z*6.1+n*1.3))
  return far*(p < .34 ? 1-(1-p/.34)**2 : 1-((p-.34)/.66)**1.7)
}
/* The height of the breakers at a place, above the resting sea. */
export function breaker(s, z, time) {
  const u = (time+slant(z)+travel(s))/period, n = Math.floor(u), f = (u-n)*period
  const lead = 3.4+5*smooth(5,1.4,s)
  const crest = strength(n,z)*Math.exp(-f*1.15)+strength(n+1,z)*Math.exp(-(period-f)*lead)
  return .5*crest*smooth(15,3.2,s)*(.22+.78*smooth(-.2,2.3,s))
}
/* The wave now going over, counted as it starts to break. */
export function breaking(z, time) {
  const n = Math.floor((time+slant(z)+travel(2.4))/period)
  return {n, force:strength(n,z)}
}
/* How much water stands over the ground here. Nought on dry sand. */
export function water(x, z, time) {
  const s = seaward(x,z)
  if (s < -5 || s > 0) return s > 0 ? Math.max(.02,tide+flood.value+breaker(s,z,time)-height(x,z)) : 0
  const over = wash(z,time)+s
  return over > 0 ? .02+.06*smooth(0,1.2,over) : 0
}

export const shoreShader = `
  float slant(float z) { return .55*sin(z*.19+1.3)+.3*sin(z*.47+.4)+.045*z; }
  float strengthOf(float n, float z) { return clamp(.66+.24*sin(n*2.4+1.)+.2*sin(n*1.7+z*.21),.25,1.1); }
  float travel(float s) { return 2.5*(sqrt(max(0.,s)+.35)-.5916); }
  float washAt(float z, float t) {
    float u = (t+slant(z))/${period}, n = floor(u), p = (u-n)*${(period/run).toFixed(5)};
    if (p >= 1.) return 0.;
    float far = 2.7*(1.-1.4*max(0.,flood))*strengthOf(n,z)*(1.+.2*sin(z*.9+n*2.1)+.12*sin(z*2.3+n*4.7)+.045*sin(z*6.1+n*1.3));
    return far*(p < .34 ? 1.-(1.-p/.34)*(1.-p/.34) : 1.-pow((p-.34)/.66,1.7));
  }
  // x: height, y: seconds since the crest went by, z: how big it is.
  vec3 breakerAt(float s, float z, float t) {
    float u = (t+slant(z)+travel(s))/${period}, n = floor(u), f = (u-n)*${period};
    float lead = 3.4+5.*(1.-smoothstep(1.4,5.,s));
    float a = strengthOf(n,z), b = strengthOf(n+1.,z);
    float rear = a*exp(-f*1.15), front = b*exp(-(${period}-f)*lead);
    return vec3(.5*(rear+front)*(1.-smoothstep(3.2,15.,s))*(.22+.78*smoothstep(-.2,2.3,s)),f,a);
  }
`
