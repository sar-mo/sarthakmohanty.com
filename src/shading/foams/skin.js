import { Fn, If, Loop, abs, clamp, exp, exp2, float, floor, fract, fwidth, length, log2, max, min, mix, mod, select, smoothstep, sqrt, step, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from '../dice.js'
import { foamOverStep } from '../foam.js'
import { kept, map, see } from '../read.js'
import { waves } from '../waves.js'
import { beaded, bared, courseMetre, onCourse, onTide, tideMetre, tumbling } from './ontide.js'

/* What it is, stands in world/foams/skin.js. First what becomes of a spot. */
export function growSkin({at, s, z, covered, flow, beaten, grain, swells, now, worse, dt, pop, was, cell, span, grid, fine}) {
  // It keeps its place along the coast, so that its bubbles can be told apart by it.
  flow.y.mulAssign(1-swells)
  // x: the skin. y: its age. z: how far out it was laid, for as long as it lasts.
  const from = at.sub(flow.mul(dt).div(span)).toVar(), p = vec2(s,z).div(fine).toVar(), skinAt = q => see(was,q).x
  const here = see(was,from).toVar(), skin = here.x.toVar(), age = here.y.add(worse.mul(select(covered,1,1.5)).div(sqrt(float(fine)))).toVar()
  const beside = skinAt(from.add(vec2(cell.x,0))).add(skinAt(from.sub(vec2(cell.x,0)))).add(skinAt(from.add(vec2(0,cell.y)))).add(skinAt(from.sub(vec2(0,cell.y)))).toVar()
  // Where a lot of it lies together it tears, and what is left alone holds on. So a sheet
  // opens into a net, the net into threads, and the threads into drops.
  const uneven = soft(p.mul(1.6).add(now.mul(.03))).sub(.5).toVar(), big = soft(p.mul(.7).add(17)).toVar(), reach = big.mul(.15).mul(big).add(.07).mul(fine), about = float(0).toVar()
  const around = vec2(reach).div(span).toVar()
  for (const way of [[1,0],[.5,.87],[-.5,.87]]) { const by = vec2(...way).mul(around).toVar(); about.addAssign(skinAt(from.add(by)).add(skinAt(from.sub(by)))) }
  const worn = mix(.16,.54,smoothstep(.1,1.1,age)).add(smoothstep(4,13,age.add(uneven.mul(4))).mul(.24)).add(about.div(6).sub(.5).mul(.62).mul(smoothstep(.2,1,age))).add(soft(vec2(here.z,p.y).mul(3)).sub(.5).mul(.2)).toVar()
  skin.addAssign(dt.mul(9.6).mul(skin).mul(skin.oneMinus()).mul(skin.sub(worn)).add(min(.2,dt.mul(.0042*fine*fine/(grid*grid))).mul(beside.sub(skin.mul(4)))))
  // A bubble goes here and there.
  If(pop.greaterThan(0),() => {
    const q = p.mul(3.6).add(pop.mul(vec2(.37,.73))).toVar(), home = floor(q).toVar(), luck = dice(home.add(pop.mul(.31))).toVar()
    If(luck.lessThan(smoothstep(.2,1,age).mul(.16)),() => {
      const spot = home.add(.25).add(vec2(dice(home.add(pop)),dice(home.sub(pop))).mul(.5))
      skin.mulAssign(smoothstep(.1,luck.mul(1.1).add(.28),length(q.sub(spot).mul(vec2(1.2,.85)))))
    })
  })
  skin.subAssign(dt.mul(.015))
  const ragged = soft(vec2(p.x.mul(2.6),p.y.mul(1.5)).add(now.mul(.7))).mul(.62).add(soft(vec2(p.x.mul(6),p.y.mul(4)).sub(now.mul(.9))).mul(.38))
  const born = smoothstep(.02,.16,beaten.sub(.12).sub(ragged.mul(.62))).toVar()
  skin.assign(mix(skin,1,born.mul(exp(dt.mul(-16)).oneMinus())))
  // Clear water forgets, but not right beside the foam.
  const taken = born.mul(exp(dt.mul(-9)).oneMinus()).toVar(), laid = select(here.x.add(about).lessThan(.05),min(1,dt.mul(3)),taken.mul(step(.8,age))).toVar()
  age.mulAssign(taken.oneMinus())
  return vec4(clamp(skin,0,1),min(age,60),mix(here.z,grain.div(fine),laid),select(covered,0,1))
}

// How far to the nearest bubble, in bubbles. Some count for more than others.
const bubble = Fn(([p]) => {
  const home = floor(p).toVar(), at = p.sub(home).toVar(), near = float(9).toVar()
  Loop(9,({i}) => {
    const c = vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1)).toVar(), luck = dice(home.add(c)).toVar()
    near.assign(min(near,length(at.sub(c).sub(.5).sub(vec2(luck,dice(home.add(c).add(17))).sub(.5).mul(.75))).mul(fract(luck.mul(7)).mul(.7).add(.75))))
  })
  return near
},{p:'vec2', return:'float'})
// The same with the bubbles as many times as close as they need to be to stay round. Where
// it goes from one number to the next, the ones melt into the others.
const bubbles = Fn(([m, pulled, size]) => {
  const home = floor(pulled).toVar(), next = smoothstep(.3,.7,pulled.sub(home)).toVar(), near = float(0).toVar()
  If(next.lessThan(1),() => { near.addAssign(next.oneMinus().mul(bubble(vec2(m.x.mul(exp2(home)),m.y).mul(size).add(size)))) })
  If(next.greaterThan(0),() => { near.addAssign(next.mul(bubble(vec2(m.x.mul(exp2(home.add(1))),m.y).mul(size).add(size)))) })
  return near
},{m:'vec2', pulled:'float', size:'float', return:'float'})

