import { DoubleSide, MeshStandardNodeMaterial } from 'three/webgpu'
import { Fn, If, attribute, cameraViewMatrix, dot, exp, float, floor, fract, int, length, mat3, max, min, mix, normalGeometry, normalLocal, normalViewGeometry, normalize, positionGeometry, property, select, sin, smoothstep, step, varyingProperty, vec2, vec3, vec4, vertexColor } from 'three/tsl'
import { matrixOf } from '../drawing/nodes.js'
import { solid } from '../drawing/stencil.js'
import { burning } from '../shading/burn.js'
import { trails } from '../shading/marks.js'
import { nearness } from '../shading/near.js'
import { live, many, see, upright } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { dithered, givesWay } from '../shading/skyward.js'

/* What flora.js paints on all that grows and stays where it is, made of nodes. Change both. */
export function greenMaterial(slots, fine, pushers) {
  const {dusk, dawn, rain, soaked, direct, toSun, cloudMap, gust, cloudLight, shadowAt, gustAt} = skyLight(slots)
  const {clock, burnAt, charred} = burning(slots), {lensTo, closeTo, aside, against} = nearness(slots), {trailAt} = trails(slots)
  const time = live(slots.time,'float'), rest = live(slots.rest,'float'), leans = many(slots.leans,'vec4'), push = many(slots.push,'vec4')
  const charring = varyingProperty('float','charring'), through = varyingProperty('vec3','through'), tier = varyingProperty('float','tier'), dyed = varyingProperty('vec3','dyed')
  const color = property('vec3','leafColor')
  const standing = eyes => Fn(() => {
    const place = fine ? matrixOf('place') : null, dye = fine ? attribute('toned','vec4') : null
    const root = fine ? vec4(place.element(3).xyz,attribute('sway_','float')).toVar() : attribute('root','vec4')
    const trait = fine ? vec2(attribute('thin','float'),dye.w).toVar() : attribute('trait','vec2')
    const p = (fine ? place.mul(vec4(positionGeometry,1)).xyz : positionGeometry).toVar()
    const shut = fine ? mat3(place).mul(attribute('shut','vec3')) : attribute('shut','vec3')
    if (fine) { normalLocal.assign(normalize(mat3(place).mul(normalGeometry))); dyed.assign(dye.rgb) }
    // One gives way to the other a pixel at a time.
    const twin = fine ? float(1) : step(1.5,trait.x).toVar(), lucent = (fine ? trait.x : trait.x.sub(twin.mul(2))).toVar()
    if (eyes) tier.assign(twin.mul(closeTo(root.xyz,5,6.6)))
    const luck = fract(root.x.mul(3.7).add(root.z.mul(5.3))).toVar()
    // Each closes in its own time.
    p.addAssign(shut.mul(smoothstep(luck.mul(.5),luck.mul(.5).add(.5),rest)))
    const woody = root.w.lessThan(0).toVar()
    const fire = burnAt(select(woody,p.xz,root.xz)).toVar()
    const black = charred(fire.x).mul(smoothstep(.12,.5,fire.y)).toVar()
    const sway = max(root.w,0).toVar(), tall = (fine ? p.y : positionGeometry.y).sub(root.y).toVar()
    If(woody,() => { black.mulAssign(.72) }).Else(() => { p.assign(mix(p,root.xyz,black.mul(sway.mul(.5).add(.45)))) })
    const lean = vec2(0).toVar(), laid = trailAt(root.xz).toVar()
    If(trait.y.greaterThan(0),() => { lean.assign(leans.element(int(trait.y).sub(1)).xy) }).Else(() => {
      // Slow swells cross the field; the tips come after the stems, and every
      // stem has a small tremble of its own.
      const swell = see(cloudMap,root.xz.mul(.05).sub(vec2(time.mul(.045),time.negate().mul(.016)))).r.toVar()
      const squall = gustAt(root.xz).toVar(), run = root.x.mul(.94).sub(root.z.mul(.34)).toVar()
      lean.assign(vec2(.94,-.34).mul(smoothstep(.35,.75,swell).mul(.2).add(sin(time.mul(1.9).sub(run.mul(1.3)).sub(tall.mul(1.1))).mul(.05)).add(sin(time.mul(luck.add(4.1)).add(luck.mul(40)).sub(tall.mul(2))).mul(.022))))
      lean.addAssign(vec2(.34,.94).mul(.03).mul(sin(time.mul(luck.mul(.6).add(1.3)).add(luck.mul(30)))))
      lean.addAssign(gust.xy.mul(squall).mul(sin(time.mul(15).add(root.x.mul(2))).mul(.12).add(.5)).add(laid.xy.mul(.6)))
      // Tall ones part around a body and shiver after it has gone by.
      for (let i = 0; i < pushers; i++) {
        const one = push.element(i)
        If(one.w.greaterThan(.01),() => {
          const off = root.xz.sub(one.xy).toVar(), d = length(off).toVar(), close = smoothstep(.25,1,d.div(one.z)).oneMinus()
          lean.addAssign(off.div(max(d,.05)).mul(close).mul(one.w).mul(smoothstep(.25,.8,tall)).mul(sin(time.mul(luck.mul(5).add(13)).add(luck.mul(20))).mul(.25).add(.8)))
        })
      }
    })
    lean.mulAssign(sway)
    p.xz.addAssign(lean.mul(tall).mul(black.oneMinus()))
    p.y.subAssign(laid.z.mul(sway).mul(.5).mul(step(trait.y,.5)).add(min(.6,dot(lean,lean).mul(.5))).mul(tall).mul(black.oneMinus()))
    // Rain weighs down whatever bends, and every hit makes it nod.
    If(soaked.greaterThan(.01),() => {
      const beat = clock.mul(luck.add(1.6)).add(luck.mul(31)).toVar()
      const hit = step(fract(sin(floor(beat).mul(12.9).add(root.x.mul(7))).mul(4375.5)),rain.mul(.55)).mul(exp(fract(beat).negate().mul(6))).toVar()
      p.y.subAssign(sway.mul(tall).mul(soaked.mul(.07).add(hit.mul(.09))).mul(black.oneMinus()))
    })
    // Late and early light comes in low, through the leaves instead of off them.
    const low = max(dusk,dawn)
    if (eyes) If(woody.not(),() => { p.addAssign(aside(root.xz,p,2).mul(sway)) })
    const much = low.mul(.55).add(.1)
    through.assign(vec3(0))
    If(lucent.greaterThan(0),() => {
      through.assign(direct.mul(lucent).mul(eyes ? much.add(against(root.xyz).mul(1.1)) : much).mul(shadowAt(p.add(toSun.mul(.12)))).mul(mix(.3,1,cloudLight(root.xyz))))
    })
    charring.assign(black)
    return p
  })()
  const painted = eyes => Fn(() => {
    if (eyes) givesWay(dithered(),tier,fine)
    const own = vertexColor().rgb
    color.assign(mix((fine ? own.mul(dyed) : own).mul(mix(vec3(1),vec3(.8,.86,.82),soaked)),vec3(.03,.024,.026),charring))
    return color
  })()
  const material = new MeshStandardNodeMaterial({side:DoubleSide,...solid})
  const above = fine ? null : [standing(false),painted(false)], within = [standing(true),painted(true)]
  material.roughnessNode = mix(.9,.45,soaked)
  material.emissiveNode = color.mul(color.add(.35)).mul(through)
  // Its plainer self casts the shadow, and would cast it on this one too.
  material.receivedShadowPositionNode = upright(fine ? toSun.mul(.34) : null)
  // Seen from the side they would be all shade.
  const upward = normalize(mix(normalViewGeometry,cameraViewMatrix.mul(vec4(0,1,0,0)).xyz,fine ? .2 : .45))
  const lit = select(lensTo.z.greaterThan(.5),upward,normalViewGeometry)
  /* Whether somebody looks at it from among them; see inside.js. */
  material.dress = eyes => {
    [material.positionNode,material.colorNode] = eyes ? within : above ?? within
    // Lit from both sides alike: leaves let the light through.
    material.normalNode = eyes ? lit : normalViewGeometry
    material.needsUpdate = true
  }
  material.dress(fine)
  return material
}
