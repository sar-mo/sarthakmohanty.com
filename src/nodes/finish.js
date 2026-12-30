import { Fn, If, abs, attribute, clamp, cross, dFdx, dFdy, dot, float, floor, fract, fwidth, length, materialColor, materialRoughness, max, min, mix, normalize, property, select, smoothstep, step, varying, vec2, vec3, vec4, vertexColor } from 'three/tsl'
import { live } from '../shading/read.js'
import { lit } from './kit.js'

const hash = Fn(([at]) => {
  const p = fract(at.mul(vec3(.1031,.103,.0973))).toVar()
  p.addAssign(dot(p,p.yxz.add(33.33)))
  return fract(p.x.add(p.y).mul(p.z))
},{at:'vec3',return:'float'})
const blotch = Fn(([p]) => {
  const i = floor(p).toVar(), f = fract(p).toVar(), at = (x, y, z) => hash(i.add(vec3(x,y,z)))
  f.assign(f.mul(f).mul(vec3(3).sub(f.mul(2))))
  return mix(mix(mix(at(0,0,0),at(1,0,0),f.x),mix(at(0,1,0),at(1,1,0),f.x),f.y),mix(mix(at(0,0,1),at(1,0,1),f.x),mix(at(0,1,1),at(1,1,1),f.x),f.y),f.z)
},{p:'vec3',return:'float'})

export function enamelNodes(plain, wetness) {
  const drench = live(wetness.drench,'float'), waded = live(wetness.waded,'float'), material = lit(plain)
  const spot = varying(attribute('spot','vec3')), half = varying(attribute('halfSize','vec3')), marks = varying(attribute('marks','vec4')), down = varying(attribute('dust','float'))
  const washed = property('float','washed')
  // The colors of what was welded together are done here, before the marks go on.
  material.vertexColors = false
  const tone = plain.vertexColors ? materialColor.rgb.mul(vertexColor().rgb) : materialColor.rgb
  const finished = paint => {
    const slope = fwidth(spot).toVar(), px = clamp(max(slope.x,max(slope.y,slope.z)),.004,.06).toVar()
    const n = abs(normalize(cross(dFdx(spot),dFdy(spot)))).toVar(), most = max(n.x,max(n.y,n.z)).toVar()
    const grain = blotch(spot.mul(7).add(half.mul(19))).toVar(), rubbed = blotch(spot.mul(23)).toVar()
    // Lenses and rubber are left plain.
    If(down.greaterThan(-1),() => {
      const f = vec2(0).toVar(), e = vec2(0).toVar()
      If(most.equal(n.x),() => { f.assign(spot.zy); e.assign(half.zy) })
        .ElseIf(most.equal(n.y),() => { f.assign(spot.xz); e.assign(half.xz) })
        .Else(() => { f.assign(spot.xy); e.assign(half.xy) })
      const room = e.sub(abs(f)).toVar(), rim = min(room.x,room.y).toVar(), small = min(e.x,e.y).toVar()

      // The bevel catches light as one clean line.
      const bevel = smoothstep(.9,.97,most).oneMinus().toVar()
      paint.mulAssign(bevel.mul(.2).add(1))
      // Rubbed through to bare metal here and there, mostly at the edges.
      const worn = smoothstep(.56,.74,grain.add(rubbed.mul(.16))).mul(smoothstep(.012,.045,rim).oneMinus())
      paint.assign(mix(paint,vec3(.62,.62,.68),worn.mul(.5).mul(marks.w)))

      // A line set in from the edge, on faces big enough to carry one.
      const thin = px.mul(.4).add(.006).toVar(), broad = px.mul(1.15).add(.008).toVar()
      const line = smoothstep(thin,broad,abs(rim.sub(marks.x))).oneMinus().mul(step(.001,marks.x)).mul(step(marks.x.mul(2.1),small)).toVar()
      // And one straight across the long way, where two plates meet.
      const seam = select(e.x.greaterThan(e.y),f.x,f.y)
      line.assign(max(line,smoothstep(thin,broad,abs(seam.sub(marks.y))).oneMinus().mul(step(.001,abs(marks.y))).mul(step(.1,small))))
      paint.mulAssign(line.mul(.34).mul(bevel.oneMinus()).oneMinus())

      // Bolts sit in the corners: a dark ring with a lit lower lip.
      If(marks.z.greaterThan(0).and(small.greaterThan(marks.z.mul(1.3))),() => {
        const at = room.sub(marks.z).toVar(), hole = smoothstep(.03,px.add(.03),length(at)).oneMinus().toVar()
        paint.mulAssign(hole.mul(.5).oneMinus())
        paint.addAssign(smoothstep(.012,px.add(.012),length(at.sub(vec2(-.012,.02)))).oneMinus().mul(.12).mul(hole))
      })
    })
  }
  material.colorNode = Fn(() => {
    const paint = tone.toVar()
    finished(paint)
    // Dust and dried mud, thickest at the sole and patchy above it.
    const dirt = smoothstep(.1,.95,down.add(blotch(spot.mul(9).add(half.mul(7))).sub(.5).mul(.55)))
    // Rain washes most of it off, and the enamel under it goes deep and glossy,
    // in runs from the top down.
    const run = float(0).toVar()
    If(drench.greaterThan(.001),() => {
      run.assign(smoothstep(0,.3,drench.mul(1.35).sub(blotch(vec3(spot.x.mul(9),spot.y.mul(1.7),spot.z.mul(9)).add(half.mul(5))).mul(.75)).sub(.12)))
    })
    run.assign(max(run,smoothstep(0,.09,down.sub(1.02).add(waded).add(blotch(spot.mul(11)).sub(.5).mul(.1))).mul(step(.01,waded))))
    paint.assign(mix(paint,vec3(.47,.27,.1),dirt.mul(.72).mul(run.mul(.45).oneMinus())))
    paint.mulAssign(mix(vec3(1),vec3(.7,.7,.78),run))
    washed.assign(run)
    return vec4(paint,1)
  })()
  material.roughnessNode = mix(materialRoughness,.24,washed)
  return material
}
