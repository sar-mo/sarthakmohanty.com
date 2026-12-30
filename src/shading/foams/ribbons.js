import { Fn, If, abs, dot, exp, float, floor, fract, length, max, min, mix, select, sign, smoothstep, sqrt, step, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../dice.js'
import { foamOverStep } from '../foam.js'
import { kept, map, see } from '../read.js'
import { waves } from '../waves.js'
import { beaded, bared, courseMetre, onCourse, onTide, tideMetre, tumbling } from './ontide.js'

/* What it is, stands in world/foams/ribbons.js. First what becomes of a spot. */
export function growRibbons({at, s, z, covered, flow, beaten, grain, swells, now, worse, dt, was, span, fine}) {
  // x: how much there is. y: its age. z: which strand it belongs to, for as long as it lasts.
  const from = at.sub(flow.mul(dt).div(span)), p = vec2(s,z).div(fine).toVar(), small = sqrt(float(fine))
  const here = see(was,from).toVar(), much = here.x.toVar(), age = here.y.add(worse.mul(select(covered,1,1.3)).div(small)).toVar(), strand = here.z.toVar()
  much.mulAssign(exp(dt.negate().mul(select(covered,.06,.2)).div(small)))
  much.assign(max(0,much.sub(worse.mul(.035))))
  const ragged = soft(vec2(p.x.mul(1.4),p.y.mul(1.1)).add(now.mul(.5))).mul(.7).add(soft(vec2(p.x.mul(5),p.y.mul(3)).sub(now.mul(.7))).mul(.3))
  const born = smoothstep(.02,.2,beaten.sub(.1).sub(ragged.mul(.5)))
  // What is already there keeps its strand, unless it is old and thin.
  const fresh = born.mul(exp(dt.mul(-14)).oneMinus()).mul(smoothstep(.1,.6,age.add(much.oneMinus()))).toVar()
  // No strand is straight.
  const swell = floor(now.mul(.16)).mul(swells).toVar(), laid = grain.div(fine).add(soft(vec2(p.y.mul(.7),swell)).mul(.5)).add(soft(vec2(p.y.mul(2.6),swell.add(5))).mul(.16)).toVar()
  strand.assign(select(fresh.greaterThan(.02),mix(strand,laid,max(fresh,step(.3,abs(strand.sub(laid))))),strand))
  much.assign(mix(much,1,fresh))
  age.mulAssign(fresh.oneMinus())
  return vec4(much,min(age,60),strand,select(covered,0,1))
}

// metre is one of them on the picture, sun a metre towards it, and fine how small it all is.
const strandOn = (picture, metre_, fine) => Fn(([q, sun, along]) => {
  const metre = vec2(...metre_), at = q => see(picture,q), here = at(q).toVar()
  If(here.x.lessThan(.04),() => vec3(0))
  const e = metre.mul(.045*fine), y = along.div(fine).toVar()
  const slope = vec2(at(q.add(vec2(e.x,0))).z.sub(at(q.sub(vec2(e.x,0))).z),at(q.add(vec2(0,e.y))).z.sub(at(q.sub(vec2(0,e.y))).z)).div(.09*fine).toVar()
  const steep = length(slope).toVar(), lane = here.z.mul(1.8).toVar(), line = floor(lane).toVar(), off = fract(lane).sub(.5).div(1.8)
  // Across the seam of two waves they do not go on.
  const seam = steep.mul(fine)
  const apart = float(1/1.8).div(max(steep,.15)).toVar(), luck = dice(vec2(line,3)).toVar()
  // A stroke is thickest in the middle and runs out at both ends.
  const ink = soft(vec2(y.mul(.95).add(luck.mul(31)),line.mul(7.3))).mul(.75).add(soft(vec2(y.mul(3.3),line.mul(3.1))).mul(.25)).toVar()
  const left = here.x.mul(1.5).sub(ink).sub(here.y.mul(.03)).toVar()
  const wide = min(apart.mul(.62),luck.mul(.15).mul(luck).add(.03).mul(fine).mul(soft(vec2(y.mul(2.1),line.mul(5.7))).mul(.8).add(.6)).mul(smoothstep(0,.4,left)).add(apart.mul(.62).mul(smoothstep(.25,1.7,here.y.add(ink).sub(.5)).oneMinus()))).toVar()
  If(left.lessThan(.02).or(seam.greaterThan(4)),() => vec3(0))
  const across = off.div(max(steep,.15)).toVar(), lean = sign(dot(slope,sun)).toVar()
  If(abs(across).greaterThan(wide),() => vec3(0,0,step(abs(across.sub(lean.mul(.05*fine))),wide).mul(.28)))
  // The heavy ones have a side in the shade.
  const side = across.mul(lean).div(wide)
  return vec3(1,select(luck.greaterThan(.45).and(wide.greaterThan(.03*fine)).and(side.lessThan(float(-.25).sub(soft(vec2(y.mul(1.7),line.mul(2.9))).mul(.5)))),.5,1),0)
},{q:'vec2', sun:'vec2', along:'float', return:'vec3'})

/* Then what is seen of it. */
export const ribbons = kept(['foamMap','brookFoam','flood','surgeMap','surging'],slots => {
  const foamMap = map(slots.foamMap), {seaward} = waves(slots), onBeach = strandOn(foamMap,tideMetre,1), inStream = strandOn(map(slots.brookFoam),courseMetre,.5)
  return {
    kept:true,
    foamOverStep,
    foamOnSea:Fn(([p, s, edge, amount, wave, time, sunny]) => {
      const q = onTide(s,p.y).toVar()
      If(q.x.greaterThan(.995),() => vec3(0))
      If(beaded(s,edge,p.y),() => vec3(1,1,0))
      const raft = onBeach(q,vec2(sunny.x.negate(),sunny.y),p.y).toVar()
      raft.y.assign(tumbling(raft.y,wave))
      return raft
    },{p:'vec2', s:'float', edge:'float', amount:'float', wave:'vec3', time:'float', sunny:'vec2', return:'vec3'}),
    foamOnSand:Fn(([p, amount]) => {
      const q = onTide(seaward(p),p.y).toVar()
      return bared(foamMap,q).mul(onBeach(q,vec2(-.6,.8),p.y).xy).mul(vec2(.8,1))
    },{p:'vec2', amount:'float', return:'vec2'}),
    foamOnBrook:Fn(([way, amount, time, sunny]) => inStream(onCourse(way),sunny,way.x.add(time.mul(.45))),{way:'vec2', amount:'float', time:'float', sunny:'vec2', return:'vec3'})
  }
})
