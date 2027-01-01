import { Color, HalfFloatType, LinearFilter, Mesh, NoBlending, NodeMaterial, OrthographicCamera, PlaneGeometry, RenderTarget, StorageTexture } from 'three/webgpu'
import { Continue, Fn, If, Loop, abs, clamp, cos, dot, exp, float, globalId, ivec2, length, mat2, max, min, mix, mul, outputStruct, positionGeometry, select, sin, smoothstep, step, struct, sub, texture, textureStore, uint, uniform, uv, vec2, vec4 } from 'three/tsl'
import { soft } from '../shading/dice.js'
import { tongues } from '../shading/foam.js'
import { shoreline } from '../shading/land.js'
import { live, many, map, see } from '../shading/read.js'
import { waves } from '../shading/waves.js'

/*
 * The sums of what the beach remembers, see sea.js. WebGPU works both pages out in one go, without
 * drawing anything; where there is only WebGL a square is drawn into them.
 */
function remembering(slots, {strip, cell, wide, tall}) {
  const {flood, washAt, wavesAt, surgeAt, surgeSlope} = waves(slots)
  const seaTime = live(slots.seaTime,'float'), dt = live(slots.dt,'float')
  const [hits,soles,webs,stands] = [slots.hits,slots.soles,slots.webs,slots.stands].map(slot => many(slot,'vec4'))
  const across = vec2(1/wide,0), along_ = vec2(0,1/tall), span = +(strip.to-strip.from).toFixed(2)
  const turned = (sole, d) => { const c = cos(sole.z), n = sin(sole.z); return mat2(vec2(c,n),vec2(n.negate(),c)).mul(d) }
  // Both pages for one place. `was` and `marks` are how they were a moment ago.
  return (at, was, marks) => {
    // b is the place on the beach, s how far that is from the water's edge now.
    const b = mix(strip.from,strip.to,at.x).toVar(), s = b.add(flood.mul(11)).toVar(), z = at.y.mul(2).sub(1).mul(strip.along).toVar()
    const x = shoreline(z).sub(b).toVar(), place = vec2(x,z).toVar()
    const surge = surgeAt(place).toVar()
    const run = washAt(z,seaTime).toVar(), edge = run.x.add(surge.y).toVar(), before = edge.sub(run.y.add(surge.z).mul(dt)).toVar()
    // The next wave comes up over what is still running back, and goes its own way there.
    const fresh = s.add(run.z).add(surge.y).toVar(), rides = run.w.greaterThan(0).and(fresh.greaterThan(0)).toVar()
    const over = s.add(edge).toVar(), move = select(rides,run.w,run.y).add(surge.z).toVar()
    const covered = over.greaterThan(0).toVar()
    // What goes over tumbles ahead of the wave in round lobes, further the nearer the beach.
    const lobes = tongues(z.mul(1.15).add(mul(.35,sin(seaTime.mul(.8).add(z.mul(.8)))))).oneMinus(), fallen = sub(1,smoothstep(1.4,4.6,s))
    const wave = wavesAt(s.add(lobes.mul(fallen).mul(.5)),place,seaTime).toVar()
    // Where a wave from a shot meets one from the sea the two heights add up,
    // and together they can go over where neither would alone.
    const steep = length(surgeSlope(place)).toVar()
    wave.x.addAssign(max(0,surge.x).mul(smoothstep(0,1,s)))
    // Running up it is drawn in from far out. Running back it moves little where the water is thin and
    // goes fastest a little way down, so what lies there is drawn out into streaks, more in some places.
    const pull = s => select(move.greaterThan(0),smoothstep(-.4,5,s).oneMinus(),smoothstep(0,1.3,s.add(edge)).mul(.75).add(.25).mul(smoothstep(.2,3.2,s).oneMinus()).mul(channel))
    const channel = sin(z.mul(2.3).add(sin(z.mul(1.1)))).mul(.2).add(.6).toVar()
    const drag = move.mul(pull(s)).mul(select(covered,1,0)).toVar()
    // Where the water behind comes faster than the water ahead it closes up, and otherwise it opens.
    const closing = clamp(move.mul(pull(s.add(.12)).sub(pull(s.sub(.12)))).div(.24),-.7,1.5).mul(select(covered,1,0)).toVar()
    drag.addAssign(mul(.5,smoothstep(.1,.35,wave.x)).mul(smoothstep(-.4,1.8,s)))
    const here = see(was,at).toVar()
    // It goes sideways too: off the tongues of the wash into the hollows between them, away from a wave that
    // comes at a slant, and round and round where it is stirred, which winds the foam into hooks and curls.
    const aside = float(0).toVar()
    If(covered.and(s.lessThan(6)),() => {
      const stirred = min(1,see(marks,at).z.add(abs(move).mul(.35))).toVar()
      const a = z.mul(3.1).add(sin(x.mul(1.7).add(seaTime.mul(.3))).mul(.9)).toVar(), c = x.mul(3.4).add(sin(z.mul(1.3).sub(seaTime.mul(.23))).mul(1.1)).toVar()
      drag.subAssign(sin(a).mul(cos(c)).mul(stirred).mul(.45))
      aside.assign(cos(a).mul(sin(c)).mul(stirred).mul(.45).sub(clamp(surgeSlope(place).y,-.6,.6)))
      aside.addAssign(edge.sub(washAt(z.add(.3),seaTime).x.add(surgeAt(place.add(vec2(0,.3))).y)).mul(1.6).mul(sub(1,smoothstep(.4,1.8,s))))
    })
    const from = at.add(vec2(drag.mul(dt).div(span),aside.mul(dt).div(-2*strip.along))).toVar()
    const foam = see(was,from).z.toVar()
    // It spreads a little as it goes, more along the beach than across it.
    const beside = see(was,from.add(across)).z.add(see(was,from.sub(across)).z).toVar(), along = see(was,from.add(along_)).z.add(see(was,from.sub(along_)).z).toVar()
    // On bare sand a rim that is only a line soaks away at once.
    foam.addAssign(select(covered,min(.2,dt.mul(1.6)).mul(beside.mul(.3).add(along.mul(.7)).sub(foam.mul(2))),min(0,beside.mul(.5).sub(foam)).mul(min(1,dt.mul(9)))))

    // Ripples: a simple wave equation, alive only where there is water.
    const around = see(was,at.add(across)).x.add(see(was,at.sub(across)).x).add(see(was,at.add(along_)).x).add(see(was,at.sub(along_)).x).sub(mul(4,here.x)).toVar()
    const rise = here.y.toVar(), level = here.x.toVar(), beat = min(dt,.026).toVar()
    // Quick over deep water and slow in the shallows.
    rise.assign(rise.add(around.mul(beat).mul(+(1.3/(cell*cell)).toFixed(2)).mul(mix(.22,1.3,smoothstep(0,.5,over)))).mul(exp(mul(2.4,exp(max(0,over).negate().mul(14))).add(1.2).negate().mul(dt))))
    Loop(slots.hits.value.length,({i}) => {
      const hit = hits.element(i).toVar(), d = vec2(b.sub(hit.x),z.sub(hit.y)).div(hit.z).toVar(), q = dot(d,d).toVar()
      If(q.lessThan(7),() => { rise.subAssign(hit.w.mul(sub(1,q)).mul(exp(q.negate()))) })
    })
    level.assign(level.add(rise.mul(beat)))
    const alive = select(covered,smoothstep(0,.35,over).mul(smoothstep(0,.06,min(at.y,sub(1,at.y)))).mul(sub(1,smoothstep(.93,1,at.x))),0).toVar()
    level.assign(clamp(level.mul(alive),-.5,.5))
    rise.assign(clamp(rise.mul(alive),-9,9))

    // Water leaves the sand soaked. It drains, then dries from the top down.
    const wet = select(covered,1,here.w.mul(exp(dt.negate().mul(mix(.05,.34,sub(1,smoothstep(-2.6,-.7,s))))))).toVar()
    wet.assign(max(wet,smoothstep(-1.1,-.1,s).mul(.72)))
    // What a low tide has bared never quite dries.
    wet.assign(max(wet,smoothstep(-1.4,.9,b).mul(.5)))

    // Thick foam falls in on itself soon, and what is left of it holds on. Some patches go long before others.
    const going = mix(.07,.75,smoothstep(.42,.8,foam)).mul(soft(vec2(x.sub(see(marks,from).y),z).mul(vec2(.8,.55))).mul(1.7).add(.35)).toVar()
    // Here and there it holds on to the sand: it stays as the last thin water runs out from under it, and
    // lies there until the next wave. Everywhere else it sinks in at once.
    const holds = smoothstep(.4,.6,soft(place.mul(vec2(1.1,.8)).add(7))).toVar()
    going.mulAssign(sub(1,holds.mul(.85).mul(sub(1,smoothstep(.2,1.1,over)))))
    foam.assign(max(0,min(1,foam.mul(exp(dt.mul(closing.mul(.6).sub(select(covered,going,mix(.95,.12,holds))))))).sub(dt.mul(.05))))
    // A wave that goes over takes air down with it, which comes up for a while after it has gone by.
    const air = see(marks,from).z.mul(exp(dt.mul(-1.1))).toVar()
    // Squeezed together, by a wave that meets one running back or catches up with one, it boils up again.
    air.assign(min(1,air.add(max(0,closing).mul(foam).mul(dt).mul(1.4))))
    foam.addAssign(air.mul(dt).mul(.5).mul(sub(1,foam)))
    const patchy = mul(.5,sin(z.mul(1.3).add(wave.z.mul(9)).add(mul(.8,sin(z.mul(.53)))))).mul(sin(z.mul(.71).sub(wave.z.mul(5)))).add(.5).toVar()
    // On the sand only as far as it has come: the thin water ahead of it is still the last one's.
    const reached = max(smoothstep(-.1,.2,s),select(rides,smoothstep(0,.3,fresh),0))
    const broken = reached.mul(sub(1,smoothstep(1.7,3.3,s))).mul(smoothstep(.05,.4,wave.z)).mul(smoothstep(0,.12,wave.y)).mul(exp(wave.y.negate().mul(1.5))).toVar()
    foam.assign(max(foam,broken.mul(mix(.5,1,patchy)).mul(select(covered,1,0))))
    // The tallest part of a crest goes over first, and from there it spreads along it both ways, and it
    // comes further and further down the front.
    const falling = smoothstep(-.015,.015,wave.x.sub(mix(.17,.37,smoothstep(1.6,4.4,s.add(patchy))))).mul(smoothstep(.1,.5,s)).toVar()
    foam.assign(max(foam,falling))
    air.assign(max(air,falling))
    foam.assign(max(foam,smoothstep(.8,1.5,steep).mul(smoothstep(.1,.25,surge.x)).mul(smoothstep(0,.6,s)).mul(mix(.25,.6,patchy))))
    const front = select(covered,exp(select(rides,fresh,over).negate().mul(2.6)),0).toVar()
    foam.assign(max(foam,front.mul(select(move.greaterThan(0),mix(.62,1,patchy).mul(smoothstep(.1,.7,move)),0))))
    // A little froth clings to anything standing in it, more as it goes by.
    If(covered,() => {
      Loop(slots.stands.value.length,({i}) => {
        const stand = stands.element(i).toVar()
        const ring = max(0,length(vec2(b.sub(stand.x),z.sub(stand.y))).sub(stand.z)).toVar()
        foam.assign(max(foam,sub(1,smoothstep(.03,.22,ring)).mul(abs(stand.w)).mul(mul(.4,smoothstep(.03,.2,wave.x)).add(.6).add(mul(.3,min(1,abs(move)))))))
      })
    })

    // Footprints: a hollow with the sand pushed up around it.
    const print = see(marks,at).x.toVar()
    print.mulAssign(exp(dt.negate().mul(select(covered,mul(2,smoothstep(0,.8,over)).add(1.7),.012))))
    Loop(slots.soles.value.length,({i}) => {
      const sole = soles.element(i).toVar()
      If(sole.w.lessThanEqual(0),() => { Continue() })
      const d = abs(turned(sole,vec2(x,z).sub(sole.xy))).sub(vec2(.13,.15)).toVar()
      const away = length(max(d,0)).add(min(max(d.x,d.y),0)).sub(.035).toVar()
      const hollow = sub(1,smoothstep(-.05,.035,away)).negate(), lip = mul(.42,exp(away.sub(.055).negate().mul(away.sub(.055)).mul(420)))
      print.assign(mix(print,min(print,0).mul(step(.03,away)).add(hollow).add(lip),sole.w.mul(sub(1,smoothstep(.09,.16,away)))))
    })
    // A gull's: three toes spread to the front, and the skin between them.
    Loop(slots.webs.value.length,({i}) => {
      const web = webs.element(i).toVar()
      If(web.w.lessThanEqual(0),() => { Continue() })
      const d = turned(web,vec2(x,z).sub(web.xy)).div(web.w).toVar()
      If(dot(d,d).greaterThan(2),() => { Continue() })
      const away = max(d.y.sub(.5).add(mul(.25,abs(d.x))),abs(d.x).sub(mul(.3,d.y.add(.62)))).toVar()
      print.assign(min(print,mul(-.8,sub(1,smoothstep(-.1,.2,away)))))
    })
    // How far the water here has come. It is forgotten where nobody would see: where there is no foam,
    // or nothing but foam. At the front it is asked of the water just behind, never of the dry sand.
    const travelled = (...to) => see(marks,to.reduce((sum, one) => sum.add(one))).yw
    const behind = vec2(max(from.x,at.x.add(1.5/wide).sub(s.add(before).div(span))),from.y)
    const come = select(covered,travelled(select(s.add(before).lessThan(cell*1.5),behind,from)).add(vec2(drag,aside).mul(dt)),travelled(at)).toVar()
    // Two places side by side go nearly as far down the beach as each other, or what lies there is pulled askew.
    const beyond = vec2(0,.45/(strip.along*2))
    come.x.assign(mix(come.x,travelled(from,beyond).x.add(travelled(from,beyond.negate()).x).mul(.5),select(covered,min(.6,dt.mul(24)),0)))
    // Evened out, or any pattern laid by it would swell and close into rings.
    const wide_ = across.mul(4), long = along_.mul(4)
    come.assign(mix(come,travelled(at,long).add(travelled(at,long.negate())).add(travelled(at,wide_)).add(travelled(at,wide_.negate())).mul(.25),min(.2,dt.mul(6)).mul(smoothstep(.05,.5,over)).mul(vec2(1,.35))))
    come.mulAssign(exp(dt.negate().mul(sub(1,smoothstep(0,.06,foam)).mul(2.5).add(.1).add(mul(.9,smoothstep(.8,1,foam)).mul(smoothstep(1,2,s))))))
    return [vec4(level,rise,foam,wet),vec4(print,come.x,air,come.y)]
  }
}

