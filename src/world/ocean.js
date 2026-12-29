import * as THREE from 'three'

const size = 64
const bits = 6
// One square of open water, in units. It repeats, so it is laid over itself
// again at another scale and angle to hide the seams.
export const patch = 23
const gravity = 5

/*
 * Open water, worked out live. A spectrum says how much of every wavelength a
 * steady onshore breeze raises, each turns at its own speed, and a Fourier
 * transform adds all four thousand of them up. The transform runs thirty times
 * a second and the picture blends between the last two.
 */
export function ocean(random) {
  const count = size*size
  const gauss = () => Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random())
  const seed = new Float32Array(count*2), speed = new Float32Array(count), kx = new Float32Array(count), kz = new Float32Array(count)
  const wind = {x:.93, z:.37}, fetch = .75
  const spectrum = (x, z) => {
    const k2 = x*x+z*z
    if (k2 < .02) return 0
    const along = (x*wind.x+z*wind.z)/Math.sqrt(k2)
    // The long swells are in shore.js, where they can break. This is the chop.
    // Nothing shorter than half a unit: it would only flicker at this size.
    return Math.exp(-1/(k2*fetch*fetch*4))/(k2*k2)*along*along*(along < 0 ? .12 : 1)*Math.exp(-k2*.012)*(1-Math.exp(-((k2/1.1)**2)))
  }
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = j*size+i
    kx[k] = 2*Math.PI/patch*(i < size/2 ? i : i-size)
    kz[k] = 2*Math.PI/patch*(j < size/2 ? j : j-size)
    const share = Math.sqrt(spectrum(kx[k],kz[k])/2)
    seed.set([gauss()*share,gauss()*share],k*2)
    speed[k] = Math.sqrt(gravity*Math.hypot(kx[k],kz[k]))
  }
  // Height at any moment has to stay a sensible size whatever the dice say.
  let energy = 0
  for (const value of seed) energy += value*value
  const scale = .1/Math.sqrt(energy)

  const order = Uint8Array.from({length:size},(_,i) => { let r = 0; for (let b = 0; b < bits; b++) r |= (i>>b&1)<<(bits-1-b); return r })
  const cos = Float32Array.from({length:size/2},(_,i) => Math.cos(2*Math.PI*i/size)), sin = Float32Array.from({length:size/2},(_,i) => Math.sin(2*Math.PI*i/size))
  const re = new Float32Array(size), im = new Float32Array(size)
  function line(real, imaginary, from, step) {
    for (let i = 0; i < size; i++) { const at = from+order[i]*step; re[i] = real[at]; im[i] = imaginary[at] }
    for (let half = 1, turn = size/2; half < size; half *= 2, turn /= 2) for (let i = 0; i < size; i += half*2) for (let j = 0; j < half; j++) {
      const a = i+j, b = a+half, c = cos[j*turn], s = sin[j*turn]
      const x = re[b]*c-im[b]*s, y = re[b]*s+im[b]*c
      re[b] = re[a]-x; im[b] = im[a]-y; re[a] += x; im[a] += y
    }
    for (let i = 0; i < size; i++) { const at = from+i*step; real[at] = re[i]; imaginary[at] = im[i] }
  }
  function transform(real, imaginary) {
    for (let i = 0; i < size; i++) line(real,imaginary,i*size,1)
    for (let i = 0; i < size; i++) line(real,imaginary,i,size)
  }

  // Two real fields ride in one transform: height with one push, the other push
  // on its own.
  const field = Array.from({length:4}, () => new Float32Array(count))
  const foam = new Float32Array(count)
  const texture = () => {
    const map = new THREE.DataTexture(new Uint16Array(count*4),size,size,THREE.RGBAFormat,THREE.HalfFloatType)
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.minFilter = map.magFilter = THREE.LinearFilter
    return map
  }
  // How it lies, and how steep it is there.
  const maps = [texture(),texture()], slopes = [texture(),texture()]
  const uniforms = {swellA:{value:maps[0]}, swellB:{value:maps[1]}, swellMix:{value:0}, steepA:{value:slopes[0]}, steepB:{value:slopes[1]}}
  const half = THREE.DataUtils.toHalfFloat

  function draw(time, into) {
    const [a,b,c,d] = field
    for (let k = 0; k < count; k++) {
      const turn = speed[k]*time, co = Math.cos(turn), si = Math.sin(turn)
      // Paired with the wave going the other way, so that the sum is real.
      const other = ((size-(k>>bits))%size)*size+(size-k%size)%size
      const r1 = seed[k*2], i1 = seed[k*2+1], r2 = seed[other*2], i2 = -seed[other*2+1]
      const hr = (r1*co-i1*si+r2*co+i2*si)*scale, hi = (r1*si+i1*co-r2*si+i2*co)*scale
      const l = Math.hypot(kx[k],kz[k]) || 1, x = kx[k]/l, z = kz[k]/l
      // The push is the height a quarter turn on: i·k/|k|·h.
      // Height comes out as the real part and the push along x, times i, as the
      // imaginary one.
      a[k] = hr-x*hr; b[k] = hi-x*hi
      c[k] = -z*hi; d[k] = z*hr
    }
    transform(a,b)
    transform(c,d)
    const data = maps[into].image.data, steep = slopes[into].image.data, near = patch/size
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const k = j*size+i, r = j*size+(i+1)%size, l = j*size+(i+63)%size, u = ((j+1)%size)*size+i, n = ((j+63)%size)*size+i
      // Where the push folds the surface over itself, it breaks.
      const fold = 1+1.5*((b[r]-b[l])+(c[u]-c[n]))/(2*near)
      foam[k] = Math.max(foam[k]*.955-.006,Math.min(1,(.62-fold)*2.2))
      data[k*4] = half(a[k]); data[k*4+1] = half(b[k]); data[k*4+2] = half(c[k]); data[k*4+3] = half(Math.max(0,foam[k]))
    }
    // Worked out here for each of 4096 spots, or every pixel would have to look all round itself.
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const row = j*size, at = d => row+(i+d+size)%size, down = d => (j+d+size)%size*size+i, k = row+i
      steep[k*4] = half((8*(a[at(1)]-a[at(-1)])-a[at(2)]+a[at(-2)])/12)
      steep[k*4+1] = half((8*(a[down(1)]-a[down(-1)])-a[down(2)]+a[down(-2)])/12)
      steep[k*4+2] = data[k*4+3]
    }
    maps[into].needsUpdate = slopes[into].needsUpdate = true
  }

  const beat = 1/30
  let now = 0, next = 0
  draw(0,0)
  draw(beat,1)
  return {
    uniforms,
    update(time) {
      const at = time/beat, whole = Math.floor(at)
      if (whole !== now) {
        // The newer of the two becomes the older, unless a beat was missed.
        if (whole === now+1) next ^= 1
        else draw(whole*beat,next)
        draw((whole+1)*beat,next^1)
        now = whole
      }
      uniforms.swellA.value = maps[next]
      uniforms.swellB.value = maps[next^1]
      uniforms.steepA.value = slopes[next]
      uniforms.steepB.value = slopes[next^1]
      uniforms.swellMix.value = at-whole
    }
  }
}

