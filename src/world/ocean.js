import { rolling } from './roll.js'

const size = 64
// One square of open water, in units. It repeats, so it is laid over itself
// again at another scale and angle to hide the seams.
const patch = 23
const gravity = 5

/*
 * Open water, worked out live. A spectrum says how much of every wavelength a
 * steady onshore breeze raises, each turns at its own speed, and a Fourier
 * transform adds all four thousand of them up. The transform runs thirty times
 * a second and the picture blends between the last two.
 */
export function ocean(random, renderer) {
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

  const {maps, slopes, draw} = rolling({size,scale,seed,speed,kx,kz},renderer)
  const uniforms = {swellA:{value:maps[0]}, swellB:{value:maps[1]}, swellMix:{value:0}, steepA:{value:slopes[0]}, steepB:{value:slopes[1]}}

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
