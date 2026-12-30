import { NodeMaterial } from 'three/webgpu'
import { Break, Continue, Fn, If, Loop, abs, add, any, bool, clamp, cos, cross, distance, dot, equal, exp, float, floatBitsToUint, floor, fract, int, length, max, min, mix, mod, mul, normalize, not, positionGeometry, pow, reflect, sRGBTransferOETF, select, sin, smoothstep, sqrt, step, sub, uv, uvec4, vec2, vec3, vec4 } from 'three/tsl'
import { aired, beams } from '../shading/air.js'
import { bowed } from '../shading/bow.js'
import { currents } from '../shading/current.js'
import { dimplesAt } from '../shading/drops.js'
import { heavens } from '../shading/heavens.js'
import { bankAt, dipped, hillAt, saltAt, streamLevelAt } from '../shading/land.js'
import { fetch, live, map, pixel, see } from '../shading/read.js'
import { rippled } from '../shading/sheets.js'
import { skyLight } from '../shading/sky.js'

/*
 * The shaders for what is done to the whole picture. post.js, portrait.js and sight.js say when, and
 * have the numbers these read.
 */
const at = uv()
const pass = (draw, eyesToo) => {
  const [above,within] = (eyesToo ? [false,true] : [false]).map(eyes => {
    const material = new NodeMaterial()
    return Object.assign(material,{fog:false,depthTest:false,depthWrite:false,vertexNode:vec4(positionGeometry.xy,0,1),fragmentNode:draw(eyes)})
  })
  // Twice: for whoever looks down from above there is much that need not be asked. One that is
  // changed over would be built anew each time, so there are two, and `now` is the one to draw with.
  if (eyesToo) Object.assign(above,{now:above,dress:eyes => { above.now = eyes ? within : above }})
  return above
}
// An ordered pattern hides the gaps between samples, and suits the pixels.
const weave = Fn(([p]) => fract(mul(52.9829189,fract(dot(floor(p),vec2(.06711056,.00583715))))),{p:'vec2',return:'float'})
// How far in it is, in metres. From one place, depth is not evenly spread.
const measured = (range, eyeAt, lit) => d => lit(range.x.mul(range.y).div(range.y.sub(d.mul(range.y.sub(range.x)))),range.x.add(d.mul(range.y.sub(range.x))))
const seeing = (eyes, eyeAt) => (a, b) => eyes ? select(eyeAt.w.greaterThan(.5),a,b) : b

/* What gather and compose both know. */
function common(slots, eyes) {
  const sky = skyLight(slots), eyeAt = live(slots.eyeAt,'vec4'), lit = seeing(eyes,eyeAt)
  const image = map(slots.image), depth = map(slots.depth), toWorld = live(slots.toWorld,'mat4'), toScreen = live(slots.toScreen,'mat4')
  const [view,sideways,upward,sunColor,haze] = [slots.view,slots.sideways,slots.upward,slots.sunColor,slots.haze].map(slot => live(slot,'vec3'))
  const texel = live(slots.texel,'vec2'), clock = live(slots.clock,'float'), focus = live(slots.focus,'float'), simple = live(slots.simple,'float')
  const worldAt = Fn(([uv_,d]) => {
    const p = toWorld.mul(vec4(vec3(uv_,d).mul(2).sub(1),1)).toVar()
    return p.xyz.div(p.w)
  },{uv_:'vec2',d:'float',return:'vec3'})
  const toEye = p => lit(normalize(eyeAt.xyz.sub(p)),view)
  const metres = measured(live(slots.range,'vec2'),eyeAt,lit)
  const endless = c => any(equal(floatBitsToUint(c).bitAnd(uvec4(0x7f800000)),uvec4(0x7f800000)))
  // Close to him, the edge of something seen from the side can come out darker than black: a color
  // carried on past where it ends. That leaves a black speck too, or a blue one.
  const broken = c => eyes ? endless(c).or(min(c.r,min(c.g,c.b)).lessThan(-.004)) : endless(c)
  const seen = Fn(([uv_]) => {
    const c = see(image,uv_).toVar()
    If(not(broken(c)),() => c)
    const sum = vec4(0).toVar()
    for (let i = 0; i < 8; i++) {
      const n = see(image,uv_.add(texel.mul(1+(i>>2)*2).mul(vec2(...[[1,0],[-1,0],[0,1],[0,-1]][i%4])))).toVar()
      If(not(broken(n)),() => { sum.addAssign(vec4(n.rgb,1)) })
    }
    return vec4(sum.rgb.div(max(1,sum.a)),1)
  },{uv_:'vec2',return:'vec4'})
  return {...sky, eyeAt, lit, eyes, image, depth, toWorld, toScreen, view, sideways, upward, sunColor, haze, texel, clock, focus, simple, worldAt, toEye, metres, seen}
}

