// Every foam that needs no simulation, in the GLSL the site uses and in nodes, for the same 16384 throws of the dice.
import * as THREE from 'three'
import { NodeMaterial } from 'three/webgpu'
import { Fn, float, ivec2, positionGeometry, texture, vec2, vec3, vec4 } from 'three/tsl'
import { coastShader } from '../src/world/terrain.js'
import { foam } from '../src/world/foam.js'
import { froth } from '../src/shading/froth.js'
import { pixel } from '../src/shading/read.js'
const W = 128, wide = {vec2,vec3,float}, size = {vec2:2,vec3:3,float:1}
const sea = [['vec2','p',-25,25],['float','s',-2,16],['float','edge',0,2],['float','amount',0,1],['vec3','wave',-.2,1.2],['float','time',0,90],['vec2','sunny',-1,1],['vec2','ride',-25,25],['float','form',0,1.2],['float','brink',0,1]]
const jobs = {
  foamOnSea:[sea,h => h ? 'ride = d_ride; form = d_form; brink = d_brink; vec3 f = foamOnSea(d_p,d_s,d_edge,d_amount,d_wave,d_time,d_sunny); vec4 got = vec4(f,laid);' : 'vec4 got = vec4(foamOnSea(d_p,d_s,d_edge,d_amount,d_wave,d_time,d_sunny),0.);',(f, a) => f.hearty ? f.foamOnSea(...a) : vec4(f.foamOnSea(...a.slice(0,7)),0)],
  foamOnBrook:[[['vec2','way',-9,9],['float','amount',0,1],['float','time',0,90],['vec2','sunny',-1,1]],() => 'vec4 got = vec4(foamOnBrook(d_way,d_amount,d_time,d_sunny),0.);',(f, a) => vec4(f.foamOnBrook(...a),0)],
  foamOverStep:[[['vec2','way',-9,9],['float','past',-.1,.4],['float','held',0,1],['float','drop',0,1],['float','time',0,90]],() => 'vec4 got = vec4(foamOverStep(d_way,d_past,d_held,d_drop,d_time),0.,0.);',(f, a) => vec4(f.foamOverStep(...a),0,0)],
  foamOnSand:[[['vec2','p',-25,25],['float','amount',0,1],['vec2','ride',-25,25]],h => (h ? 'ride = d_ride; ' : '')+'vec4 got = vec4(foamOnSand(d_p,d_amount),0.,0.);',(f, a) => vec4(f.foamOnSand(...a.slice(0,f.hearty ? 3 : 2)),0,0)],
  foamSpot:[[['vec2','p',-25,25]],h => h ? 'vec4 got = vec4(foamSpot(d_p),0.,0.);' : 'vec4 got = vec4(d_p,0.,0.);',(f, a) => vec4(f.foamSpot(...a),0,0)]
}
export function compare(renderer, cameras, names) {
  const lines = [], stage = new THREE.Scene(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2,2)), auto = renderer.shadowMap.autoUpdate
  sheet.frustumCulled = false; stage.add(sheet); renderer.shadowMap.autoUpdate = false
  const target = new THREE.WebGLRenderTarget(W,W,{type:THREE.FloatType,depthBuffer:false}), dice = new THREE.DataTexture(new Float32Array(W*W*16),W*4,W,THREE.RGBAFormat,THREE.FloatType)
  const {data} = dice.image, was = foam.choice
  for (const name of names) {
    foam.choice = name
    const chunk = THREE.ShaderChunk.foam, hearty = chunk.includes('#define HEARTY'), made = froth(name,foam.uniforms)
    for (const [fn,[args,glsl,call]] of Object.entries(jobs)) {
      let seed = 7
      for (let i = 0; i < W*W; i++) { let at = 0; for (const [type,arg,a,b] of args) for (let j = 0; j < size[type]; j++, at++) { seed = seed*16807%2147483647; data[(Math.floor(i/W)*W*4+(at>>2)*W+i%W)*4+(at&3)] = arg === 'amount' && i%3 ? .1+.5*seed/2147483647 : a+(b-a)*seed/2147483647 } }
      dice.needsUpdate = true
      let at = 0; const parts = args.map(([type]) => Array.from({length:size[type]},() => { const k = at++; return [k>>2,'xyzw'[k&3]] }))
      const quad = {depthTest:false,depthWrite:false,blending:THREE.NoBlending}
      const old = new THREE.ShaderMaterial({...quad,uniforms:{diceMap:{value:dice}},vertexShader:'void main() { gl_Position = vec4(position.xy,0.,1.); }',fragmentShader:`uniform highp sampler2D diceMap;\n${coastShader}\n${chunk}\nvoid main() { ivec2 i = ivec2(gl_FragCoord.xy); ${[0,1,2,3].map(k => `vec4 t${k} = texelFetch(diceMap,i+ivec2(${k*W},0),0);`).join(' ')} ${args.map(([type,arg],i) => `${type} d_${arg} = ${type}(${parts[i].map(([t,c]) => `t${t}.${c}`).join(',')});`).join(' ')} ${glsl(hearty)} gl_FragColor = got; }`})
      const neu = Object.assign(new NodeMaterial(),quad,{fog:false}); neu.vertexNode = vec4(positionGeometry.xy,0,1)
      neu.fragmentNode = Fn(() => { const i = ivec2(pixel).toVar(), t = [0,1,2,3].map(k => texture(dice).load(i.add(ivec2(k*W,0))).toVar()); return call(made,args.map(([type],i) => wide[type](...parts[i].map(([n,c]) => t[n][c])))) })()
      for (const [from,camera] of Object.entries(cameras)) {
        const draw = material => { sheet.material = material; renderer.setRenderTarget(target); renderer.render(stage,camera); const out = new Float32Array(W*W*4); renderer.readRenderTargetPixels(target,0,0,W,W,out); renderer.setRenderTarget(null); return out }
        const a = draw(old), b = draw(neu), kinds = new Set(); let worst = 0, off = 0, odd = 0, some = 0
        for (let i = 0; i < a.length; i++) { if (Number.isNaN(a[i]) !== Number.isNaN(b[i])) { odd++; continue } const e = Math.abs(a[i]-b[i]); worst = Math.max(worst,e); if (e > 1e-3) off++; if (i%4 === 0 && a[i]) some++; if (kinds.size < 30) kinds.add(a[i].toFixed(2)) }
        lines.push(`${off || odd ? 'LOOK ' : '     '}${name}.${fn} ${from}`.padEnd(36)+`worst ${worst.toExponential(1)}, off ${off} of ${a.length}${odd ? ', NaN '+odd : ''}, foam in ${(100*some/W/W).toFixed(0)}%, ${kinds.size} values`)
      }
      old.dispose(); neu.dispose()
    }
  }
  foam.choice = was; renderer.shadowMap.autoUpdate = auto
  return lines
}