const ready = map => { map.type = HalfFloatType; map.minFilter = map.magFilter = LinearFilter; map.generateMipmaps = false; return map }

/* Two pages of two maps that take turns. `step` works out so many rows from one on, and `maps`
   are the newest. */
export function strand(renderer, slots, sizes) {
  return (renderer.isWebGPURenderer ? byComputing : byDrawing)(renderer,remembering(slots,sizes),sizes.wide,sizes.tall)
}

function byComputing(renderer, sum, wide, tall) {
  const pages = [0,1].map(() => [0,1].map(() => ready(new StorageTexture(wide,tall))))
  const first = uniform(0,'uint'), last = uniform(0,'uint'), size = 8
  const turns = pages.map((old, i) => Fn(() => {
    const row = globalId.y.add(first).toVar()
    // They come in blocks of eight, which reach past the end.
    If(globalId.x.lessThan(uint(wide)).and(row.lessThan(last)),() => {
      const spot = ivec2(globalId.x,row), at = vec2(globalId.x,row).add(.5).mul(vec2(1/wide,1/tall)).toVar()
      const [shore,marked] = sum(at,texture(old[0]),texture(old[1]))
      textureStore(pages[1-i][0],spot,shore).toWriteOnly()
      textureStore(pages[1-i][1],spot,marked).toWriteOnly()
    })
  })().computeKernel([size,size]))
  // The sand is wet to begin with, and dries.
  const begin = pages.flat().map(map => Fn(() => {
    If(globalId.x.lessThan(uint(wide)).and(globalId.y.lessThan(uint(tall))),() => { textureStore(map,ivec2(globalId.xy),vec4(0,0,0,1)).toWriteOnly() })
  })().computeKernel([size,size]))
  let now = 0, empty = true
  return {
    get maps() { return pages[now] },
    built:() => renderer.compileComputeAsync([...begin,...turns]),
    step(from, count) {
      if (empty) for (const wipe of begin) renderer.compute(wipe,[Math.ceil(wide/size),Math.ceil(tall/size),1])
      empty = false
      first.value = from
      last.value = from+count
      renderer.compute(turns[now],[Math.ceil(wide/size),Math.ceil(count/size),1])
      now ^= 1
    }
  }
}