export const gathering = coarse => slots => pass(eyes => {
  const all = common(slots,eyes), {night, lamp, lampAt, lampTo, toSun, cloudMap, skyGap, shadowAt, lampLight, depth, view, sideways, upward, texel, clock, simple, worldAt, toEye, seen, lit} = all
  const beamsAt = eyes && beams(coarse ? 7 : 14,all), steps = coarse ? 6 : 10
  return Fn(() => {
    const bright = vec3(0).toVar()
    for (let i = 0; i < 4; i++) {
      const c = seen(at.add(texel.mul(vec2((i&1)*2-1,(i>>1)*2-1)))).rgb.toVar()
      const peak = max(c.r,max(c.g,c.b)).toVar()
      const floorAt = mix(1.25,.5,night).toVar()
      bright.addAssign(min(c,vec3(5)).mul(smoothstep(floorAt,floorAt.add(.7),peak)).mul(.25))
    }
    const p = worldAt(at,see(depth,at).r).toVar()
    const jitter = weave(pixel).toVar()
    // Walk back toward the viewer, asking at each step if the sun gets in.
    const shaft = float(0).toVar()
    If(simple.lessThan(.99),() => {
      Loop(steps,({i}) => {
        const t = float(i).add(jitter).div(steps).toVar()
        const q = p.add(view.mul(t).mul(11)).toVar()
        const gap = smoothstep(.47,.6,skyGap(q)).toVar()
        shaft.addAssign(gap.mul(shadowAt(q)).mul(sub(1,t.mul(.75))))
      })
    })
    shaft.divAssign(steps)
    // Seen side-on, neighboring rays separate along the one direction that
    // is square to both the sun and the eye.
    const across = normalize(cross(toSun,view)).toVar()
    const ray = dot(p,across).toVar()
    const streak = see(cloudMap,vec2(ray.mul(.085).add(clock.mul(.004)),add(.31,clock.mul(.002)))).r.mul(.6)
      .add(see(cloudMap,vec2(ray.mul(.21).sub(clock.mul(.006)),.77)).r.mul(.4)).toVar()
    // Brightest up where they enter, spent by the time they cross the frame.
    const upstream = toSun.sub(view.mul(dot(toSun,view))).toVar()
    const entry = normalize(vec2(dot(upstream,sideways),dot(upstream,upward))).toVar()
    const fade = smoothstep(-.75,.55,dot(at.sub(.5),entry)).toVar()
    // Thinner over the sea, or it would drown the light on the water.
    fade.mulAssign(sub(1,mul(.7,sub(1,smoothstep(-25,-19.5,p.x)))))
    shaft.assign(add(.12,mul(1.5,smoothstep(.47,.64,streak))).mul(shaft).mul(mul(.1,smoothstep(-25,-19.5,p.x)).add(fade)).mul(sub(1,simple)))
    if (eyes) shaft.assign(beamsAt(p,jitter))
    // The lantern hangs in the damp air too.
    If(lamp.greaterThan(.01),() => {
      const back = toEye(p).toVar()
      const nearest = dot(lampAt.add(lampTo.mul(1.6)).sub(p),back).toVar()
      const beam = float(0).toVar()
      Loop(6,({i}) => {
        const t = nearest.add(float(i).add(jitter).div(6).sub(.5).mul(4)).toVar()
        If(t.greaterThan(0),() => { beam.addAssign(lampLight(p.add(back.mul(t)))) })
      })
      // Against the open sky there is nothing for it to hang in front of. From behind the lamp
      // there is little of it, or dark water would go brown.
      bright.addAssign(vec3(1,.5,.2).mul(beam).mul(select(see(depth,at).r.greaterThan(.9999),.008,lit(mul(.005,clamp(seen(at).a,.06,1)),.055))))
    })
    return vec4(bright,shaft)
  })()
},true)

