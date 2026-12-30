// What the beach remembers and the open water, by WebGPURenderer, against what they are now.
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { ocean } from '/src/world/ocean.js'
import { coast } from '/src/world/sea.js'
import * as surging from '/src/world/surge.js'
const from = THREE.DataUtils.fromHalfFloat, mid = a => +[...a].sort((x, y) => x-y)[a.length>>1].toFixed(3)
const wrong = []
const made = async forceWebGL => {
  const R = new WebGPURenderer({canvas:document.createElement('canvas'),forceWebGL})
  await R.init()
  if (!forceWebGL && !R.backend.isWebGPUBackend) throw Error('no WebGPU here')
  if (R.backend.device) R.backend.device.onuncapturederror = e => wrong.push(e.error.message.slice(0,700))
  return R
}
const done = R => R.backend.device ? R.backend.device.queue.onSubmittedWorkDone() : (R.backend.gl.finish(), R.backend.gl.readPixels(0,0,1,1,6408,5121,new Uint8Array(4)))
const take = (R, map, w, h) => R.backend.copyTextureToBuffer(map,0,0,w,h,0)
/* How far off, channel by channel. */
const compare = (a, b, names, base = 0) => Object.fromEntries(names.map((name, c) => {
  let sum = 0, most = 0, size = 0, far = 0, n = 0, bad = 0
  for (let i = c; i < a.length; i += 4) { const x = from(a[i]), y = from(b[i]), d = Math.abs(x-y); if (!(d >= 0)) { bad++; continue } sum += d; most = Math.max(most,d); size = Math.max(size,Math.abs(x)); far += d > .02; n++ }
  return [name,`mean ${(sum/n).toPrecision(2)} most ${most.toPrecision(2)} of ${size.toPrecision(3)}, over .02: ${(100*far/n).toFixed(3)}%${bad ? ' BAD '+bad : ''}`]
}))
const waves = ['height','pushX','pushZ','foam'], slopes = ['x','z','foam']

export async function swell() {
  const dice = () => { let seed = 7; return () => (seed = seed*16807%2147483647)/2147483647 }
  const old = ocean(dice()), sea = ocean(dice()), R = await made(false), out = {}
  sea.hand(R)
  const look = async () => {
    const [a,b] = [old.uniforms,sea.uniforms]
    return {lies:compare(a.swellB.value.image.data,await take(R,b.swellB.value,64,64),waves),steep:compare(a.steepB.value.image.data,await take(R,b.steepB.value,64,64),slopes),same:a.swellMix.value === b.swellMix.value}
  }
  const go = i => { old.update(i/30+.001); sea.update(i/30+.001) }
  go(0); out.atFirst = await look()
  go(1); out.one = await look()
  for (let i = 2; i <= 200; i++) go(i)
  out.after200 = await look()
  go(4000); out.missedABeat = await look()
  const T = {js:[],ask:[],whole:[]}
  let i = 5000
  for (let r = 0; r < 12; r++) {
    let t = performance.now(); for (let n = 0; n < 60; n++) old.update((i+n)/30+.001); T.js.push((performance.now()-t)/60)
    await done(R)
    t = performance.now(); for (let n = 0; n < 60; n++) sea.update((i+n)/30+.001); T.ask.push((performance.now()-t)/60); await done(R); T.whole.push((performance.now()-t)/60)
    i += 60
  }
  return {...out,ms:{js:mid(T.js),scriptToAsk:mid(T.ask),askedAndDone:mid(T.whole)},wrong:[wrong.length,...new Set(wrong)].slice(0,3)}
}

/* `how`: compute, drawn (by WebGPU) or webgl. `part`: only a stretch that moves along, as he walks. */
export async function shore(how, coarse = false, part = false) {
  const G = new THREE.WebGLRenderer({canvas:document.createElement('canvas')}), R = await made(how === 'webgl'), out = {}
  const old = coast(coarse), now = coast(coarse,how !== 'compute'), dt = 1/60
  const surge = surging.surge
  let t = 40, w = 0, h = 0
  const half = map => { const o = new Uint16Array(w*h*4), target = map.renderTarget; G.readRenderTargetPixels(target,0,0,w,h,o,undefined,target.textures.indexOf(map)); return o }
  const both = i => {
    t += dt
    surge.update(dt,t)
    for (const c of [old,now]) {
      c.uniforms.seaTime.value = t
      if (i%30 === 0) { c.push(-22,4,.4,.8); c.push(-23.5,-9,.2,1) }
      if (i%60 === 20) c.soles[(i/60|0)%4].set(-19.2,2+i*.004,.3,1)
      if (i%50 === 10) c.web(-19,-3-i*.004,1.1,.12)
      c.stands[0].set(1,3,.3,1); c.stands[1].set(4,-6,.6,1)
    }
    const seen = part ? [30*Math.sin(i/25),17.3] : []
    old.render(G,dt,...seen); now.render(R,dt,...seen)
    w = old.uniforms.shoreMap.value.image.width; h = old.uniforms.shoreMap.value.image.height
  }
  const look = async () => ({...compare(half(old.uniforms.shoreMap.value),await take(R,now.uniforms.shoreMap.value,w,h),['level','rise','foam','wet']),...compare(half(old.uniforms.printMap.value),await take(R,now.uniforms.printMap.value,w,h),['print'])})
  // The new one goes on from exactly what the old one has.
  const hand = () => {
    for (const name of ['shoreMap','printMap']) {
      const data = half(old.uniforms[name].value), to = R.backend.get(now.uniforms[name].value)
      if (how === 'webgl') { const gl = R.backend.gl; R.backend.state.unbindTexture?.(); gl.bindTexture(gl.TEXTURE_2D,to.textureGPU); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.HALF_FLOAT,data); R.backend.state.reset?.() }
      else R.backend.device.queue.writeTexture({texture:to.texture},data,{bytesPerRow:w*8},[w,h])
    }
  }
  both(0); out.one = await look()
  // The beam strikes the water, so that the slow big water has a say in it too.
  surge.strike({x:-23,z:-6},{x:0,z:1},0,9,t)
  for (let i = 1; i < 200; i++) both(i)
  out.after200 = await look()
  hand(); out.handed = await look()
  both(200); out.oneFromTheSame = await look()
  out.cells = w+'x'+h; out.surging = old.uniforms.surging.value
  // Reading from what was drawn is the only thing WebGL surely waits for.
  const rest = () => how === 'webgl' ? take(R,now.uniforms.shoreMap.value,1,1) : done(R)
  const T = {oldScript:[],old:[],nowScript:[],now:[]}, settle = () => G.readRenderTargetPixels(old.uniforms.shoreMap.value.renderTarget,0,0,1,1,new Uint16Array(4))
  for (let r = 0; r < 12; r++) for (const mine of r%2 ? [0,1] : [1,0]) {
    mine ? await rest() : settle()
    const start = performance.now()
    for (let n = 0; n < 80; n++) { const c = mine ? now : old; c.uniforms.seaTime.value = t += dt; c.render(mine ? R : G,dt) }
    T[mine ? 'nowScript' : 'oldScript'].push((performance.now()-start)/80)
    mine ? await rest() : settle()
    T[mine ? 'now' : 'old'].push((performance.now()-start)/80)
  }
  return {...out,ms:Object.fromEntries(Object.entries(T).map(([k, v]) => [k,mid(v)])),wrong:[wrong.length,...new Set(wrong)].slice(0,3)}
}
