import { NodeMaterial } from 'three/webgpu'
import { Discard, Fn, If, Loop, abs, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, clamp, cos, dot, exp, float, floor, fwidth, length, mat2, max, min, mix, normalize, positionGeometry, pow, reflect, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { field } from '../drawing/stencil.js'
import { dimplesAt } from '../shading/drops.js'
import { dice } from '../shading/foam.js'
import { flat, fogging } from '../shading/fog.js'
import { froth as foamOf } from '../shading/froth.js'
import { heavens } from '../shading/heavens.js'
import { bankAt, shoreline } from '../shading/land.js'
import { inStrip, onStrip } from '../shading/marks.js'
import { swelling } from '../shading/ocean.js'
import { live, map, see } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { waves } from '../shading/waves.js'
import { foam } from './foam.js'
import { tide } from './terrain.js'

/* The look of the sea, for sea.js. */
export function brineMaterial(options, slots, scene, strip) {
  const {night, dusk, dawn, shafts, rain, ambient, direct, toSun, cloudMap, shadowAt, cloudLight, gustAt, flyLight, lampLight, fireLight} = skyLight(slots)
  const {flood, seaward, washAt, wavesAt, surgeAt, surgeSlope} = waves(slots), {chopAt, swellAt, strayAt, steepIn, steepAt} = swelling(slots), {skimAt} = heavens(slots)
  const {fogColor, fogDepth, fogged} = fogging(scene), seaTime = live(slots.seaTime,'float'), shoreMap = map(slots.shoreMap), printMap = map(slots.printMap)
  const spot = varyingProperty('vec2','spot'), at = varyingProperty('vec3','at'), deep = varyingProperty('float','deep'), stray = varyingProperty('vec3','stray')
  const sunny = normalize(toSun.xz.add(.001))
  const material = new NodeMaterial()
  Object.assign(material,options,field,{fog:false})
  material.vertexNode = Fn(() => {
    const bed = attribute('bed','float'), fresh = attribute('fresh','float')
    const p = positionGeometry.xz.toVar(), s = seaward(p).toVar(), open = chopAt(s).toVar()
    stray.assign(strayAt(p,s,seaTime))
    const swell = swellAt(p.add(stray.xy.mul(3.5))).mul(open).toVar(), wave = wavesAt(s,p,seaTime).toVar(), surge = surgeAt(p).toVar()
    const film = smoothstep(0,1.2,washAt(p.y,seaTime).add(surge.y).add(s)).mul(.055).add(.025)
    // Over the stream it runs on top of what is there already.
    const y = max(flood.add(tide).add(wave.x).add(swell.x.mul(.62)).add(surge.x.mul(smoothstep(0,.8,s))),max(bed,fresh).add(film)).toVar()
    spot.assign(p)
    deep.assign(y.sub(mix(max(bed,fresh),bed,smoothstep(.2,2.4,s))))
    // Crests lean the way they are going.
    const lean = max(0,wave.x).toVar()
    p.x.addAssign(lean.mul(lean.mul(.75).mul(smoothstep(3,7,s).oneMinus()).mul(smoothstep(1.2,3,s)).add(.3)).mul(smoothstep(0,1.2,s)))
    p.addAssign(swell.yz.mul(.6))
    at.assign(vec3(p.x,y,p.y))
    const seen = cameraViewMatrix.mul(vec4(at,1)).toVar()
    fogDepth.assign(seen.z.negate())
    return cameraProjectionMatrix.mul(seen)
  })()
  // How the small ripples lie: the same sea again, a fraction of the size,
  // twice over and drifting apart so that it never sits still.
  const rippleAt = Fn(([spot]) => {
    // Longer across than they are deep, so what they throw back is a dash.
    const p = vec2(spot.x.mul(.55),spot.y).toVar()
    const a = p.mul(.47).add(vec2(seaTime.mul(.045),seaTime.mul(.02))), b = mat2(vec2(.6,.8),vec2(-.8,.6)).mul(p).mul(.31).sub(vec2(seaTime.mul(.027),seaTime.mul(-.038)))
    return steepIn(a).xy.mul(.47*.07).add(mat2(vec2(.6,-.8),vec2(.8,.6)).mul(steepIn(b).xy).mul(.31*.1))
  },{p:'vec2',return:'vec2'})
  // wavesAt here, .09 further out and .2 further along, which says how steep it is. Whatever is
  // the same for all three is worked out once: that is a tenth of the picture from his eyes.
  const {drawn, dueAt, surging, surgeMap} = waves(slots), turn = 6.28
  const crestsRound = (s, p, crest, beside) => {
    const z = vec2(p.y,p.y.add(.2)).toVar(), o = max(0,vec2(s,s.add(.09))).toVar()
    const bends = (o, z) => o.div(o.add(2.5)).mul(sin(z.mul(.13).add(o.mul(.09)).add(.5)).mul(.4).add(sin(z.mul(.33).sub(o.mul(.13)).add(2)).mul(.2)).sub(shoreline(z).add(20.6).mul(.7)))
    const runs = o => seaTime.add(o.mul(.7)).add(exp(o.negate().div(5)).oneMinus().mul(2.5))
    const come = vec3(runs(o.x).add(bends(o.x,z.x)),runs(o.y).add(bends(o.y,z.x)),runs(o.x).add(bends(o.x,z.y))).toVar()
    const away = vec2(s,s.add(.09)).toVar(), near = smoothstep(2.6,10,away).oneMinus().toVar(), gone = smoothstep(.6,3,away).oneMinus()
    const back = near.mul(.35).add(1.3).add(gone.mul(.5)).toVar(), front = near.mul(-.66).add(1.2).toVar()
    const first = floor(come.x.div(6.2)).sub(1).toVar(), high = vec3(0).toVar(), last = vec2(99,0).toVar()
    Loop(3,({i}) => {
      const n = first.add(float(i)).toVar()
      const big = clamp(sin(n.mul(.93).add(1)).mul(.27).add(.55).add(drawn(n,.8191725).sub(.5).mul(.5)).mul(sin(z.mul(.17).add(drawn(n,.4142136).mul(turn))).mul(.3).add(1).add(sin(z.mul(.39).add(drawn(n,.7320508).mul(turn))).mul(.24))),.1,1.15).toVar()
      const lag = drawn(n,.7548777).sub(.45).mul(.1).mul(z).add(sin(z.mul(.19).add(drawn(n,.5698403).mul(turn))).mul(.6)).add(sin(z.mul(.43).add(drawn(n,.381966).mul(turn))).mul(.3)).sub(dueAt(n)).toVar()
      const f = come.add(lag.xxy).toVar()
      high.addAssign(big.xxy.mul(exp(pow(abs(f).div(mix(front.xyx,back.xyx,step(0,f))),vec3(1.5)).negate())))
      If(f.x.greaterThan(0).and(f.x.lessThan(last.x)),() => { last.assign(vec2(f.x,big.x)) })
    })
    const tall = smoothstep(3.4,11,away).oneMinus().mul(.3).add(.32).mul(smoothstep(.2,3.1,away).mul(.7).add(.3)).mul(smoothstep(-.7,.4,away)).toVar()
    high.assign(tall.xyx.mul(min(1.25,high)).sub(smoothstep(2,10,away).mul(.09).xyx))
    crest.assign(vec3(high.x,last))
    If(surging.greaterThan(.5),() => {
      const left = p => see(surgeMap,clamp(p.sub(vec2(-39,-30)).div(vec2(26,60)),0,1)).w.oneMinus()
      crest.xz.mulAssign(left(p))
      high.yz.mulAssign(vec2(left(p.sub(vec2(.09,0))),left(p.add(vec2(0,.2)))))
    })
    beside.assign(high.yz)
  }
  const water = (eyes, {foamSpot, foamOnSea, hearty}) => Fn(() => {
    const s = seaward(spot).toVar(), view = vec3(.2723,.5083,.8170).toVar()
    If(flat.not(),() => { view.assign(normalize(cameraPosition.sub(at))) })
    const edge = washAt(spot.y,seaTime).add(surgeAt(spot).y).toVar()
    Discard(s.add(edge).lessThan(0))
    const open = chopAt(s).toVar()
    // Painted in short strokes that lie along the waves. Each is one colour,
    // the way each blade of grass is.
    const lay = vec2(spot.x.add(sin(spot.y.mul(.5)).mul(.25)),spot.y).div(vec2(.15,.62)).toVar(), row = floor(lay.x).toVar(), slip = dice(vec2(row,3)).mul(7).toVar()
    lay.y.addAssign(slip)
    const cell = floor(lay).toVar(), luck = dice(cell).toVar()
    const middle = vec2(row.add(.5).mul(.15).sub(sin(spot.y.mul(.5)).mul(.25)),cell.y.add(.5).sub(slip).mul(.62))
    const stroke = mix(spot,middle,.45).toVar()

    // Slope and foam of the whole surface, open sea and breakers together.
    const slope = vec2(0).toVar()
    If(open.greaterThan(.004),() => { slope.assign(steepAt(stroke.add(stray.xy.mul(3.5))).xy.mul(.62).mul(open)) })
    // The front of a breaker bends across the strokes, and so do the edges of
    // a gap shot in one. Read at the stroke they would come out as steps.
    const by = mix(stroke,spot,.8).toVar(), off = seaward(by).toVar(), crest = vec3(0).toVar(), beside = vec2(0).toVar()
    crestsRound(off,by,crest,beside)
    const here = crest.x
    // The big waves alone: how high here, and how steep toward the beach.
    const roller = vec2(here,here.sub(beside.x).div(.09)).toVar()
    slope.x.addAssign(roller.y)
    slope.y.addAssign(beside.y.sub(here).div(.2))
    // A wave from a shot is as solid as the rest, whichever way it is going.
    // Its near side is the one we see in shade.
    const pushed = surgeSlope(by).mul(smoothstep(0,.8,off)).toVar(), raised = surgeAt(by).x.toVar()
    slope.addAssign(pushed)
    roller.addAssign(vec2(raised,dot(pushed,vec2(.55,.83))))

    const q = onStrip(spot).toVar(), within = inStrip(q).toVar(), memory = vec4(0).toVar()
    If(within,() => {
      memory.assign(see(shoreMap,q))
      const across = vec2(.0625/(strip.to-strip.from),0), along = vec2(0,.0625/(strip.along*2)), high = to => see(shoreMap,to).x
      slope.addAssign(vec2(high(q.sub(across)).sub(high(q.add(across))),high(q.add(along)).sub(high(q.sub(along)))).mul(2).div(.125))
    })
    // A gust darkens the water and roughens it as it crosses.
    const squall = gustAt(spot).toVar()
    slope.addAssign(vec2(sin(spot.x.mul(7).add(seaTime.mul(5)).add(luck.mul(6))),cos(spot.y.mul(5).sub(seaTime.mul(4)).add(luck.mul(5)))).mul(squall.mul(.22)))
    slope.addAssign(vec2(luck,dice(cell.add(9))).sub(.5).mul(.085))

    const dimples = dimplesAt(spot,seaTime,rain.mul(smoothstep(-.2,.8,s.add(edge)))).toVar()
    slope.addAssign(dimples.xy.mul(.5))
    const normal = normalize(vec3(slope.x.negate(),1,slope.y.negate())).toVar()
    const lit = shadowAt(at).mul(mix(.35,1,cloudLight(at.add(vec3(stray.x,0,stray.y).mul(8))))).toVar()
    const light = ambient.add(direct.mul(lit).mul(max(0,dot(normal,toSun)).mul(.75).add(.35))).toVar()

    // Green over sand, teal further out, ink in the troughs.
    const d = max(0,deep).toVar()
    // It turns with distance and never at a line, for the bed does not show.
    const out = max(0,s.add(sin(spot.y.mul(.21).add(1)).mul(1.6)).add(sin(spot.y.mul(.5).add(spot.x.mul(.23))).mul(1.1))).toVar()
    const body = mix(vec3(.16,.52,.4),vec3(.02,.27,.26),exp(out.negate().div(5)).oneMinus()).toVar()
    body.assign(mix(body,vec3(.008,.13,.19),exp(out.negate().mul(out).div(700)).oneMinus()))
    // What the stream brings down trails out into it, browner, in drifts, until it is lost.
    const plume = float(0).toVar()
    If(s.lessThan(7).and(abs(spot.y.sub(17)).lessThan(7)),() => {
      const drift = bankAt(vec2(max(spot.x,-20),spot.y)).add(sin(spot.x.mul(.8).add(seaTime.mul(.13))).mul(.5)).add(sin(spot.y.mul(1.9).sub(spot.x.mul(1.3))).mul(.35))
      plume.assign(smoothstep(-.4,2.6,drift).oneMinus().mul(smoothstep(.2,6.5,s.add(sin(spot.y.mul(1.1).add(seaTime.mul(.17))).mul(.8))).oneMinus()))
    })
    body.assign(mix(body,vec3(.17,.4,.29),plume.mul(.6)))
    const lift = at.y.sub(tide).sub(flood)
    body.mulAssign(clamp(lift,-.3,.4).mul(.4).add(.95).mul(luck.mul(.18).add(.91)))
    // The side facing the beach stands in its own shade, and the long back
    // of the wave lies open to the sky.
    const face = smoothstep(.01,.2,roller.y.negate()).toVar(), back = smoothstep(0,.16,roller.y)
    body.assign(mix(body,mix(vec3(.02,.2,.15),vec3(.008,.1,.13),exp(out.negate().div(9)).oneMinus()).mul(luck.mul(.4).add(.8)),face.mul(.78)))
    body.assign(mix(body,body.mul(1.12).add(vec3(.01,.02,.02)),back))
    // Thin crests let the light through from behind.
    const thin = smoothstep(.2,.5,roller.x).mul(smoothstep(-.4,-.06,roller.y).oneMinus()).mul(smoothstep(-1.5,-.5,roller.y))
    const color = body.mul(light).mul(1.25).add(vec3(.12,.5,.36).mul(ambient.mul(.4).add(direct.mul(lit))).mul(thin).mul(.42)).toVar()

    // The sky lies on it, more the flatter it is seen.
    const facing = clamp(dot(normal,view),0,1).toVar(), sheen = pow(facing.oneMinus(),2.6).mul(.5).add(.03).toVar()
    const above = mix(fogColor,ambient.mul(mix(vec3(.95,1.3,1.75),vec3(1.5),night)),.7).toVar()
    if (eyes) If(flat.not(),() => {
      // From down here it is the very sky that is over it, clouds and all, in strokes.
      const ray = reflect(view.negate(),normal).toVar()
      above.assign(skimAt(normalize(vec3(ray.x,abs(ray.y).add(.03),ray.z)),direct.mul(1.35)))
      sheen.assign(pow(facing.oneMinus(),3).mul(.8).add(.05))
    })
    color.assign(mix(color,above,sheen))
    // Along the top of each swell the sky lies flat: broken pale strokes.
    const top = smoothstep(.1,.3,roller.x).mul(smoothstep(.02,.16,abs(roller.y.sub(.02))).oneMinus()).mul(smoothstep(.02,.1,abs(raised)).mul(.85).oneMinus())
    color.assign(mix(color,above.mul(.8).add(direct.mul(lit).mul(.3)),top.mul(smoothstep(.3,.75,luck.add(smoothstep(.2,.5,roller.x).mul(.3)).sub(.15))).mul(.42)))
    // Low sun lies along the sea: strokes tipped toward it go copper, and the
    // ones tipped away keep the violet of the sky behind.
    const late = smoothstep(.1,.9,dusk).mul(smoothstep(.1,.8,d)).toVar(), west = smoothstep(-.06,.27,slope.x.add(luck.sub(.5).mul(.16))).toVar()
    color.mulAssign(late.mul(.5).oneMinus())
    color.assign(mix(color,mix(ambient.mul(vec3(.3,.25,.44)),direct.mul(vec3(.34,.3,1.05)).mul(lit.mul(.5).add(.5)),west),late.mul(mix(.5,.55,west))))
    // At first light it is milky, with pink on the sides that face the land.
    const east = smoothstep(-.04,.24,slope.x.negate().add(luck.sub(.5).mul(.14))).toVar()
    color.assign(mix(color,mix(ambient.mul(vec3(.62,.78,.88)),direct.mul(vec3(.72,.64,.74)).mul(lit.mul(.6).add(.4)),east),dawn.mul(smoothstep(.1,.8,d)).mul(mix(.34,.5,east))))
    color.mulAssign(squall.mul(.3).oneMinus())

    color.addAssign(dimples.z.mul(ambient.mul(.3).add(direct.mul(lit).mul(.25))))
    // The sun on the water. Ripples too fine to draw tip every way at once,
    // and wherever one is tipped just so it throws the sun straight back.
    const least = float(.12).toVar(), glint = float(0).toVar(), shimmer = float(0).toVar(), clear = lit.mul(smoothstep(.2,1.4,s.add(edge))).toVar()
    If(clear.greaterThan(.02),() => {
      // Far off, a wave that rises a little hides or shows a good stretch of water. There they
      // lie where the sea would be if it were flat, or each would be gone in a blink.
      const afar = float(0).toVar(), lie = vec2(spot).toVar()
      If(flat.not(),() => {
        afar.assign(length(cameraPosition.sub(at)))
        lie.assign(mix(spot,at.xz.add(view.xz.mul(flood.add(tide).sub(at.y)).div(view.y)),smoothstep(6,20,afar)))
      })
      const fine = rippleAt(lie)
      // Flatter than it ought to be, or a sea this calm would never catch it.
      const between = normalize(view.add(toSun)).toVar(), want = between.xz.negate().div(between.y).mul(.4), away = slope.mul(vec2(1,.6)).add(fine).sub(want).toVar(), miss = dot(away,away).toVar()
      // Close to his own eyes each would be as big as a plate, so there they are smaller.
      const close = float(0).toVar()
      If(flat.not(),() => { close.assign(smoothstep(1.5,9,afar).oneMinus()) })
      glint.assign(exp(miss.negate().mul(mix(60,42,shafts)).mul(close.mul(9).add(1))).mul(clear))
      shimmer.assign(exp(miss.negate().mul(11).mul(close.mul(3).add(1))).mul(clear).mul(close.mul(.6).oneMinus()))
      // The breeze ruffles some stretches and leaves others smooth. Towards the light more of
      // it shows: a path that is narrow far off and wide at his feet, and broken all the way.
      const path = float(0).toVar()
      If(flat.not(),() => {
        const aside = dot(between.xz,normalize(toSun.zx.add(.001)).mul(vec2(1,-1))).div(between.y).toVar()
        path.assign(exp(aside.mul(aside).mul(-5)).mul(.3).sub(.12).sub(smoothstep(20,90,afar).mul(.12)))
      })
      const breeze = smoothstep(.36,.7,see(cloudMap,spot.add(stray.xy.mul(11)).mul(.045).add(vec2(seaTime.mul(.004),0))).r.add(stray.z.mul(.24)).add(path)).toVar()
      // Fewer where it is smooth, and not fainter ones.
      least.assign(mix(.9,.12,breeze))
      shimmer.mulAssign(breeze)
    })
    glint.assign(smoothstep(least,1,glint))
    glint.mulAssign(glint)

    // Foam rides on top, sliding up the sand with the sheet it lies on.
    const froth = memory.z.toVar(), place = vec2(spot).toVar(), raft = vec4(0).toVar(), form = float(.8).toVar()
    if (hearty) {
      place.assign(foamSpot(spot))
      const ride = vec2(place).toVar(), brink = smoothstep(.04,.14,roller.y.negate()).mul(smoothstep(.09,.2,roller.x))
      If(within,() => {
        const there = onStrip(place).toVar()
        froth.assign(see(shoreMap,there).z)
        ride.x.subAssign(see(printMap,there).y)
      })
      form.assign(min(0,roller.y).mul(1.5).add(.82).add(min(.2,max(0,roller.x.sub(.25))).mul(.5)))
      raft.assign(foamOnSea(place,s,edge,froth,crest,seaTime,sunny,ride,form,brink))
    } else raft.assign(vec4(foamOnSea(place,s,edge,froth,crest,seaTime,sunny),0))
    const dab = raft.x, tone = raft.y
    if (hearty) {
      // Too far off to draw one by one, they run together into a paler sea and do not flicker.
      const grain = smoothstep(.05,.22,length(fwidth(spot))).toVar()
      dab.assign(mix(dab,smoothstep(.1,.9,raft.w).mul(.75),grain))
      tone.assign(mix(tone,form,grain))
    }
    // It stands up out of the water, and shades what is just in front of it.
    const ahead = float(0).toVar()
    If(within,() => { ahead.assign(see(shoreMap,q.sub(vec2(.16/(strip.to-strip.from),0))).z) })
    color.mulAssign(smoothstep(.12,.5,ahead.sub(froth)).mul(.22).mul(dab.oneMinus()).oneMinus())
    color.mulAssign(raft.z.mul(dab.oneMinus()).oneMinus())
    const white = mix(vec3(.5,.69,.75),vec3(.9,.92,.87),tone).mul(ambient.mul(.95).add(direct.mul(lit).mul(.72)))
    color.assign(mix(color,white,dab.mul(.96)))
    // Far brighter than white, which is what the lens has to work with.
    color.addAssign(mix(direct,vec3(1,.31,.05),dusk).mul(glint.mul(mix(mix(15,8,dusk),3.5,night)).add(shimmer.mul(.22))).mul(dab.oneMinus()))

    color.addAssign(color.mul(2.1).add(.02).mul(vec3(.75,.85,.2)).mul(flyLight(at)))
    // Not so much that it burns out, or there would be nothing left to see of it.
    color.addAssign(color.mul(1.6).add(.03).mul(vec3(1,.62,.34)).mul(lampLight(at)).mul(hearty ? dab.mul(-.8).add(1.4) : dab.add(1.4)))
    color.addAssign(color.add(.03).mul(vec3(1,.4,.12)).mul(fireLight(at)).mul(mix(.8,1.6,night)))
    // On the darkest nights something in the water answers a footstep.
    color.addAssign(vec3(.05,.55,.6).mul(night).mul(smoothstep(.012,.12,abs(memory.x))).mul(.55))

    const cover = mix(exp(d.negate().mul(5)).oneMinus().mul(.84).add(.16),1,smoothstep(6,12,s)).toVar()
    cover.assign(max(cover,face.mul(.9).mul(smoothstep(.03,.2,roller.x))))
    cover.assign(max(cover,dab.mul(.96)))
    return vec4(fogged(vec4(color,1)).rgb.mul(cover),cover)
  })()
  let far, within, near = false
  /* Whether somebody looks at it from the beach; see inside.js. */
  material.dress = eyes => { near = eyes; material.fragmentNode = eyes ? within : far; material.needsUpdate = true }
  /* Another foam; see foam.js. */
  material.lather = name => {
    const foam = foamOf(name,slots)
    far = water(false,foam)
    within = water(true,foam)
    material.dress(near)
  }
  material.lather(foam.choice)
  return material
}