// Flat, and paler or darker by the side the light is on. metre is one on the picture, sun
// one towards it, along how far along the coast this is, and out which way the sea is.
const skinOn = (picture, metre_, fine, out) => Fn(([q, sun, along]) => {
  const metre = vec2(...metre_), at = q => see(picture,q)
  // What would be only a pixel or two across is left out, or it would twinkle.
  const dots = fwidth(along).div(fine).toVar(), near = smoothstep(.12,.24,dots.mul(8)).oneMinus().toVar(), wavy = smoothstep(.12,.3,dots.mul(4.6)).oneMinus().toVar()
  const by = sun.mul(metre).mul(.12*fine).toVar(), side = vec2(metre.x.mul(.1*fine),0)
  const here = at(q).toVar(), toward = at(q.add(by)).toVar(), away = at(q.sub(by)).toVar(), seaward = at(q.add(side)).toVar(), landward = at(q.sub(side)).toVar()
  const ahead = seaward.x, deep = toward.x.add(away.x).add(ahead).add(landward.x).mul(.25).toVar()
  // Along its front the water is held up a little, and looks darker for it.
  const bare = vec3(0,0,max(step(.5,ahead).mul(.42*out),step(.5,toward.x).mul(.24))).toVar()
  // No crumbs.
  If(deep.lessThan(.3).or(here.x.add(deep).lessThan(.6)),() => bare)
  const apart = abs(seaward.z.sub(landward.z)).toVar()
  // Where the water has pulled it long, there are more bubbles instead of longer ones.
  const pulled = (out > 0 ? clamp(log2(max(.01,apart.div(.2))).negate(),-2,4) : float(0)).toVar(), m = vec2(here.z,along.div(fine)).toVar()
  // Two waves meet here, and what they brought does not fit together.
  const whole = step(apart,.9).mul(step(abs(toward.z.sub(away.z)),.9)).toVar()
  const film = here.x.mul(.4).add(deep.mul(.6)).add(whole.mul(mix(.22,.5,wavy)).mul(smoothstep(.25,.6,deep)).mul(float(.46).sub(bubbles(m,pulled,4.6))))
  If(film.lessThan(.5),() => bare)
  const hole = smoothstep(.55,1,deep).oneMinus().mul(.5).add(smoothstep(1,5,here.y).mul(.27)).toVar()
  If(whole.mul(near).greaterThan(.1).and(deep.greaterThan(.45)),() => {
    If(bubbles(m,pulled,8).lessThan(hole.mul(near)),() => vec3(0,0,.12))
  })
  const thin = soft(m.mul(vec2(1.6,1.1)).add(5)).add(smoothstep(1,6,here.y).mul(.12)).add(toward.x.sub(away.x).mul(.55))
  return vec3(1,select(thin.greaterThan(.62),.6,1),0)
},{q:'vec2', sun:'vec2', along:'float', return:'vec3'})

/* Then what is seen of it. */
export const skin = kept(['foamMap','brookFoam','flood','surgeMap','surging'],slots => {
  const foamMap = map(slots.foamMap), {seaward} = waves(slots), onBeach = skinOn(foamMap,tideMetre,1,1), inStream = skinOn(map(slots.brookFoam),courseMetre,.5,0)
  return {
    kept:true,
    foamOverStep,
    // Out to sea is west, the other way round from x.
    foamOnSea:Fn(([p, s, edge, amount, wave, time, sunny]) => {
      const q = onTide(s,p.y).toVar()
      If(q.x.greaterThan(.995),() => vec3(0))
      const raft = onBeach(q,vec2(sunny.x.negate(),sunny.y),p.y).toVar()
      raft.y.assign(tumbling(raft.y,wave))
      // The water's own edge, where it holds itself up in a bead.
      If(beaded(s,edge,p.y),() => { raft.assign(vec3(1,1,0)) })
      return raft
    },{p:'vec2', s:'float', edge:'float', amount:'float', wave:'vec3', time:'float', sunny:'vec2', return:'vec3'}),
    foamOnSand:Fn(([p, amount]) => {
      const q = onTide(seaward(p),p.y).toVar()
      return bared(foamMap,q).mul(onBeach(q,vec2(-.6,.8),p.y).xy).mul(vec2(.8,1))
    },{p:'vec2', amount:'float', return:'vec2'}),
    foamOnBrook:Fn(([way, amount, time, sunny]) => inStream(onCourse(way),sunny,way.x.add(time.mul(.45))),{way:'vec2', amount:'float', time:'float', sunny:'vec2', return:'vec3'})
  }
})
