// Every shared function, once in the GLSL the site uses and once in nodes, for the same 16384 throws of
// the dice, with the world's own numbers and pictures. Read by functions.js, in the page.
import * as THREE from 'three'
import { NodeMaterial } from 'three/webgpu'
import { Fn, bool, float, ivec2, screenCoordinate, texture, uint, vec2, vec3, vec4 } from 'three/tsl'
import * as T from '../src/world/terrain.js'
import { plotShader } from '../src/plants/plot.js'
import { skyShader } from '../src/world/sky.js'
import { burnShader } from '../src/world/burn.js'
import { trailShader } from '../src/world/trail.js'
import { runoffShader } from '../src/world/runoff.js'
import { beachShader } from '../src/world/sea.js'
import { grainShader } from '../src/world/etched.js'
import { underfootShader } from '../src/world/underfoot.js'
import { nearShader } from '../src/plants/near.js'
import { shoreShader } from '../src/world/shore.js'
import { surgeShader } from '../src/world/surge.js'
import { oceanShader } from '../src/world/ocean.js'
import { heavensShader } from '../src/world/heavens.js'
import { dimpleShader } from '../src/world/rain.js'
import { pixel } from '../src/shading/read.js'
import shared from './shared.json'
const nodes = import.meta.glob('../src/shading/*.js',{eager:true})
const land = T.coastShader+T.hillShader+T.poolShader+T.shadeShader+T.vergeShader+plotShader
const glsl = {land, sky:skyShader, burn:burnShader, marks:T.coastShader+trailShader+runoffShader+beachShader, grain:grainShader+underfootShader, near:skyShader+nearShader,
  waves:T.coastShader+T.floodShader+shoreShader+surgeShader, ocean:oceanShader, foam:'#include <foam>', drops:dimpleShader, heavens:skyShader+heavensShader}
const W = 128, wide = {vec2:2,vec3:3,vec4:4,float:1,bool:1}
const ranges = {time:[0,90],t:[0,90],s:[-4,25],z:[-45,45],x:[-25,40],y:[-2,3],edge:[0,2],amount:[0,1],sunny:[-1,1],many:[3,30],salt:[0,9],often:[0,1],show:[0,1],r:[.1,.35],luck:[0,1],k:[.1,2],n:[0,20],age:[-1,30],from:[1,3],far:[4,20],reach:[1,30],
  spot:[-10,10],hard:[0,1],way:[-9,9],past:[0,2],held:[0,1],drop:[0,1],q:[-.4,1.2],m:[-10,10],w:[.5,3],color:[0,1],ground:[0,1],sunlight:[0,2],low:[0,1],sunward:[-1,1],wetted:[0,1],run:[0,1],wave:[-1,1],v:[0,1]}
