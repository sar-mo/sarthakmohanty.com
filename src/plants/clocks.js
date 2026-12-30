import { NodeMaterial } from 'three/webgpu'
import { Discard, Fn, If, abs, asin, atan, attribute, cameraProjectionMatrix, cameraViewMatrix, cos, dot, exp, float, floor, fract, length, max, min, mix, pointUV, positionGeometry, select, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { pointSize } from '../drawing/nodes.js'
import { burning } from '../shading/burn.js'
import { nearness } from '../shading/near.js'
import { live, many } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'

/* The three things dandelions.js draws, made of nodes. Change both. */
export function clockMaterials(slots, {stages, landing, breeze}) {
  const {night, ambient, direct, gust, cloudLight, shadowAt, lampLight, flyLight, gustAt} = skyLight(slots)
  const {burnAt, charred} = burning(slots), {closeTo, aside} = nearness(slots)
  const time = live(slots.time,'float'), scale = live(slots.scale,'float'), feet = many(slots.feet,'vec2')
  // How far a stalk is pushed over: by the wind, and by any leg beside it.
  // Only a leg pushes a stalk aside; the body passes over the top.
  const pushed = (root, luck) => {
    const lean = gust.xy.mul(gustAt(root)).mul(sin(time.mul(15).add(luck.mul(20))).mul(.2).add(.8)).toVar()
    for (let i = 0; i < slots.feet.value.length; i++) {
      const off = root.sub(feet.element(i)).toVar(), d = length(off).toVar()
      lean.addAssign(off.div(max(d,.05)).mul(1.1).mul(smoothstep(.14,.48,d).oneMinus()))
    }
    return lean
  }
  const bent = (root, luck, t, when, push, tall) => {
    const lean = vec2(.94,-.34).mul(sin(when.mul(1.3).sub(root.x.mul(.7)).add(root.z.mul(.4))).mul(.06).add(.05).add(sin(when.mul(3.1).add(luck.mul(30))).mul(.03))).toVar()
    lean.addAssign(vec2(luck,fract(luck.mul(7.3))).sub(.5).mul(.3).add(push))
    lean.mulAssign(tall.mul(t).mul(t))
    return vec3(root.x.add(lean.x),root.y.add(tall.mul(t)).sub(dot(lean,lean).mul(.45).div(max(tall,.05))),root.z.add(lean.y))
  }
  // Where a stalk is right now, this far up.
  const stalk = (root, luck, t, eyes) => {
    const fire = burnAt(root.xz).toVar()
    const p = bent(root,luck,t,time,pushed(root.xz,luck),root.w.mul(charred(fire.x).mul(.9).mul(step(.12,fire.y)).oneMinus()).toVar()).toVar()
    if (eyes) p.addAssign(aside(root.xz,p,1.8).mul(t))
    return p
  }
  const lightOn = p => ambient.mul(.72).add(direct.mul(shadowAt(p)).mul(mix(.45,1,cloudLight(p))).mul(.62))
    .add(vec3(1,.62,.34).mul(lampLight(p)).mul(.85)).add(vec3(.75,.85,.2).mul(flyLight(p)).mul(1.2))
  const drawn = p => cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(p,1))
  // Unlike a ShaderMaterial it would take the fog of the scene by itself.
  const made = (options, within, above) => {
    const material = Object.assign(new NodeMaterial(),{fog:false},options)
    /* Whether somebody looks at it from among them; see inside.js. */
    if (above) material.dress = eyes => { [material.vertexNode,material.fragmentNode] = eyes ? within : above; material.needsUpdate = true }
    if (above) material.dress(false)
    else [material.vertexNode,material.fragmentNode] = within
    return material
  }

  const tint = varyingProperty('vec3','tint')
  const stem = eyes => [Fn(() => {
    const p = stalk(attribute('root','vec4'),attribute('luck','float'),positionGeometry.y,eyes).add(vec3(positionGeometry.x,0,positionGeometry.z)).toVar()
    tint.assign(mix(vec3(.12,.24,.06),vec3(.45,.5,.2),positionGeometry.y).mul(lightOn(p)))
    return drawn(p)
  })(),vec4(tint,1)]

  const lit = varyingProperty('vec3','lit'), state = varyingProperty('vec4','state'), beside = varyingProperty('float','beside')
  const heads = eyes => Fn(() => {
    const root = attribute('root','vec4'), trait = attribute('trait','vec4')
    const p = stalk(root,trait.x,float(1),eyes)
    const since = time.sub(attribute('blown','float')).toVar(), age = since.div(trait.x.mul(.45).add(.85)).toVar()
    const flower = smoothstep(stages.bloom,stages.bloom+9,age).mul(smoothstep(stages.close,stages.close+5,age).oneMinus()).toVar()
    const puff = smoothstep(stages.close+5,stages.ripe,age).toVar()
    // How much of the clock has gone. It empties from one side in a moment.
    const gone = select(puff.greaterThan(0),trait.w,max(trait.w,smoothstep(0,.7,since))).toVar()
    If(trait.z.greaterThan(.5),() => {
      puff.assign(0)
      gone.assign(1)
      flower.assign(select(trait.z.lessThan(1.5),1,select(trait.z.lessThan(2.5),.3,0)))
    // Just blown, what is left of the haze is still there.
    }).ElseIf(since.lessThan(.7),() => { puff.assign(1) })
    // The yellow ones close for the night.
    flower.mulAssign(smoothstep(.35,.8,night).mul(.6).oneMinus())
    const fire = burnAt(root.xz).toVar(), here = charred(fire.x).mul(step(.12,fire.y)).oneMinus()
    lit.assign(lightOn(p))
    if (eyes) beside.assign(closeTo(p,2.2,5))
    state.assign(vec4(flower,puff,gone,trait.x))
    const at = drawn(p).toVar()
    // From above w is 1.
    pointSize.assign(scale.mul(here).mul(max(.075,max(flower.mul(trait.x.mul(.05).add(.2)),trait.y.mul(2.1).mul(puff)))).div(at.w))
    return at
  })()
  const dice = p => fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.545))
  // Three rounds of thin rays, one over the other, with blunt tips.
  const rays = (r, turn, luck) => {
    const flower = vec4(0).toVar()
    for (let ring = 0; ring < 3; ring++) {
      const cell = turn.div(6.2832).add(.5).mul(23-6*ring).toVar(), f = abs(fract(cell).sub(.5)).mul(2).toVar(), blunt = f.mul(f).mul(f).toVar()
      const own = dice(vec2(floor(cell),luck.mul(9).add(ring))).toVar(), tip = own.mul(.16).add(.84).mul(.97-.29*ring).mul(blunt.mul(.13).oneMinus()).toVar()
      If(r.lessThanEqual(tip),() => {
        const tone = mix(vec3(.93,.5,.03),vec3(1,.83,.16),smoothstep(.2,1,r.div(tip)).mul(.8).add(own.mul(.2)))
        flower.assign(vec4(tone.mul(own.mul(.2).add(.84)).mul(blunt.mul(.34).oneMinus()).mul(smoothstep(.9,1,r.div(tip)).mul(.1).oneMinus()),1))
      })
    }
    return flower
  }
  // A ball of little parasols, each a star of hairs, crowding together toward its rim.
  const stars = (q, r, luck) => {
    const p = q.mul(asin(min(r,.98)).div(max(r,.01))).mul(3.1).add(luck.mul(7)).toVar(), sum = float(0).toVar()
    for (let k = 0; k < 2; k++) {
      const s = p.add(k*.5).toVar(), cell = floor(s).toVar(), own = vec2(dice(cell.add(k*17)),dice(cell.add(5.3))).toVar(), v = fract(s).sub(.5).sub(own.sub(.5).mul(.3)).toVar()
      const d = length(v).toVar(), hair = abs(fract(atan(v.y,v.x).div(6.2832).add(own.x).mul(8)).sub(.5)).mul(2)
      sum.addAssign(smoothstep(.09,.24,hair.oneMinus().mul(d.add(.3))).oneMinus().mul(smoothstep(.38,.52,d).oneMinus()).add(smoothstep(.03,.07,d).oneMinus().mul(.8)))
    }
    return min(1,sum)
  }
  // Points count from the bottom here, and GLSL from the top.
  const across = () => vec2(pointUV.x,pointUV.y.oneMinus()).mul(2).sub(1).toVar()
  const disc = eyes => Fn(() => {
    const q = across(), r = length(q).toVar(), turn = atan(q.y,q.x).toVar(), color = vec4(0).toVar()
    If(state.y.greaterThan(0),() => {
      // A thin ball of down round a small brown middle, seen through, and
      // brightest at the rim where there is most of it to look through.
      const ray = cos(turn.mul(9).add(state.w.mul(20))).mul(.5).add(.5).toVar()
      const haze = smoothstep(.25,.85,r).mul(.32).add(.46).add(ray.mul(.1).mul(smoothstep(.3,.6,r))).mul(smoothstep(ray.mul(.1).add(.74),1,r).oneMinus()).toVar()
      // The side the wind comes from goes first.
      haze.mulAssign(smoothstep(-.18,.18,q.x.mul(.9).sub(q.y.mul(.45)).add(1.25).sub(state.z.mul(2.5))).mul(step(state.z,.99)))
      const middle = smoothstep(.17,.3,r).oneMinus().toVar(), down = vec3(1.1,1.08,1).mul(q.y.mul(.16).oneMinus()).toVar()
      color.assign(vec4(mix(down,vec3(.52,.44,.27),middle.mul(.75)),max(haze,middle.mul(.85))))
      if (eyes) If(beside.greaterThan(.01),() => {
        const star = stars(q,r,state.w).toVar(), seeds = smoothstep(.05,.09,abs(r.sub(.32))).oneMinus().mul(step(.35,ray)).toVar()
        color.a.assign(mix(color.a,max(haze.mul(star.mul(.75).add(.5)),max(middle,seeds.mul(.7)).mul(.9).mul(step(state.z,.99))),beside))
        color.rgb.assign(mix(color.rgb,mix(mix(down.mul(.86),down.mul(1.12),star),vec3(.42,.32,.18),max(middle.mul(.75),seeds.mul(.6))),beside))
      })
    }).Else(() => {
      // Flowers are seen from above and to one side: a ragged yellow dish.
      const open = smoothstep(.35,.8,state.x).toVar()
      const rim = r.mul(mix(1,length(vec2(q.x,q.y.mul(1.3))).div(max(r,.01)),open)).add(open.mul(.07).mul(cos(turn.mul(9).add(state.w.mul(20))))).toVar()
      const yellow = mix(vec3(.98,.55,.05),vec3(1,.8,.14),smoothstep(.1,.6,rim)).mul(float(1.08).sub(q.y.mul(.18)))
      const green = mix(vec3(.36,.48,.2),vec3(.95,.72,.16),smoothstep(-.6,-.1,q.y).oneMinus().mul(step(.05,state.x)))
      color.assign(vec4(mix(select(state.x.lessThan(.05),vec3(.62,.6,.42),green),yellow,open),smoothstep(.82,1,rim).oneMinus()))
      if (eyes) If(open.greaterThan(.5),() => { color.assign(mix(color,rays(length(vec2(q.x,q.y.mul(1.22))),turn,state.w),beside)) })
    })
    If(color.a.lessThan(.03),() => { Discard() })
    return vec4(color.rgb.mul(lit),color.a)
  })()

  const glow = varyingProperty('vec4','glow'), tilt = varyingProperty('float','tilt')
  const flying = Fn(() => {
    const root = attribute('root','vec4'), spoke = attribute('spoke','vec4'), blown = attribute('blown','vec4'), luck = attribute('luck','float')
    const own = spoke.w, other = fract(own.mul(13.7)).toVar()
    // They let go over half a second or so, not all at once.
    const age = time.sub(blown.x).sub(own.mul(.5)).toVar(), lands = blown.w.greaterThan(-50).toVar()
    const life = select(lands,landing+1.8,other.mul(2.4).add(3.4)).toVar()
    const at = vec4(2,2,2,1).toVar(), wide = float(0).toVar()
    If(age.greaterThan(0).and(age.lessThan(life)),() => {
      // Landing, it comes gently to a stop.
      const u = min(1,age.div(landing)).toVar(), t = select(lands,u.sub(u.mul(u).mul(u).div(3)).mul(landing),age).toVar()
      const airy = select(lands,u.mul(u).oneMinus(),1).toVar()
      const p = bent(root,luck,float(1),blown.x,attribute('parted','vec2'),root.w).add(spoke.xyz).toVar()
      p.xz.addAssign(blown.yz.mul(exp(t.negate().mul(1.6)).oneMinus()).div(1.6))
      // A puff keeps together as it goes, and only slowly spreads.
      p.xz.addAssign(vec2(...breeze).mul(t.sub(exp(t.negate().mul(.9)).oneMinus().div(.9))).mul(luck.mul(.4).add(1.35).add(other.mul(.6))))
      p.xz.addAssign(airy.mul(min(1,age.mul(.7))).mul(.3).mul(vec2(sin(age.mul(1.3).add(own.mul(40))),cos(age.mul(1.1).add(own.mul(23))))))
      const lift = other.mul(.7).add(.5).mul(exp(age.negate().mul(1.1)).oneMinus()).add(age.mul(.13)).toVar()
      p.y.assign(select(lands,mix(p.y.add(lift),blown.w,u.mul(u).mul(float(3).sub(u.mul(2)))),p.y.add(lift).add(sin(age.mul(1.9).add(own.mul(31))).mul(.1))))
      tilt.assign(airy.mul(.35).mul(sin(age.mul(1.7).add(own.mul(20)))))
      const shown = smoothstep(0,.25,age).mul(smoothstep(life.mul(.4),life,age).oneMinus()).mul(.88).toVar()
      // The down holds the light a little, against the sun most of all.
      const light = mix(lightOn(p),ambient.mul(.72).add(direct.mul(.5)),.6).mul(1.05).add(direct.mul(.2)).add(night.mul(vec3(.05,.07,.12)))
      at.assign(drawn(p))
      wide.assign(scale.mul(fract(own.mul(7.7)).mul(.07).add(.17)).mul(mix(.55,1,smoothstep(0,.5,age))).div(at.w))
      // From among them they are small things, and none of them is a fog in front of his eye.
      If(cameraProjectionMatrix.element(2).w.notEqual(0),() => { wide.mulAssign(.75); shown.mulAssign(smoothstep(.4,1,at.w)) })
      glow.assign(vec4(vec3(1,.985,.94).mul(light),shown))
    })
    pointSize.assign(wide)
    return at
  })()
  const parasol = Fn(() => {
    const p = across(), c = cos(tilt), s = sin(tilt), q = vec2(p.x.mul(c).sub(p.y.mul(s)),p.x.mul(s).add(p.y.mul(c))).toVar()
    // A little parasol of down, thin at the edges, and the seed hanging under it.
    const dome = q.sub(vec2(0,-.42)).mul(vec2(1.05,1.9)).toVar()
    const down = smoothstep(.35,1.05,length(dome)).oneMinus().mul(smoothstep(0,.6,dome.y).mul(.45).oneMinus()).toVar()
    const grain = smoothstep(.12,.26,abs(q.x)).oneMinus().mul(step(-.1,q.y)).mul(step(q.y,.8)).mul(mix(.4,.9,step(.4,q.y))).toVar()
    const a = max(down,grain).toVar()
    If(a.lessThan(.03),() => { Discard() })
    return vec4(glow.rgb.mul(mix(1,.5,grain.mul(down.oneMinus()))),glow.a.mul(a))
  })()

  const clear = {transparent:true,depthWrite:false}
  return [made({},stem(true),stem(false)),made(clear,[heads(true),disc(true)],[heads(false),disc(false)]),made(clear,[flying,parasol])]
}