export const softening = slots => pass(() => {
  const image = map(slots.image), along = live(slots.along,'vec2')
  return Fn(() => {
    // True Gaussian weights: anything else leaves glows with square corners.
    const sum = see(image,at).mul(.227027).toVar()
    sum.addAssign(see(image,at.add(along.mul(1.384615))).add(see(image,at.sub(along.mul(1.384615)))).mul(.316216))
    sum.addAssign(see(image,at.add(along.mul(3.230769))).add(see(image,at.sub(along.mul(3.230769)))).mul(.070270))
    return sum
  })()
})

export const composing = slots => pass(eyes => {
  // The bow and the glare are put in the place of these later on.
  const later = name => ({get value() { return slots[name].value }})
  const all = common(slots,eyes), {night, dusk, dawn, mist, rain, cover, ambient, direct, toSun, shafts, flies, cloudMap, cloudLight, gustAt, eyeAt, lit, image, depth, toScreen, view, sideways, upward, sunColor, haze, texel, clock, focus, worldAt, toEye, metres, seen} = all
  const sky_ = heavens(slots), {zenith, starDice, glimpseAt, skimAt, overheadAt, hazed} = sky_
  const {slopeAt} = rippled(slots), {strokeAt, currentAt} = currents(slots)
  const {bow, bowOver, bowRound, bowMist} = bowed({bow:later('bow'),bowWay:later('bowWay'),bowAt:later('bowAt'),bowEnds:later('bowEnds')},all)
  const airOver = eyes && aired({...all,zenith})
  const glow = map(slots.glow), ownMap = map(slots.ownMap), aroundMap = map(slots.aroundMap), centre = live(slots.centre,'vec3'), glare = live(slots.glare,'vec3')
  const ownScreen = live(slots.ownScreen,'mat4'), aroundScreen = live(slots.aroundScreen,'mat4'), ownLevel = live(slots.ownLevel,'float'), ownHere = live(slots.ownHere,'float'), ownPart = live(slots.ownPart,'vec4')
  const within = eyes ? eyeAt.w.greaterThan(.5) : bool(false)
  // Only the main function has the varyings in WebGPU, so where it is on the page is handed over.
  const mirror = Fn(([p,lie,slope,far,here]) => {
    const back = toEye(p).toVar()
    // Barely moving water, ruffled when a gust goes over it. Far off it is too fine to see.
    const ruffle = add(.012,mul(.09,gustAt(lie))).div(lit(add(1,mul(.02,dot(p.sub(eyeAt.xyz),p.sub(eyeAt.xyz)))),1)).toVar()
    const stir = vec2(see(cloudMap,lie.mul(.19).add(clock.mul(vec2(.006,.003)))).r,see(cloudMap,lie.yx.mul(.19).sub(clock.mul(vec2(.004,.005))).add(.37)).r).sub(.5).toVar()
    const normal = normalize(vec3(stir.x.mul(ruffle).mul(4),1,stir.y.mul(ruffle).mul(4)).sub(vec3(slope.x,0,slope.y).mul(.75))).toVar()
    const ray = reflect(back.negate(),normal).toVar()
    const sky = vec3(0).toVar()
    const fromAbove = () => {
      sky.assign(mix(overheadAt(p.xz.add(normal.xz.mul(3)),haze),haze,.12).mul(mix(.85,1,cloudLight(p))))
      sky.addAssign(sunColor.mul(pow(max(0,dot(ray,normalize(toSun.mul(vec3(1,.8,1))))),40)).mul(mix(.6,1.4,shafts.mul(3))))
    }
    if (eyes) If(within,() => {
      // From above, every line of sight is as steep as the next, and a pond would show one spot
      // of the sky. So the clouds lie on it as on a map.
      // Ground that is only damp shows no more than the color of it.
      const up_ = normalize(vec3(ray.x,abs(ray.y).add(.02),ray.z)).toVar()
      If(far.lessThan(2),() => { sky.assign(skimAt(up_,sunColor)) }).Else(() => { sky.assign(glimpseAt(up_,sunColor,haze,clock)) })
      sky.mulAssign(add(1,mul(.5,night)))
    }).Else(fromAbove)
    else fromAbove()
    // The stars up there are finer than a pixel. These are not, and there are few of them.
    If(night.greaterThan(.4),() => {
      const q = lit(ray.xz.div(ray.y.add(.35)).mul(13),p.xz.sub(centre.xz.mul(.8)).mul(2.6).add(normal.xz.mul(2))).toVar(), cell = floor(q).toVar()
      const luck = starDice(vec3(cell,1)).toVar(), off = length(fract(q).sub(.3).sub(mul(.4,vec2(starDice(vec3(cell,2)),starDice(vec3(cell,3)))))).toVar()
      sky.addAssign(vec3(.7,.82,1).mul(step(.86,luck)).mul(sub(1,smoothstep(.05,.1,off))).mul(add(.5,mul(.5,sin(clock.mul(add(.8,luck)).add(luck.mul(90)))))).mul(night).mul(sub(1,cover)))
    })
    If(night.greaterThan(.05),() => {
      // Fireflies are only points of light, so find them along the ray directly.
      Loop(8,({i}) => {
        const v = flies.element(i).xyz.sub(p).toVar()
        const off = length(v.sub(ray.mul(max(0,dot(v,ray))))).toVar()
        sky.addAssign(vec3(1,.95,.42).mul(1.6).mul(sub(1,smoothstep(.02,.08,off))).add(vec3(.62,.8,.14).mul(.35).mul(exp(off.negate().mul(off).mul(22)))).mul(flies.element(i).w))
      })
    })
    If(bow.y.greaterThan(.002),() => { sky.assign(bowOver(sky,p.add(ray.mul(30)),ray.negate(),30,ambient.mul(.55).add(direct.mul(.6)),clock)) })
    if (eyes) If(within,() => {
      If(ownHere.lessThan(.004),() => vec4(sky,0))
      // Water that stands higher or lower than the one the picture was made for.
      const q = aroundScreen.mul(vec4(p.x,mul(2,ownLevel).sub(p.y),p.z,1)).toVar()
      const there = q.xy.div(q.w).mul(.5).add(.5).toVar(), push = vec2(dot(normal.xz,sideways.xz),dot(normal.xz,normalize(upward.xz.sub(view.xz)))).mul(.11).toVar()
      there.assign(vec2(sub(1,there.x).sub(push.x),there.y.add(push.y)))
      // Ripples and a quick turn reach a little past the edge of that picture, and further on
      // there is only sky. Until then it goes back the way it came: one line of it, drawn out,
      // would hang in the water in stripes.
      const off_ = abs(there.sub(.5)).toVar()
      const stands = see(aroundMap,sub(1,abs(sub(1,abs(there))))).mul(sub(1,smoothstep(.53,.62,max(off_.x,off_.y)))).toVar()
      // Ground says in its alpha how wet it is. It is there all the same.
      const shown = mix(sky,sky.mul(sub(1,min(1,stands.a.mul(1.6)))).add(clamp(stands.rgb,0,4)),ownHere).toVar()
      there.assign(ownPart.xy.add(here.mul(ownPart.zw)))
      there.assign(vec2(sub(1,there.x).sub(push.x),there.y.add(push.y)))
      const him = see(ownMap,clamp(there,vec2(0),vec2(1))).mul(ownHere).mul(sub(1,smoothstep(.1,.25,p.y.sub(ownLevel)))).mul(sub(1,smoothstep(.55,.85,ownLevel.sub(p.y)))).toVar()
      him.a.assign(clamp(him.a,0,1))
      // His glow has no edge, and lies over what is there already.
      return vec4(shown.mul(sub(1,him.a)).add(him.rgb.mul(mix(min(1,him.r.mul(1.4)),1,him.a))),him.a)
    })
    // Whatever stands behind the water comes into it bit by bit. A blade of grass that is
    // only just hit is only just there, so nothing jumps when the wind moves it.
    const sum = vec3(0).toVar()
    const t = float(.1).toVar(), left = float(1).toVar(), rim = select(far.greaterThan(6),.9,select(far.greaterThan(3),3,.2)).toVar(), end = min(far,select(far.greaterThan(6),3.4,5)).toVar()
    const start = toScreen.mul(vec4(p,1)).toVar(), way = toScreen.mul(vec4(ray,0)).toVar()
    Loop(20,({i}) => {
      t.addAssign(add(.07,mul(.021,float(i))))
      // Nothing beyond the end counts, so there is no need to look.
      If(t.greaterThan(end).or(left.lessThan(.04)),() => { Break() })
      const q = start.add(way.mul(t)).toVar()
      const s = q.xyz.div(q.w).mul(.5).add(.5).toVar()
      If(s.x.lessThan(0).or(s.x.greaterThan(1)).or(s.y.greaterThan(1)),() => { Break() })
      // Only count things that are close behind.
      // A blade is a pixel wide. Looking to both sides at once, and never trusting one look
      // alone, makes a soft shape of a hundred of them and not a hundred dots.
      const beside = vec2(texel.x.mul(add(1,mod(float(i),3))),0).toVar(), behind = metres(s.z).sub(vec2(metres(see(depth,s.xy.sub(beside)).r),metres(see(depth,s.xy.add(beside)).r))).toVar()
      const hits = smoothstep(.02,.2,behind).mul(sub(1,smoothstep(.5,.85,behind))).toVar()
      const hit = hits.x.add(hits.y).mul(sub(1,smoothstep(rim,end,t))).mul(.27).toVar()
      If(hit.lessThan(.01),() => { Continue() })
      const seen_ = see(image,s.xy).rgb.mul(.5).add(see(image,s.xy.add(beside)).rgb.add(see(image,s.xy.sub(beside)).rgb).mul(.25)).toVar()
      sum.addAssign(min(seen_,vec3(4)).mul(hit).mul(left))
      left.mulAssign(sub(1,hit))
    })
    const shown = sum.add(sky.mul(left)).toVar()
    // And himself, who is too big and too close to be found that way in one piece.
    If(ownHere.lessThan(.004),() => vec4(shown,0))
    // From the top of the water, which is a little way up from the bottom of it. Two puddles side
    // by side stand at two heights, and he can be in both.
    const top = select(bankAt(p.xz).lessThan(0),streamLevelAt(p.xz),dipped(p.xz,p.y)).toVar()
    const q = ownScreen.mul(vec4(p.add(back.mul(max(0,top.sub(p.y)).div(max(back.y,.2)))),1)).toVar()
    const there = q.xy.div(q.w).mul(.5).add(.5).add(normal.xz.mul(.09)).toVar(), edge = step(vec2(0),there).mul(step(there,vec2(1))).toVar()
    const him = see(ownMap,there).mul(edge.x).mul(edge.y).mul(ownHere).toVar()
    him.a.assign(clamp(him.a,0,1))
    return vec4(mix(shown,him.rgb,him.a),him.a)
  },{p:'vec3',lie:'vec2',slope:'vec2',far:'float',here:'vec2',return:'vec4'})

  return Fn(() => {
    const d = see(depth,at).r.toVar()
    const here = seen(at).toVar()
    const color = here.rgb.toVar()
    const wet = sub(1,clamp(here.a,0,1)).toVar()
    if (eyes) If(within,() => {
      // Of the open sea only the bed counts as being there, and further out not even that.
      const ray = toEye(worldAt(at,d)).negate().toVar()
      color.assign(hazed(color,ray,select(d.lessThan(.99999),metres(d),select(ray.y.lessThan(0),min(118,eyeAt.y.add(1).div(ray.y.negate())),0)),haze,sunColor))
    })
    If(wet.greaterThan(.02),() => {
      const p = worldAt(at,d).toVar()
      // The sea has a sky of its own on it. Toward the mouth the stream hands over to that.
      const runs = bankAt(p.xz).lessThan(.1).toVar()
      // Foam is not a mirror. It is the only thing out there that hides the bed altogether.
      If(runs,() => { wet.mulAssign(sub(1,mul(.85,saltAt(p.xz,clock))).mul(sub(1,smoothstep(.96,.99,wet)))) })
      const slope = slopeAt(p.xz).toVar()
      // His lamp lights up the mud. At night there is more to see on the water than in it.
      color.mulAssign(sub(1,mul(.6,night).mul(smoothstep(.1,.6,wet))))
      // The stream shows things in the strokes it is painted in. A puddle lies still, and is smooth.
      const stroke = select(runs,strokeAt(p.xz,vec2(.52,.085),clock.mul(.6)),vec3(p.xz,.5)).toVar()
      const lie = select(runs,mix(p.xz,stroke.xy,lit(.35,.7)),p.xz).toVar()
      If(runs,() => { slope.addAssign(currentAt(lie)) })
      const dimples = dimplesAt(p.xz,clock,rain.mul(smoothstep(.36,.6,wet))).toVar()
      slope.addAssign(dimples.xy.mul(.75))
      const shown = mirror(p,lie,slope,select(runs,6.4,select(wet.lessThan(.36),1.9,5.4)),at).toVar()
      // Looked at from the side it is all sky, and from straight above one sees the bottom.
      const across = sub(1,clamp(dot(toEye(p),normalize(vec3(slope.x.negate(),1,slope.y.negate()))),0,1)).toVar()
      const much = max(add(.36,mul(.6,pow(across,1.25))),mul(.72,shown.a)).toVar()
      much.assign(mix(much,max(much,.8),night))
      // Seen from high up by day, there is mostly the bottom of it.
      const byDay = () => { much.mulAssign(mix(.72,1,max(night,shown.a))) }
      if (eyes) If(eyeAt.w.lessThan(.5),byDay)
      else byDay()
      color.assign(mix(color,select(runs,shown.rgb.mul(vec3(.8,.98,.95)),shown.rgb),wet.mul(much)))
      // Waves are shaded like any surface: brighter toward the light.
      const facing = dot(slope,normalize(toSun.xz)).negate().toVar()
      color.mulAssign(add(1,wet.mul(clamp(facing.mul(1.5),-.36,.6))))
      color.addAssign(wet.mul(sunColor).mul(pow(max(0,facing),3)).mul(.5))
      If(runs,() => { color.mulAssign(add(1,stroke.z.sub(.5).mul(lit(.1,.2)))) })
      color.addAssign(dimples.z.mul(ambient.mul(.42).add(direct.mul(.2).mul(cloudLight(p)))))
    })
    if (eyes) {
      If(within,() => {
        const peak = max(color.r,max(color.g,color.b)).toVar(), over = max(0,peak.sub(.55)).toVar()
        color.mulAssign(mix(1,add(.55,over.div(add(1,mul(2,over)))).div(max(peak,.55)),sub(1,smoothstep(1,2.2,metres(d)))))
      })
      If(d.lessThan(.99999),() => {
        const p = worldAt(at,d).toVar()
        color.assign(airOver(color,p,toEye(p),distance(p,eyeAt.xyz)))
      })
    }
    // Fog lies in the low places before the sun has got to it. Whatever stands
    // up out of it stays clear, and so does the air around the robot.
    If(dawn.greaterThan(.02),() => {
      const p = worldAt(at,d).toVar()
      const above = max(0,p.y.sub(hillAt(p.xz))).toVar()
      const drift = p.xz.mul(.021).add(vec2(clock.mul(.0042),clock.negate().mul(.0016))).toVar()
      const bank = see(cloudMap,drift).r.mul(.65).add(see(cloudMap,drift.mul(2.7).add(.3)).r.mul(.35)).toVar()
      const thick = add(.07,mul(.44,smoothstep(.4,.68,bank))).mul(exp(above.negate().mul(1.25))).toVar()
      thick.mulAssign(add(.3,mul(.7,smoothstep(1.2,6.5,length(p.xz.sub(centre.xz))))))
      color.assign(mix(color,haze.mul(mix(.86,1.04,cloudLight(p))),thick.mul(dawn)))
    })
    // Rain hangs between things: the further from him, the paler. With the sun out it is
    // hardly there, and what there is of it shines.
    const sunny = rain.mul(sub(1,cover)).mul(sub(1,night)).toVar()
    If(rain.greaterThan(.01),() => {
      const p = worldAt(at,d).toVar()
      const drift = see(cloudMap,p.xz.mul(.035).sub(vec2(clock.mul(.05),clock.negate().mul(.018)))).r.toVar()
      color.assign(mix(color,haze.mul(.96),rain.mul(mix(.35,1,cover)).mul(add(.02,mul(.14,smoothstep(3,14,length(p.xz.sub(centre.xz)))))).mul(add(.55,mul(.9,drift)))))
    })
    If(bow.w.greaterThan(.01),() => { color.assign(bowMist(color,worldAt(at,d),centre,ambient.mul(.55).add(direct.mul(.6)),clock)) })
    If(bow.y.greaterThan(.002),() => {
      const p = worldAt(at,d).toVar()
      color.assign(bowOver(color,p,toEye(p),lit(distance(p,eyeAt.xyz),99),ambient.mul(.55).add(direct.mul(.6)),clock))
      if (eyes) If(within,() => { color.assign(bowRound(color,eyeAt.xyz,toEye(p).negate(),distance(p,eyeAt.xyz),ambient.mul(.55).add(direct.mul(.6)),clock)) })
    })
    const light = see(glow,at).toVar()
    color.addAssign(light.rgb.mul(mix(.55,1.1,night)))
    color.addAssign(sunColor.mul(light.a).mul(shafts).mul(mix(vec3(1),vec3(3.3,2.5,1.45),sunny)))
    color.assign(mix(color,haze.mul(1.5),mist))
    // A touch more contrast and color by day.
    color.assign(mix(vec3(dot(color,vec3(.3,.59,.11))),color,add(1,mul(.1,sub(1,night)))))
    color.assign(max(vec3(0),color.sub(.18).mul(add(1,mul(.1,sub(1,night)))).add(.18)))
    const corner = at.sub(.5).toVar()
    color.mulAssign(sub(1,dot(corner,corner).mul(mix(.12,.5,night))))
    // The glass he looks through, when he shoots: it glows from the rim inwards, and cools.
    If(glare.x.add(glare.y).greaterThan(.004),() => {
      const ring_ = length(corner.mul(vec2(1.7,1.9))).toVar(), lick = see(cloudMap,corner.mul(.5).add(vec2(clock.mul(.05),clock.negate().mul(.13)))).r.sub(.5).toVar()
      const hot = max(glare.x.mul(glare.x),glare.y.mul(.6)).toVar(), rim = smoothstep(sub(1.12,mul(.5,hot)),sub(1.5,mul(.35,hot)),ring_.add(lick.mul(.5))).toVar()
      const ember = mix(vec3(.8,.03,.08),vec3(1.5,.42,.05),rim.mul(add(.35,mul(.65,max(glare.x,glare.z))))).toVar()
      color.assign(mix(color,color.mul(vec3(.5,.22,.12)).add(ember),rim.mul(min(1,hot.mul(1.3))).mul(.85)))
      color.addAssign(vec3(1,.5,.18).mul(glare.z).mul(add(.05,mul(.32,smoothstep(.4,1.4,ring_)))))
    })
    // How far out of focus it is goes along for the lens: by distance from the robot, and toward
    // the rim. Looking out of his own eyes all of it is sharp.
    const out2 = corner.mul(2).toVar()
    const soft = lit(0,max(smoothstep(.62,1.25,length(out2.mul(vec2(.92,1)))),smoothstep(.04,.12,abs(d.sub(focus))).mul(.6))).toVar()
    return vec4(color.add(weave(pixel.add(7)).sub(.5).mul(.004)),soft)
  })()
},true)

