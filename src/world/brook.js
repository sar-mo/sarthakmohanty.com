import { NodeMaterial } from 'three/webgpu'
import { Continue, Discard, Fn, If, Loop, abs, array, attribute, cameraProjectionMatrix, exp, float, floor, fract, max, min, mix, modelViewMatrix, normalize, positionGeometry, select, sin, smoothstep, varyingProperty, vec2, vec3, vec4 } from 'three/tsl'
import { fogging } from '../shading/fog.js'
import { froth } from '../shading/froth.js'
import { bankAt, bell, breadthAt, offshore, runAt, saltAt } from '../shading/land.js'
import { live, many, map, see } from '../shading/read.js'
import { skyLight } from '../shading/sky.js'
import { foam } from './foam.js'
import { wake as wakes } from './streambed.js'
import { falls } from './terrain.js'

/* The look of the stream, for stream.js. */
export function brookMaterial(options, slots, scene) {
  const {brim, ambient, direct, toSun, cloudMap, shadowAt, cloudLight, lampLight, fireLight} = skyLight(slots), {fogDepth, fogged} = fogging(scene)
  const clock = live(slots.clock,'float'), wakeMap = map(slots.wakeMap), bores = many(slots.bores,'vec2')
  const field = varyingProperty('vec3','field'), way = varyingProperty('vec2','way')
  // Where the middle of the stroke here is, and its own luck.
  const strokeAt = Fn(([p,size,drift]) => {
    const q = vec2(p.x,p.y.sub(select(drift.greaterThan(0),runAt(p.x),0))).div(size).toVar()
    const row = floor(q.y).toVar(), slip = fract(sin(row.mul(78.23)).mul(43758.545)).toVar(), on = drift.mul(slip.mul(.4).add(.8)).toVar()
    q.x.addAssign(slip.mul(9).add(on))
    const cell = floor(q.x).toVar(), middle = vec2(cell.add(.5).sub(slip.mul(9)).sub(on),row.add(.5)).mul(size).toVar()
    return vec3(middle.x,middle.y.add(select(drift.greaterThan(0),runAt(middle.x),0)),fract(sin(cell.mul(41.3).add(row.mul(289.1))).mul(45758.5453)))
  },{p:'vec2',size:'vec2',drift:'float',return:'vec3'})
  const foldAt = Fn(([p]) => {
    const across = p.y.sub(runAt(p.x)), quick = float(.8).div(breadthAt(p.x)), q = vec2(p.x.mul(.16).add(clock.mul(.05)),across.mul(.42)).toVar()
    return see(cloudMap,q).r.mul(.6).add(see(cloudMap,q.mul(vec2(2.7,2.1)).add(vec2(clock.mul(.06).mul(min(quick,1.3)),.37))).r.mul(.4))
  },{p:'vec2',return:'float'})
  // How high a wave from the sea stands here, and how near its front this is.
  // A wave that comes in at the mouth does not stop there. It goes on up the stream as a low
  // swell with a ragged front, slower and flatter all the way, and dies out in the pond.
  // x is how high it stands here, and y how near its front this is.
  const boreAt = Fn(([way]) => {
    const sum = vec2(0).toVar()
    Loop(3,({i}) => {
      const bore = bores.element(i), d = bore.x.sub(way.x).sub(way.y.mul(.16).mul(way.y)).add(sin(way.y.mul(3.1).add(bore.x)).mul(.1)).toVar()
      sum.x.addAssign(bore.y.mul(select(d.greaterThan(0),exp(d.mul(-1.1)),exp(d.negate().mul(d).mul(30)))))
      sum.y.assign(max(sum.y,bore.y.mul(select(d.greaterThan(0),exp(d.mul(-5)),exp(d.negate().mul(d).mul(90))))))
    })
    return sum
  },{way:'vec2',return:'vec2'})
  const material = new NodeMaterial()
  Object.assign(material,options,{fog:false})
  material.vertexNode = Fn(() => {
    way.assign(attribute('course','vec2'))
    field.assign(positionGeometry.add(vec3(0,boreAt(way).x.mul(.1),0)))
    const seen = modelViewMatrix.mul(vec4(field,1)).toVar()
    fogDepth.assign(seen.z.negate())
    return cameraProjectionMatrix.mul(seen)
  })()
  const water = ({foamOnBrook, foamOverStep, hearty}) => Fn(() => {
    const p = field.xz.toVar(), stroke = strokeAt(p,vec2(.52,.085),clock.mul(.6)).toVar()
    const e = bankAt(p).toVar(), fold = foldAt(mix(p,stroke.xy,.7)).toVar()
    // Below the last grass it has nothing to hold it in. It fans out and thins, and
    // breaks into threads that wander over the sand, until the sea takes them.
    const fan = smoothstep(-18.6,-15.2,p.x).oneMinus().toVar(), out = float(0).toVar(), wide = breadthAt(p.x).toVar()
    If(fan.greaterThan(0),() => { out.assign(smoothstep(.5,2.6,offshore(p))) })
    const pond = bell(p.x,-11,2.6).toVar(), deep = smoothstep(-.95,.03,e).oneMinus().toVar()
    const solid = mix(deep.mul(.36).add(.2),deep.mul(.52).add(.3),max(pond,brim.mul(.8))).mul(smoothstep(-.03,.02,e.add(fold.sub(.5).mul(.12))).oneMinus()).toVar()
    If(fan.greaterThan(0),() => {
      const braid = see(cloudMap,vec2(p.x.mul(.05).add(clock.mul(.004)),way.y.div(wide).mul(.23).add(.31))).r.mul(.65).add(fold.mul(.35))
      solid.mulAssign(mix(1,smoothstep(.4,.6,braid.add(smoothstep(0,1,abs(e.add(wide))).oneMinus().mul(.22))).mul(.8).add(.2),fan))
      solid.mulAssign(fan.mul(.3).oneMinus().mul(out.oneMinus()))
    })
    const color = mix(vec3(.17,.19,.1),vec3(.02,.115,.105),deep.mul(mix(.75,1,pond))).mul(stroke.z.mul(.4).add(.8)).toVar()
    // After rain it carries some of the field away with it.
    color.assign(mix(color,vec3(.17,.13,.075),brim.mul(.55).mul(fold.mul(.5).add(.6))))
    const lit = shadowAt(field).mul(mix(.4,1,cloudLight(field))).toVar()
    color.mulAssign(ambient.mul(.9).add(direct.mul(lit).mul(.6)))
    // From here down more and more of it is sea: the same green, in the same light.
    color.assign(mix(color,vec3(.16,.46,.35).mul(ambient.add(direct.mul(lit))).mul(1.2),saltAt(p,clock)))
    // It breaks white where it is squeezed, and round whatever stands in it. The white
    // is foam, the same as the sea's, and goes with the water.
    const quick = smoothstep(.68,.92,wide).oneMinus().mul(brim.mul(.45).add(.45))
    const amount = quick.mul(.75).mul(smoothstep(.5,.72,fold)).mul(smoothstep(-.25,.02,e).oneMinus()).toVar()
    const wake = see(wakeMap,vec2(way.x.sub(wakes.from).div(wakes.long),way.y.div(wakes.wide*2).add(.5))).r
    amount.assign(max(amount,wake.mul(smoothstep(.36,.6,fold).mul(.6).add(.35)).mul(fan.oneMinus())))
    const cords = float(0).toVar(), shade = float(0).toVar()
    // Over each step it comes down in cords, and churns where it lands.
    If(p.x.greaterThan(23).or(abs(p.x.add(6.2)).lessThan(2)),() => {
      const steps = array(falls.map(({x, drop}) => vec2(+x.toFixed(2),+drop.toFixed(2))))
      Loop(falls.length,({i}) => {
        const drop = steps.element(i).y, past = way.x.sub(steps.element(i).x).toVar(), edge = smoothstep(0,.16,e).oneMinus().toVar()
        If(past.lessThan(-1.7).or(past.greaterThan(.5)),() => { Continue() })
        const down = smoothstep(-.06,.02,past).mul(smoothstep(.15,.34,past).oneMinus()).toVar(), cord = vec2(0).toVar()
        If(edge.mul(down).greaterThan(.05),() => { cord.assign(foamOverStep(way,past,edge.mul(down),drop,clock)) })
        If(cord.x.greaterThan(cords),() => { cords.assign(cord.x); shade.assign(cord.y) })
        const churn = smoothstep(-.05,.12,past).oneMinus().mul(exp(min(0,past).mul(2.4)))
        amount.assign(max(amount,edge.mul(churn).mul(drop.mul(.5).add(.62)).mul(see(cloudMap,p.mul(.42).add(vec2(clock.mul(.09),clock.mul(-.07)))).r.mul(.5).add(.75))))
        if (hearty) amount.assign(max(amount,edge.mul(smoothstep(-.05,.12,past).oneMinus()).mul(exp(min(0,past).mul(1.5))).mul(drop.mul(.35).add(.7)).mul(fold.mul(.6).add(.55))))
        solid.assign(max(solid,down.mul(edge).mul(.8)))
      })
    })
    const bore = boreAt(way).toVar()
    color.mulAssign(bore.x.sub(bore.y.mul(1.7)).mul(.4).add(1))
    amount.assign(max(amount,bore.y.mul(smoothstep(.36,.62,fold).mul(.6).add(.5)).mul(smoothstep(-.12,.03,e).oneMinus())))
    const raft = foamOnBrook(vec2(p.x,way.y),amount,clock,normalize(toSun.xz.add(.001))).toVar()
    color.mulAssign(raft.z.oneMinus())
    const white = max(raft.x,cords).mul(smoothstep(-.02,.06,e).oneMinus()).toVar()
    shade.assign(select(raft.x.greaterThan(cords),raft.y,shade))
    color.assign(mix(color,mix(vec3(.44,.6,.66),vec3(.88,.92,.88),floor(shade.mul(3.99)).div(3)).mul(ambient.mul(.95).add(direct.mul(lit).mul(.7))),white.mul(.95)))
    color.addAssign(vec3(1,.4,.12).mul(fireLight(field)).mul(.12).add(vec3(1,.62,.34).mul(lampLight(field)).mul(.25)))
    Discard(max(solid,white).lessThan(.01))
    return fogged(vec4(color,select(white.greaterThan(.5),out.oneMinus(),solid)))
  })()
  /* Another foam; see foam.js. */
  material.lather = name => { material.fragmentNode = water(froth(name,slots)); material.needsUpdate = true }
  material.lather(foam.choice)
  return material
}
