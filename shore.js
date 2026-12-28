import { flood, height, seaward, shoreline, tide } from './terrain.js'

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
export const strength = (n, z) => clamp(.66+.24*Math.sin(n*2.4+1)+.2*Math.sin(n*1.7+z*.21)+.2*Math.sin(n*4.1-z*.43),.2,1.15)
// Seconds from here to the waterline. Far out they keep an even pace; coming in
// they slow down and crowd together.
const travel = s => { s = Math.max(0,s); return .7*s+2.5*(1-Math.exp(-s/5)) }
// Out at sea the crests run nearly straight, and bend to the beach coming in.
const bend = (s, z) => { s = Math.max(0,s); return s/(s+6)*(.7*Math.sin(z*.13+s*.09+.5)+.35*Math.sin(z*.33-s*.13+2)-.7*(shoreline(z)+20.6)) }
const phase = (s, z) => slant(z)+travel(s)+bend(s,z)

/* How far up the sand the water has got, at one place along the beach. */
export function wash(z, time) {
  const u = (time+slant(z))/period, n = Math.floor(u), p = (u-n)*period/run
  if (p >= 1) return 0
  // A high tide meets the steeper sand, and the waves run less far up it.
  const far = 2.7*(1-1.4*Math.max(0,flood.value))*strength(n,z)*(1+.2*Math.sin(z*.9+n*2.1)+.12*Math.sin(z*2.3+n*4.7)+.045*Math.sin(z*6.1+n*1.3))
  return far*(p < .34 ? 1-(1-p/.34)**2 : 1-((p-.34)/.66)**1.7)
}
/*
 * The height of the waves at a place, above the resting sea. The same ones all
 * the way in: long and rounded far out, then taller with a steep front, then
 * over they go, and what is left of them runs up the sand.
 */
export function breaker(s, z, time) {
  const u = (time+phase(s,z))/period, n = Math.floor(u), f = (u-n)*period
  const near = smooth(10,2.6,s), gone = smooth(3,.6,s)
  const back = 1.3+.35*near+.5*gone, front = 1.2-.66*near
  const crest = strength(n,z)*Math.exp(-((f/back)**1.5))+strength(n+1,z)*Math.exp(-(((period-f)/front)**1.5))
  const tall = (.32+.3*smooth(11,3.4,s))*(.3+.7*smooth(.2,3.1,s))*smooth(-.7,.4,s)
  return tall*crest-.09*smooth(2,10,s)
}
/* The wave now going over, counted as it starts to break. */
export function breaking(z, time) {
  const n = Math.floor((time+phase(2.4,z))/period)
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
  float strengthOf(float n, float z) { return clamp(.66+.24*sin(n*2.4+1.)+.2*sin(n*1.7+z*.21)+.2*sin(n*4.1-z*.43),.2,1.15); }
  float phaseAt(float s, float z) {
    s = max(0.,s);
    return slant(z)+.7*s+2.5*(1.-exp(-s/5.))+s/(s+6.)*(.7*sin(z*.13+s*.09+.5)+.35*sin(z*.33-s*.13+2.)-.7*(shoreline(z)+20.6));
  }
  float washAt(float z, float t) {
    float u = (t+slant(z))/${period}, n = floor(u), p = (u-n)*${(period/run).toFixed(5)};
    if (p >= 1.) return 0.;
    float far = 2.7*(1.-1.4*max(0.,flood))*strengthOf(n,z)*(1.+.2*sin(z*.9+n*2.1)+.12*sin(z*2.3+n*4.7)+.045*sin(z*6.1+n*1.3));
    return far*(p < .34 ? 1.-(1.-p/.34)*(1.-p/.34) : 1.-pow((p-.34)/.66,1.7));
  }
  // x: height, y: seconds since the crest went by, z: how big it is.
  vec3 breakerAt(float s, float z, float t) {
    float u = (t+phaseAt(s,z))/${period}, n = floor(u), f = (u-n)*${period};
    float near = 1.-smoothstep(2.6,10.,s), gone = 1.-smoothstep(.6,3.,s);
    float a = strengthOf(n,z), b = strengthOf(n+1.,z);
    float crest = a*exp(-pow(f/(1.3+.35*near+.5*gone),1.5))+b*exp(-pow((${period}-f)/(1.2-.66*near),1.5));
    float tall = (.32+.3*(1.-smoothstep(3.4,11.,s)))*(.3+.7*smoothstep(.2,3.1,s))*smoothstep(-.7,.4,s);
    return vec3(tall*crest-.09*smoothstep(2.,10.,s),f,a);
  }
`
