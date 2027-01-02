import { Fn, If, Loop, abs, add, atan, clamp, distance, dot, exp, float, floor, fract, length, max, min, mix, mul, select, sin, smoothstep, sub, vec2, vec3, vec4 } from 'three/tsl'
import { radius, sunk } from '../world/rainbow.js'
import { live, see } from './read.js'

const twice = v => v.mul(v)
/* Light between the eye and whatever is behind it. The last pass works out where each line of sight goes
   through the bow, so it also shows in the water, and through his eyes. `lit(a,b)` is a where somebody
   looks out of his own eyes, and b from above. */
export function bowed(slots, {cloudMap, cloudLight, haze, toSun, eyeAt, lit}) {
  const bow = live(slots.bow,'vec4'), bowWay = live(slots.bowWay,'vec3'), bowAt = live(slots.bowAt,'vec3'), bowEnds = live(slots.bowEnds,'vec4')
  // From red at 0 to violet at 1, all about as bright as each other: it is light, not paint.
  // Drops as fine as fog mix it all back together, but for the edges.
  const spectrum = Fn(([t]) => {
    const a = vec3(t).sub(vec3(.1,.43,.8)).div(vec3(.27,.23,.25)).toVar()
    const c = exp(a.negate().mul(a)).add(vec3(.5,0,0).mul(exp(twice(t.sub(1).div(.18)).negate()))).toVar()
    c.assign(mix(c.div(max(c.r,max(c.g,c.b))),vec3(1),.28))
    return mix(c,mix(vec3(1,.8,.66),vec3(.7,.85,1),smoothstep(.1,.9,t)),bow.x.mul(.94))
  },{t:'float',return:'vec3'})
  // At a point of it, measured from the middle: the colour there, and how much of it. drop is
  // any number from 0 to 1, because no two drops catch the light at quite the same place.
  const bowHere = Fn(([q,drop,time]) => {
    const r = length(q).div(radius).toVar(), along = atan(q.y,q.x).toVar(), up = q.y.sub(sunk).toVar()
    const low = sub(1,smoothstep(0,3.4,up)).toVar()
    const t = sub(1.035,r).div(mix(.12,.22,bow.x).mul(add(1,mul(.2,low)))).add(drop.sub(.5).mul(lit(.04,.12))).toVar()
    const much = smoothstep(0,.38,t).mul(sub(1,smoothstep(.6,1.1,t))).toVar()
    // Wherever the sun falls on the most drops it is there first, and stays longest.
    const bright = smoothstep(.34,.64,see(cloudMap,vec2(along.mul(.42).add(time.mul(.005)),r.mul(.5).sub(time.mul(.009)))).r).toVar()
    // Down by the grass the air dries last.
    bright.assign(mix(max(bright,mul(.75,low)),add(.75,mul(.25,bright)),bow.x))
    much.mulAssign(smoothstep(0,.75,bow.y.mul(1.85).sub(sub(1,bright).mul(.8)).sub(sub(1,low).mul(.12)))
      .mul(add(.62,mul(.38,bright))).mul(add(.8,mul(.08,low))).mul(mix(.35,1,smoothstep(-.2,1.3,up))))
    // The soft edge would swallow the red, so that begins a little further in.
    return vec4(spectrum(clamp(t.sub(.14).div(.8),0,1)),much.mul(add(1,mul(.8,exp(twice(along.sub(bow.z).div(.07)).negate())))))
  },{q:'vec2',drop:'float',time:'float',return:'vec4'})
  const bowLay = Fn(([color,c,sunlight]) => {
    const shone = color.mul(mix(vec3(1),c.rgb.mul(.92),mul(.42,c.a))).add(c.rgb.mul(sunlight).mul(.45).mul(c.a)).toVar()
    return mix(shone,mix(color,c.rgb.mul(haze).mul(1.35),mul(.6,c.a)),bow.x)
  },{color:'vec3',c:'vec4',sunlight:'vec3',return:'vec3'})
  const bowOver = Fn(([color_,p,toEye,room,sunlight,time]) => {
    const color = color_.toVar()
    const across = vec3(bowWay.z.negate(),0,bowWay.x).toVar(), off = p.sub(bowAt).toVar()
    // Its colours lie on whatever stands in the end of it.
    const past = abs(dot(off,bowWay)).toVar(), up = off.y.sub(sunk).toVar()
    If(past.lessThan(1.6).and(up.lessThan(3.4)),() => {
      const c = bowHere(vec2(dot(off,across),max(sunk+.3,off.y)),.5,time).toVar()
      c.a.mulAssign(sub(1,smoothstep(.6,1.6,past)).mul(sub(1,smoothstep(1.8,3.4,up))))
      color.assign(mix(color,color.mul(c.rgb).mul(1.4).add(c.rgb.mul(sunlight).mul(.2)),min(1,c.a.mul(.8)).mul(sub(1,bow.x))))
    })
    const facing = dot(toEye,bowWay).toVar()
    const t = dot(off,bowWay).negate().div(select(abs(facing).lessThan(.04),.04,facing)).toVar()
    If(t.lessThan(0).or(t.greaterThan(room)),() => {
      return color
    })
    const q = off.add(toEye.mul(t)).toVar()
    const at = vec2(dot(q,across),q.y).toVar()
    const r = length(at).div(radius).toVar()
    If(r.greaterThan(1.45),() => {
      return color
    })
    const there = smoothstep(.04,.3,abs(facing)).mul(smoothstep(0,.6,t)).mul(mix(cloudLight(bowAt.add(q)).mul(.3).add(.7),1,bow.x)).toVar()
    // Down there it is only seen with the sun behind one. Right before his eyes it is not a
    // bow any more: see bowRound.
    there.mulAssign(lit(smoothstep(.4,5,distance(bowAt.add(q),eyeAt.xyz)).mul(smoothstep(-.2,.15,dot(toEye,toSun))),1))
    // Inside it the drops send back a little light of every colour.
    color.addAssign(sunlight.mul(.035).mul(bow.y).mul(there).mul(smoothstep(.45,.93,r)).mul(sub(1,smoothstep(.93,1,r))))
    // The drops are too fine to see, but for a glint of one colour here and there.
    const row = floor(at.x.div(.055)).toVar(), lane = fract(sin(row.mul(91.7)).mul(4375.85)).toVar()
    const cell = vec2(row,floor(at.y.add(time.mul(add(.4,mul(.25,lane)))).div(.17).add(lane))).toVar()
    const drop = fract(sin(dot(cell,vec2(41.3,289.1))).mul(45758.5453)).toVar()
    const c = bowHere(at,drop,time).toVar()
    c.a.mulAssign(there.mul(add(.62,mul(.32,drop).mul(sub(1,bow.x)))))
    color.assign(bowLay(color,c,sunlight))
    // At its best there is another round it, wider, fainter and the other way about.
    const second = sub(1,sub(1.3,r).div(.15)).toVar()
    const faint = smoothstep(.7,1,bow.y).mul(sub(1,bow.x)).mul(smoothstep(0,.3,second)).mul(sub(1,smoothstep(.7,1,second))).toVar()
    If(faint.greaterThan(.001),() => {
      color.assign(bowLay(color,vec4(spectrum(second),faint.mul(there).mul(.17)),sunlight))
    })
    return color
  },{color_:'vec3',p:'vec3',toEye:'vec3',room:'float',sunlight:'vec3',time:'float',return:'vec3'})
  // Looking out from inside it, the drops close by have its colours in them, all the way
  // round. It leans over whoever is in it, so red is still at the top.
  const bowRound = Fn(([color,eye,ray,room,sunlight,time]) => {
    const inside = sub(1,smoothstep(1.5,3.2,min(distance(eye.xz,bowEnds.xy),distance(eye.xz,bowEnds.zw)))).toVar()
    If(inside.lessThan(.01),() => {
      return color
    })
    // Near ones fall fast and look long, the rest are only a shimmer behind them.
    const lengthwise = bowWay.x.mul(ray.z).sub(bowWay.z.mul(ray.x)).toVar(), much = float(0).toVar(), t = float(0).toVar()
    Loop(2,({i}) => {
      const fine = select(i.equal(0),90,190).toVar()
      const row = floor(atan(ray.z,ray.x).mul(fine)).toVar()
      const lane = fract(sin(row.mul(91.7)).mul(4375.85)).toVar()
      const fall = ray.y.mul(fine).mul(.11).add(time.mul(sub(1.6,mul(.5,float(i)))).mul(add(1,mul(.5,lane)))).add(lane.mul(9)).toVar()
      const drop = fract(sin(dot(vec2(row,floor(fall)),vec2(41.3,289.1))).mul(45758.5453)).toVar()
      const tail = fract(fall).toVar()
      const glint = smoothstep(.55,1,drop).mul(smoothstep(0,.12,tail)).mul(sub(1,tail)).toVar()
      much.addAssign(glint.mul(select(i.equal(0),.42,.34)))
      t.addAssign(drop.sub(.5).mul(.12))
    })
    t.addAssign(sub(.4,ray.y.mul(1.2)))
    // It hangs in veils that drift by, and there is less of it before something close.
    const veil = smoothstep(.34,.64,see(cloudMap,vec2(atan(ray.z,ray.x).mul(.3183).add(time.mul(.012)),ray.y.mul(.35).sub(time.mul(.03)))).r).toVar()
    much.assign(inside.mul(much.mul(add(.35,mul(.65,veil))).add(.08).add(mul(.24,veil))).mul(smoothstep(.6,7,room))
      .mul(smoothstep(-.15,.2,t)).mul(sub(1,smoothstep(.8,1.2,t))).mul(add(.7,mul(.3,lengthwise).mul(lengthwise))))
    return bowLay(color,vec4(spectrum(clamp(t,0,1)),much.mul(1.3).mul(bow.y)),sunlight)
  },{color:'vec3',eye:'vec3',ray:'vec3',room:'float',sunlight:'vec3',time:'float',return:'vec3'})
  // The sun on the fine drops everywhere else: a thin bright veil, in drifts, further off.
  const bowMist = Fn(([color,p,centre,sunlight,time]) => {
    const far = length(p.xz.sub(centre.xz)).toVar()
    const drift = see(cloudMap,p.xz.mul(.03).sub(vec2(time.mul(.012),time.negate().mul(.005)))).r.toVar()
    // The sky is too far off to have any drifts of it in front.
    drift.assign(mix(smoothstep(.3,.68,drift),.45,smoothstep(25,60,far)))
    return mix(color,haze.mul(.7).add(sunlight.mul(.3)),bow.w.mul(add(.03,mul(.17,smoothstep(3,15,far)))).mul(drift))
  },{color:'vec3',p:'vec3',centre:'vec3',sunlight:'vec3',time:'float',return:'vec3'})
  return {bow, bowOver, bowRound, bowMist}
}
