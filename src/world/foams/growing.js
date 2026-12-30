import { NoBlending, NodeMaterial } from 'three/webgpu'
import { Continue, Fn, If, Loop, abs, array, clamp, cos, dFdx, exp, float, length, max, min, mix, mul, positionGeometry, select, sin, smoothstep, sub, uv, vec2, vec3, vec4 } from 'three/tsl'
import { soft } from '../../shading/dice.js'
import { breadthAt, shoreline, streamTurn } from '../../shading/land.js'
import { live, many, map, see } from '../../shading/read.js'
import { waves } from '../../shading/waves.js'
import { wake } from '../streambed.js'
import { falls } from '../terrain.js'
import { course, strip } from './measures.js'

/*
 * What a foam that lives on the water has to go by, for tide.js: how fast the water goes at a place, and
 * whether it is being whipped up. Both kinds of water say the same things about a place, so one foam can
 * live on either.
 */

function washing(slots) {
  const {flood, washAt, wavesAt, surgeAt, surgeSlope} = waves(slots), edges = map(slots.edges), seaTime = live(slots.seaTime,'float'), stands = many(slots.stands,'vec4')
  return at => {
    const s = mix(strip.from,strip.to,at.x).toVar(), z = at.y.mul(2).sub(1).mul(strip.along).toVar()
    const edge = see(edges,vec2(.5,at.y)).xy.toVar(), place = vec2(shoreline(z).add(flood.mul(11)).sub(s),z).toVar()
    const over = s.add(edge.x).toVar(), rushing = edge.y, covered = over.greaterThan(0).toVar()
    const wave = select(s.greaterThan(-.5),wavesAt(s,place,seaTime),vec3(0,99,0)).toVar()
    const lifted = max(0,surgeAt(place).x).mul(smoothstep(0,1,s)).toVar()
    wave.x.addAssign(lifted)
    // Up the sand all of it goes at the pace of the edge, but going back it runs out from
    // under what lies in the shallowest part, and faster in some places than in others.
    const sheet = smoothstep(-.4,1.8,s).oneMinus().toVar(), runs = soft(vec2(z.mul(1.7),3)).add(soft(vec2(z.mul(4.3),s.mul(.4).add(9))).mul(.6)).toVar()
    const inward = rushing.mul(sheet).mul(select(rushing.lessThan(0),smoothstep(.02,.5,over).mul(runs.mul(.6).add(.55)),1)).toVar()
    inward.addAssign(smoothstep(.12,.34,wave.x).mul(.55).mul(smoothstep(-.4,1.8,s)))
    const turning = vec2(sin(z.mul(1.9).add(s.mul(.7)).add(seaTime.mul(.31))),sin(s.mul(2.3).sub(z.mul(.6)).sub(seaTime.mul(.37)))).add(vec2(sin(z.mul(4.1).sub(seaTime.mul(.5))),cos(s.mul(4.7).add(z.mul(1.1)).add(seaTime.mul(.4)))).mul(.6))
    const flow = select(covered,vec2(inward.negate(),0).add(turning.mul(.05).mul(smoothstep(0,.5,over)).mul(exp(wave.y.mul(-.7)).mul(1.5).add(1))),vec2(0)).toVar()

    // Going over, and for a moment after. Some stretches of it more than others.
    const patchy = sin(z.mul(1.3).add(wave.z.mul(9)).add(sin(z.mul(.53)).mul(.8))).mul(.5).mul(sin(z.mul(.71).sub(wave.z.mul(5)))).add(.5).toVar()
    const beaten = smoothstep(1.7,3.3,s).oneMinus().mul(smoothstep(-.2,.5,s)).mul(mix(.62,1,smoothstep(.1,.45,wave.z))).mul(smoothstep(0,.12,wave.y)).mul(exp(wave.y.mul(-1.5))).mul(mix(.6,1,patchy)).toVar()
    beaten.assign(max(beaten,smoothstep(.16,.32,wave.x.sub(patchy.mul(.05))).mul(smoothstep(2.2,3.6,s).oneMinus()).mul(smoothstep(-.3,.6,s)).mul(.8)))
    // A wave from a shot, where it is steep enough to break.
    beaten.assign(max(beaten,smoothstep(.8,1.5,length(surgeSlope(place))).mul(smoothstep(.1,.25,lifted)).mul(mix(.4,.8,patchy))))
    beaten.assign(max(beaten,select(covered.and(rushing.greaterThan(.08)),exp(over.mul(-4.5)).mul(mix(.5,1,patchy)).mul(smoothstep(.08,.45,rushing)),0)))
    // Whatever stands in the water froths it up as it goes by, a bit here and a bit there.
    const dabs = smoothstep(.34,.62,soft(vec2(s,z).mul(4).add(vec2(seaTime.mul(.5),seaTime.mul(-.4))))).toVar()
    If(covered,() => {
      Loop(slots.stands.value.length,({i}) => {
        const stand = stands.element(i).toVar()
        If(stand.w.equal(0),() => { Continue() })
        const ring = max(0,length(vec2(s.sub(flood.mul(11)).sub(stand.x),z.sub(stand.y))).sub(stand.z)).toVar()
        beaten.assign(max(beaten,exp(ring.negate().mul(ring).mul(70)).mul(abs(stand.w)).mul(dabs).mul(smoothstep(.05,.3,wave.x).mul(.5).add(.35).add(min(1,abs(rushing)).mul(.3)))))
      })
    })
    // `grain` runs across the threads the foam lies in. Every swell brings its own.
    return {s, z, covered, flow, beaten, grain:s, swells:1, now:seaTime}
  }
}

