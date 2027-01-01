import { Fn, If, Loop, clamp, dot, exp, float, floor, length, log, max, min, mix, mod, select, sin, smoothstep, sqrt, sub, vec2, vec3, vec4 } from 'three/tsl'
import { dice, soft } from './dice.js'

/*
 * White water, wherever it is: on the sea, on the sand, or down the steps of the stream.
 *
 * It is laid on thick where a wave goes over, and boils in round heads for as long as there is air
 * coming up through it. Then it lies flat and holes open in it. In some places those leave a net,
 * and in most of them only torn pieces. Running back, the water draws it out and parts it lengthways,
 * so that what goes across snaps and what goes along is left. It gets smaller and never fainter.
 * world/strand.js keeps how thick it lies, how much air is still under it, and how far the water has
 * carried it, so a hole that has opened is the same hole until it is gone.
 *
 * What these give is x: how much of this dot it covers, y: how light it is, and z: how much it shades the water.
 * Its edges are hard, but they have to know how wide a dot of the screen is (`wide`, in meters): a thread thinner
 * than that is all there or not at all from one picture to the next, and blinks as the water slides by.
 */
const tones = Fn(([v]) => select(v.greaterThan(.62),1,select(v.greaterThan(.34),.62,.22)),{v:'float',return:'float'})
// How light it is wherever nobody works it out.
const plain = float(.8)

// How near the seam between two holes this is: nought in the middle of one, .7 on a seam
// and more in a knot.
const seam = Fn(([p, blunt]) => {
  const home = floor(p).toVar(), near = float(9).toVar(), sum = float(0).toVar()
  Loop(9,({i}) => {
    const spot = home.add(vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1))).toVar()
    const luck = vec2(dice(spot),dice(spot.add(17))).toVar()
    const d = length(p.sub(spot).sub(.5).sub(luck.sub(.5).mul(.85))).mul(luck.x.mul(.85).add(.6)).toVar()
    near.assign(min(near,d))
    sum.addAssign(exp(blunt.negate().mul(d)))
  })
  return blunt.mul(near).add(log(sum))
},{p:'vec2',blunt:'float',return:'float'})
// The round heads it boils up in, each rising and sinking in its own time. x: how far up the side of
// one this is, nought between them, and y: how much that side is turned to the light.
const boiling = Fn(([p, time]) => {
  const home = floor(p).toVar(), best = vec2(0).toVar()
  Loop(9,({i}) => {
    const spot = home.add(vec2(mod(float(i),3).sub(1),floor(float(i).div(3)).sub(1))).toVar()
    const luck = vec2(dice(spot.add(3)),dice(spot.add(29))).toVar()
    const d = p.sub(spot).sub(.5).sub(luck.sub(.5).mul(.95)).toVar()
    const wide = sin(time.mul(luck.x.mul(2.4).add(1.8)).add(luck.y.mul(40))).mul(.16).add(luck.y.mul(luck.y).mul(.62)).add(.36).toVar()
    const up = wide.mul(wide).sub(dot(d,d)).toVar()
    If(up.greaterThan(best.x),() => { best.assign(vec2(up,dot(d,vec2(-.55,-.83)).div(wide))) })
  })
  return best
},{p:'vec2',time:'float',return:'vec2'})
const threads = Fn(([at, amount, air, form, drawn, time, wide]) => {
  If(amount.lessThan(.03),() => { return vec3(0) })
  // It is stirred about more the longer it lies.
  const p = at.add(vec2(soft(at.mul(1.4)),soft(at.mul(1.4).add(31))).sub(.5).mul(mix(1.1,.4,amount))).toVar()
  // Fresh it is a sheet with hardly a hole in it, and at the last it is a few scraps.
  const worn = smoothstep(.02,.8,amount).oneMinus().add(soft(p.mul(.55).add(4)).sub(.5).mul(.6)).toVar()
  const web = seam(p,5.5).sub(mix(-.12,1.12,worn)).toVar()
  // The threads between the holes tear. Here and there a net is left for a while, and mostly only pieces of one.
  const torn = soft(p.mul(.95).add(70)).mul(.62).add(soft(p.mul(2.7).add(80)).mul(.38)).sub(smoothstep(.55,.75,soft(p.mul(.4).add(60))).mul(.3))
  web.subAssign(smoothstep(.36,.56,torn).mul(smoothstep(.3,.62,worn)).mul(.9))
  // What is only a hair wide is gone.
  web.subAssign(smoothstep(.45,.75,worn).mul(.09))
  // Drawn out, it parts lengthways.
  web.subAssign(smoothstep(.42,.72,soft(vec2(p.x.mul(.4),p.y.mul(2.7)).add(90))).mul(drawn).mul(.5))
  // How much of a dot lies on this side of the edge. Across it the sums above change about so fast.
  const cover = clamp(web.div(wide.mul(3.5).max(.001)).add(.5),0,1).toVar()
  const shade = select(web.greaterThan(-.16),worn.mul(.6).oneMinus().mul(.2),0)
  If(cover.lessThanEqual(0),() => { return vec3(0,0,shade) })
  // Where it is thick the holes have sides to them, and it is painted along the wave in long strokes.
  const side = select(web.lessThan(.1).and(worn.lessThan(.55)),.4,0)
  const stroke = soft(at.mul(vec2(3.4,.8)).add(20)).mul(.65).add(soft(at.mul(vec2(8,2.1)).add(50)).mul(.35)).sub(.5)
  const light = form.sub(.26).sub(side).add(stroke.mul(.75)).toVar()
  const lively = smoothstep(.4,.8,air).mul(smoothstep(.35,.6,amount)).toVar()
  If(lively.greaterThan(0),() => {
    const head = boiling(p.mul(vec2(2.1,1.7)),time).toVar()
    light.addAssign(head.y.mul(.42).mul(smoothstep(0,.08,head.x)).mul(lively))
  })
  return vec3(cover,tones(light),shade)
},{at:'vec2',amount:'float',air:'float',form:'float',drawn:'float',time:'float',wide:'float',return:'vec3'})

