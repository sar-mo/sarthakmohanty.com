import { DoubleSide, MeshStandardNodeMaterial } from 'three/webgpu'
import { Fn, If, abs, attribute, cos, cross, diffuseColor, distance, dot, float, floor, fract, length, lightTargetDirection, max, min, mix, normalLocal, normalView, normalViewGeometry, normalize, positionGeometry, positionView, pow, property, select, sin, smoothstep, sqrt, step, varyingProperty, vec2, vec3, vec4, vertexColor } from 'three/tsl'
import { solid } from '../drawing/stencil.js'
import { burning } from '../shading/burn.js'
import { nearness } from '../shading/near.js'
import { live, upright } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { clearOf, dithered } from '../shading/skyward.js'

/* What hibiscus.js draws, made of nodes. Change both. Their shadows are still drawn in GLSL, as all
   of them are. `tall` is the bush, `stalk` how far a flower stands off its twig. */
export function shrubMaterials(slots, sun, {tall, stalk}) {
  const {burnAt, charred} = burning(slots), {aside} = nearness(slots), {toSun} = skyLight(slots)
  const time = live(slots.time,'float'), foot = live(slots.foot,'vec3'), lean = live(slots.lean,'vec3'), press = live(slots.press,'vec4'), dew = live(slots.dew,'float')
  const sunlight = live({get value() { return sun.color }},'vec3'), power = live({get value() { return sun.intensity }},'float')
  const charring = varyingProperty('float','charring'), sunny = varyingProperty('float','sunny')

  const bent = Fn(([p]) => {
    const h = max(0,p.y.sub(foot.y)).div(tall).toVar(), b = h.mul(sqrt(h)).toVar(), ph = p.x.mul(2.1).add(p.y.mul(1.3)).add(p.z.mul(1.7)).toVar()
    const d = lean.xy.mul(b).add(b.mul(.018).mul(vec2(sin(time.mul(1.7).add(ph)),cos(time.mul(1.3).add(ph))))).toVar()
    d.addAssign(lean.z.mul(b).mul(vec2(sin(time.mul(8).add(ph.mul(1.6))),sin(time.mul(9.5).add(ph.mul(2.1))))))
    const off = p.xz.sub(press.xy).toVar(), l = length(off).toVar()
    d.addAssign(off.div(max(l,.05)).mul(press.z).mul(smoothstep(.2,1.5,l).oneMinus()).mul(h.mul(.65).add(.35)))
    return vec3(d.x,dot(d,d).mul(-.22),d.y)
  },{p:'vec3',return:'vec3'})
  // Sunlight that comes out of the other side of something thin.
  const through = amount => Fn(() => {
    const beam = lightTargetDirection(sun).toVar()
    const behind = max(0,dot(normalView,beam).negate()), facing = pow(max(0,dot(normalize(positionView),beam)),2)
    return sunlight.mul(power).mul(1/Math.PI).mul(behind.mul(facing.add(.6))).mul(sunny).mul(amount).mul(charring.oneMinus()).mul(diffuseColor.rgb)
  })()
  const ash = color => mix(color,vec3(.03,.024,.026),charring)
  // From within the bush: twigs give way, and nothing is drawn right at his eye.
  function dressed(material, root, grown, tone) {
    const place = eyes => Fn(() => {
      const p = grown().toVar()
      if (eyes) p.addAssign(aside(root.xz,p,1.8).mul(.7))
      return p
    })()
    const paint = eyes => Fn(() => { if (eyes) clearOf(dithered()); return ash(tone()) })()
    const above = [place(false),paint(false)], within = [place(true),paint(true)]
    material.receivedShadowPositionNode = upright()
    // Its shadow stays as it is seen from above. Only WebGPU asks for this one.
    material.castShadowPositionNode = above[0]
    material.dress = eyes => { [material.positionNode,material.colorNode] = eyes ? within : above; material.needsUpdate = true }
    material.dress(false)
    return material
  }

  /* ---- Leaves and stems ---- */
  function leaves() {
    const material = new MeshStandardNodeMaterial({side:DoubleSide,...solid}), joint = attribute('joint','vec3'), leafy = attribute('leafy','float'), leafiness = varyingProperty('float','leafiness')
    material.roughnessNode = mix(1,.4,leafiness.mul(charring.oneMinus()))
    // Lit from both sides alike; see flora.js.
    material.normalNode = normalViewGeometry
    material.emissiveNode = through(vec3(1.5,1.3,.4).mul(.8))
    return dressed(material,joint,() => {
      const p = positionGeometry, fire = burnAt(joint.xz).toVar()
      charring.assign(charred(fire.x).mul(smoothstep(.12,.45,fire.y)))
      leafiness.assign(leafy)
      sunny.assign(leafy.mul(smoothstep(-.1,.6,dot(normalize(joint.sub(foot).sub(vec3(0,1.1,0))),toSun))))
      const q = mix(p,joint,charring.mul(.93).mul(leafy)).add(bent(joint)).toVar()
      // Leaves turn a little on their stalks as well.
      q.y.addAssign(leafy.mul(distance(p,joint)).mul(sin(time.mul(2.3).add(joint.x.mul(9)).add(joint.z.mul(7))).mul(.05).add(lean.z.mul(1.6).mul(sin(time.mul(8.5).add(joint.x.mul(31)).add(joint.y.mul(23)))))))
      return q
    },() => {
      const color = vertexColor().rgb
      return mix(color,color.mul(.75).add(vec3(.05,.075,.07)),dew.mul(leafiness))
    })
  }

  /* ---- Flowers ---- */
  // `looks`: open, wilted, how far the petals show, tone. `traits`: somebody inside, how ragged, only one petal, fallen.
  const petalAt = Fn(([s,t,k,frill,looks,traits]) => {
    const open = looks.x, wilt = looks.y, show = looks.z, shut = open.oneMinus().toVar()
    // Corners round off, so the end is broad but not square.
    const edge = s.mul(s).toVar(), u = t.mul(float(1).sub(edge.mul(.2).mul(edge).mul(t)).sub(edge.mul(.05).mul(t))).toVar()
    // Something has been at the edge of one petal, on some of them.
    const luck = fract(traits.y.mul(7.3).add(k.mul(.37))).toVar()
    u.mulAssign(float(1).sub(step(.72,luck).mul(.2).mul(smoothstep(0,.45,abs(s.sub(luck.mul(1.6)).add(.9))).oneMinus()).mul(t)))
    const turn = k.mul(1.2566).add(t.mul(.12)).add(shut.mul(u).mul(wilt.mul(2.1).add(1.2))).toVar()
    // The middle line of a petal is part of a circle: a little inward and it
    // is a bud, outward and it is a funnel with its lip turned back.
    const a = mix(mix(.3,.17,wilt),.62,open).toVar(), b = mix(mix(-.3,-.13,wilt),fract(luck.mul(5)).mul(.3).add(1.86).add(wilt.mul(1.2)),open), c = b.sub(a).toVar()
    If(abs(c).lessThan(.01),() => { c.assign(.01) })
    const size = mix(mix(.2,.8,show),1,open).mul(wilt.mul(.06).oneMinus()).toVar(), slope = a.add(c.mul(u)).toVar()
    const r = size.mul(cos(a).sub(cos(slope))).div(c).add(mix(mix(.05,.035,wilt),.02,open)).toVar(), y = size.mul(sin(slope).sub(sin(a))).div(c).add(open.mul(.1)).toVar()
    r.mulAssign(traits.x.mul(1.3).mul(shut).mul(smoothstep(.15,.6,t)).add(1))
    const wide = pow(sin(min(1,u.mul(1.22)).mul(1.5708)),1.35).mul(.7).add(.3).mul(.5).mul(t.mul(.1).mul(t).oneMinus())
    const out1 = vec2(cos(turn),sin(turn)).toVar(), over = vec2(out1.y.negate(),out1.x), x = s.mul(wide).toVar()
    // Each lies over one neighbour and under the other, like a pinwheel.
    const rise = x.mul(.2).sub(x.mul(.55).mul(x).mul(t.mul(.7).oneMinus())).add(frill.mul(.05)).toVar()
    const laid = vec3(out1.mul(r.sub(cos(slope).mul(rise))).add(over.mul(x)),y.add(sin(slope).mul(rise))).xzy
    const around = turn.add(s.mul(1.4)).toVar()
    const wound = max(.004,r.add(s.mul(.016).mul(t.add(.3))).add(frill.mul(.008).mul(shut.mul(wilt).add(open)))).toVar()
    const rolled = vec3(cos(around).mul(wound),y.add(frill.mul(.02).mul(wilt)),sin(around).mul(wound))
    return mix(rolled,laid,smoothstep(.12,.85,open))
  },{s:'float',t:'float',k:'float',frill:'float',looks:'vec4',traits:'vec4',return:'vec3'})
  // A function of its own: three leaves out what is only assigned under an If on its way to normalLocal.
  const facing = Fn(([kind,at,plain,looks,traits]) => {
    If(kind.x.greaterThanEqual(.5),() => { return plain })
    const petal = (x, y) => petalAt(x,y,at.z,kind.y,looks,traits)
    const dx = petal(at.x.add(.08),at.y).sub(petal(at.x.sub(.08),at.y)).toVar(), dy = petal(at.x,at.y.add(.05)).sub(petal(at.x,max(0,at.y.sub(.05)))).toVar()
    return normalize(cross(dy,dx).add(vec3(0,1e-5,0)))
  },{kind:'vec2',at:'vec3',plain:'vec3',looks:'vec4',traits:'vec4',return:'vec3'})
  function flowers() {
    const material = new MeshStandardNodeMaterial({side:DoubleSide,...solid}), silk = varyingProperty('vec4','silk'), worn = varyingProperty('vec2','worn'), bead = property('float','bead')
    const kind = attribute('kind','vec2'), holder = attribute('holder','vec4'), turned = attribute('turned','vec4'), looks = attribute('looks','vec4'), traits = attribute('traits','vec4')
    const spun = v => v.add(cross(turned.xyz,cross(turned.xyz,v).add(turned.w.mul(v))).mul(2))
    material.roughnessNode = mix(.68,.12,bead)
    material.emissiveNode = through(silk.z.mul(vec3(1.25,.95,.8)))
    return dressed(material,holder,() => {
      const at = positionGeometry, open = looks.x, wilt = looks.y, show = looks.z, q = at.toVar(), silken = vec4(0).toVar()
      If(kind.x.lessThan(.5),() => {
        q.assign(petalAt(at.x,at.y,at.z,kind.y,looks,traits))
        silken.assign(vec4(at.xy,1,at.z))
      }).ElseIf(kind.x.lessThan(1.5),() => {
        // Tucked in while the petals are shut.
        const h = at.y, l = mix(show.mul(.55),1.08,smoothstep(0,.7,open)).mul(wilt.mul(.1).mul(open.oneMinus()).oneMinus()).toVar()
        q.assign(vec3(at.xz.mul(mix(.35,1,open)),h.mul(l).add(.02)).xzy)
        q.z.addAssign(h.mul(.17).mul(h).mul(l).mul(open))
      }).Else(() => {
        // A bud is mostly calyx, closed over the petals.
        q.xz.mulAssign(mix(1,mix(.35,.85,show),open.oneMinus().mul(smoothstep(.08,.28,q.y))))
        q.xz.mulAssign(mix(1.25,1,smoothstep(0,.5,show)))
        // Pushed back behind them once they are out.
        const tip = smoothstep(.1,.3,q.y).mul(open).toVar()
        q.xz.mulAssign(tip.mul(.9).add(1).mul(open.mul(.3).mul(smoothstep(0,.08,q.y)).oneMinus()))
        q.y.subAssign(tip.mul(.13))
        // The stalk comes up out of the leaves in a curve.
        If(q.y.lessThan(-.1),() => { q.z.subAssign(q.y.mul(.7).mul(q.y)) })
      })
      If(traits.z.greaterThan(.5),() => { q.assign(select(kind.x.lessThan(.5).and(at.z.lessThan(.5)),q.sub(vec3(.45,.25,0)),vec3(0))) })
        .Else(() => { q.y.assign(select(traits.w.greaterThan(.5),max(q.y,-.05).sub(.3),q.y.add(stalk))) })
      const fire = burnAt(holder.xz).toVar()
      silk.assign(silken); worn.assign(vec2(wilt,looks.w))
      charring.assign(charred(fire.x).mul(smoothstep(.12,.45,fire.y)))
      sunny.assign(mix(smoothstep(-.35,.35,dot(normalize(holder.xyz.sub(foot).sub(vec3(0,1.1,0))),toSun)),1,traits.w))
      normalLocal.assign(spun(facing(kind,at,attribute('normal','vec3'),looks,traits)))
      return holder.xyz.add(spun(q).mul(holder.w).mul(charring.mul(.85).oneMinus())).add(bent(holder.xyz).mul(traits.w.oneMinus()))
    },() => {
      const color = vertexColor().rgb.toVar(), wet = float(0).toVar()
      If(silk.z.greaterThan(.5),() => {
        const s = silk.x, t = silk.y, coral = mix(vec3(.95,.235,.15),vec3(.97,.32,.22),worn.y).toVar()
        // Lighter where it thins toward the edge, crimson down in the throat.
        coral.assign(mix(coral,vec3(1,.5,.37),smoothstep(.4,1,t).mul(.6).add(s.mul(.25).mul(s).mul(t))))
        const line = abs(fract(s.mul(3).add(.5)).sub(.5)).mul(2), vein = smoothstep(.1,.42,line).oneMinus().mul(smoothstep(.3,.85,t).oneMinus()).toVar()
        const throat = smoothstep(.17,.56,t.sub(vein.mul(.18))).oneMinus(), c = mix(coral,vec3(.27,.008,.035),throat).toVar()
        c.assign(mix(c,vec3(.5,.03,.06),vein.mul(.45)))
        // Yesterday's: darker, bluer, a little dry at the lip.
        c.assign(mix(c,vec3(.36,.045,.1).mul(t.mul(.3).oneMinus()),worn.x.mul(.8)))
        // Dew stands on them in beads until the morning is well along.
        const cell = vec2(s.mul(3.5).add(silk.w.mul(5.3)),t.mul(5).add(worn.y.mul(9))).toVar(), mid = fract(cell).sub(.5)
        const pick = fract(sin(dot(floor(cell),vec2(12.99,78.23))).mul(43758.5)).toVar()
        wet.assign(dew.mul(step(.72,pick)).mul(smoothstep(.2,.34,length(mid.sub(pick.sub(.86).mul(1.2)))).oneMinus()).mul(smoothstep(.3,.5,t)))
        color.assign(mix(c,c.mul(.6).add(vec3(.2,.17,.18)),wet.mul(.8)))
      }).Else(() => { color.mulAssign(worn.x.mul(.3).oneMinus()) })
      bead.assign(wet)
      return color
    })
  }
  return [leaves(),flowers()]
}