function running(slots) {
  const wakeMap = map(slots.wakeMap), cloudMap = map(slots.cloudMap), clock = live(slots.clock,'float'), brim = live(slots.brim,'float'), bores = many(slots.bores,'vec2')
  const steps = array(falls.map(({x, drop}) => vec2(+x.toFixed(2),+drop.toFixed(2)))), tall = +(wake.wide*2).toFixed(2)
  return at => {
    const s = mix(course.from,course.to,at.x).toVar(), z = at.y.mul(2).sub(1).mul(course.wide).toVar()
    const wide = breadthAt(s).toVar(), turn = streamTurn(s).toVar(), way = s.add(turn.div(length(vec2(1,turn))).mul(z)).toVar()
    const e = abs(z).sub(wide).toVar(), covered = e.lessThan(.04).toVar(), beaten = float(0).toVar(), flow = vec2(0).toVar()
    If(e.lessThanEqual(.3),() => {
      const fold = see(cloudMap,vec2(s.mul(.16).add(clock.mul(.05)),z.mul(.42))).r.mul(.6).add(see(cloudMap,vec2(s.mul(.43).add(clock.mul(.06)),z.mul(.88).add(.37))).r.mul(.4)).toVar()
      // Slower along the banks, and slowest in the pond.
      const side = z.div(wide).toVar(), pace = clamp(float(.55).div(wide),.13,.8).mul(sub(1.15,side.mul(.7).mul(side))).mul(brim.mul(.5).add(1)).toVar()
      const quick = smoothstep(.68,.92,wide).oneMinus().mul(brim.mul(.45).add(.45)), fan = smoothstep(-18.6,-15.2,s).oneMinus()
      beaten.assign(quick.mul(.75).mul(smoothstep(.5,.72,fold)))
      const stone = see(wakeMap,vec2(way.sub(wake.from).div(wake.long),z.div(tall).add(.5))).r
      beaten.assign(max(beaten,stone.mul(smoothstep(.36,.6,fold).mul(.6).add(.35)).mul(fan.oneMinus())))
      Loop(falls.length,({i}) => {
        const fall = steps.element(i).toVar(), past = way.sub(fall.x).toVar()
        If(past.lessThan(-1.7).or(past.greaterThan(.5)),() => { Continue() })
        pace.addAssign(smoothstep(-.7,.1,past).mul(1.1).mul(smoothstep(.15,.4,past).oneMinus()).mul(fall.y.add(.4)))
        beaten.assign(max(beaten,smoothstep(-.05,.12,past).oneMinus().mul(exp(min(0,past).mul(2.4))).mul(fall.y.mul(.5).add(.62)).mul(see(cloudMap,vec2(s,z).mul(.42).add(vec2(clock.mul(.09),clock.mul(-.07)))).r.mul(.5).add(.75))))
      })
      Loop(3,({i}) => {
        const bore = bores.element(i).toVar(), d = bore.x.sub(way).sub(mul(.16,z).mul(z)).add(sin(z.mul(3.1).add(bore.x)).mul(.1)).toVar()
        beaten.assign(max(beaten,bore.y.mul(select(d.greaterThan(0),exp(d.mul(-5)),exp(d.negate().mul(d).mul(90)))).mul(smoothstep(.36,.62,fold).mul(.6).add(.5))))
      })
      const widens = breadthAt(s.add(.1)).sub(wide).div(.1)
      flow.assign(vec2(pace.negate(),pace.negate().mul(widens).mul(side)).add(pace.mul(.09).mul(vec2(sin(z.mul(7).add(s.mul(2))),sin(s.mul(4.3).add(z.mul(3)).sub(clock.mul(.6)))))))
      // It foams along the edges less, and has nowhere to go beyond them.
      beaten.mulAssign(smoothstep(-.22,.02,e).oneMinus())
    })
    return {s, z, covered, flow, beaten, grain:z.mul(.95), swells:0, now:clock}
  }
}

/* One page from the other. `life` says what becomes of a place. The rest is how
   big the page is, how much of the world is on it, how big a spot is, and how small the foam is made. */
export function growing(kind, life, slots, {wide, tall, span, cell, fine}) {
  const material = new NodeMaterial(), ask = (kind === 'sea' ? washing : running)(slots), was = map(slots.was), dt = live(slots.dt,'float'), pop = live(slots.pop,'float')
  Object.assign(material,{fog:false,depthTest:false,depthWrite:false,blending:NoBlending,vertexNode:vec4(positionGeometry.xy,0,1)})
  material.fragmentNode = Fn(() => {
    const at = uv().toVar(), here = ask(at)
    // Foam pulled wide apart is soon gone: so many seconds older for each it is pulled.
    const worse = dt.mul(clamp(dFdx(here.flow.x).div(+span[0].toFixed(2)*+(1/wide).toFixed(8)),0,3).mul(2.6).add(1)).toVar()
    return life({...here,at,worse,dt,pop,was,cell:vec2(+(1/wide).toFixed(8),+(1/tall).toFixed(8)),span:vec2(...span.map(v => +v.toFixed(2))),grid:cell,fine})
  })()
  return material
}
