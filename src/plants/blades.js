import { DoubleSide, NodeMaterial } from 'three/webgpu'
import { Fn, If, abs, attribute, cameraPosition, clamp, cos, distance, dot, exp, floor, fract, mat2, max, min, mix, positionGeometry, pow, select, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { centroid } from '../drawing/nodes.js'
import { field } from '../drawing/stencil.js'
import { burning } from '../shading/burn.js'
import { trails, worn } from '../shading/marks.js'
import { nearness } from '../shading/near.js'
import { live, see } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { clearOf, dithered } from '../shading/skyward.js'
import { regrow } from '../world/burn.js'

/* A blade of grass, for grass.js. From his eyes they have two sides and a rib, light comes through
   them, and one sees the wind come. `fine` is for the slender ones right in front of him. */
export function bladeMaterial(slots, fine = false) {
  const {night, dusk, dawn, rain, soaked, ambient, direct, toSun, cloudMap, gust, cloudLight, shadowAt, lampLight, flyLight, fireLight, gustAt} = skyLight(slots)
  const {clock, blastAge, blastLight, blastPush, burnAt, charred, fromBeam} = burning(slots), {closeTo, aside, against} = nearness(slots)
  const {trailAt, shakenAt} = trails(slots), {wornAt} = worn(slots)
  const time = live(slots.time,'float'), density = live(slots.density,'float'), sparse = live(slots.sparse,'float')
  const tint = centroid('vec3','tint'), blade = varyingProperty('vec3','blade')
  const growing = eyes => Fn(() => {
    const spot = attribute('spot','vec4'), trait = attribute('trait','vec4'), stem = attribute('stem','vec4'), rank = attribute('rank','float')
    const c = cos(trait.x).toVar(), s = sin(trait.x).toVar()
    const turn = mat2(vec2(c,s),vec2(s.negate(),c)).toVar()
    const off = turn.mul(stem.xy).toVar()
    const root = vec3(spot.x.add(off.x),spot.y.add(dot(trait.zw,off)),spot.z.add(off.y)).toVar()
    const t = stem.w.toVar()
    const luck = fract(stem.z.add(spot.x.mul(3.7)).add(spot.z.mul(5.3))).toVar()
    // A few stalks stand above the rest and carry seed.
    const seedling = step(.977,luck).mul(step(.3,trait.y)).toVar()
    // Far off, over the ground, they stand in front of each other, and half would do.
    const most = select(sparse.greaterThan(0),min(density,mix(1,sparse,smoothstep(9,34,distance(root.xz,cameraPosition.xz)))),density).toVar()
    // Tufts past the density limit shrink away rather than vanish.
    const size = spot.w.mul(luck.mul(.4).add(.8)).mul(seedling.mul(.75).add(1)).mul(smoothstep(most,most.add(.15),rank).oneMinus()).toVar()
    const p = vec3(root).toVar()
    // Every vertex of a blade shares its root and rank. Collapsed blades stay at their root,
    // all in one point, and never get to the trail, wind, fire and shadows.
    const close = eyes ? closeTo(root,2,9).toVar() : null
    If(fine ? close.notEqual(0).and(size.notEqual(0)) : size.notEqual(0),() => {
      // Short and sparse where animals keep passing.
      size.mulAssign(smoothstep(.25,.95,wornAt(root.xz).add(luck.sub(.5).mul(.3))).mul(.85).oneMinus())
      const flat2 = positionGeometry.xz.toVar()
      // Broad ones suit someone up in the air. Beside him they are slender.
      if (fine) size.mulAssign(fract(luck.mul(7.3)).mul(.5).add(.8).mul(close))
      else if (eyes) flat2.subAssign(attribute('broad','vec3').xy.mul(.42).mul(close))
      p.assign(root.add(vec3(turn.mul(flat2).mul(size).mul(seedling.mul(.5).oneMinus()),positionGeometry.y.mul(size)).xzy))
      const weight = t.mul(t).mul(size).mul(.8).toVar()

      // Burn to stubble, hold, then grow back blade by blade.
      const fire = burnAt(root.xz).toVar()
      const caught = select(fire.y.greaterThan(0),smoothstep(.12,.5,fire.y.add(luck.sub(.5).mul(.4))),0).toVar()
      const age = fire.x.sub(luck.mul(.25)).toVar()
      const char = charred(age.sub(max(0,age.sub(3)).mul(luck.sub(.5)).mul(.35))).mul(caught).toVar()
      p.assign(mix(p,root,char.mul(luck.mul(.14).add(.72))))

      // Long swells crossing the field, with a quicker shiver on top.
      const swell = see(cloudMap,root.xz.mul(.05).sub(vec2(time.mul(.045),time.negate().mul(.016)))).r.toVar()
      const shiver = sin(root.x.mul(3.1).add(root.z.mul(2.3)).sub(time.mul(3.4)).add(luck.mul(5))).toVar()
      const squall = gustAt(root.xz).toVar()
      const breeze = vec2(.94,-.34).mul(smoothstep(.35,.75,swell).mul(.5).add(shiver.mul(.06)).add(.05)).toVar()
      const paw = eyes ? see(cloudMap,root.xz.mul(vec2(.021,.03)).sub(vec2(time.mul(.052),time.negate().mul(.026)))).r.toVar() : null
      if (eyes) {
        // From in here one sees it coming, one long wave after another.
        paw.assign(smoothstep(.48,.72,paw).mul(sin(time.mul(5).add(root.x.mul(1.3)).add(luck.mul(3))).mul(.2).add(.8)))
        breeze.addAssign(vec2(.94,-.34).mul(paw).mul(.42))
      }
      breeze.addAssign(gust.xy.mul(squall).mul(sin(time.mul(17).add(root.x.mul(2)).add(luck.mul(6))).mul(.32).add(1.25)))
      p.xz.addAssign(weight.mul(breeze))
      p.y.subAssign(weight.mul(squall).mul(.42))
      // Pressed flat where a foot is or was, and lighter for showing its side.
      const flat3 = trailAt(root.xz).toVar()
      const laid = flat3.z.mul(luck.mul(.4).add(.8)).toVar()
      p.xz.addAssign(weight.mul(flat3.xy).mul(1.15))
      p.y.subAssign(weight.mul(laid).mul(.72))
      // Wet, it hangs lower, and shivers wherever a drop gets it.
      If(soaked.greaterThan(.01),() => {
        const beat = time.mul(luck.add(1.9)).add(luck.mul(47)).toVar()
        const hit = step(fract(sin(floor(beat).mul(12.9).add(luck.mul(91))).mul(4375.5)),rain.mul(.5)).mul(exp(fract(beat).negate().mul(7))).toVar()
        p.y.subAssign(weight.mul(soaked.mul(.2).add(hit.mul(.42))))
        p.xz.addAssign(weight.mul(hit).mul(.3).mul(vec2(sin(luck.mul(50)),cos(luck.mul(50)))))
      })
      if (eyes) p.addAssign(aside(root.xz,p,1.7).mul(t))
      // The shot's pressure wave rolls outward and flattens the field.
      const shot = fromBeam(root.xz).toVar(), beam = shot.z
      // A fingertip sends out the same ring as a shot does, only smaller and slower.
      const blastWave = blastPush.mul(exp(abs(beam.sub(blastAge.mul(mix(4.5,10,step(.9,blastPush))))).negate().mul(mix(2.2,.9,step(.9,blastPush))))).mul(exp(blastAge.negate().mul(2.6))).toVar()
      p.xz.addAssign(shot.xy.mul(weight).mul(blastWave).mul(2.1))
      p.y.subAssign(weight.mul(blastWave).mul(.55))

      // Dark at the root, warmer toward the tip, drier in some patches.
      const dry = trait.y
      const tip = mix(vec3(.17,.36,.055),vec3(.62,.6,.13),clamp(dry.mul(.75).add(luck.sub(.5).mul(.45)),0,1)).toVar()
      tip.assign(mix(tip,vec3(.78,.6,.27),seedling.mul(step(.4,t))))
      const color = mix(vec3(.035,.095,.04),tip,pow(t,.85).mul(.84).add(.16)).toVar()
      color.mulAssign(luck.mul(.2).add(.9))
      color.mulAssign(smoothstep(.5,.8,swell).mul(.3).mul(t).add(1).add(squall.mul(.45).mul(t)).add(laid.mul(.16).mul(t)))

      // Rain deepens it, and puts a cold shine along whatever lies over.
      color.mulAssign(mix(vec3(1),vec3(.78,.88,.84),soaked))
      color.addAssign(vec3(.055,.075,.08).mul(soaked).mul(smoothstep(.45,.9,t)).mul(step(.55,luck)))

      // Dew turns it silver, except where something has been through.
      const dewy = select(dawn.greaterThan(.02),dawn.mul(shakenAt(root.xz).oneMinus()),0).toVar()
      // Only the tips have it, and not every one.
      if (eyes) dewy.mulAssign(step(.6,luck).mul(.4).add(.35))
      color.assign(mix(color,vec3(.4,.52,.46).mul(t.mul(.5).add(.5)).add(color.mul(.35)),dewy.mul(t.mul(.36).add(.16)).mul(luck.mul(.6).add(.7))))

      const at = root.add(vec3(0,t.mul(.2).mul(size).add(.12),0)).toVar()
      const lit = shadowAt(at).mul(mix(.3,1,cloudLight(root))).toVar()
      // Blades glow a little when the light is behind them.
      const through = t.mul(.5).mul(smoothstep(-.5,.35,toSun.z).oneMinus()).add(1).toVar()
      const tone = color.mul(ambient.mul(t.mul(.28).add(.72)).add(direct.mul(lit).mul(t.mul(.6).add(.55)).mul(through))).mul(1.12).toVar()
      if (eyes) {
        blade.assign(vec3(attribute('broad','vec3').z,t,close))
        // Deep down between them it is dark, and toward the sun every tip is a small lamp.
        tone.mulAssign(mix(1,smoothstep(0,.75,t).mul(.5).add(.62),close.mul(.8).add(.2)))
        tone.addAssign(color.mul(vec3(1.12,1,.55)).mul(direct).mul(lit).mul(against(root)).mul(t).mul(paw.mul(.7).add(1.5)).mul(max(dusk,dawn).mul(.42).oneMinus()))
        tone.addAssign(ambient.mul(.1).add(direct.mul(lit).mul(.16)).mul(paw).mul(t).mul(vec3(.9,1,.75)))
      }
      tone.addAssign(color.mul(vec3(1,.62,.34)).mul(lampLight(at)).mul(3.4).mul(t.mul(.7).add(.3)))

      tone.addAssign(color.mul(2.1).add(.015).mul(vec3(.75,.85,.2)).mul(flyLight(at)).mul(t.mul(.7).add(.3)))

      // Firelight, warm on the tips and brighter in the dark.
      tone.addAssign(color.add(.02).mul(vec3(1,.4,.1)).mul(fireLight(at)).mul(mix(1.5,2.9,night)).mul(t.mul(.75).add(.25)))

      tone.assign(mix(tone,vec3(.03,.022,.024).mul(ambient.add(direct.mul(lit))),min(1,char.mul(1.25))))
      // New shoots come in paler before they match the rest.
      const fresh = caught.mul(smoothstep(regrow.start-.4,regrow.start+1.5,age)).mul(smoothstep(regrow.end-1.1,regrow.end+3,age).oneMinus()).toVar()
      tone.assign(mix(tone,vec3(.36,.6,.12).mul(ambient.add(direct.mul(lit))).mul(t.mul(.8).add(.4)),fresh.mul(.6).mul(char.oneMinus())))
      tone.addAssign(vec3(1,.26,.03).mul(caught).mul(step(0,age)).mul(exp(age.negate().mul(1.9))).mul(t.mul(1.3).add(.35)).mul(sin(clock.mul(17).add(luck.mul(40))).mul(.5).add(.7)))
      // Here and there the end of a stalk goes on glowing.
      tone.addAssign(vec3(1.5,.3,.04).mul(char).mul(step(.74,luck)).mul(smoothstep(.45,1,t)).mul(step(0,age)).mul(exp(max(0,age.sub(luck.mul(3))).negate().mul(.75))).mul(sin(clock.mul(luck.mul(4).add(3)).add(luck.mul(90))).mul(.4).add(.6)))
      tone.addAssign(vec3(1,.33,.08).mul(exp(beam.negate().mul(1.15))).add(vec3(.8,.1,.16).mul(.4).mul(exp(beam.negate().mul(.5)))).mul(blastLight).mul(t.mul(.6).add(.2)))
      tint.assign(tone)
    })
    return p
  })()
  const painted = eyes => Fn(() => {
    const color = max(tint,0).toVar()
    if (eyes) {
      clearOf(dithered())
      // Folded along the middle: one half has the light, the other has not.
      const rib = smoothstep(.06,.16,abs(blade.x)).oneMinus()
      color.mulAssign(blade.z.mul(mix(-.15,.1,step(0,blade.x)).mul(smoothstep(0,.1,blade.y)).add(rib.mul(.16).mul(blade.y.oneMinus()))).add(1))
    }
    return vec4(color,1)
  })()
  const material = new NodeMaterial(), above = fine ? null : [growing(false),painted(false)], within = [growing(true),painted(true)]
  Object.assign(material,field,{side:DoubleSide})
  /* Whether somebody looks at it from among the grass; see inside.js. */
  material.dress = eyes => { [material.positionNode,material.fragmentNode] = eyes ? within : above ?? within; material.needsUpdate = true }
  material.dress(fine)
  return material
}
