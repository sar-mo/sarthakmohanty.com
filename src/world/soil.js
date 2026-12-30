import { MeshStandardNodeMaterial } from 'three/webgpu'
import { Fn, If, Loop, abs, add, all, atan, clamp, cos, dot, exp, float, floor, fract, length, lessThan, mat2, max, min, mix, mul, normalize, output, positionGeometry, pow, property, select, sin, smoothstep, step, sub, varying, vec2, vec3, vec4 } from 'three/tsl'
import { burning } from '../shading/burn.js'
import { froth as foamOf } from '../shading/froth.js'
import { graining } from '../shading/grain.js'
import { bankAt, poolAt, reclaimedAt, sandAt, shadeOf, tilledAt, vergeAt, offshore } from '../shading/land.js'
import { inStrip, onStrip, running, worn } from '../shading/marks.js'
import { nearness } from '../shading/near.js'
import { map, see } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { waves } from '../shading/waves.js'
import { foam } from './foam.js'
import { risen } from './terrain.js'

/*
 * The look of the ground, for ground.js: soil, sand, the bed of the water, the trail, scorch marks
 * and puddles.
 */
export function soilMaterial(options, slots) {
  const {night, rain, soaked, brim, cover, ambient, direct, toSun, cloudLight, shadowAt, lampLight, flyLight, fireLight} = skyLight(slots)
  const {clock, blastLight, singed, burnAt, charred, fromBeam} = burning(slots), {flood, seaward} = waves(slots), {lensTo, closeTo} = nearness(slots)
  const {hash, grain, piece, stony, strawy, leafy} = graining(slots), {wornAt} = worn(slots), {runoffAt} = running(slots)
  const [turfMap,bedMap,shoreMap,printMap] = [slots.turfMap,slots.bedMap,slots.shoreMap,slots.printMap].map(slot => map(slot))
  const field = varying(vec3(positionGeometry.x,positionGeometry.z,positionGeometry.y.negate()))
  const soilTone = property('vec3','soilTone'), smolder = property('vec3','smolder'), wet = property('float','wet'), under = property('float','under')
  // How black, how hot, how long a puddle stays boiled away here, and how
  // much soot is still afloat once the water has come back.
  const soot = Fn(([p]) => {
    const f = burnAt(p).toVar()
    const lit = f.y.mul(step(0,f.x)).toVar()
    return vec4(charred(f.x).mul(f.y),lit.mul(exp(f.x.negate().mul(1.5))),lit.mul(smoothstep(0,.25,f.x)).mul(sub(1,smoothstep(1.8,6.5,f.x))),lit.mul(sub(1,smoothstep(4,21,f.x))))
  },{ p: 'vec2',return: 'vec4' })
  // The map is coarse, so blend its four nearest cells.
  const smoothSoot = Fn(([p]) => {
    const c = float(.11722488).toVar()
    const g = p.div(c).sub(.5).toVar()
    const f = fract(g).toVar()
    const a = floor(g).add(.5).mul(c).toVar()
    return mix(mix(soot(a),soot(a.add(vec2(c,0))),f.x),mix(soot(a.add(vec2(0,c))),soot(a.add(vec2(c))),f.x),f.y)
  },{ p: 'vec2',return: 'vec4' })
  // Round, each in its own time, and wider the more has fallen.
  const dabs = Fn(([p]) => {
    const home = floor(p).toVar()
    const luck = hash(home).toVar()
    return add(.3,mul(.62,luck)).add(mul(.75,smoothstep(.12,.62,length(p.sub(home).sub(.5).sub(mul(.62,vec2(hash(home.add(3.1)),hash(home.add(7.3))).sub(.5)))))))
  },{ p: 'vec2',return: 'float' })
  const soil = (eyes, {foamSpot, foamOnSand, hearty, kept}) => Fn(() => {
    soilTone.assign(vec3(1))
    const p = field.xz.toVar()
    const n = grain(p.mul(1.3)).add(mul(.3,grain(p.mul(8)))).toVar()
    const turf = vec4(0).toVar()
    const bed = vec4(0).toVar()
    If(all(lessThan(abs(p),vec2(55.8))),() => {
      const at = p.div(112).add(.5).toVar()
      turf.assign(see(turfMap,at))
      bed.assign(see(bedMap,at))
    }).Else(() => {
      turf.assign(vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p)))
      bed.assign(vec4(sandAt(p),bankAt(p),poolAt(p),1))
    })
    // Each kind of ground is only worked out where some of it shows.
    const sandy = bed.x.toVar()
    const froth = float(0).toVar()
    const come = float(0).toVar()
    const damp = float(0).toVar()
    const bare = float(1).toVar()
    const cover_ = float(0).toVar()
    // The first drops each leave a dark spot. The spots join up, and when it dries it
    // dries in patches. Under the oak little of it ever gets this far.
    const roof = turf.w.toVar()
    const wetted = float(0).toVar()
    If(soaked.greaterThan(0),() => {
      const spots = mix(min(dabs(mat2(vec2(.83,.56),vec2(-.56,.83)).mul(p).mul(4.6)),dabs(mat2(vec2(.34,-.94),vec2(.94,.34)).mul(p).mul(6.3).add(3.7))),grain(p.mul(.8)).mul(.7).add(mul(.3,grain(p.mul(4)))),max(smoothstep(0,.02,sub(.02,rain)),smoothstep(.45,.8,soaked))).toVar()
      wetted.assign(smoothstep(0,.2,soaked.mul(1.35).mul(sub(1,mul(.78,roof))).sub(spots.mul(.95))))
    })
    If(sandy.lessThan(.9),() => {
      const edge = turf.x.add(mul(.75,n.sub(.65))).toVar()
      const moss = turf.y.mul(smoothstep(.35,.95,n.add(mul(.25,turf.y)))).toVar()
      const lawn = mix(vec3(.075,.13,.04),vec3(.25,.31,.085),n.mul(.7)).toVar()
      if (eyes) {
        // Out past the edge the grass gives out, and the ground is painted like it from there on.
        const outer = smoothstep(44,58,max(abs(p.x),abs(p.y))).toVar()
        If(outer.greaterThan(0),() => {
          const drier = sub(.55,mul(.31,sin(p.x.mul(.55).add(p.y.mul(.31)).add(1.2)))).sub(mul(.24,sin(p.y.mul(.73).sub(p.x.mul(.4))))).toVar()
          const low = grain(p.mul(.23).add(5)).mul(.65).add(mul(.35,grain(p.mul(.71)))).toVar()
          const lush = smoothstep(1.1,1.7,sin(p.x.mul(.16).add(p.y.mul(.07))).add(sin(p.y.mul(.19).sub(p.x.mul(.05)).add(2)))).toVar()
          const painted = mix(vec3(.13,.235,.05),vec3(.43,.45,.115),clamp(drier.mul(.5).add(low.mul(.9)).sub(.2),0,1)).toVar()
          painted.mulAssign(add(.8,mul(.4,n)).mul(sub(1,mul(.3,lush))))
          lawn.assign(mix(lawn,painted,outer))
        })
      }
      cover_.assign(max(smoothstep(-.5,.3,edge),moss.mul(.7)))
      bare.assign(sub(1,cover_))
      soilTone.assign(mix(vec3(.48,.33,.19).mul(add(.75,mul(.36,n))),lawn,cover_))
      soilTone.assign(mix(soilTone,vec3(.46,.33,.2).mul(add(.75,mul(.36,n))),sub(1,smoothstep(.6,1.35,length(p.sub(vec2(-1.064,1.4))).add(mul(.5,n.sub(.6)))))))
      // Where the animals have made a way of their own.
      const way = wornAt(p).toVar()
      If(way.greaterThan(.02),() => {
        soilTone.assign(mix(soilTone,vec3(.4,.29,.17).mul(add(.75,mul(.36,n))),smoothstep(.25,.9,way.add(mul(.35,n.sub(.65)))).mul(.85)))
      })
      // The old garden's beds, dark and crumbly, going back to grass in places.
      const dug = turf.z.toVar()
      If(dug.greaterThan(0),() => {
        soilTone.assign(mix(soilTone,vec3(.27,.175,.105).mul(add(.62,mul(.6,n))),smoothstep(.1,.6,dug.add(mul(.5,n.sub(.65))))))
      })
      // Leaf litter: overlapping flecks, thickest near the trunk.
      const litter = roof.toVar()
      const fleck = mat2(vec2(.8,.6),vec2(-.6,.8)).mul(p).mul(6.5).toVar()
      const pick = hash(floor(fleck)).toVar()
      const pick2 = hash(floor(fleck.yx.mul(.83).add(4))).toVar()
      const leaves = mix(vec3(.2,.105,.045),vec3(.6,.3,.075),pick.mul(pick2)).toVar()
      leaves.assign(mix(leaves,vec3(.74,.47,.12),step(.86,pick)))
      soilTone.assign(mix(soilTone,leaves,smoothstep(.15,.95,litter.add(mul(.5,n.sub(.65))).add(mul(.35,pick2.sub(.5))))))
    })
    // Sand: pale and plain, darker where the sea has just been.
    If(sandy.greaterThan(.001),() => {
      const s = offshore(p).toVar()
      const ripple = sin(s.mul(7).add(mul(1.6,sin(p.y.mul(1.3).add(s.mul(.7))))).add(n.mul(3))).mul(sub(1,smoothstep(-2.6,-1.6,s))).toVar()
      const grit = mix(vec3(.74,.525,.28),vec3(.87,.655,.375),n.mul(.75).add(mul(.05,ripple))).toVar()
      const speck = hash(floor(p.mul(17))).toVar()
      grit.mulAssign(sub(1,mul(.2,step(.965,speck))))
      grit.assign(mix(grit,vec3(.86,.76,.6),step(.988,hash(floor(p.mul(15)).add(7)))))
      const q = onStrip(p).toVar()
      If(inStrip(q),() => {
        const memory = see(shoreMap,q).toVar()
        damp.assign(memory.w)
        froth.assign(kept ? 1 : memory.z)
        // A print is only ever seen by its lit and shaded sides.
        const e = vec2(.045).toVar()
        const marked = see(printMap,q).xy.toVar()
        const print = marked.x.toVar()
        come.assign(marked.y)
        const lean = vec2(see(printMap,onStrip(p.add(vec2(e.x,0)))).x.sub(print),see(printMap,onStrip(p.add(vec2(0,e.y)))).x.sub(print)).toVar()
        grit.mulAssign(clamp(sub(1,dot(lean,normalize(toSun.xz.add(vec2(.0001)))).mul(mix(.75,.35,night))).add(min(print,0).mul(.2)),.5,1.35))
      })
      // Soaked sand is dark and cool, then goes pale in patches as it dries.
      const drying = smoothstep(.16,.62,damp.add(mul(.16,n.sub(.65)))).toVar()
      grit.assign(mix(grit,grit.mul(vec3(.55,.5,.46)),drying))
      // Pale sand would burn out under its eye at night.
      grit.divAssign(add(1,mul(1.3,lampLight(field))))
      soilTone.assign(mix(soilTone,grit,smoothstep(.3,.62,sandy.add(mul(.35,n.sub(.65))))))
      // Rain goes straight in: it darkens sand, and never makes it shine.
      soilTone.assign(mix(soilTone,soilTone.mul(vec3(.66,.61,.57)),wetted.mul(sandy).mul(sub(1,drying))))
      damp.assign(smoothstep(.55,1,damp).mul(sandy))
    })
    if (eyes) {
      const by = closeTo(field,2,8.5).toVar()
      const shallow = bed.y.toVar()
      If(by.greaterThan(.01),() => {
        const sunward = normalize(toSun.xz.add(.0001)).toVar()
        const open_ = bare.mul(sub(1,smoothstep(0,.35,roof))).mul(sub(1,smoothstep(.1,.4,sandy))).mul(smoothstep(-.02,.1,shallow)).mul(by).toVar()
        If(open_.greaterThan(.01),() => {
          // Trodden earth: a crust that has cracked into flakes, grit, and what has been dropped on it.
          const crust = grain(p.mul(vec2(9,13)).add(mul(2,grain(p.mul(4))))).toVar()
          const grit_ = grain(p.mul(vec2(61,53))).toVar()
          const crack = abs(grain(p.mul(vec2(5,6)).add(mul(.6,grain(p.mul(19))))).sub(.5)).toVar()
          soilTone.mulAssign(add(1,open_.mul(mul(.14,smoothstep(.42,.5,crust).sub(.5)).add(mul(.16,smoothstep(.72,.8,grit_).sub(sub(1,smoothstep(.2,.28,grit_))))).sub(mul(.3,sub(1,smoothstep(.008,.026,crack))).mul(smoothstep(.4,.7,grain(p.mul(1.3).add(7))))))))
          soilTone.assign(strawy(soilTone,p,7,2,.3,open_))
          soilTone.assign(stony(soilTone,p,15,11,.3,open_,sunward,wetted))
          soilTone.assign(stony(soilTone,p,6,23,.2,open_,sunward,wetted))
        })
        If(cover_.greaterThan(.01),() => {
          const turfy = cover_.mul(sub(1,roof)).mul(by).toVar()
          const low = grain(p.mul(vec2(31,27)).add(3)).mul(.6).add(grain(p.mul(11)).mul(.4)).toVar()
          soilTone.assign(mix(soilTone,mix(vec3(.085,.08,.035),vec3(.2,.27,.07),floor(low.mul(3.99)).div(3)),turfy.mul(.75)))
          soilTone.assign(strawy(soilTone,p,8,4,.4,turfy.mul(.8)))
        })
        If(roof.greaterThan(.02),() => {
          const littered = smoothstep(.02,.4,roof).mul(by).toVar()
          const mould = mix(vec3(.13,.075,.04),vec3(.26,.15,.07),floor(grain(p.mul(17)).mul(2.99)).div(2)).toVar()
          soilTone.assign(mix(soilTone,mould,littered.mul(.9)))
          Loop(4,({ i }) => {
            soilTone.assign(leafy(soilTone,p.mul(mat2(vec2(.8,.6),vec2(-.6,.8))).add(float(i).mul(3.7)),add(4.2,mul(.8,float(i))),float(i).mul(13),add(.45,mul(.45,roof)),littered))
          })
        })
        If(sandy.greaterThan(.3),() => {
          const dryish = by.mul(smoothstep(.3,.7,sandy)).mul(smoothstep(-.3,.2,shallow)).toVar()
          const run_ = offshore(p).toVar()
          // The wind lays it in small waves, one side of each in the light.
          const wave = sin(run_.add(mul(.12,sin(p.y.mul(2.3)))).add(mul(.22,grain(p.mul(1.7)))).mul(31)).toVar()
          const calm = smoothstep(.35,.65,grain(p.mul(.6).add(9))).mul(sub(1,damp)).toVar()
          soilTone.mulAssign(add(1,dryish.mul(mul(.075,wave).mul(calm).add(mul(.2,smoothstep(.7,.8,grain(p.mul(vec2(57,63)))).sub(sub(1,smoothstep(.2,.3,grain(p.mul(vec2(57,63)))))))))))
          soilTone.assign(stony(soilTone,p,9,31,.075,dryish,sunward,wetted))
          const at = piece(p,8,41).toVar()
          const shell = step(at.z,.05).mul(smoothstep(0,.03,sub(.12,length(at.xy.mul(vec2(1,1.3)))))).mul(step(-.05,at.y)).toVar()
          soilTone.assign(mix(soilTone,vec3(.93,.84,.74).mul(add(.82,mul(.25,step(.5,fract(atan(at.x,at.y.add(.08)).mul(2.6)))))),shell.mul(dryish)))
        })
      })
    }
    const fire = select(singed.lessThan(.5),vec4(0),smoothSoot(p.add(mul(.12,vec2(grain(p.mul(5)).sub(.5),grain(p.mul(5).add(9)).sub(.5)))))).toVar()
    const black = smoothstep(.1,.6,fire.x.add(mul(.35,n.sub(.65)))).toVar()
    If(black.greaterThan(0),() => {
      soilTone.assign(mix(soilTone,mix(vec3(.045,.032,.034),vec3(.15,.125,.125),grain(p.mul(11)).mul(.55)),black.mul(.9)))
    })
    // Mud along the stream, and under it a bed of silt and small stones.
    const side = bed.y.toVar()
    If(sandy.greaterThan(0).and(side.lessThan(1.6)),() => {
      soilTone.mulAssign(mix(vec3(1),vec3(.6,.55,.5),sandy.mul(sub(1,damp)).mul(sub(1,smoothstep(-.1,1.3,side.add(mul(.7,n.sub(.65))))))))
    })
    If(side.lessThan(1),() => {
      const muddy = sub(1,smoothstep(.02,.62,side.add(mul(.5,n.sub(.65))))).mul(sub(1,mul(.75,sandy))).toVar()
      soilTone.assign(mix(soilTone,vec3(.3,.21,.125).mul(add(.7,mul(.4,n))),muddy.mul(.85)))
      If(side.lessThan(.12),() => {
        const lie = p.mul(vec2(5.2,6.4)).add(mul(.7,vec2(grain(p.mul(3)),grain(p.mul(3).add(7))))).toVar()
        const pick = hash(floor(lie)).toVar()
        const round = length(fract(lie).sub(.5)).toVar()
        const stone = mix(vec3(.24,.21,.16),vec3(.52,.48,.4),pick).toVar()
        // Loose sand has fewer of them in it.
        pick.mulAssign(sub(1,mul(.6,sandy)))
        const silt = mix(vec3(.2,.16,.095).mul(add(.7,mul(.5,n))),stone,sub(1,smoothstep(.36,.5,round)).mul(step(.45,pick))).toVar()
        soilTone.assign(mix(soilTone,silt,sub(1,smoothstep(-.06,.12,side.add(mul(.12,n.sub(.65))))).mul(sub(1,mul(.85,sandy)))))
      })
      soilTone.mulAssign(mix(1,.72,sub(1,mul(.8,sandy)).mul(sub(1,smoothstep(.02,.34,side.add(mul(.2,n.sub(.65))))))))
    })
    If(wetted.greaterThan(0),() => {
      // Bare earth drinks it and goes dark and rich, fallen leaves deepen, and the roots of
      // the grass hardly change.
      soilTone.mulAssign(mix(vec3(1),mix(vec3(.82,.86,.84),mix(vec3(.5,.46,.45),vec3(.74,.62,.52),roof),bare),wetted.mul(sub(1,sandy)).mul(sub(1,black))))
    })
    // Cloud shadow drifts over; puddles darken the mud around them.
    soilTone.mulAssign(mix(.68,1.06,cloudLight(field)))
    const q = bed.z.toVar()
    If(q.lessThan(1.7),() => {
      q.addAssign(mul(.32,grain(p.mul(2.6)).sub(.5)).add(mul(.08,grain(p.mul(9)).sub(.5))))
    })
    // It rises in the puddles there are, and finds every other hollow.
    const rills = float(0).toVar()
    If(brim.greaterThan(.01),() => {
      q.subAssign(brim.mul(risen.out).mul(sub(1,smoothstep(1.2,1.7,q))))
      const r = runoffAt(p.add(mul(.18,vec2(grain(p.mul(2.1)).sub(.5),grain(p.mul(2.1).add(5)).sub(.5))))).toVar()
      const open_ = max(smoothstep(.35,.75,bare),0).mul(sub(1,smoothstep(.1,.4,sandy))).mul(sub(1,mul(.9,roof))).mul(smoothstep(.1,.5,side)).toVar()
      q.assign(min(q,sub(1.5,mul(.85,smoothstep(-.02,.3,r.x.add(mul(.1,grain(p.mul(6)).sub(.5))).sub(sub(1,brim.mul(.8))))).mul(open_))))
      // What cannot stand runs on down in threads, as long as more is coming.
      rills.assign(smoothstep(.36,.62,r.y.add(mul(.12,grain(p.mul(vec2(5,5))).sub(.5)))).mul(open_).mul(smoothstep(.1,.5,rain)).mul(brim).mul(sub(1,smoothstep(0,.4,r.x))))
      If(rills.greaterThan(.01),() => {
        const way = r.zw.mul(1.7).toVar()
        const s = fract(clock.mul(.8)).toVar()
        const a = grain(p.sub(way.mul(s).mul(.6)).mul(vec2(9))).toVar()
        const b = grain(p.sub(way.mul(fract(s.add(.5))).mul(.6)).mul(9).add(3.7)).toVar()
        rills.mulAssign(add(.35,mul(.65,smoothstep(.42,.72,mix(a,b,abs(mul(2,s).sub(1)))))))
      })
    })
    soilTone.mulAssign(mix(.52,1,smoothstep(.95,1.4,q)))
    wet.assign(max(max(sub(1,smoothstep(.93,1,q)),damp.mul(.34)),max(wetted.mul(bare).mul(sub(1,sandy)).mul(sub(1,roof)).mul(add(.1,mul(.2,brim).mul(smoothstep(.45,.8,n)))),rills.mul(.55))))
    const puddle = sub(1,smoothstep(.93,1,q)).toVar()
    // The bottom of a puddle does not shine. The water over it does that.
    under.assign(sub(1,mul(.8,puddle).mul(sub(1,smoothstep(1.12,1.26,bed.z)))))
    If(fire.z.greaterThan(0),() => {
      // A shot boils its way through a puddle. The burnt bed shows until the
      // water closes over it from both sides, and leaves its soot on top.
      wet.mulAssign(sub(1,smoothstep(.16,.4,fire.z.add(mul(.34,grain(p.mul(3.1)).sub(.5))))))
    })
    soilTone.assign(mix(soilTone,vec3(.075,.062,.045),min(wet,puddle).mul(.4)))
    // What the wash leaves behind on the sand.
    If(froth.greaterThan(.02).and(seaward(p).lessThan(.3)),() => {
      const raft = (hearty ? foamOnSand(p,froth,foamSpot(p).sub(vec2(come,0))) : foamOnSand(p,froth)).toVar()
      soilTone.assign(mix(soilTone,mix(vec3(.72,.78,.78),vec3(.92,.93,.9),raft.y),raft.x))
    })
    If(puddle.mul(wet).mul(fire.w).greaterThan(.01),() => {
      const drift = p.add(mul(.09,vec2(sin(clock.mul(.31).add(p.y.mul(2.3))),cos(clock.mul(.27).add(p.x.mul(1.9)))))).toVar()
      const scum = smoothstep(0,.14,fire.w.sub(.1).sub(mul(.78,mul(.62,grain(drift.mul(3.6))).add(mul(.38,grain(drift.mul(12))))))).toVar()
      const ash = grain(drift.mul(15).add(3)).toVar()
      soilTone.assign(mix(soilTone,mix(vec3(.045,.036,.038),vec3(.24,.22,.21),ash.mul(ash)),scum.mul(wet).mul(.92)))
      wet.mulAssign(sub(1,mul(.82,scum)))
    })
    smolder.assign(vec3(0))
    If(fire.y.greaterThan(0),() => {
      const veins = pow(sub(1,abs(mul(2,grain(p.mul(4.5).add(vec2(0,clock.mul(.25))))).sub(1))),5).toVar()
      const patches = smoothstep(.35,.85,grain(p.mul(1.7).add(3)).add(mul(.3,fire.y))).toVar()
      smolder.assign(vec3(1,.2,.02).mul(fire.y).mul(veins.mul(1.9).mul(patches).add(mul(.3,fire.y).mul(patches)).add(.08)).mul(sub(1,wet)))
    })
    smolder.addAssign(soilTone.mul(vec3(.75,.85,.2)).mul(flyLight(field)).mul(1.6))
    // Wet grit catches the light a grain at a time.
    If(wetted.greaterThan(.3),() => {
      const bit = floor(p.mul(24)).toVar()
      const gleam = step(.982,hash(bit)).mul(add(.5,mul(.5,sin(clock.mul(1.7).add(hash(bit.add(3)).mul(40)))))).toVar()
      smolder.addAssign(gleam.mul(wetted).mul(max(bare,sandy.mul(.6))).mul(sub(1,wet)).mul(direct.mul(cloudLight(field)).mul(shadowAt(field)).mul(.9).add(ambient.mul(.18)).add(vec3(1,.62,.34).mul(lampLight(field)).mul(1.2))))
    })
    smolder.addAssign(soilTone.add(.015).mul(vec3(1,.4,.12)).mul(fireLight(field)).mul(mix(.9,1.3,night)))
    If(blastLight.greaterThan(0),() => {
      const beam = fromBeam(p).z.toVar()
      smolder.addAssign(vec3(1,.36,.1).mul(.75).mul(exp(beam.negate().mul(1.25))).add(vec3(.8,.12,.2).mul(.2).mul(exp(beam.negate().mul(.5)))).mul(blastLight))
    })
    return vec4(soilTone,1)
  })()
  const material = new MeshStandardNodeMaterial(options)
  let above, within, near = false
  material.roughness = 1
  material.emissiveNode = smolder
  // The final pass reads this to know where to put reflections.
  material.outputNode = vec4(output.rgb,wet.mul(under).oneMinus())
  /* Whether somebody looks at it from among the grass; see inside.js. */
  material.dress = eyes => { near = eyes; material.colorNode = eyes ? within : above; material.needsUpdate = true }
  /* Another foam; see foam.js. */
  material.lather = name => {
    const foam = foamOf(name,slots)
    above = soil(false,foam)
    within = soil(true,foam)
    material.dress(near)
  }
  material.lather(foam.choice)
  return material
}
