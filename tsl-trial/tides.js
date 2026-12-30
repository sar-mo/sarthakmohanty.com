// The foams that live on the water: their simulation in GLSL by WebGLRenderer against nodes, by `how`: handler, webgl or webgpu.
import * as THREE from 'three'
import { NodeMaterial, WebGPURenderer } from 'three/webgpu'
import { Fn, float, positionGeometry, uv, vec2, vec3, vec4 } from 'three/tsl'
import { Nodes } from '/src/drawing/nodes.js'
import { froth } from '/src/shading/froth.js'
import { live } from '/src/shading/read.js'
import { foams } from '/src/world/foam.js'
import { life as ribbonLife } from '/src/world/foams/ribbons.js'
import { life as skinLife } from '/src/world/foams/skin.js'
import { growRibbons } from '/src/shading/foams/ribbons.js'
import { growSkin } from '/src/shading/foams/skin.js'
import { tide } from '/src/world/foams/tide.js'
import { coastShader, flood, floodShader } from '/src/world/terrain.js'
import { surge } from '/src/world/surge.js'

const from = THREE.DataUtils.fromHalfFloat, wrong = [], mid = a => +[...a].sort((x, y) => x-y)[a.length>>1].toFixed(3)
const kinds = {skin:[skinLife,growSkin], ribbons:[ribbonLife,growRibbons]}
const speckled = () => {
  const data = new Uint8Array(256*256*4), at = (x, y) => .5+.25*Math.sin(x*.098*2)*Math.cos(y*.098*3)+.25*Math.sin(x*.0982*5+y*.0982*4)
  for (let i = 0; i < 65536; i++) data.fill(255*at(i%256,i>>8),i*4,i*4+4)
  const map = new THREE.DataTexture(data,256,256); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true
  return map
}
async function made(how) {
  if (how === 'handler') { const R = new THREE.WebGLRenderer({canvas:document.createElement('canvas')}); R.setNodesHandler(new Nodes()); return R }
  const R = new WebGPURenderer({canvas:document.createElement('canvas'),forceWebGL:how === 'webgl'})
  await R.init()
  if (how === 'webgpu' && !R.backend.isWebGPUBackend) throw Error('no WebGPU here')
  if (R.backend.device) R.backend.device.onuncapturederror = e => wrong.push(e.error.message.slice(0,900))
  return R
}
const compare = (a, b) => Object.fromEntries(['much','age','strand','bare'].map((name, c) => {
  let sum = 0, most = 0, size = 0, far = 0, n = 0, bad = 0, some = 0
  for (let i = c; i < a.length; i += 4) { const x = from(a[i]), y = from(b[i]), d = Math.abs(x-y); if (!(d >= 0)) { bad++; continue } sum += d; most = Math.max(most,d); size = Math.max(size,Math.abs(x)); some += x !== 0; far += d > .02; n++ }
  return [name,`mean ${(sum/n).toPrecision(2)} most ${most.toPrecision(2)} of ${size.toPrecision(3)}, over .02: ${(100*far/n).toFixed(3)}%, there in ${(100*some/n).toFixed(0)}%${bad ? ' BAD '+bad : ''}`]
}))
export async function run(kind, how, {coarse = false, still = false, time = false} = {}) {
  const G = new THREE.WebGLRenderer({canvas:document.createElement('canvas')}), R = await made(how), out = {}
  let [life,grow] = kinds[kind]
  // Which bubble goes hangs on the last digit of a big number. `still`: none goes.
  if (still) { const all = grow; life = life.replace('pop > 0.','false'); grow = what => all({...what,pop:float(0)}) }
  // Both keep the same outside of what they draw.
  for (const by of [G,R]) by.setClearColor(0,1)
  const clock = {value:-98.9}, cloudMap = {value:speckled()}, wakeMap = {value:speckled()}, brim = {value:.4}, bores = {value:[new THREE.Vector2(-16,.9),new THREE.Vector2(-9,.5),new THREE.Vector2(0,0)]}
  const shore = {stands:Array.from({length:14},(_, i) => new THREE.Vector4(1+i*.5,i*3-20,.3,i%4 ? 1 : 0))}
  const sea = {time:-98.9,wash(z, later) { return 1.2+1.1*Math.sin((sea.time+later)*.9+z*.13)+.2*Math.sin(z*1.7) }}
  const world = {sea,shore,brook:{uniforms:{wakeMap,bores}},clock,sky:{cloudMap,brim,direct:{value:new THREE.Color(1,1,1)},ambient:{value:new THREE.Color(1,1,1)}},sparks:new Proxy({},{get:() => () => {}}),coarse}
  const old = tide({...world,renderer:G,nodes:false},life,grow), now = tide({...world,renderer:R,nodes:true},life,grow)
  flood.value = .06
  const dt = 1/60, both = () => {
    sea.time += dt; clock.value += dt; surge.update?.(dt,sea.time)
    for (const [one,by] of [[old,G],[now,R]]) { one.render(by,dt,{z:2},14); one.brook(by,dt,{x:-8,z:14},9) }
  }
  const glRead = (r, map) => { const t = map.renderTarget, o = new Uint16Array(t.width*t.height*4); r.readRenderTargetPixels(t,0,0,t.width,t.height,o); return o }
  const take = async map => {
    if (how === 'handler') return glRead(R,map)
    const t = map.renderTarget, w = t.width, h = t.height, raw = await R.readRenderTargetPixelsAsync(t,0,0,w,h), o = new Uint16Array(w*h*4), wide = Math.ceil(w*8/256)*128
    // Rows from the top, and on WebGPU padded to 256 bytes.
    for (let j = 0; j < h; j++) { const k = (how === 'webgpu' ? h-1-j : j), step = raw.length >= wide*(h-1)+w*4 && how === 'webgpu' ? wide : w*4; o.set(raw.subarray(k*step,k*step+w*4),j*w*4) }
    return o
  }
  const look = async () => ({sea:compare(glRead(G,old.map),await take(now.map)),stream:compare(glRead(G,old.runs),await take(now.runs))})
  if (time) {
    const T = {old:[],oldScript:[],now:[],nowScript:[]}, px = new Uint16Array(4)
    const done = async mine => { if (!mine) G.readRenderTargetPixels(old.map.renderTarget,0,0,1,1,px); else if (how === 'handler') R.readRenderTargetPixels(now.map.renderTarget,0,0,1,1,px); else if (R.backend.device) await R.backend.device.queue.onSubmittedWorkDone(); else { const gl = R.backend.gl; gl.finish(); gl.readPixels(0,0,1,1,6408,5121,new Uint8Array(4)) } }
    sea.time = clock.value = 40; both(); both()
    for (let k = 0; k < 24; k++) for (const mine of k%2 ? [0,1] : [1,0]) {
      const one = mine ? now : old, by = mine ? R : G
      await done(mine)
      const start = performance.now()
      for (let n = 0; n < 60; n++) { sea.time += dt/50; clock.value += dt/50; one.render(by,dt,{z:2},14); one.brook(by,dt,{x:-8,z:14},9) }
      T[mine ? 'nowScript' : 'oldScript'].push((performance.now()-start)/60); await done(mine)
      T[mine ? 'now' : 'old'].push((performance.now()-start)/60)
    }
    return {ms_a_step:Object.fromEntries(Object.entries(T).map(([k, v]) => [k,mid(v)])),wrong:[wrong.length,...new Set(wrong)].slice(0,2)}
  }
  // At this time it thinks it has only just looked, and takes one step from nothing.
  both(); out.after_1 = await look()
  // Then it has been away for long, and first catches up with forty big steps.
  sea.time = clock.value = 40
  both(); out.after_41_more = await look()
  surge.strike?.({x:-23,z:-1},{x:0,z:1},0,9,sea.time)
  for (let i = 0; i < 199; i++) both()
  out.after_200_more = await look()
  // What is seen of it: 8 by 8 m of the sea, the sand (all laid dry), and the stream, each with its own maps.
  const common = 'float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); } float soft(vec2 p) { vec2 a = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(dice(a),dice(a+vec2(1.,0.)),f.x),mix(dice(a+vec2(0.,1.)),dice(a+1.),f.x),f.y); }'
  const slots = one => ({foamMap:{value:one.map},brookFoam:{value:one.runs},flood,...surge.uniforms})
  const parts = {
    sea:['foamOnSea(vec2(-20.,p.y),p.x,.6,.5,vec3(.2,2.5,.5),7.,vec2(.6,.8))',(f, p) => f.foamOnSea(vec2(-20,p.y),p.x,float(.6),float(.5),vec3(.2,2.5,.5),float(7),vec2(.6,.8))],
    sand:['vec3(foamOnSand(vec2(-20.-p.x,p.y),1.),0.)',(f, p) => vec3(f.foamOnSand(vec2(float(-20).sub(p.x),p.y),float(1)),0)],
    stream:['foamOnBrook(vec2(p.x-10.,p.y*.4),.5,7.,vec2(.6,.8))',(f, p) => f.foamOnBrook(vec2(p.x.sub(10),p.y.mul(.4)),float(.5),float(7),vec2(.6,.8))]
  }
  out.seen = {}
  for (const [name,[glsl,node]] of Object.entries(parts)) {
    const w = 512, target = () => new THREE.WebGLRenderTarget(w,w,{type:THREE.HalfFloatType,depthBuffer:false}), a = target(), b = target(), stage = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:slots(old),vertexShader:'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy,0.,1.); }',fragmentShader:`varying vec2 at;\n${coastShader}\n${floodShader}\n${common}\n${foams[kind].shader}\nvoid main() { vec2 p = at*8.-vec2(1.,3.); gl_FragColor = vec4(${glsl},1.); }`}))
    quad.frustumCulled = false; stage.add(quad)
    G.setRenderTarget(a); G.render(stage,eye); G.setRenderTarget(null)
    quad.material = Object.assign(new NodeMaterial(),{fog:false,vertexNode:vec4(positionGeometry.xy,0,1)})
    quad.material.fragmentNode = Fn(() => { const p = uv().mul(8).sub(vec2(1,3)).toVar(); return vec4(node(froth(kind,slots(now)),p),1) })()
    R.setRenderTarget(b); R.render(stage,eye); R.setRenderTarget(null)
    const [x,y] = [glRead(G,a.texture),await take(b.texture)], c = compare(x,y)
    out.seen[name] = {there:c.much,tone:c.age,shade:c.strand}
  }
  return {...out,cells:[old.map.renderTarget.width+'x'+old.map.renderTarget.height,old.runs.renderTarget.width+'x'+old.runs.renderTarget.height],surging:surge.uniforms.surging.value,gl:[G.getContext().getError(),how === 'handler' ? R.getContext().getError() : 0],wrong:[wrong.length,...new Set(wrong)].slice(0,3)}
}