// How far it is drawn out: `come` is how far the water here has come up the beach, and `higher` how far it
// has so much further up. What has gone back less than what lies below it is stretched.
export const apart = .3
export const drawnOut = (come, higher) => smoothstep(.12,.6,higher.sub(come).div(apart))

// The front of anything that runs forward is a row of round tongues, some ahead of others. How far
// back from the furthest any of it can be the edge is here, from 0 to 1.
export const tongues = Fn(([u]) => {
  const home = floor(u).toVar(), back = float(1).toVar()
  Loop(3,({i}) => {
    const n = home.add(float(i).sub(1)).toVar()
    const d = u.sub(n).sub(.5).sub(dice(vec2(n,5)).sub(.5).mul(.5)).div(dice(vec2(n,8)).mul(.3).add(.62)).toVar()
    If(d.mul(d).lessThan(1),() => { back.assign(min(back,sqrt(d.mul(d).oneMinus()).mul(dice(vec2(n,2)).mul(.4).add(.6)).oneMinus())) })
  })
  return back
},{u:'float',return:'float'})
// While the wash runs up, its front stands a little out of the sand: a side in the shade and
// a bright top. z is how much of a dot the foam has got to: none where the water is ahead of it.
const lip = Fn(([p, s, edge, amount, wide]) => {
  If(s.greaterThan(.7).or(edge.lessThan(.02)),() => { return vec3(0,0,1) })
  const up = smoothstep(.4,.75,amount).mul(min(1,edge.mul(1.6))).mul(smoothstep(.02,.14,edge)).toVar()
  const back = s.add(edge).sub(tongues(p.y.mul(1.5)).mul(.12).mul(smoothstep(.02,.14,edge))).toVar()
  // How much of this dot lies further back than that.
  const past = far => clamp(back.sub(far).div(wide.max(.001)).add(.5),0,1)
  const begun = past(0).toVar(), rim = begun.mul(past(up.mul(.07).add(.03)).oneMinus()).mul(smoothstep(.05,.2,up))
  return vec3(rim,mix(.1,1,past(up.mul(.035).add(.01))),begun)
},{p:'vec2',s:'float',edge:'float',amount:'float',wide:'float',return:'vec3'})
// Out where the sea is deep a tall crest spills a little and leaves it lying behind.
const spilt = Fn(([p, s, thick, wave, time]) => {
  If(s.lessThan(.8).or(s.greaterThan(9)),() => { return thick })
  const patchy = soft(vec2(p.y.mul(.42),s.mul(.1).add(time.mul(.04)))).toVar()
  const spill = smoothstep(0,.05,wave.y).mul(exp(wave.y.mul(-1.25)))
    .mul(smoothstep(.42,.8,wave.z.mul(.6).add(patchy.mul(.55)))).mul(smoothstep(4,9,s).oneMinus())
    .mul(smoothstep(.8,2,s)).toVar()
  return max(thick,spill.mul(.9))
},{p:'vec2',s:'float',thick:'float',wave:'vec3',time:'float',return:'float'})

