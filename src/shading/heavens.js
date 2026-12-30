import { Break, Continue, Fn, If, Loop, abs, add, array, atan, bool, clamp, cos, cross, div, dot, exp, float, floor, fract, length, log2, mat2, max, min, mix, mod, mul, normalize, pow, select, sin, smoothstep, sqrt, step, sub, tan, uint, vec2, vec3, vec4 } from 'three/tsl'
import { skyLight } from './sky.js'
import { kept, live, many, map, see } from './read.js'

/* What is overhead. world/heavens.js repeats a part of it for the page: change both. */
export const heavens = kept(['zenith','dome','orb','luna','skies','rays','heapMap','bellyMap','billowMap',...skyLight.needs],slots => {
  const zenith = live(slots.zenith,'vec3'), dome = many(slots.dome,'vec3'), orb = live(slots.orb,'vec4'), luna = live(slots.luna,'vec4'),
    skies = many(slots.skies,'vec4'), rays = live(slots.rays,'vec2'), heapMap = map(slots.heapMap), bellyMap = map(slots.bellyMap),
    billowMap = map(slots.billowMap),
    {night, dusk, dawn, brim, cover, ambient, direct, toSun, cloudMap, cloudDrift, gust} = skyLight(slots)
  const banks = array([vec4(.44,9,.1,.12),vec4(.27,11,.4,0),vec4(.2,17,.9,-.05),vec4(.125,19,1.1,.08),vec4(.085,25,1.5,0),vec4(.052,26,1.7,0),vec4(.024,31,2,.02)])
  const starDice = Fn(([p]) => {
    return fract(sin(dot(p,vec3(127.1,311.7,74.7))).mul(43758.5453))
  },{p: 'vec3',return: 'float'})
  // The same throw of the dice as in thrown() further down, to the last bit.
  const thrown = Fn(([home,k,n]) => {
    const h = uint(home).mul(uint(374761393)).add(uint(k).mul(uint(668265263))).add(uint(n).mul(uint(2246822519))).toVar()
    h.assign(h.bitXor(h.shiftRight(uint(13))).mul(uint(1274126177)))
    return float(h.bitXor(h.shiftRight(uint(16))).bitAnd(uint(65535))).div(65535)
  },{home: 'float',k: 'float',n: 'float',return: 'float'})
  // The color of the haze all the way out, on that side.
  const rimAt = Fn(([ray]) => {
    const a = normalize(ray.xz.add(1e-5)).toVar()
    const b = normalize(orb.xz).toVar()
    const k = dot(a,b).mul(.5).add(.5).toVar()
    const color = mix(dome.element(3),dome.element(2),k.mul(k).mul(sub(3,mul(2,k)))).toVar()
    color.assign(mix(color,dome.element(1),sub(1,smoothstep(.08,.42,orb.y)).mul(sub(1,night)).mul(mix(.8,.3,smoothstep(.75,1,k)))))
    // Behind rain even a red evening is only a paler place.
    return mix(color,vec3(dot(color,vec3(.33))),mul(.6,cover)).mul(mix(vec3(1),vec3(.6,.68,.76),cover))
  },{ray: 'vec3',return: 'vec3'})
  // In a sunshower the cloud is shut, but for a few holes. How thin it is where a line of sight
  // meets it: a hole from torn on. They tear open and close again while they go by, and around
  // the sun it is thinner, though not always enough to see it.
  const thinAt = Fn(([spot]) => {
    const q = spot.mul(.24).add(cloudDrift.mul(vec2(-1.6,-.8))).toVar()
    const off = spot.sub(orb.xz.div(max(orb.y,.12).add(.1))).toVar()
    return see(cloudMap,q.mul(.8).add(.37)).r.add(see(cloudMap,q.mul(2.6).add(cloudDrift.mul(vec2(2.1,-1.7))).add(.11)).r.sub(.5).mul(.24)).add(mul(.17,exp(dot(off,off).negate().mul(3))))
  },{spot: 'vec2',return: 'float'})
  const holeAt = Fn(([spot]) => {
    return smoothstep(.715,.785,thinAt(spot))
  },{spot: 'vec2',return: 'float'})
  // The sun comes down through those in shafts, which spread out from where it stands. There is
  // one wherever the way from here up to the sun leads past a hole.
  const shaftsAt = Fn(([ray,sunlight]) => {
    // Without a cloud for it to come through there is nothing to see of it.
    const shut = smoothstep(.3,.7,skies.element(0).y.add(skies.element(1).y).mul(.5)).toVar()
    If(rays.x.mul(shut).lessThan(.01).or(orb.y.lessThan(.02)),() => {
      return vec3(0)
    })
    const side = normalize(cross(orb.xyz,vec3(0,1,0))).toVar()
    const over = cross(side,orb.xyz).toVar()
    const fan = vec2(dot(ray,side),dot(ray,over)).toVar()
    const toward = dot(ray,orb.xyz).toVar()
    const below = smoothstep(0,.16,fan.y.negate()).toVar()
    If(below.lessThan(.01).or(toward.lessThan(-.2)),() => {
      return vec3(0)
    })
    // Every hole on the way has a shaft of its own below it, and thin cloud lets a little by.
    const sum = float(0).toVar()
    Loop(12,({ i }) => {
      const way = mix(ray,orb.xyz,float(i).div(12)).toVar()
      If(way.y.greaterThan(.05),() => {
        sum.addAssign(smoothstep(.475,.785,thinAt(way.xz.div(way.y.add(.1)))))
      })
    })
    const angle = atan(fan.x,fan.y.negate()).toVar()
    const beam = see(cloudMap,vec2(angle.mul(.9).add(.1),cloudDrift.x.mul(1.4))).r.mul(.6).add(see(cloudMap,vec2(angle.mul(2.6),add(.4,cloudDrift.x))).r.mul(.4)).toVar()
    beam.assign(add(.14,mul(.86,smoothstep(.4,.58,beam))))
    return mix(sunlight,vec3(1),.2).mul(rays.x).mul(shut).mul(beam).mul(sub(1,exp(sum.negate().mul(.9)))).mul(below).mul(add(.07,mul(.2,smoothstep(-.2,.95,toward)))).mul(smoothstep(.02,.2,orb.y))
  },{ray: 'vec3',sunlight: 'vec3',return: 'vec3'})
  const step3 = Fn(([v_immutable]) => {
    const v = v_immutable.toVar()
    v.mulAssign(3)
    const whole = floor(v).toVar()
    return whole.add(smoothstep(.42,.58,v.sub(whole))).div(3)
  },{v: 'float',return: 'float'})
  // Water shows only the large things. Whoever is `brief` gets no more than that.
  const heavensAt = Fn(([ray,sunlight,low,time,brief]) => {
    const up = max(ray.y,0).toVar()
    const near = max(0,dot(ray,orb.xyz)).toVar()
    const rise = ray.y.div(max(length(ray.xz),.02)).toVar()
    const round_ = atan(ray.z,ray.x).toVar()
    const here = mix(skies.element(0),skies.element(1),smoothstep(-.8,.8,ray.x.div(max(length(ray.xz),.4)))).toVar()
    const grey = max(here.y,here.z.mul(.8)).toVar()
    const break_ = rays.x.mul(smoothstep(.1,.52,here.w)).mul(smoothstep(-.04,.15,orb.y)).toVar()
    const opening = smoothstep(.76,.995,near).toVar()
    const late = sub(1,smoothstep(.08,.42,orb.y)).toVar()
    const rim = rimAt(ray).toVar()
    const sky = mix(rim,dome.element(1),smoothstep(0,.3,up)).toVar()
    sky.assign(mix(sky,dome.element(0),smoothstep(.12,.8,up)))
    // Low down the light has come a long way through the air, and lies in a broad band.
    sky.addAssign(dome.element(2).mul(late).mul(pow(near,5)).mul(.34).mul(exp(up.negate().mul(3.2))).mul(sub(1,grey.mul(.7))))
    sky.addAssign(sunlight.mul(pow(near,30).mul(.12).add(pow(near,160).mul(.3))).mul(smoothstep(-.12,.06,orb.y)).mul(sub(1,mul(.75,grey))))
    const brink = sky.toVar()
    If(night.greaterThan(.05).and(up.greaterThan(.01)).and(brief.not()),() => {
      const clear = sub(1,grey).mul(night).mul(night).toVar()
      // The milky way: a pale river from one side to the other, with dark islands in it.
      const off = dot(ray,vec3(.52,.36,.775)).toVar()
      const along = dot(ray,vec3(-.83,.42,.36)).toVar()
      const flow = vec2(along,off).mul(.9).toVar()
      const cloudy = see(cloudMap,flow.add(.2)).r.toVar()
      const isle = see(cloudMap,flow.mul(2.3).add(.63)).r.toVar()
      const way = exp(off.negate().mul(off).mul(11)).mul(smoothstep(.2,.75,cloudy.mul(.8).add(isle.mul(.35)))).toVar()
      way.mulAssign(sub(1,mul(.8,smoothstep(.47,.6,isle.mul(.6).add(cloudy.mul(.25)).add(mul(.24,exp(off.negate().mul(off).mul(90)))).sub(.02)))))
      way.assign(floor(way.mul(5)).add(smoothstep(.3,.7,fract(way.mul(5)))).div(5).mul(smoothstep(.34,.72,up)))
      sky.addAssign(mix(vec3(.12,.17,.42),vec3(.3,.34,.5),way).mul(way).mul(.62).mul(clear))
      Loop(2,({ i }) => {
        const fine = select(i.equal(0),34,74).toVar()
        const cell = floor(ray.mul(fine)).toVar()
        const in_ = fract(ray.mul(fine)).sub(.5).sub(mul(.5,vec3(starDice(cell.add(1)),starDice(cell.add(2)),starDice(cell.add(3))).sub(.5))).toVar()
        const luck = starDice(cell.add(float(i).mul(7))).toVar()
        const size = select(i.equal(0),add(.1,mul(.13,pow(fract(luck.mul(91)),4))),.16).toVar()
        const star = step(select(i.equal(0),.945,sub(.95,mul(.2,way))),luck).mul(sub(1,smoothstep(size.mul(.6),size,length(in_)))).toVar()
        const tint = mix(vec3(1,.82,.66),vec3(.74,.85,1),step(.25,fract(luck.mul(37)))).toVar()
        sky.addAssign(tint.mul(star).mul(select(i.equal(0),1.1,.42)).mul(smoothstep(.01,.22,up)).mul(add(.72,mul(.28,sin(time.mul(add(1,luck.mul(3))).add(luck.mul(90)))))).mul(clear))
      })
    })
    // The sun is a plain disc, and grows softer and larger on its way down.
    If(near.greaterThan(.9).and(orb.w.greaterThan(.001)),() => {
      const side = normalize(cross(orb.xyz,vec3(0,1,0))).toVar()
      const over = cross(side,orb.xyz).toVar()
      const d = length(vec2(dot(ray,side),dot(ray,over).mul(add(1,mul(.16,late))))).div(orb.w).toVar()
      sky.addAssign(sunlight.mul(exp(max(0,d.sub(1)).negate().mul(1.5))).mul(add(.3,mul(.25,late))).mul(sub(1,mul(.8,grey))))
      sky.assign(mix(sky,mix(sunlight.mul(1.7).add(.2),sunlight.mul(vec3(1.75,1.15,.8)).add(vec3(.1,.05,0)),late),sub(1,smoothstep(.93,add(1.04,mul(.1,late)),d)).mul(sub(1,mul(.45,grey)))))
    })
    const moonward = dot(ray,luna.xyz).toVar()
    If(moonward.greaterThan(.8).and(luna.w.greaterThan(.01)),() => {
      const side = normalize(cross(luna.xyz,vec3(0,1,0))).toVar()
      const over = cross(side,luna.xyz).toVar()
      const face = vec2(dot(ray,side),dot(ray,over)).div(.05).toVar()
      const d = length(face).toVar()
      const shade = smoothstep(.8,.9,length(face.sub(vec2(.5,.28)))).toVar()
      const seas = smoothstep(.5,.62,see(cloudMap,face.mul(.13).add(.3)).r).toVar()
      sky.addAssign(vec3(.42,.52,.85).mul(luna.w).mul(exp(max(0,d.sub(1)).negate().mul(.55)).mul(.22).add(mul(.05,exp(d.negate().mul(.25))))))
      // Through thin cloud there is a ring round it.
      sky.addAssign(vec3(.5,.56,.78).mul(luna.w).mul(add(.012,mul(.15,here.z))).mul(sub(1,smoothstep(0,.6,abs(d.sub(6.2))))))
      sky.assign(mix(sky,vec3(.96,.97,.9).mul(mix(.2,sub(1.1,mul(.16,seas)),shade)),sub(1,smoothstep(.94,1.03,d)).mul(luna.w)))
    })
    If(ray.y.lessThan(.004),() => {
      return mix(rim,sky,smoothstep(-.01,.004,ray.y))
    })
    const flat_ = ray.xz.div(ray.y.add(.1)).toVar()
    const wind = cloudDrift.mul(vec2(-1,-.5)).toVar()
    const lit = dome.element(4).toVar()
    const shade = dome.element(5).toVar()
    const under = dome.element(6).toVar()
    const dull = dot(shade,vec3(.3,.5,.2)).toVar()
    const slate = mix(shade,vec3(dull),add(.4,mul(.3,here.z))).mul(mix(.52,.31,here.y)).toVar()
    const pewter = mix(mix(lit,vec3(dot(lit,vec3(.33))),add(.3,mul(.4,here.z))),shade,.42).mul(mix(.95,.74,here.y)).toVar()
    const veil = mix(lit,vec3(dull),.72).mul(vec3(.95,1,1.03)).toVar()
    // High up, and thin: combed out by the wind.
    If(brief.not().and(up.greaterThan(.12)),() => {
      const comb = see(bellyMap,mat2(vec2(.9,.42),vec2(-.42,.9)).mul(flat_).mul(.2).add(wind.mul(.5)).add(.3),max(0,float(-2.9).sub(mul(2,log2(up.add(.1)))))).a.toVar()
      const patch_ = smoothstep(.42,.66,see(cloudMap,flat_.mul(.045).add(wind.mul(.4)).add(.6)).r.add(mul(.16,here.z))).toVar()
      sky.assign(mix(sky,mix(lit,sunlight,mul(.25,late)),smoothstep(.1,.75,comb).mul(patch_).mul(sub(.5,mul(.36,night))).mul(smoothstep(.12,.4,up)).mul(sub(1,here.y)).mul(sub(1,here.y)).mul(sub(1,here.z))))
    })
    // An even sheet, in a few wide bands.
    If(here.z.greaterThan(.01),() => {
      const fold = see(cloudMap,flat_.mul(vec2(.045,.09)).add(wind)).r.mul(.7).add(see(cloudMap,flat_.mul(vec2(.13,.2)).add(wind.mul(2))).r.mul(.3)).toVar()
      // It hangs in soft rolls, and thins out toward the rim of each.
      const roll = see(billowMap,flat_.yx.negate().mul(.17).add(wind.mul(1.3)).add(mul(.2,fold)),max(0,float(-2.4).sub(mul(2,log2(up.add(.1)))))).r.toVar()
      const sheet = veil.mul(add(.78,mul(.3,step3(clamp(fold.mul(.55).add(roll.mul(.5)).sub(.22).mul(1.7),0,1))))).toVar()
      sheet.addAssign(sunlight.mul(pow(near,14)).mul(.16).mul(smoothstep(-.05,.1,orb.y)))
      sky.assign(mix(sky,mix(rim,sheet,smoothstep(0,.22,up)),here.z.mul(.93).mul(smoothstep(sub(1.02,here.z),sub(1.3,here.z),fold.add(.45)))))
    })
    // Where a rain cloud has a gap there is more damp behind it, and not a summer's day.
    const laden = smoothstep(.48,.85,here.y).toVar()
    const thin = select(rays.x.greaterThan(.01),thinAt(flat_),0).toVar()
    const high = rays.x.mul(laden).mul(smoothstep(.03,.12,up)).toVar()
    const hole = high.mul(smoothstep(.715,.785,thin)).toVar()
    sky.assign(mix(sky,mix(veil.mul(.9),pewter,.55),laden.mul(.94).mul(sub(1,hole))))
    const sunward = pow(near,7).mul(smoothstep(-.1,.05,orb.y)).toVar()
    const left = float(1).toVar()
    const sum = vec3(0).toVar()
    // The banks, from the nearest back. Whatever is behind something need not be looked at.
    const a = vec2(cos(round_),sin(round_)).toVar()
    const L = vec3(dot(toSun.xz,vec2(a.y.negate(),a.x)),toSun.y,dot(toSun.xz,a).negate()).toVar()
    Loop(7,({ i }) => {
      If(left.lessThanEqual(.02).or(laden.greaterThanEqual(1)),() => {
        Break()
      })
      const bank = banks.element(i).toVar()
      If(rise.lessThan(bank.x.mul(.7)).or(rise.greaterThan(bank.x.add(div(5,bank.y)))),() => {
        Continue()
      })
      const k = float(i).toVar()
      // Each cloud is flat and stands square to the line of sight, so its base is level.
      const turn = round_.div(6.2831853).add(k.mul(.613)).add(cloudDrift.x.mul(sub(.5,mul(.06,k)))).mul(bank.y).toVar()
      const home = floor(turn).toVar()
      const which = mod(home,bank.y).toVar()
      const dice1 = thrown(which,k,1).toVar()
      const dice2 = thrown(which,k,2).toVar()
      const dice3 = thrown(which,k,3).toVar()
      const dice4 = thrown(which,k,4).toVar()
      const half_ = div(3.14159265,bank.y).toVar()
      const off = turn.sub(home).sub(.5).mul(2).mul(half_).toVar()
      const wide = tan(half_).mul(2).toVar()
      // They swell and shrink, one after another, and most where the bank in front has a gap.
      const grown = smoothstep(0,.3,max(here.x,here.y.mul(.75)).mul(.92).add(bank.w).sub(.02).sub(dice1).add(mul(.1,sin(time.mul(.021).add(dice2.mul(40))))).add(mul(.34,cos(round_.sub(off).mul(5).add(k.mul(2.3)))))).toVar()
      If(grown.lessThan(.02),() => {
        Continue()
      })
      const big = add(.42,mul(.58,dice2).mul(sub(2,dice2))).mul(add(.2,mul(.8,grown))).toVar()
      const at = vec2(tan(off).div(wide).sub(dice3.sub(.5).mul(sub(1,big))),rise.div(cos(off)).sub(bank.x.mul(add(.74,mul(.52,dice3)))).mul(add(.72,mul(.8,dice4).mul(dice4)).add(mul(.09,k)).add(mul(.7,smoothstep(.3,.8,here.y)))).div(wide)).div(big).add(vec2(.5,.1)).toVar()
      If(abs(at.x.sub(.5)).greaterThan(.5).or(at.y.lessThan(.08)).or(at.y.greaterThan(.98)),() => {
        Continue()
      })
      const flip = select(dice2.greaterThan(.5),-1,1).toVar()
      at.x.assign(add(.5,at.x.sub(.5).mul(flip)))
      const lump = see(heapMap,vec2(mod(floor(dice3.mul(8)),4),floor(dice3.mul(2))).add(at).mul(vec2(.25,.5)),bank.z).toVar()
      const brim = at.y.sub(.1).sub(mul(.01,lump.g)).toVar()
      const in_ = lump.r.sub(.5).sub(mul(.08,sub(1,grown))).toVar()
      const on = smoothstep(0,add(.015,mul(.012,bank.z)),in_).mul(smoothstep(0,add(.01,mul(.01,bank.z)),brim)).toVar()
      // The smallest there is comes out of the blue bit by bit.
      on.mulAssign(sub(1,laden).mul(sub(1,rays.x.mul(smoothstep(.985,.999,near)))).mul(smoothstep(.02,.12,grown)))
      // Loose shreds of cloud drift below the level base as it gets wet.
      on.mulAssign(mix(1,smoothstep(0,.09,brim.add(mul(.055,lump.g.sub(.5)))),here.w))
      If(on.lessThan(.01),() => {
        Continue()
      })
      lump.g.assign(add(.5,lump.g.sub(.5).mul(flip)))
      const n = lump.gb.mul(2).sub(1).toVar()
      const face = dot(vec3(n,sqrt(max(0,sub(1,dot(n,n))))),L).mul(.5).add(.5).toVar()
      const tone = step3(clamp(face.mul(1.15).add(lump.a.mul(.42)).sub(.5),0,1)).toVar()
      const color = mix(mix(under,shade,smoothstep(.1,.34,lump.a.add(face.mul(.3)))),lit,tone).toVar()
      // Before rain they are heavy at the bottom, and dark right through when it comes.
      const load = clamp(max(here.y.mul(1.25),here.w.add(here.x).sub(.75).mul(.9)),0,1).toVar()
      color.assign(mix(color,mix(slate,pewter,tone),load.mul(mix(.95,.5,tone.mul(sub(1,here.y))))))
      // With the sun behind it a cloud is dark, and its edge is on fire.
      const hem = sub(1,smoothstep(.03,.045,in_)).mul(sunward).toVar()
      color.assign(mix(color,sunlight.mul(1.5).add(.12),hem.mul(sub(1,smoothstep(.25,.6,here.y)))))
      color.assign(mix(color,rim,min(.72,mul(.1,k))))
      color.assign(mix(color,veil.mul(mix(.86,.98,tone)),here.z.mul(.95)))
      on.mulAssign(sub(1,mul(.55,here.z)))
      sum.addAssign(color.mul(on).mul(left))
      left.mulAssign(sub(1,on))
    })
    // Overhead, from below. Heavy cloud reaches all the way down to where the land begins.
    const gloomy = smoothstep(.05,.5,here.y).toVar()
    const reach = max(smoothstep(.4,.75,up),gloomy).toVar()
    If(reach.greaterThan(.01).and(left.greaterThan(.02)),() => {
      const lod = max(0,float(-2.7).sub(mul(2,log2(up.add(.1))))).toVar()
      const q = flat_.mul(.24).add(wind.mul(1.6)).toVar()
      const lump = see(bellyMap,q,lod).toVar()
      const luck = see(cloudMap,q.mul(.25).add(.2)).r.toVar()
      const line = max(.5,add(.5,luck.sub(.2).sub(mul(.36,here.x)).mul(2.4))).toVar()
      line.assign(mix(line,sub(.74,mul(.82,here.y)).sub(mul(.5,smoothstep(.75,1,here.y))).add(luck.sub(.5).mul(1.5)).sub(mul(.45,smoothstep(.5,.8,here.y)).mul(smoothstep(.35,.7,up))),gloomy))
      // A patch of blue around the sun, with a rain bank beyond its lip.
      line.addAssign(rays.x.mul(exp(near.sub(1).mul(18))).mul(.9).sub(break_.mul(sub(1,opening)).mul(.28)).mul(sub(1,laden)))
      // Further down the fair-weather ones are seen from the side instead, so here they shrink away.
      line.addAssign(sub(1,reach).mul(.6))
      const in_ = lump.r.sub(line).toVar()
      const on = mix(smoothstep(float(-.06).mul(laden),add(.018,mul(.04,laden)),in_),1,laden.mul(.85)).mul(mix(1,smoothstep(.015,.07,up),gloomy)).toVar()
      on.mulAssign(sub(1,hole))
      If(on.greaterThan(.01),() => {
        const n = lump.gb.mul(2).sub(1).toVar()
        const face = dot(n,toSun.xz).mul(.5).add(.5).toVar()
        const tone = float(0).toVar()
        const thick = smoothstep(0,.42,in_).toVar()
        tone.assign(step3(clamp(face.mul(.8).add(.45).sub(thick.mul(.65)),0,1)))
        const color = mix(shade,lit,tone).toVar()
        If(here.y.greaterThan(.02),() => {
          // Billows, dark over the whole of the belly and light on the shoulder.
          const hung = q.yx.negate().mul(.8).add(vec2(see(cloudMap,q.mul(.6).add(.1),2).r,see(cloudMap,q.mul(.6).add(.6),2).r).sub(.5).mul(.3)).toVar()
          const billow = vec2(see(billowMap,hung,lod).r,see(billowMap,hung.mul(1.2).add(.4),lod).g).toVar()
          const storm = float(-.13).add(mul(.27,here.y)).add(mul(.68,billow.x)).add(mul(.32,billow.y)).add(luck.sub(.5).mul(.8)).toVar()
          storm.assign(mix(.5,storm,smoothstep(0,.12,up)).sub(mul(.2,near).mul(near)))
          storm.assign(clamp(storm,0,.999).mul(4))
          storm.assign(floor(storm).add(smoothstep(.15,.85,fract(storm))).div(4))
          color.assign(mix(color,mix(slate,pewter,sub(1,storm)),gloomy))
          // The thinner edge catches light through the rain.
          const fringe = break_.mul(sub(1,smoothstep(.01,.23,in_))).mul(smoothstep(.32,.92,near)).toVar()
          color.assign(mix(color,mix(lit,sunlight,.35),max(fringe.mul(.85).mul(sub(1,laden)),smoothstep(0,.8,hole).mul(.55))))
          // Where it is thin the sun shines into it, in a few flat tones, and most near the sun.
          const glow = high.mul(step3(clamp(thin.sub(.475).div(.24),0,1))).mul(add(.16,mul(.34,pow(near,3))).add(mul(.4,pow(near,30)))).mul(smoothstep(-.02,.2,orb.y)).toVar()
          color.assign(mix(color,mix(lit,sunlight,.5),min(.8,glow)))
        })
        color.assign(mix(color,sunlight.mul(1.5).add(.12),sub(1,smoothstep(.022,.03,in_)).mul(sunward).mul(sub(1,smoothstep(.25,.6,here.y))).mul(sub(1,here.z))))
        color.assign(mix(rim,color,smoothstep(-.02,.2,up)))
        sum.addAssign(color.mul(on).mul(left))
        left.mulAssign(sub(1,on))
      })
    })
    sky.assign(sum.add(sky.mul(left)))
    // Under the edge of it, far out over the sea, it is light.
    If(here.y.greaterThan(0).and(up.lessThan(.11)).and(ray.x.lessThan(0)),() => {
      const slit = up.add(mul(.05,see(cloudMap,a.mul(.4).add(.3),1).r.sub(.5))).toVar()
      sky.assign(mix(sky,mix(rim,lit,.4).mul(mix(1,1.12,here.y)),here.y.mul(sub(1,smoothstep(.03,.085,slit))).mul(sub(1,smoothstep(-.75,0,ray.x))).mul(.75)))
    })
    // Hills a long way off, inland. To the west there is only sea.
    const inland = sub(1,smoothstep(1.75,2.5,abs(round_))).toVar()
    Loop(2,({ i }) => {
      If(inland.lessThanEqual(.01).or(up.greaterThanEqual(.12)),() => {
        Break()
      })
      const k = float(i).toVar()
      const tall = inland.mul(sub(.115,mul(.045,k))).mul(add(.45,mul(.35,sin(round_.mul(add(2.3,mul(1.9,k))).add(k.mul(2)).add(.6)))).add(mul(.3,see(cloudMap,vec2(round_.mul(.11).add(k.mul(.37)),.2)).r))).toVar()
      sky.assign(mix(sky,mix(rim,mix(dome.element(0),vec3(.2,.36,.3).mul(ambient.add(direct)),.4),add(.3,mul(.17,k))),sub(1,smoothstep(-.002,.002,ray.y.sub(tall))).mul(step(.004,tall))))
    })
    // Rain that is falling somewhere else hangs from the cloud in slanted strokes.
    If(here.w.greaterThan(.01).and(rise.lessThan(.5)).and(brief.not()),() => {
      // Trace each slanted shaft back upwind to the same moving bank.
      // Sampling round the ring keeps the rain continuous across west.
      const ring = a.sub(gust.xy.mul(sub(.23,rise)).mul(.28)).toVar()
      const source = ring.mul(.72).add(wind.mul(1.6)).toVar()
      const bank = see(bellyMap,source,1).r.toVar()
      const stroke = see(cloudMap,ring.mul(3.2).add(wind.mul(1.6))).r.toVar()
      const fold = see(cloudMap,source.mul(.65)).r.toVar()
      const load = bank.mul(.56).add(fold.mul(.44)).add(here.y.mul(.21)).toVar()
      const hang = smoothstep(.48,.75,load.add(mul(.14,stroke.sub(.5)))).mul(sub(1,smoothstep(.16,.35,rise.add(mul(.12,fold.sub(.5)))))).toVar()
      const wet_ = add(.35,mul(.42,step3(clamp(stroke.mul(1.8).sub(.4),0,1)))).toVar()
      sky.assign(mix(sky,mix(slate,rim,sub(.47,mul(.32,here.y))),hang.mul(wet_).mul(here.w).mul(sub(1,opening.mul(break_)))))
    })
    If(brief.not(),() => {
      sky.addAssign(shaftsAt(ray,sunlight).mul(sub(1,mul(.8,hole))))
    })
    // It all goes into the haze at the bottom.
    return mix(brink,sky,smoothstep(-.004,.05,ray.y))
  },{ray: 'vec3',sunlight: 'vec3',low: 'vec3',time: 'float',brief: 'bool',return: 'vec3'})
  const glimpseAt = Fn(([ray,sunlight,low,time]) => {
    return heavensAt(ray,sunlight,low,time,true)
  },{ray: 'vec3',sunlight: 'vec3',low: 'vec3',time: 'float',return: 'vec3'})
  // For the sea, where the waves break it all up, and for damp ground: the colors, and one
  // layer of cloud.
  const skimAt = Fn(([ray,sunlight]) => {
    const here = mix(skies.element(0),skies.element(1),smoothstep(-.8,.8,ray.x)).toVar()
    const up = max(ray.y,0).toVar()
    const near = max(0,dot(ray,orb.xyz)).toVar()
    const dull = dot(dome.element(5),vec3(.3,.5,.2)).toVar()
    const grey = smoothstep(.05,.5,here.y).toVar()
    const sky = mix(mix(rimAt(ray),dome.element(1),smoothstep(0,.3,up)),dome.element(0),smoothstep(.12,.8,up)).toVar()
    sky.addAssign(dome.element(2).mul(sub(1,smoothstep(.08,.42,orb.y))).mul(pow(near,5)).mul(.34).mul(exp(up.negate().mul(3.2))).mul(sub(1,grey.mul(.7))))
    sky.addAssign(sunlight.mul(pow(near,30)).mul(.12).mul(smoothstep(-.12,.06,orb.y)).mul(sub(1,mul(.75,grey))))
    sky.assign(mix(sky,mix(dome.element(4),vec3(dull),.72),max(here.z.mul(.9),grey.mul(.6))))
    const lump = see(bellyMap,ray.xz.div(ray.y.add(.1)).mul(.24).add(cloudDrift.mul(vec2(-1.6,-.8))),2).toVar()
    const on = smoothstep(0,.06,lump.r.sub(mix(sub(.62,mul(.25,here.x)),sub(.3,mul(.5,here.y)),grey))).mul(smoothstep(.02,.2,up)).mul(sub(1,mul(.7,here.z))).toVar()
    return mix(sky,mix(mix(dome.element(5),dome.element(4),lump.b),vec3(dull).mul(mix(.6,1,lump.b)),grey),on)
  },{ray: 'vec3',sunlight: 'vec3',return: 'vec3'})
  // For the puddles seen from above, where the sky itself never shows. spot is a place on
  // the ground. The same colors and the same clouds from below, but not where they really are.
  const overheadAt = Fn(([spot,low]) => {
    const here = mix(skies.element(0),skies.element(1),.5).toVar()
    const lit = dome.element(4).toVar()
    const shade = dome.element(5).toVar()
    const sky = mix(dome.element(1),dome.element(0),.15).toVar()
    const late = max(dusk,dawn).mul(sub(1,night)).toVar()
    const dull = dot(shade,vec3(.3,.5,.2)).toVar()
    const grey = smoothstep(.35,.75,here.y).toVar()
    // Pale, as from far up: it must not be the strongest color in the meadow.
    sky.assign(mix(mix(sky,vec3(dot(sky,vec3(.3,.5,.2))),.3),low,.25))
    sky.assign(mix(sky,low.mul(vec3(1,.84,.96)),late.mul(.8)))
    const q = spot.mul(.12).add(cloudDrift.mul(vec2(-1.6,-.8))).toVar()
    const lump = see(bellyMap,q,1.5).toVar()
    const luck = see(cloudMap,q.mul(.25).add(.2)).r.toVar()
    sky.assign(mix(sky,mix(lit,vec3(dull),.72).mul(.9),max(here.z.mul(.93),grey.mul(.65))))
    const in_ = lump.r.sub(mix(add(.5,luck.sub(.45).sub(mul(.2,here.x)).mul(1.6)),sub(.3,mul(.6,here.y)).add(luck.sub(.5)),grey)).toVar()
    const on = smoothstep(0,.05,in_).toVar()
    const tone = step3(clamp(dot(lump.gb.mul(2).sub(1),toSun.xz).mul(.4).add(.85).sub(mul(.65,smoothstep(0,.42,in_))),0,1)).toVar()
    const color = mix(mix(shade,lit,tone),mix(vec3(dull).mul(.55),vec3(dull).mul(1.05),tone),grey).toVar()
    color.assign(mix(color,low.mul(vec3(1.3,1.04,.98)),late.mul(.7)))
    return mix(sky,color,on.mul(sub(1,mul(.7,here.z))))
  },{spot: 'vec2',low: 'vec3',return: 'vec3'})
  // What is far enough off takes on the color of the sky behind it, on whichever side that is.
  const hazed = Fn(([color,ray,far,low,sunlight]) => {
    return color.add(rimAt(ray).sub(low).mul(smoothstep(14,118,far))).add(shaftsAt(ray,sunlight).mul(smoothstep(5,70,far)))
  },{color: 'vec3',ray: 'vec3',far: 'float',low: 'vec3',sunlight: 'vec3',return: 'vec3'})
  return {zenith, dome, orb, luna, skies, rays, heapMap, bellyMap, billowMap, starDice, rimAt, thinAt, holeAt, shaftsAt, step3, heavensAt, glimpseAt, skimAt, overheadAt, hazed}
})