export const lensing = coarse => slots => pass(() => {
  const image = map(slots.image), texel = live(slots.texel,'vec2'), simple = live(slots.simple,'float'), reach = coarse ? 4 : 5
  return Fn(() => {
    const looked = see(image,at).toVar()
    const here = looked.rgb.toVar()
    const wide = looked.a.mul(reach).mul(sub(1,simple)).toVar()
    const color = here.toVar()
    If(wide.greaterThanEqual(.6),() => {
      // A small disc covers few pixels, so it needs fewer looks to fill it.
      const taps = select(wide.lessThan(2.5),int(coarse ? 16 : 24),int(coarse ? 36 : 64)).toVar()
      const sum = here.toVar()
      const all = float(1).toVar()
      Loop(taps,({i}) => {
        const r = sqrt(float(i).add(.5).div(float(taps))).toVar(), a = float(i).mul(2.3999632).toVar()
        const next = see(image,at.add(vec2(cos(a),sin(a)).mul(r).mul(wide).mul(texel))).toVar()
        const c = min(next.rgb,vec3(12)).toVar()
        // Something in focus does not spill over what is behind it.
        const weight = smoothstep(r.mul(wide).sub(1),r.mul(wide),next.a.mul(reach).add(.5)).toVar()
        weight.mulAssign(add(1,mul(4,smoothstep(1.1,3.5,max(c.r,max(c.g,c.b))))))
        sum.addAssign(c.mul(weight))
        all.addAssign(weight)
      })
      color.assign(mix(here,sum.div(all),smoothstep(.6,1.4,wide)))
    })
    return vec4(color,1)
  })()
})

