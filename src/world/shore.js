import { flood, height, seaward, shoreline, tide } from './terrain.js'

/*
 * When each wave reaches the beach, and how far up it runs. The shaders draw
 * it and the robot's feet, the leaves and the sounds all ask about it, so it is
 * written twice, once for each side, and the two have to agree.
 *
 * No two waves are alike. Each comes a little early or late, from its own angle,
 * with its own bends and its own size, and the big ones come a few together.
 */
export const period = 6.2
// The strip of beach that remembers things: from far up the sand to the edge of
// the world, along the whole coast. Measured across from the usual waterline.
export const strip = {from:-10.4, to:18, along:48}

const clamp = (v, a, b) => Math.max(a,Math.min(b,v))
const smooth = (a, b, v) => { v = clamp((v-a)/(b-a),0,1); return v*v*(3-2*v) }
const fract = v => v-Math.floor(v)

// A number of its own for each wave. Kept to small sums, so that the graphics
// card, which counts less finely, comes to the same answer.
const draw = (n, k) => { const a = fract(n*k); return fract(a*(a+17.3)*5.7) }
const due = n => n*period+2.6*(draw(n,.6180340)-.5)
const slant = (n, z) => .1*(draw(n,.7548777)-.45)*z+.6*Math.sin(z*.19+6.28*draw(n,.5698403))+.3*Math.sin(z*.43+6.28*draw(n,.3819660))
export const strength = (n, z) => clamp((.55+.27*Math.sin(n*.93+1)+.5*(draw(n,.8191725)-.5))*(1+.3*Math.sin(z*.17+6.28*draw(n,.4142136))+.24*Math.sin(z*.39+6.28*draw(n,.7320508))),.1,1.15)
// How much sooner than the one before it, give or take a whole period.
export const early = (n, z) => slant(n,z)-(due(n)-n*period)
// Seconds from here to the waterline. Far out they keep an even pace; coming in
// they slow down and crowd together.
const travel = s => { s = Math.max(0,s); return .7*s+2.5*(1-Math.exp(-s/5)) }
// Out at sea the crests run nearly straight, and bend to the beach coming in.
const bend = (s, z) => { s = Math.max(0,s); return s/(s+2.5)*(.4*Math.sin(z*.13+s*.09+.5)+.2*Math.sin(z*.33-s*.13+2)-.7*(shoreline(z)+20.6)) }
// How long the water a wave throws up the sand takes to come and go.
const stay = a => 3.9+1.7*a

/* How far up the sand the water has got, at one place along the beach. */
export function wash(z, time) {
  const first = Math.floor(time/period)-1
  let edge = 0
  for (let n = first; n < first+3; n++) {
    const a = strength(n,z), p = (time+slant(n,z)-due(n))/stay(a)
    if (p <= 0 || p >= 1) continue
    // A high tide meets the steeper sand, and the waves run less far up it.
    const far = 2.7*(1-1.4*Math.max(0,flood.value))*a*(1+.2*Math.sin(z*.9+n*2.1)+.12*Math.sin(z*2.3+n*4.7)+.045*Math.sin(z*6.1+n*1.3))
    edge = Math.max(edge,far*(p < .34 ? 1-(1-p/.34)**2 : 1-((p-.34)/.66)**1.7))
  }
  return edge
}
/*
 * The height of the waves at a place, above the resting sea. The same ones all
 * the way in: long and rounded far out, then taller with a steep front, then
 * over they go, and what is left of them runs up the sand.
 */
export function breaker(s, z, time) {
  const at = time+travel(s)+bend(s,z), first = Math.floor(at/period)-1
  const near = smooth(10,2.6,s), gone = smooth(3,.6,s)
  const back = 1.3+.35*near+.5*gone, front = 1.2-.66*near
  let crest = 0
  for (let n = first; n < first+3; n++) {
    const f = at+slant(n,z)-due(n)
    crest += strength(n,z)*Math.exp(-((Math.abs(f)/(f > 0 ? back : front))**1.5))
  }
  const tall = (.32+.3*smooth(11,3.4,s))*(.3+.7*smooth(.2,3.1,s))*smooth(-.7,.4,s)
  return tall*Math.min(1.25,crest)-.09*smooth(2,10,s)
}
/* The wave now going over, counted as it starts to break. */
export function breaking(z, time) {
  const at = time+travel(2.4)+bend(2.4,z)
  let n = Math.floor(at/period)+1
  while (at+slant(n,z) < due(n)) n--
  return {n, force:strength(n,z)}
}
/* Where along the way in the crests are now, going over or about to: `told(s, force)` for each. */
export function crests(z, time, told) {
  const pace = s => travel(s)+bend(s,z), last = pace(3.8), first = Math.floor(time/period)
  for (let n = first; n < first+3; n++) {
    const wait = due(n)-slant(n,z)-time
    if (wait < 0 || wait > last) continue
    let s = wait/1.2
    for (let i = 0; i < 4; i++) s += (wait-pace(s))/1.15
    told(clamp(s,0,3.8),strength(n,z))
  }
}
/* How much water stands over the ground here. Nought on dry sand. */
export function water(x, z, time) {
  const s = seaward(x,z)
  if (s > 0) return Math.max(.02,tide+flood.value+breaker(s,z,time)-height(x,z))
  if (s < -5) return 0
  const over = wash(z,time)+s
  return over > 0 ? .02+.06*smooth(0,1.2,over) : 0
}

