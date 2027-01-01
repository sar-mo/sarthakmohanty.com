import { DoubleSide, MeshStandardNodeMaterial } from 'three/webgpu'
import { Discard, Fn, If, abs, attribute, cameraPosition, clamp, cos, diffuseColor, dot, float, floor, fract, length, materialColor, max, min, mix, modelWorldMatrix, normalLocal, normalViewGeometry, normalize, positionGeometry, positionLocal, positionWorld, select, sin, smoothstep, varying, vec2, vec3, vec4, vertexColor } from 'three/tsl'
import { instanceMatrix } from '../drawing/nodes.js'
import { solid } from '../drawing/stencil.js'
import { dice } from '../shading/dice.js'
import { nearness } from '../shading/near.js'
import { live, upright } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { clearOf, dithered } from '../shading/skyward.js'

/* The oak and what grows under it, for tree.js. `tall` is where the crown is, up the trunk. */
export function oakMaterials(slots, tall) {
  const {night, cover, direct, toSun, cloudLight, gustAt} = skyLight(slots)
  const {closeTo, aside} = nearness(slots)
  const time = live(slots.time,'float'), stirring = live(slots.stirring,'float')
  const veil = live(slots.veil,'float'), rattle = live(slots.rattle,'float')
  const sway = live(slots.sway,'vec2'), lag = live(slots.lag,'vec2')

  /* ---- Bark: long plates with deep furrows between them, broken across here and there ---- */
  function bark(eyes) {
    const material = new MeshStandardNodeMaterial({flatShading:true,roughness:1,...solid})
    const at = varying(attribute('rough','vec2'),'barkAt')
    // How high it is there, and which plate it is on.
    const furrowed = Fn(([p_]) => {
      const p = p_.toVar()
      // Two of them run together for a while and part again.
      p.x.addAssign(sin(p.y.mul(5.3).add(floor(p.x.add(.5)).mul(2.1))).mul(.32).add(sin(p.y.mul(11).add(p.x)).mul(.18)))
      const column = floor(p.x).toVar()
      const row = p.y.mul(dice(vec2(column,3)).mul(.9).add(1.1)).add(dice(vec2(column,7)).mul(9)).toVar()
      const off = vec2(abs(fract(p.x).sub(.5)),abs(fract(row).sub(.5))).toVar()
      return vec2(
        min(smoothstep(.3,.5,off.x).oneMinus(),smoothstep(.465,.5,off.y.add(sin(p.x.mul(17)).mul(.03))).oneMinus().mul(.58).add(.42)),
        dice(vec2(column,floor(row)))
      )
    },{p_:'vec2',return:'vec2'})
    // Rooted: the higher up, the further it goes.
    material.positionNode = Fn(() => {
      const p = positionLocal.toVar(), high = max(0,positionGeometry.y).div(tall).toVar()
      p.xz.addAssign(sway.mul(high).mul(high))
      return p
    })()
    const plain = vertexColor().rgb
    material.colorNode = eyes ? Fn(() => {
      const color = plain.toVar(), close = closeTo(positionWorld,2.5,9.5).toVar()
      If(close.greaterThan(.01),() => {
        const here = furrowed(at).toVar(), beside = furrowed(at.add(vec2(.16,0))).x, chipped = dice(floor(at.mul(vec2(5,13))))
        const plate = color.mul(here.y.mul(.34).add(.92).add(chipped.sub(.5).mul(.1))).add(vec3(.02,.018,.014)).toVar()
        // One edge of each plate has the light and the other the shade.
        plate.mulAssign(clamp(here.x.sub(beside),-.6,.8).mul(.45).add(1))
        color.assign(mix(color,mix(color.mul(vec3(.3,.27,.3)),plate,smoothstep(.1,.6,here.x)),close))
      })
      return color
    })() : plain
    material.receivedShadowPositionNode = upright()
    return material
  }

  /* ---- Leaves ---- */
  /* From close by it is an oak leaf: lobed, with a rib and veins, and the sun comes through it. `still` is what it keeps of its color. */
  function veined(material, eyes, still = null) {
    material.emissiveNode = still
    if (!eyes) return material
    const at = varying(attribute('lies','vec2'),'leafAt')
    material.colorNode = Fn(() => {
      clearOf(dithered())
      const t = at.y
      const rim = select(t.lessThan(.42),t.div(.42),t.oneMinus().div(.58)).toVar()
      const close = closeTo(positionWorld,3,9).toVar()
      If(abs(at.x).div(max(rim,.02)).greaterThan(mix(1.2,cos(t.mul(27)).mul(.27).add(.72),close)),() => { Discard() })
      const rib = smoothstep(.03,.09,abs(at.x)).oneMinus().toVar()
      const vein = smoothstep(.08,.22,abs(fract(t.mul(4.3).sub(abs(at.x).mul(.55))).sub(.5))).oneMinus()
      return materialColor.mul(close.mul(rib.mul(.3).add(vein.mul(.1).mul(rib.oneMinus())).add(select(at.x.greaterThan(0),.07,-.07))).add(1))
    })()
    material.emissiveNode = Fn(() => {
      const looking = normalize(positionWorld.sub(cameraPosition)).toVar()
      const sunny = max(0,dot(looking,toSun)).toVar()
      const lit = mix(.35,1,cloudLight(positionWorld)).mul(cover.mul(.6).oneMinus())
      const through = diffuseColor.rgb.mul(direct).mul(lit)
        .mul(smoothstep(-.1,.6,looking.y).mul(.32).add(sunny.mul(1.5).mul(sunny)))
        .mul(closeTo(positionWorld,3,9).oneMinus().mul(.25).oneMinus())
      return still ? still.add(through) : through
    })()
    return material
  }
  function leaves(eyes) {
    const material = new MeshStandardNodeMaterial({side:DoubleSide,roughness:.85,...solid})
    const outward = attribute('outward','vec4'), trait = attribute('trait','vec2')
    const luck = outward.w
    const still = instanceMatrix.mul(vec4(positionGeometry.mul(smoothstep(luck.sub(.12),luck,veil).oneMinus()),1)).xyz
    // Every layer rides its own limb, further out swinging wider.
    const riding = () => {
      const ride = time.mul(trait.x.mul(.09).add(.75)).add(trait.x.mul(2.1)).toVar()
      return vec3(sin(ride).mul(.9),sin(ride.mul(1.31).add(1)).mul(1.2),cos(ride).mul(.6))
    }
    material.positionNode = Fn(() => {
      normalLocal.assign(outward.xyz)
      const p = still.toVar(), squall = gustAt(modelWorldMatrix.mul(vec4(p,1)).xz).toVar()
      p.addAssign(trait.y.mul(squall.mul(.16).add(.03)).mul(riding()))
      p.addAssign(vec3(.94,-.12,-.34).mul(squall).mul(sin(time.mul(6.5).add(luck.mul(9))).mul(.07).add(.3)).mul(trait.y.add(.4)))
      // It goes with its limb, and the ends of the limbs arrive late.
      const high = max(0,p.y).div(tall).toVar(), behind = lag.sub(sway).toVar()
      p.y.subAssign(dot(normalize(p.xz.add(.001)),behind).mul(trait.y).mul(.8))
      p.xz.addAssign(sway.mul(high).mul(high).add(behind.mul(trait.y)))
      // Each sprig stirs, and rustles for a moment if the trunk is struck.
      // The speeds never change, only how far: a changing speed would make
      // the whole crown buzz.
      const tip = length(positionGeometry)
      p.addAssign(outward.xyz.mul(.6).add(vec3(luck.sub(.5),.3,float(.5).sub(luck))).mul(tip)
        .mul(sin(time.mul(luck.mul(2.3).add(2.1)).add(luck.mul(50))).mul(.05)
          .add(squall.mul(.13).add(rattle.mul(.11)).mul(sin(time.mul(luck.mul(2.6).add(7)).add(luck.mul(91)))))))
      return p
    })()
    // Only WebGPU asks for this one. The shade under it moves for whoever stands there, see tree.js.
    material.castShadowPositionNode = positionLocal.add(stirring.mul(trait.y.mul(.05).mul(riding())
      .add(outward.xyz.add(luck).sub(.5).mul(length(positionGeometry)).mul(.16).mul(sin(time.mul(luck.mul(1.4).add(1.3)).add(luck.mul(50)))))))
    material.normalNode = normalViewGeometry
    material.receivedShadowPositionNode = upright(null,still)
    // Light comes through leaves.
    return veined(material,eyes,diffuseColor.rgb.mul(diffuseColor.rgb).mul(mix(.42,.06,night)))
  }

  /* ---- What grows in the shade ---- */
  function swaying(material, eyes, amount) {
    const still = instanceMatrix.mul(vec4(positionGeometry,1)).xyz
    material.positionNode = Fn(() => {
      const p = still.toVar(), bend = positionGeometry.y.mul(positionGeometry.y).mul(amount)
      p.addAssign(bend.mul(vec3(.94,-.1,-.34)).mul(sin(time.mul(1.4).add(p.x.mul(1.9)).add(p.z)).mul(.13).add(.1).add(gustAt(p.xz).mul(1.3))))
      if (eyes) p.addAssign(aside(instanceMatrix.element(3).xz,p,2))
      return p
    })()
    material.receivedShadowPositionNode = upright(null,still)
    return material
  }
  function fallen(eyes) {
    const material = new MeshStandardNodeMaterial({side:DoubleSide,flatShading:true,...solid})
    material.receivedShadowPositionNode = upright()
    return veined(material,eyes)
  }
  return {
    bark, leaves, fallen,
    fern:eyes => veined(swaying(new MeshStandardNodeMaterial({color:'#5f8a3a',side:DoubleSide,...solid}),eyes,.5),eyes),
    bells:eyes => swaying(new MeshStandardNodeMaterial({vertexColors:true,...solid}),eyes,1.1)
  }
}
