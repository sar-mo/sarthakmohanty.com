import { Discard, Fn, If, Loop, abs, array, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, clamp, dot, float, floor, fract, length, mat3, max, min, mix, mod, normalize, positionGeometry, pow, select, smoothstep, step, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { bankAt, dipped, hillAt, offshore, poolAt, streamLevelAt } from '../shading/land.js'
import { live } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { bare, level } from './trial.js'

/* `pads` are the crown of the oak, `grove` where it stands, and the rest the numbers rain.js starts with. */
export function rainNodes(uniforms, {pads:leaves, grove, box, high, pace, fall, spray, tide}) {
  const {rain, ambient, direct, night, cover, toSun, cloudLight, lampLight, fireLight} = skyLight(uniforms)
  const clock = live(uniforms.clock,'float'), middle = live(uniforms.middle,'vec3'), lean = live(uniforms.lean,'vec2'), him = live(uniforms.him,'vec4')
  const flood = uniforms.flood ? live(uniforms.flood,'float') : float(0)
  const luck = attribute('luck','vec4'), tint = varyingProperty('vec4','tint'), out = vec4(2,2,2,1)
  const seen = p => cameraViewMatrix.mul(vec4(p,1))
  // Where this drop comes down this time round, how long it has been going, and on what
  // it lands: 0 ground, 1 water, 2 leaves, 3 him. `then` is for one that is on its way,
  // or, if it is asked for those, that has landed.
  function falling(landed, then) {
    const pads = array(leaves.map(pad => vec4(...pad)))
    If(luck.w.lessThanEqual(pow(rain,.85)),() => {
      // From his height there is time to follow one all the way down.
      // Keep its speed for the whole flight, even as the shower gathers.
      const speed = select(level,pace,mix(5.6,9.2,fract(luck.x.mul(13).add(luck.z.mul(5))))).toVar(), duration = select(level,fall,float(15).div(speed)).toVar()
      const period = duration.add(spray).add(luck.y.mul(.2)).toVar(), t = clock.div(period).add(luck.z.mul(7)).toVar(), turn = floor(t).toVar(), gone = fract(t).mul(period).toVar()
      // It is either on its way or it has landed, and the other mesh draws the other one.
      If(landed ? gone.greaterThan(duration).and(gone.lessThanEqual(duration.add(spray))) : gone.lessThanEqual(duration),() => {
        const thrown = fract(vec2(luck.x.add(turn.mul(.7548777)),luck.y.add(turn.mul(.5698403))).add(fract(luck.z.mul(vec2(17,31)))))
        const size = vec2(box.x,box.z), corner = middle.xz.sub(size.mul(vec2(.5,.56))).toVar()
        const p = corner.add(mod(thrown.mul(size).sub(corner),size)).toVar()
        const y = hillAt(p).toVar(), onto = float(0).toVar()
        If(offshore(p).add(flood.mul(11)).greaterThan(0),() => { y.assign(max(y,flood.add(tide))); onto.assign(1) })
          .ElseIf(bankAt(p).lessThan(0),() => { y.assign(max(y,streamLevelAt(p))); onto.assign(1) })
          .ElseIf(poolAt(p).lessThan(1),() => { y.assign(dipped(p,y)); onto.assign(1) })
        const off = p.sub(vec2(grove.x,grove.z)).toVar()
        // Some always find a way between the leaves.
        If(dot(off,off).lessThan(36).and(fract(luck.x.mul(7).add(turn.mul(.37))).greaterThan(.13)),() => {
          Loop(leaves.length,({i}) => {
            const pad = pads.element(i).toVar(), past = p.sub(lean.mul(pad.y.sub(y))).sub(pad.xz).toVar()
            If(dot(past,past).lessThan(pad.w.mul(pad.w)).and(pad.y.greaterThan(y)),() => { y.assign(pad.y); onto.assign(2) })
          })
        })
        const back = p.sub(lean.mul(him.y.sub(y))).sub(him.xz).toVar()
        If(onto.notEqual(2).and(dot(back,back).lessThan(him.w.mul(him.w))).and(him.y.greaterThan(y)),() => {
          p.subAssign(lean.mul(him.y.sub(y)))
          y.assign(him.y)
          onto.assign(3)
        })
        If(onto.equal(2),() => { p.subAssign(lean.mul(y.sub(hillAt(p)))) })
        then({land:vec3(p.x,y,p.y).toVar(), gone, onto, duration, speed})
      })
    })
  }
  // Lit by whatever is about: the sky, the sun if it is through, a fire, his own eye.
  const glow = p => ambient.mul(mix(1.25,1.9,night)).add(direct.mul(cloudLight(p)).mul(mix(2.3,.9,cover)))
    .add(vec3(1,.62,.34).mul(lampLight(p)).mul(2.2)).add(vec3(1,.45,.14).mul(fireLight(p)).mul(1.3))
  return {
    streaks(old) {
      const material = bare(old), along = varyingProperty('float','along'), position = positionGeometry
      material.vertexNode = Fn(() => {
        const at = out.toVar()
        falling(false,({land, gone, duration, speed}) => {
          // A few are nearer and heavier, most are only a glint going by.
          const near = fract(luck.x.mul(13).add(luck.z.mul(5))).toVar(), heavy = smoothstep(.78,1,near).toVar()
          const long = select(level,mix(.42,.8,near).mul(rain.mul(.8).add(.6)).add(heavy.mul(.4)),speed.mul(mix(.027,.055,near)).mul(mix(.72,1,rain))).toVar()
          const up = duration.sub(gone).mul(speed).toVar(), way = vec3(lean.x.negate(),1,lean.y.negate()).toVar()
          If(level,() => { way.assign(normalize(way)) })
          const p = land.add(way.mul(up.add(position.y.mul(min(long,select(level,high,15).sub(up)))))).toVar(), put = seen(p).toVar()
          // Looking up, parallel drops converge. Set the width across each
          // projected path, even at the edges of a wide view.
          const v = mat3(cameraViewMatrix).mul(way).toVar()
          const run = select(level,v.xy,v.xy.mul(put.z.negate()).add(put.xy.mul(v.z))).toVar(), on = run.div(max(length(run),.0001)).toVar()
          const width = mix(.014,.025,heavy).toVar(), depth = max(0,put.z.negate()).toVar()
          If(level.not(),() => { width.assign(clamp(width,depth.mul(.002),depth.mul(.003)).mul(position.y.mul(.42).oneMinus())) })
          put.xy.addAssign(vec2(on.y,on.x.negate()).mul(position.x).mul(width))
          at.assign(cameraProjectionMatrix.mul(put))
          along.assign(position.y)
          const color = vec4(glow(p).mul(mix(.86,1.12,near)),mix(.28,.56,near).add(heavy.mul(.16))).toVar()
          If(level.not(),() => {
            // Sun catches the rain head-on. Farther drops disappear into the haze.
            const glint = max(0,dot(normalize(p.sub(cameraPosition)),toSun)), away = put.z.negate()
            color.rgb.addAssign(direct.mul(pow(glint,12)).mul(cover.oneMinus()).mul(1.4))
            color.a.mulAssign(mix(1,.62,smoothstep(6,16,away)).mul(smoothstep(.18,.7,away)).mul(smoothstep(11,15,up).oneMinus()).mul(smoothstep(11,22,away).oneMinus()))
          })
          tint.assign(color)
        })
        return at
      })()
      // A bright head and a paler tail, and nothing in between: it is one dab of paint.
      material.fragmentNode = Fn(() => vec4(tint.rgb.mul(select(along.lessThan(.3),1.12,.94)),tint.a.mul(select(along.lessThan(.3),1,select(along.lessThan(.72),.62,.3)))))()
      return material
    },
    splashes(old) {
      const material = bare(old), at = varyingProperty('vec3','at'), pool = varyingProperty('float','pool'), position = positionGeometry
      material.vertexNode = Fn(() => {
        const end = out.toVar()
        falling(true,({land, gone, onto, duration}) => {
          const water = onto.equal(1).toVar()
          const size = luck.y.mul(.15).add(.12).mul(select(water,1.05,select(onto.equal(2),.75,1)))
          pool.assign(fract(luck.y.mul(7)).add(select(water,1,0)))
          const put = seen(land.add(vec3(0,.03,0))).toVar()
          put.xy.addAssign(position.xy.mul(size))
          put.z.addAssign(.12)
          end.assign(cameraProjectionMatrix.mul(put))
          at.assign(vec3(position.xy,gone.sub(duration).div(spray)))
          tint.assign(vec4(glow(land).mul(1.08),select(onto.equal(0),.62,.8)))
        })
        return end
      })()
      material.fragmentNode = Fn(() => {
        const t = at.z, a = float(0).toVar()
        If(pool.greaterThan(1),() => {
          // A crown opens on the water, and one drop jumps back out of the middle of it.
          const r = length(vec2(at.x,at.y.mul(2.1))), wide = t.mul(.72).add(.22)
          a.assign(step(abs(r.sub(wide)),t.mul(.65).oneMinus().mul(.17)).mul(step(t,.92)).mul(select(at.y.greaterThan(0),.5,.85)))
          // From some of them, that is. It leaves the water and goes back in.
          If(pool.greaterThan(1.55),() => { a.assign(max(a,step(length(vec2(at.x,at.y.sub(t.mul(3.4).mul(t.oneMinus())).mul(.7))),.15))) })
        }).Else(() => {
          // Three specks thrown up off the ground, no two the same way or as far.
          Loop(3,({i}) => {
            const n = float(i), own = fract(pool.mul(n.mul(3.1).add(7.3)).add(n.mul(.37))).toVar(), up = own.mul(1.5).add(2)
            const off = at.xy.sub(vec2(n.sub(1).mul(own.mul(.5).add(.35).mul(t).add(.12)).add(own.sub(.5).mul(.2)),up.mul(t).mul(t.oneMinus()))).toVar()
            a.assign(max(a,step(max(abs(off.x),abs(off.y)),own.mul(.07).add(.1).sub(t.mul(.05))).mul(step(t,own.mul(.3).add(.7)))))
          })
        })
        If(a.lessThan(.4),() => { Discard() })
        return vec4(tint.rgb,tint.a.mul(a).mul(select(t.lessThan(.7),1,.55)))
      })()
      return material
    }
  }
}