// Some names mean one thing here and another there.
const types = Object.assign({},...shared.map(({uni}) => uni)), fits = (name, value) => {
  const type = types[name] ?? ''
  return type.endsWith('[]') ? Array.isArray(value) && (value[0]?.[`isVector${type[3]}`] || type === 'vec3[]' && value[0]?.isColor) : type.startsWith('vec') ? value?.[`isVector${type[3]}`] || type === 'vec3' && value?.isColor : type === 'float' ? typeof value === 'number' : type.startsWith('sampler') ? value?.isTexture : true
}
export function compare(renderer, scene, camera, post) {
  const slots = {}, take = all => { for (const k in all ?? {}) if (all[k] && typeof all[k] === 'object' && 'value' in all[k] && fits(k,all[k].value)) slots[k] ??= all[k] }
  scene.traverse(thing => { for (const m of [thing.material].flat()) if (m && !m.isNodeMaterial) { take(m.uniforms); take(renderer.properties.get(m)?.uniforms) } })
  for (const m of post.materials) take(m.uniforms)
  // Something is going on everywhere, or nought would only be compared with nought.
  const before = [], put = (name, change) => { const slot = slots[name]; if (!slot) return; const {value} = slot; before.push([slot,value,Array.isArray(value) ? value.map(v => v.clone()) : value?.clone && !value.isTexture ? value.clone() : null]); change(slot) }
  put('lamp',slot => { slot.value = 1 }); put('lampAt',({value}) => value.set(0,4,0)); put('lampTo',({value}) => value.set(.6,-.8,0))
  put('flies',({value}) => value.forEach((v, i) => v.set(i*5-18,1,i*3-10,1))); put('fires',({value}) => value.forEach((v, i) => v.set(i*6-15,1,9-i*4,1.2)))
  put('gust',({value}) => value.set(.8,.6,3,.7)); put('lensTo',({value}) => value.set(.6,.8,1)); put('lensAt',({value}) => value.set(camera.position.x,1.2,camera.position.z,.2)); put('brush',({value}) => value.set(.8,3))
  put('surging',slot => { slot.value = 1 }); put('blast',({value}) => value.set(-8,-3,9,6)); put('rays',({value}) => value.set(.9,.2)); put('skies',({value}) => value.forEach(v => v.set(.5,.8,.1,.4)))
  const busy = new THREE.DataTexture(new Float32Array(64*64*4).map((_, i) => Math.sin(i*12.9898)*.5+.5),64,64,THREE.RGBAFormat,THREE.FloatType); busy.needsUpdate = true
  for (const name of ['surgeMap','wearMap','trailMap']) put(name,slot => { slot.value = busy })
  const target = new THREE.WebGLRenderTarget(W,W,{type:THREE.FloatType,format:THREE.RGBAFormat,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})
  const dice = new THREE.DataTexture(new Float32Array(W*4*W*4),W*4,W,THREE.RGBAFormat,THREE.FloatType), stage = new THREE.Scene(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2,2))
  sheet.frustumCulled = false; stage.add(sheet)
  const draw = material => { sheet.material = material; renderer.setRenderTarget(target); renderer.render(stage,camera); const out = new Float32Array(W*W*4); renderer.readRenderTargetPixels(target,0,0,W,W,out); renderer.setRenderTarget(null); return out }
  const lines = [], auto = renderer.shadowMap.autoUpdate, clear = renderer.autoClear; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true
  for (const {file, name, fns} of shared) {
    const module = nodes[`../src/shading/${file}.js`], all = {...module}
    for (const part of name === 'marks' ? ['trails','worn','running'] : name ? [name] : []) Object.assign(all,module[part](slots))
    const source = glsl[file], missing = [...source.matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g)].flatMap(m => m[1].split(',').map(n => n.trim().replace(/\[.*/,''))).filter(n => !slots[n])
    if (missing.length) lines.push('  not there: '+file+' '+missing.join(' '))
    for (const fn of fns) {
      const head = new RegExp(`(float|vec[234]|bool)\\s+${fn}\\s*\\(([^)]*)\\)\\s*\\{`).exec(source+(file === 'foam' ? THREE.ShaderChunk.foam : ''))
      if (!head) { lines.push(fn+' NOT FOUND'); continue }
      const args = head[2].split(',').map(a => a.trim()).filter(a => !a.startsWith('out')).map(a => a.split(/\s+/)), {data} = dice.image; let seed = 7
      for (let i = 0; i < W*W; i++) { let at = 0; for (const [type, arg] of args) {
        const v = [], [a,b] = ranges[arg] ?? [-30,30]
        for (let j = 0; j < wide[type]; j++) { seed = seed*16807%2147483647; v.push(a+(b-a)*seed/2147483647) }
        if (type === 'vec3' && ['p','v'].includes(arg)) v[1] = (v[1]+30)/12
        if (arg === 'root' || (type === 'vec2' && arg === 'p' && file === 'near')) { v[0] = camera.position.x+v[0]/8; v[1] = camera.position.z+v[1]/8 }
        if (arg === 'ray') { v[1] = v[1]*.8+5; const l = Math.hypot(...v); for (let j = 0; j < 3; j++) v[j] /= l }
        for (const n of v) { data[((Math.floor(i/W)*W*4)+(at>>2)*W+i%W)*4+(at&3)] = n; at++ }
      } }
      dice.needsUpdate = true
      let at = 0; const asked = args.map(([type]) => { const k = at; at += wide[type]; return [type,Array.from({length:wide[type]},(_,j) => [(k+j)>>2,'xyzw'[(k+j)&3]])] })
      const call = `${fn}(${asked.map(([type,parts]) => `${type}(${parts.map(([t,c]) => `d${t}.${c}`).join(',')})`).join(',')}${head[2].includes('out ') ? ',away' : ''})`
      const kind = head[1], full = head[2].includes('out ') ? `vec2 away; float l = ${call}; vec4 got = vec4(away,l,0.);` : `vec4 got = ${{float:`vec4(${call},0.,0.,0.)`,bool:`vec4(${call} ? 1. : 0.,0.,0.,0.)`,vec2:`vec4(${call},0.,0.)`,vec3:`vec4(${call},0.)`,vec4:call}[kind]};`
      const old = new THREE.ShaderMaterial({uniforms:{...slots,diceMap:{value:dice}},vertexShader:'void main() { gl_Position = vec4(position.xy,0.,1.); }',
        fragmentShader:`uniform highp sampler2D diceMap;\n${source}\nvoid main() { ivec2 i = ivec2(gl_FragCoord.xy); ${[0,1,2,3].map(k => `vec4 d${k} = texelFetch(diceMap,i+ivec2(${k*W},0),0);`).join(' ')} ${full} gl_FragColor = got; }`,depthTest:false,depthWrite:false,blending:THREE.NoBlending})
      const neu = new NodeMaterial(); Object.assign(neu,{depthTest:false,depthWrite:false,blending:THREE.NoBlending}); neu.vertexNode = Fn(() => vec4(at_(),0,1))()
      neu.fragmentNode = Fn(() => {
        const i = ivec2(pixel).toVar(), d = [0,1,2,3].map(k => texture(dice).load(i.add(ivec2(k*W,0))).toVar())
        const got = all[fn](...asked.map(([type,parts]) => ({float,vec2,vec3,vec4})[type](...parts.map(([t,c]) => d[t][c]))),...(fn === 'heavensAt' ? [bool(false)] : [])).toVar()
        const was = head[2].includes('out ') ? 'vec3' : kind
        return was === 'vec4' ? got : was === 'vec3' ? vec4(got,0) : was === 'vec2' ? vec4(got,0,0) : was === 'bool' ? vec4(got.select(float(1),float(0)),0,0,0) : vec4(got,0,0,0)
      })()
      const a = draw(old), b = draw(neu); old.dispose(); neu.dispose()
      let most = 0, far = 0, size = 0, odd = 0; const values = new Set()
      for (let i = 0; i < a.length; i++) { if (Number.isNaN(a[i]) !== Number.isNaN(b[i])) { odd++; continue } if (Number.isNaN(a[i])) continue; const e = Math.abs(a[i]-b[i]); size = Math.max(size,Math.abs(a[i])); most = Math.max(most,e); if (e > 1e-3*Math.max(1,Math.abs(a[i]))) far++; if (values.size < 50) values.add(a[i]) }
      lines.push(`${far || odd ? 'LOOK ' : '     '}${file}.${fn}`.padEnd(30)+`worst ${most.toExponential(1)} of ${size.toPrecision(3)}, off by more than a thousandth ${(100*far/(W*W)).toFixed(3)}%${odd ? ', NaN on one side '+odd : ''}${values.size < 4 ? '  ONLY '+[...values].map(v => v.toPrecision(3)).join(' ') : ''}`)
    }
  }
  for (const [slot,value,was] of before) { if (Array.isArray(was)) was.forEach((v, i) => value[i].copy(v)); else if (was) value.copy(was); slot.value = value }
  renderer.shadowMap.autoUpdate = auto; renderer.autoClear = clear
  return lines
}
import { positionGeometry } from 'three/tsl'
const at_ = () => positionGeometry.xy
