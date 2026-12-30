import { HalfFloatType, LinearFilter, RepeatWrapping, StorageTexture } from 'three/webgpu'
import { Fn, If, cos, globalId, instancedArray, int, invocationLocalIndex, ivec2, max, min, sin, sub, textureStore, uint, uniform, vec4, workgroupArray, workgroupBarrier, workgroupId } from 'three/tsl'

/*
 * The open water of ocean.js, worked out by the graphics card where that can work without drawing.
 * ocean.js has the same sums for where it cannot: change both. All four fields go through the
 * transform at once here, two in each half of a vec4: height and the push along x, the push along z
 * and nothing.
 */
export function heaving(renderer, {size, bits, patch, scale, seed, speed, kx, kz}) {
  const count = size*size, waves = new Float32Array(count*4), ways = new Float32Array(count*2)
  for (let k = 0; k < count; k++) {
    const l = Math.hypot(kx[k],kz[k]) || 1
    waves.set([seed[k*2],seed[k*2+1],speed[k],0],k*4)
    ways.set([kx[k]/l,kz[k]/l],k*2)
  }
  const wave = instancedArray(waves,'vec4'), way = instancedArray(ways,'vec2'), field = instancedArray(count,'vec4'), foam = instancedArray(count,'float')
  const time = uniform(0)
  const pages = [0,1].map(() => [0,1].map(() => {
    const map = new StorageTexture(size,size)
    map.type = HalfFloatType
    map.minFilter = map.magFilter = LinearFilter
    map.wrapS = map.wrapT = RepeatWrapping
    map.generateMipmaps = false
    return map
  }))

  const begin = k => {
    // Paired with the wave going the other way, so that the sum is real.
    const other = uint(size).sub(k.div(size)).mod(size).mul(size).add(uint(size).sub(k.mod(size)).mod(size))
    const w = wave.element(k).toVar(), o = wave.element(other).toVar(), d = way.element(k).toVar()
    const turn = w.z.mul(time).toVar(), c = cos(turn).toVar(), s = sin(turn).toVar()
    const hr = w.x.mul(c).sub(w.y.mul(s)).add(o.x.mul(c)).sub(o.y.mul(s)).mul(scale).toVar()
    const hi = w.x.mul(s).add(w.y.mul(c)).sub(o.x.mul(s)).sub(o.y.mul(c)).mul(scale).toVar()
    return vec4(hr.sub(d.x.mul(hr)),hi.sub(d.x.mul(hi)),d.y.mul(hi).negate(),d.y.mul(hr))
  }
  /* One row or column for each group of 64. */
  const lines = (first, place) => Fn(() => {
    const line = workgroupArray('vec4',size), i = invocationLocalIndex, spot = place(workgroupId.x,i).toVar()
    let turned = uint(0)
    for (let b = 0; b < bits; b++) turned = turned.bitOr(i.shiftRight(b).bitAnd(1).shiftLeft(bits-1-b))
    line.element(turned).assign(first ? begin(spot) : field.element(spot))
    for (let half = 1; half < size; half *= 2) {
      workgroupBarrier()
      If(i.lessThan(size/2),() => {
        const j = i.mod(half).toVar(), a = i.div(half).mul(half*2).add(j).toVar(), b = a.add(half).toVar()
        const angle = j.toFloat().mul(Math.PI/half).toVar(), c = cos(angle).toVar(), s = sin(angle).toVar()
        const v = line.element(b).toVar(), u = line.element(a).toVar()
        const x = vec4(v.x.mul(c).sub(v.y.mul(s)),v.x.mul(s).add(v.y.mul(c)),v.z.mul(c).sub(v.w.mul(s)),v.z.mul(s).add(v.w.mul(c))).toVar()
        line.element(b).assign(u.sub(x))
        line.element(a).assign(u.add(x))
      })
    }
    workgroupBarrier()
    field.element(spot).assign(line.element(i))
  })().computeKernel([size])
  const rows = lines(true,(g, i) => g.mul(size).add(i)), columns = lines(false,(g, i) => i.mul(size).add(g))
  const lay = pages.map(([lies,steep]) => Fn(() => {
    const i = int(globalId.x), j = int(globalId.y), k = globalId.y.mul(size).add(globalId.x).toVar(), at = ivec2(globalId.xy)
    const f = (x, y) => field.element(uint(j.add(y).bitAnd(size-1).mul(size).add(i.add(x).bitAnd(size-1))))
    // Where the push folds the surface over itself, it breaks.
    const fold = f(1,0).y.sub(f(-1,0).y).add(f(0,1).z.sub(f(0,-1).z)).mul(1.5).div(2*patch/size).add(1)
    const left = max(foam.element(k).mul(.955).sub(.006),min(1,sub(.62,fold).mul(2.2))).toVar()
    foam.element(k).assign(left)
    const white = max(0,left).toVar()
    const steepness = (x, y) => f(x,y).x.sub(f(-x,-y).x).mul(8).sub(f(x*2,y*2).x).add(f(-x*2,-y*2).x).div(12)
    textureStore(lies,at,vec4(field.element(k).xyz,white)).toWriteOnly()
    textureStore(steep,at,vec4(steepness(1,0),steepness(0,1),white,0)).toWriteOnly()
  })().computeKernel([8,8]))
  return {
    maps:pages.map(([lies]) => lies), slopes:pages.map(([,steep]) => steep),
    draw(at, into) {
      time.value = at
      renderer.compute(rows,[size,1,1])
      renderer.compute(columns,[size,1,1])
      renderer.compute(lay[into],[size/8,size/8,1])
    }
  }
}