function byDrawing(renderer, sum, wide, tall) {
  const page = () => {
    const target = new RenderTarget(wide,tall,{count:2,type:HalfFloatType,depthBuffer:false})
    target.textures.forEach(ready)
    target.scissorTest = true
    return target
  }
  const was = {value:null}, marks = {value:null}, material = new NodeMaterial()
  Object.assign(material,{fog:false,depthTest:false,depthWrite:false,blending:NoBlending,vertexNode:vec4(positionGeometry.xy,0,1)})
  // Handed over in one piece. Left in a property(), three takes the second for something nobody reads.
  const pair = struct({shore:'vec4',marked:'vec4'})
  const both = Fn(() => pair(...sum(uv(),map(was),map(marks))))().toVar()
  material.fragmentNode = outputStruct(both.get('shore'),both.get('marked'))
  const quad = new Mesh(new PlaneGeometry(2,2),material), flat = new OrthographicCamera(-1,1,1,-1,0,1)
  quad.frustumCulled = false
  let old = page(), fresh = page(), empty = true
  return {
    get maps() { return old.textures },
    material,
    step(from, count) {
      const target = renderer.getRenderTarget(), {autoClear} = renderer
      if (empty) {
        // The sand is wet to begin with, and dries.
        const color = renderer.getClearColor(new Color()), alpha = renderer.getClearAlpha()
        renderer.setClearColor(0,1)
        for (const page of [old,fresh]) { page.scissor.set(0,0,wide,tall); renderer.setRenderTarget(page); renderer.clear() }
        renderer.setClearColor(color,alpha)
        empty = false
      }
      for (const page of [old,fresh]) page.scissor.set(0,from,wide,count)
      was.value = old.textures[0]
      marks.value = old.textures[1]
      renderer.setRenderTarget(fresh)
      // It would wipe the rest of the beach too.
      renderer.autoClear = false
      renderer.render(quad,flat)
      renderer.autoClear = autoClear
      renderer.setRenderTarget(target)
      ;[old,fresh] = [fresh,old]
    }
  }
}
