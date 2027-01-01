import { DataTexture, FloatType, HalfFloatType, LinearFilter, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, RenderTarget, RepeatWrapping } from 'three'
import { NodeMaterial } from 'three/webgpu'
import { Fn, cos, float, ivec2, outputStruct, positionGeometry, sin, struct, uniform, uv, vec4 } from 'three/tsl'
import { fetch, map } from '../shading/read.js'

/*
 * The open water of ocean.js, worked out by drawing small pictures nobody sees, which every graphics
 * card can do. Each picture is one step of the Fourier transform, and is made from the one before. Four
 * waves are added up at a time: three pictures along the rows, and three along the columns. Every pixel
 * holds two complex numbers: height and the push along x, the push along z and nothing.
 */
export function rolling({size, scale, seed, speed, kx, kz}, renderer) {
  const count = size*size, waves = new Float32Array(count*4), ways = new Float32Array(count*4)
  for (let k = 0; k < count; k++) {
    const l = Math.hypot(kx[k],kz[k]) || 1
    waves.set([seed[k*2],seed[k*2+1],speed[k],0],k*4)
    ways.set([kx[k]/l,kz[k]/l,0,0],k*4)
  }
  const table = data => {
    const map = new DataTexture(data,size,size,RGBAFormat,FloatType)
    map.minFilter = map.magFilter = NearestFilter
    map.needsUpdate = true
    return map
  }
  const wave = map({value:table(waves)}), way = map({value:table(ways)}), time = uniform(0)
  const page = (many = 1) => {
    const target = new RenderTarget(size,size,{count:many,type:HalfFloatType,depthBuffer:false})
    for (const map of target.textures) {
      map.minFilter = map.magFilter = many > 1 ? LinearFilter : NearestFilter
      map.wrapS = map.wrapT = RepeatWrapping
      map.generateMipmaps = false
    }
    return target
  }
  const draft = [page(),page()], pages = [page(2),page(2)], spot = Fn(() => ivec2(uv().mul(size)))
  const sheet = fragmentNode => Object.assign(new NodeMaterial(),{
    fog:false, depthTest:false, depthWrite:false, blending:NoBlending,
    vertexNode:vec4(positionGeometry.xy,0,1), fragmentNode
  })

  const begin = at => {
    // Paired with the wave going the other way, so that the sum is real.
    const w = fetch(wave,at).toVar(), o = fetch(wave,ivec2(size).sub(at).bitAnd(size-1)).toVar(), d = fetch(way,at).toVar()
    const turn = w.z.mul(time).toVar(), c = cos(turn).toVar(), s = sin(turn).toVar()
    const hr = w.x.mul(c).sub(w.y.mul(s)).add(o.x.mul(c)).sub(o.y.mul(s)).mul(scale).toVar()
    const hi = w.x.mul(s).add(w.y.mul(c)).sub(o.x.mul(s)).sub(o.y.mul(c)).mul(scale).toVar()
    return vec4(hr.sub(d.x.mul(hr)),hi.sub(d.x.mul(hi)),d.y.mul(hi).negate(),d.y.mul(hr))
  }
  const turned = (v, c, s) => vec4(v.x.mul(c).sub(v.y.mul(s)),v.x.mul(s).add(v.y.mul(c)),v.z.mul(c).sub(v.w.mul(s)),v.z.mul(s).add(v.w.mul(c)))
  /* `along` is the way it goes, and `done` how many are added up already. */
  const step = (read, along, done) => sheet(Fn(() => {
    const at = spot().toVar()
    const i = at.x.mul(along.x).add(at.y.mul(along.y)).toVar()
    const aside = at.mul(ivec2(1,1).sub(along)).toVar()
    const many = done.mul(4).toVar(), within = i.mod(many).toVar()
    const from = i.div(many).mul(done).add(within.mod(done)).toVar()
    const angle = float(within).mul(2*Math.PI).div(float(many)).toVar(), sum = vec4(read(aside.add(along.mul(from)))).toVar()
    for (let q = 1; q < 4; q++) sum.addAssign(turned(read(aside.add(along.mul(from.add(q*size/4)))).toVar(),cos(angle.mul(q)).toVar(),sin(angle.mul(q)).toVar()))
    return sum
  })())
  // All but the first are the same shader with other numbers.
  const steps = [[1,0],[0,1]].flatMap(way => [1,4,16].map(done => [way,done])).map(([way,done], i) => {
    const old = map({value:draft[i+1&1].texture})
    return step(i ? at => fetch(old,at) : begin,uniform(ivec2(...way),'ivec2'),uniform(done,'int'))
  })
  const field = map({value:draft[1].texture}), pair = struct({lies:'vec4',steep:'vec4'})
  const both = Fn(() => {
    const at = spot().toVar()
    const f = (x, y) => fetch(field,at.add(ivec2(x,y)).bitAnd(size-1))
    const steepness = (x, y) => f(x,y).x.sub(f(-x,-y).x).mul(8).sub(f(x*2,y*2).x).add(f(-x*2,-y*2).x).div(12)
    return pair(vec4(f(0,0).xyz,0),vec4(steepness(1,0),steepness(0,1),0,0))
  })().toVar()
  const lay = sheet(outputStruct(both.get('lies'),both.get('steep')))
  const flat = new OrthographicCamera(-1,1,1,-1,0,1), square = new PlaneGeometry(2,2)
  const quads = [...steps,lay].map(material => Object.assign(new Mesh(square,material),{frustumCulled:false}))
  const onto = (i, into, act) => {
    const target = renderer.getRenderTarget()
    renderer.setRenderTarget(i < steps.length ? draft[i&1] : pages[into])
    const done = act(quads[i])
    renderer.setRenderTarget(target)
    return done
  }
  // Nothing waits for the shaders. Until they are there the sea lies still, and then it is as far as it should be.
  const due = new Map()
  let built = false
  function draw(at, into) {
    if (!built) return due.set(into,at)
    time.value = at
    for (let i = 0; i < quads.length; i++) onto(i,into,quad => renderer.render(quad,flat))
  }
  // One of each kind: how it begins, a step, and what comes of it.
  Promise.all([0,1,steps.length].map(i => onto(i,0,quad => renderer.compileAsync(quad,flat)))).then(() => {
    built = true
    for (const [into,at] of due) draw(at,into)
  }).catch(error => console.error(error))
  return {maps:pages.map(({textures}) => textures[0]), slopes:pages.map(({textures}) => textures[1]), draw}
}