/* Straight to the page, so it turns the colours into what a screen wants by itself. */
export const enlarging = slots => pass(() => {
  const image = map(slots.image), [size,screen,slide] = [slots.size,slots.screen,slots.slide].map(slot => live(slot,'vec2'))
  return Fn(() => {
    const grid = size.sub(2).toVar()
    const p = at.mul(grid).add(1).add(slide).toVar()
    const whole = floor(p.add(.5)).toVar()
    p.assign(whole.add(clamp(p.sub(whole).mul(screen).div(grid),-.5,.5)))
    return vec4(sRGBTransferOETF(see(image,p.div(size)).rgb),1)
  })()
})

/* For portrait.js. */
export const developing = flash => slots => pass(() => {
  const image = map(slots.image), night = live(slots.night,'float')
  return Fn(() => {
    const color = max(vec3(0),see(image,at).rgb).mul(mix(1,flash,night)).toVar()
    // Prints come out with a little more to them than the air there had.
    color.assign(max(vec3(0),mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.14).mul(vec3(1.02,1,.96)).sub(.012)).mul(1.07))
    return vec4(sRGBTransferOETF(color),1)
  })()
})

/* For sight.js. */
export const asking = slots => pass(() => {
  const asked = map(slots.asked), depth = map(slots.depth), eyeAt = live(slots.eyeAt,'vec4'), metres = measured(live(slots.range,'vec2'),eyeAt,seeing(true,eyeAt))
  return Fn(() => {
    const here = fetch(asked,pixel.toIVec2()).toVar()
    const between = metres(here.z).sub(metres(see(depth,here.xy).r)).toVar()
    return vec4(here.w.mul(step(abs(between),.05)))
  })()
})