export const oceanShader = `
  uniform sampler2D swellA, swellB;
  uniform float swellMix;
  vec4 swellIn(vec2 p) { return mix(textureLod(swellA,p,0.),textureLod(swellB,p,0.),swellMix); }
  // How much of the chop there is, this far from the waterline.
  float chopAt(float s) { return 1.-exp(-max(0.,s)/8.); }
  // x: height, yz: sideways push, w: foam.
  vec4 swellAt(vec2 p) {
    vec4 one = swellIn(p/${patch}.);
    vec4 two = swellIn(mat2(.8,.6,-.6,.8)*p/${(patch*.41).toFixed(3)}+.37);
    two.yz = mat2(.8,-.6,.6,.8)*two.yz;
    return one+two*vec4(.34,.34,.34,.35);
  }
  uniform sampler2D steepA, steepB;
  // xy: how steep, from one side of the square to the other, z: foam.
  vec3 steepIn(vec2 p) { return mix(textureLod(steepA,p,0.),textureLod(steepB,p,0.),swellMix).xyz*vec3(${size}.,${size}.,1.); }
  // The slope and the foam of the same two seas.
  vec3 steepAt(vec2 p) {
    vec3 one = steepIn(p/${patch}.), two = steepIn(mat2(.8,.6,-.6,.8)*p/${(patch*.41).toFixed(3)}+.37);
    return vec3(one.xy/${patch}.+mat2(.8,-.6,.6,.8)*two.xy*${(.34/(patch*.41)).toFixed(5)},one.z+two.z*.35);
  }
`