// What is about to be left on the sand crumbles where it lies. The rest of the pattern goes with the water,
// and by now that has pulled it into stripes. `over` is how deep the water still is.
const crumbled = (p, amount, over) => amount.mul(sub(1,
  smoothstep(.4,.56,soft(p.mul(5)).mul(.6).add(soft(p.mul(vec2(12,10)).add(40)).mul(.4)))
    .mul(sub(1,smoothstep(.1,.55,over))).mul(sub(1,smoothstep(.3,.7,amount))).mul(.9)))

/* On the sea. p is the place and s how far out that is, edge how far up the sand the water has got, amount
   how thick the foam lies, air how fresh it is, and wave the breaker here (see shore.js). `ride` is the place
   in the water that is here now, which goes up the sand and back with it. `form` is how much light the side of
   the wave gets: little on the front of a breaker, and plenty on top. `drawn` is how far it has been pulled out
   by the water running back, and `wide` how wide a dot of the screen is here. w is how much there really is,
   for where it is too far off to draw. */
export const foamOnSea = Fn(([p, s, edge, amount, air, wave, time, ride, form, drawn, wide]) => {
  const front = lip(p,s,edge,amount,wide).toVar()
  If(front.z.lessThanEqual(0),() => { return vec4(0) })
  const laid = spilt(p,s,crumbled(p,amount,s.add(edge)),wave,time).toVar()
  const behind = threads(ride.mul(vec2(1.35,1.1)),laid,air,form,drawn,time,wide).toVar()
  behind.x.mulAssign(front.z)
  return vec4(max(behind.x,front.x),mix(behind.y,front.y,front.x),behind.z.mul(front.z),laid)
},{p:'vec2',s:'float',edge:'float',amount:'float',air:'float',wave:'vec3',time:'float',ride:'vec2',form:'float',drawn:'float',wide:'float',return:'vec4'})
/* In the stream, where way is along it and across it. */
export const foamOnBrook = Fn(([way, amount, time, wide]) => {
  const at = vec2(way.x.add(time.mul(.4)),way.y).mul(vec2(2.4,3.4))
  return threads(at,amount,.1,plain,0,time,wide.mul(2))
},{way:'vec2',amount:'float',time:'float',wide:'float',return:'vec3'})
/* Down a step of it: a torn sheet, with long holes in it that open as they fall. past is how far below the lip,
   and held how much water comes over it. */
export const foamOverStep = Fn(([way, past, held, drop, time]) => {
  const web = seam(vec2(way.y.mul(4.4).add(drop.mul(31)),past.mul(3.4).add(time.mul(1.7))),7)
    .sub(mix(.98,.22,held.mul(drop.mul(.45).add(.55)))).sub(max(0,past).mul(.5)).toVar()
  return select(web.greaterThan(0),vec2(1,select(web.lessThan(.14),.35,1)),vec2(0))
},{way:'vec2',past:'float',held:'float',drop:'float',time:'float',return:'vec2'})
/* What the last wave left lying on the sand. */
export const foamOnSand = Fn(([p, ride, amount, drawn, wide]) => {
  const white = threads(ride.mul(vec2(1.35,1.1)),crumbled(p,amount,0),0,plain,drawn,0,wide)
  return white.xy.mul(vec2(.55,1))
},{p:'vec2',ride:'vec2',amount:'float',drawn:'float',wide:'float',return:'vec2'})
