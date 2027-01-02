import { Fn, If, attribute, cameraProjectionMatrix, cameraViewMatrix, dot, exp, float, fract, length, max, min, mix, normalize, positionGeometry, pow, select, sin, smoothstep, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare } from './kit.js'

export function silkNodes(how) {
  const {uniforms} = how
  const {ambient, direct, dawn, toSun, shadowAt, cloudLight, lampLight, fireLight} = skyLight(uniforms)
  const grain = live(uniforms.grain,'float'), clock = live(uniforms.clock,'float'), eye = live(uniforms.eye,'vec3')
  const material = bare(how), tint = varyingProperty('vec4','tint'), spot = varyingProperty('vec3','spot')
  material.vertexNode = Fn(() => {
    // How much of it shows, how wet, its luck, and how stout. Beads are -1.
    const from = attribute('from','vec3'), to = attribute('to','vec3'), trait = attribute('trait','vec4'), position = positionGeometry
    const out = vec4(2,2,2,1).toVar(), dye = vec4(0).toVar(), where = vec3(0).toVar()
    const along = to.sub(from).toVar(), mid = from.add(to).mul(.5).toVar(), l = length(along).toVar(), bead = trait.w.lessThan(0).toVar()
    If(trait.x.greaterThanEqual(.01).and(l.greaterThanEqual(.0005).or(bead)),() => {
      const lit = shadowAt(mid).mul(mix(.35,1,cloudLight(mid))).toVar()
      If(position.z.lessThan(.5),() => {
        If(bead.not(),() => {
          // Always about one pixel of the picture wide, and fainter instead of finer.
          const a = cameraViewMatrix.mul(vec4(from,1)).toVar(), b = cameraViewMatrix.mul(vec4(to,1)).toVar()
          const way = normalize(b.xy.sub(a.xy).add(vec2(1e-5,0))).toVar(), p = mix(a,b,position.x).toVar()
          p.xy.addAssign(vec2(way.y.negate(),way.x).mul(position.y).add(way.mul(position.x.sub(.5)).mul(.4)).mul(grain).mul(.52))
          out.assign(cameraProjectionMatrix.mul(p))
          // A thread shines only while it lies square between the eye and the sun,
          // so single ones light up and go out as the web turns in the air.
          const slant = dot(along.div(l),normalize(normalize(eye).add(toSun))).toVar()
          const glint = exp(slant.negate().mul(slant).mul(90)).mul(lit).toVar()
          const color = vec3(.86,.85,.82).mul(ambient.mul(1.05).add(direct.mul(lit).mul(.85))).toVar()
          color.addAssign(direct.mul(glint).mul(trait.z.mul(.5).add(.6)))
          color.addAssign(vec3(.5,.56,.6).mul(trait.y).mul(dawn).mul(.5))
          color.addAssign(vec3(1,.62,.34).mul(lampLight(mid)).mul(1.6).add(vec3(1,.4,.1).mul(fireLight(mid))))
          // Where the picture is too coarse to part them, together they would make a sheet.
          const room = select(trait.w.lessThan(1),min(1,float(.02).div(grain)),min(1,float(.026).div(grain))).toVar()
          dye.assign(vec4(color,trait.w.mul(room.mul(.34).add(glint.mul(.45)).add(trait.y.mul(.1).mul(room))).mul(trait.x)))
        })
      }).Else(() => {
        // Three small drops to a thread at most, each forming in its own time.
        const n = position.z.sub(1).toVar(), luck = fract(trait.z.mul(7.31).add(n.mul(.377))).toVar()
        const full = select(bead,1,smoothstep(luck.mul(.8),luck.mul(.8).add(.2),trait.y)).toVar()
        If(full.lessThan(.02).or(bead.and(n.greaterThan(.5))).or(bead.not().and(fract(luck.mul(17.3)).greaterThan(float(.008).div(grain)))).not(),() => {
          const at = select(bead,from,mix(from,to,n.add(.5).add(luck.sub(.5).mul(.5)).div(3))).toVar()
          at.y.subAssign(grain.mul(.18))
          const p = cameraViewMatrix.mul(vec4(at,1)).toVar()
          p.xy.addAssign(position.xy.mul(select(bead,vec2(1,1.12).mul(max(trait.y,grain.mul(.5))),vec2(grain.mul(luck.mul(.36).mul(luck).add(.42)).mul(full)))))
          p.z.addAssign(.012)
          out.assign(cameraProjectionMatrix.mul(p))
          where.assign(vec3(position.xy,1))
          // Each one finds the sun for a moment as the web stirs, then loses it.
          const wink = pow(sin(clock.mul(luck.mul(.5).add(.35)).add(trait.z.mul(61)).add(n.mul(2.4)).add(at.x.sub(at.z).mul(9))).mul(.5).add(.5),14).mul(lit).toVar()
          const color = mix(vec3(.6,.72,.8),vec3(.92,.93,.9),luck).mul(ambient.mul(1.15).add(direct.mul(lit).mul(.5))).add(vec3(1,.94,.88).mul(wink))
          dye.assign(vec4(color,trait.x.mul(full).mul(select(bead,.85,wink.mul(.5).add(.42)))))
        })
      })
    })
    tint.assign(dye)
    spot.assign(where)
    return out
  })()
  material.fragmentNode = Fn(() => vec4(tint.rgb,tint.a.mul(spot.z.mul(smoothstep(.55,1,length(spot.xy))).oneMinus())))()
  return material
}
