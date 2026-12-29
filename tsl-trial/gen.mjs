globalThis.location={search:''};globalThis.document={hidden:false,createElement:()=>({getContext:()=>null})};globalThis.window=globalThis
globalThis.setTimeout=()=>{}
const R='/Users/sarthakmohanty/Documents/Codex/2026-12-23/hey-c/outputs/world/',J=R+'node_modules/three/examples/jsm/transpiler/'
const {ground}=await import(R+'src/world/ground.js'),{ShaderChunk}=await import(R+'node_modules/three/build/three.module.js')
const {default:Dec}=await import(J+'GLSLDecoder.js'),{default:Enc}=await import(J+'TSLEncoder.js'),{default:Link}=await import(J+'Linker.js').catch(()=>({}))
import {writeFileSync} from 'node:fs'
const g=ground({add(){}},{uniforms:{}},{},{},{},{},{}),sh={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'@@MAIN\n#include <color_fragment>'}
g.far.material.onBeforeCompile(sh)
let [lib,main]=sh.fragmentShader.replace('#include <foam>',ShaderChunk.foam).split('@@MAIN')
const strip=t=>t.replace(/\/\/[^\n]*/g,'')
lib=strip(lib);main=strip(main)
// uniforms
const uni={};lib=lib.replace(/uniform\s+(?:highp\s+)?(\w+)\s+([^;]+);/g,(_,t,n)=>{for(const x of n.split(',')){const m=/(\w+)(\[(\d+)\])?/.exec(x.trim());uni[m[1]]=t+(m[3]?'[]':'')}return ''}).replace(/varying[^;]+;/g,'')
lib=lib.replace(/#ifdef INSIDE/,'').replace(/#endif/g,'').replace(/vec3 smolder;|float wet, under;/g,'')
main=main.replace(/#ifdef FOAM_KEPT[\s\S]*?#endif/,'').replace(/#ifdef HEARTY[\s\S]*?#endif/,'').replace(/#ifdef INSIDE([\s\S]*?)#endif/,(_,b)=>`if (INSIDEJS) {${b}}`)
const see=t=>t.replace(/texture(?:Lod|2D)\((\w+),/g,'see($1,').replace(/see\((cloudMap|runoffMap|wearMap|trailMap|grainMap),((?:[^()]|\((?:[^()]|\([^()]*\))*\))*),0\.\)/g,'see($1,$2)').replace(/see\((turfMap|bedMap),at,0\.\)/g,'see($1,at)').replace(/texelFetch\(scorch, (.*), 0\)\.rg/,'fetch(scorch,$1).xy')
lib=see(lib);main=see(main)
lib=lib.replace(/float fromBeam\(vec2 p, out vec2 away\)/,'float fromBeam(vec2 p)').replace(/away = [^;]+;/,'')
main=main.replace(/vec2 away;/,'').replace('fromBeam(p,away)','fromBeam(p)')
main=main.replace('vec4 turf, bed;','vec4 turf = vec4(0.), bed = vec4(0.);').replace('lieAt(p,turf,bed);','if (all(lessThan(abs(p),vec2(55.8)))) { vec2 at = p/112.+.5; turf = see(turfMap,at); bed = see(bedMap,at); } else { turf = vec4(vergeAt(p),reclaimedAt(p),tilledAt(p),shadeOf(p)); bed = vec4(sandAt(p),bankAt(p),poolAt(p),1.); }')
main=main.replace(/diffuseColor\.rgb/g,'soilTone')
// one declaration to a line, and edges the right way round
const split=t=>t.replace(/(^|[;{}\n]\s*)(float|vec2|vec3|vec4)\s+(\w+\s*=[^;{}]*);/g,(all,a,ty,rest)=>{let d=0,cur='',parts=[];for(const c of rest){if('(['.includes(c))d++;if(')]'.includes(c))d--;if(c===','&&!d){parts.push(cur);cur=''}else cur+=c}parts.push(cur);return parts.length>1?a+parts.map(q=>ty+' '+q.trim()+';').join('\n'):all})
const edges=t=>t.replace(/smoothstep\((\.\d+),(\.\d+),([\w]+|grain\(p\*vec2\(57\.,63\.\)\))\)/g,(all,a,b,x)=>+a>+b?`(1.-smoothstep(${b},${a},${x}))`:all)
for(let i=0;i<3;i++){lib=split(lib);main=split(main)}
lib=edges(lib);main=edges(main)
// split into functions, keep what main reaches
const chunks={},order=[];const re=/(?:const \w+ \w+\[\d+\][^;]*;)|(?:^|\n|;|\})\s*((?:float|vec[234]|bool|void)\s+(\w+)\s*\([^)]*\)\s*\{)/g
{const heads=[...lib.matchAll(/(float|vec[234]|bool|void)\s+(\w+)\s*\(([^)]*)\)\s*\{/g)];for(const m of heads){let i=m.index+m[0].length,d=1;while(d){const c=lib[i++];if(c=='{')d++;if(c=='}')d--}chunks[m[2]]=lib.slice(m.index,i);order.push(m[2])}}
const consts=[...lib.matchAll(/^\s*const vec4 (\w+)\[\d+\][^;]*;/gm)].map(m=>[m[1],m[0]])
const need=new Set(),walk=t=>{for(const m of t.matchAll(/(\w+)\s*\(/g))if(chunks[m[1]]&&!need.has(m[1])){need.add(m[1]);walk(chunks[m[1]])}};walk(main)
const by=['litBy'];const out=order.filter((n,i)=>need.has(n)&&order.lastIndexOf(n)===i&&!by.includes(n)).map(n=>chunks[n])
const src=consts.filter(([n])=>out.some(t=>t.includes(n))).map(c=>c[1]).join('\n')+'\n'+out.join('\n')+'\nvoid soilMain(vec3 field) {\n'+main+'\n}\n'
writeFileSync(process.argv[2]+'.glsl',src)
class E extends Enc{emitVariables(n,r){for(let k=n;k;k=k.next)if(k.value)k.needsToVar=true;return super.emitVariables(n,r)}}
const ast=new Dec().parse(src);try{new Link().process?.(ast)}catch(e){console.log('link',e.message)}
const enc=new E();let t=enc.emit(ast)
writeFileSync(process.argv[2]+'.tsl.js',t);writeFileSync(process.argv[2]+'.json',JSON.stringify(uni))
console.log(need.size,'functions',src.length,'glsl chars',t.length,'tsl chars');console.log(Object.entries(uni).filter(([n])=>new RegExp('\\b'+n+'\\b').test(src)).map(([n,t])=>t+' '+n).join(', '));process.exit()
