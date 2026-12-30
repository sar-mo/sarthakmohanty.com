// Writes src/shading/{sky,land,...}.js from the GLSL of the modules beside them. Run: node tsl-trial/shared.mjs
globalThis.location={search:''};globalThis.window=globalThis;globalThis.document={createElement:()=>({getContext:()=>null})}
import {writeFileSync} from 'node:fs'
const R=new URL('..',import.meta.url).href,J=R+'node_modules/three/examples/jsm/transpiler/',at=p=>import(R+'src/'+p)
const {default:Dec}=await import(J+'GLSLDecoder.js'),{default:Enc}=await import(J+'TSLEncoder.js'),{default:Linker}=await import(J+'Linker.js')
const T=await at('world/terrain.js'),{plotShader}=await at('plants/plot.js'),{skyShader}=await at('world/sky.js'),{burnShader}=await at('world/burn.js'),{trailShader}=await at('world/trail.js'),{runoffShader}=await at('world/runoff.js'),{beachShader}=await at('world/sea.js'),{grainShader}=await at('world/etched.js'),{shoreShader}=await at('world/shore.js'),{surgeShader}=await at('world/surge.js'),{oceanShader}=await at('world/ocean.js'),{heavensShader}=await at('world/heavens.js'),{dimpleShader}=await at('world/rain.js'),{nearShader}=await at('plants/near.js'),{underfootShader}=await at('world/underfoot.js'),{foams}=await at('world/foam.js'),THREE=await import(R+'node_modules/three/build/three.module.js')
export const modules=[
 {file:'land',twin:'terrain.js and plot.js',glsl:[T.coastShader,T.streamShader,T.hillShader,T.poolShader,T.shadeShader,T.vergeShader,plotShader]},
 {file:'sky',twin:'sky.js',key:'night',name:'skyLight',glsl:[skyShader],skip:['litBy','litAt'],also:'litBy = litIn(shadeMap(slots.shadowMap))'},
 {file:'burn',twin:'burn.js',key:'scorch',name:'burning',glsl:[burnShader]},
 {file:'marks',twin:'trail.js, runoff.js and the strip of beach in sea.js',key:null,name:'marks',split:true,skip:['seaward'],glsl:[trailShader,runoffShader,beachShader.replace('#include <foam>','')]},
 {file:'grain',twin:'etched.js and underfoot.js',key:'grainMap',name:'graining',glsl:[grainShader,underfootShader]},
 {file:'near',twin:'near.js',key:'lensAt',name:'nearness',glsl:[nearShader]},
 {file:'waves',twin:'shore.js and surge.js',key:'flood',name:'waves',glsl:[T.floodShader,shoreShader,surgeShader]},
 {file:'ocean',twin:'ocean.js',key:'swellA',name:'swelling',glsl:[oceanShader]},
 {file:'foam',twin:'foam.js, for the usual foam only',glsl:[THREE.ShaderChunk.foam]},
 {file:'drops',twin:'rain.js',glsl:[dimpleShader]},
 {file:'heavens',twin:'heavens.js',key:'dome',name:'heavens',glsl:[heavensShader],skip:['thrown'],hand:`const thrown = Fn(([home,k,n]) => {
  const h = uint(home).mul(uint(374761393)).add(uint(k).mul(uint(668265263))).add(uint(n).mul(uint(2246822519))).toVar()
  h.assign(h.bitXor(h.shiftRight(uint(13))).mul(uint(1274126177)))
  return float(h.bitXor(h.shiftRight(uint(16))).bitAnd(uint(65535))).div(65535)
},{home: 'float',k: 'float',n: 'float',return: 'float'})`}
]
const strip=t=>t.replace(/\/\/[^\n]*/g,'')
const split=t=>t.replace(/(^|[;{})\n]\s*)(float|vec2|vec3|vec4)\s+(\w+\s*=[^;{}]*|\w+\s*,[^;{}()]*);/g,(all,a,ty,rest)=>{let d=0,cur='',parts=[];for(const c of rest){if('(['.includes(c))d++;if(')]'.includes(c))d--;if(c===','&&!d){parts.push(cur);cur=''}else cur+=c}parts.push(cur);return parts.length>1?a+parts.map(q=>ty+' '+q.trim()+(q.includes('=')?'':' = '+ty+'(0.)')+';').join('\n'):all})
const edges=t=>t.replace(/smoothstep\((\d*\.?\d+),(\d*\.?\d+),([^(),]+(?:\([^()]*\))?)\)/g,(all,a,b,x)=>+a>+b?`(1.-smoothstep(${b},${a},${x}))`:all)
const own={}
export const shared={}
class E extends Enc{emitVariables(n,r){for(let k=n;k;k=k.next)if(k.value)k.needsToVar=true;return super.emitVariables(n,r)}}
const style=x=>{x=x.replace(/\( /g,'(').replace(/ \)/g,')').replace(/\[ /g,'[').replace(/ \]/g,']').replace(/;/g,'')
 x=x.replace(/(?<![\w.])(\d+)\.(?!\d|[a-z])/g,'$1').replace(/(?<!\w)(\d*\.\d*?)0+(?=[,)\s])/g,(_,a)=>a.replace(/\.$/,'')||'0')
 return x.replace(/([(\[, ]-?)0\.(?=\d)/g,'$1.').replace(/, /g,',').replace(/\t/g,'  ').replace(/\{ (\w+: ')/g,'{$1').replace(/(': |return: )/g,m=>m).replace(/' \}\)/g,"'})")}
for(const m of modules){let lib=strip(m.glsl.join('\n'))
 const uni={};lib=lib.replace(/uniform\s+(?:highp\s+)?(\w+)\s+([^;]+);/g,(_,t,n)=>{for(const x of n.split(',')){const q=/(\w+)(\[(\d+)\])?/.exec(x.trim());uni[q[1]]=t+(q[3]?'[]':'')}return ''})
 lib=lib.replace(/#ifndef BY_HAND[\s\S]*?#endif/,'').replace(/const (float|int) /g,'$1 ').replace(/bool brief = false;/,'').replace(/^\s*#.*$/gm,'')
 lib=lib.replace('float fromBeam(vec2 p, out vec2 away)','vec3 fromBeam(vec2 p)').replace('away = d/max(l,.01);','').replace(/(vec3 fromBeam[\s\S]*?)return l;/,'$1return vec3(d/max(l,.01),l);')
 lib=lib.replace('vec3 heavensAt(vec3 ray, vec3 sunlight, vec3 low, float time)','vec3 heavensAt(vec3 ray, vec3 sunlight, vec3 low, float time, bool brief)').replace(/brief = true;\s*vec3 seen_ = heavensAt\(ray,sunlight,low,time\);\s*brief = false;\s*return seen_;/,'return heavensAt(ray,sunlight,low,time,true);')
 lib=lib.replace('if (inland > .01 && up < .12) for (int i = 0; i < 2; i++) {','for (int i = 0; i < 2; i++) { if (inland <= .01 || up >= .12) break;')
 lib=lib.replace(/for \(int i = 0; i < (\d+) && left > \.02 && laden < 1\.; i\+\+\) \{/,'for (int i = 0; i < $1; i++) { if (left <= .02 || laden >= 1.) break;').replace(/int\(home\)/g,'home')
 lib=lib.replace(/\b(i)%3-1\b/g,'mod(float(i),3.)-1.').replace(/\bi\/3-1\b/g,'floor(float(i)/3.)-1.')
 lib=lib.replace(/texelFetch\(scorch, (.*), 0\)\.rg/,'fetch(scorch,$1).xy')
 lib=lib.replace(/texture2D\(/g,'textureLod2(')
 // textureLod(map,uv,level): level nought is what `see` does by itself
 for(let j;(j=lib.indexOf('textureLod('))>=0;){let k=j+11,d=1,parts=[''];while(d){const c=lib[k++];if(c==='(')d++;if(c===')')d--;if(!d)break;if(c===','&&d===1)parts.push('');else parts[parts.length-1]+=c}
  const lev=parts[2].trim();lib=lib.slice(0,j)+'see('+parts[0]+','+parts[1]+(/^0?\.0*$/.test(lev)?'':','+lev)+')'+lib.slice(k)}
 for(let i=0;i<4;i++)lib=split(lib);lib=edges(lib)
 lib=lib.replace(/mat2\(([^,()]+),([^,()]+),([^,()]+),([^,()]+)\)/g,'mat2(vec2($1,$2),vec2($3,$4))')
 const heads=[...lib.matchAll(/(float|vec[234]|bool)\s+(\w+)\s*\(([^)]*)\)\s*\{/g)],fns=new Map();let end=0
 for(const h of heads){if(h.index<end)continue;let i=h.index+h[0].length,d=1;while(d){const c=lib[i++];if(c==='{')d++;if(c==='}')d--}end=i;if(!fns.has(h[2])&&!m.skip?.includes(h[2])&&!shared[h[2]])fns.set(h[2],lib.slice(h.index,i))}
 let outside=lib;for(const f of fns.values())outside=outside.replace(f,'')
 const consts=[...outside.matchAll(/^\s*const vec4 (\w+)\[\d+\][^;]*;/gm)].map(c=>c[0].trim())
 const src=consts.join('\n')+'\n'+[...fns.values()].join('\n')
 let ast;try{ast=new Dec().parse(src)}catch(e){const n=+/line (\d+)/.exec(e.message)?.[1];console.log(m.file,e.message,'\n',src.split('\n').slice(n-2,n+1).join('\n'));continue}
 new Linker().process(ast);let t=new E().emit(ast)
 const first=/import \{ (.*?) \} from/.exec(t)?.[1].split(', ')??[]
 t=t.slice(t.search(/\n(export )?const /)+1).replace(/\n\s*\n+/g,'\n').replace(/export const/g,'const').replace(/\/\*@__PURE__\*\/ /g,'')
 t=t.replace(/return - (\d*\.?\d+)\.(add|sub|mul|div)\(/g,'return float( - $1 ).$2(').replace(/(?<![\w)\]] )- (\d*\.?\d+)\.(add|sub|mul|div)\(/g,'float( - $1 ).$2(').replace(/(?<=[ (\[,])- (?=[\d.])/g,'-').replace(/(dome|skies|gust)\[ (\d) \]/g,'$1.element($2)').replace(/const (\w+) = array\((.*)\)\.toVar\(\)/g,'const $1 = array($2)')
 m.out=style(t).trim();m.used=new Set(first);m.uni=uni;m.fns=[...fns.keys()];m.src=src
 for(const f of fns.keys())shared[f]=m.file
 for(const c of consts)own[/vec4 (\w+)/.exec(c)[1]]=m.file}
const TSL=await import(R+'node_modules/three/build/three.tsl.js')

// `thrown` is written by hand: it counts in whole numbers
const owner={};for(const m of modules)if(m.name)for(const u of Object.keys(m.uni))owner[u]??=m
const inner=(b,m)=>b.split('\n').map(l=>'  '+l).join('\n')
function unit(m,name,body,uni,fns,also){const has=n=>new RegExp('(?<![\\w.$])'+n+'\\b(?!:)').test(body),lines=[],read=new Set(['kept']),from=new Map(),pulls=[]
 for(const [n,k] of Object.entries(uni)){if(n==='shadowMap')continue
  const w=k.startsWith('sampler')?`map(slots.${n})`:k.endsWith('[]')?`many(slots.${n},'${k.slice(0,-2)}')`:`live(slots.${n},'${k}')`;read.add(w.split('(')[0]);lines.push([n,w])}
 if(also){lines.push(also.split(' = '));read.add('litIn');read.add('shadeMap')}
 for(const o of modules){if(o===m||!o.fns)continue;const want=[...o.fns,...Object.keys(o.uni).filter(u=>owner[u]===o&&!uni[u])].filter(n=>has(n)&&!fns.includes(n)&&!uni[n]);if(want.length)from.set(o,want)}
 return {has,lines,read,from}}
for(const m of modules){let body=m.out;if(!body)continue
 if(m.hand){body=body.replace(/(?=const rimAt)/,m.hand+'\n');m.used.add('uint');m.used.add('float')}
 const parts=m.split?[['trails',['shakenAt','trailAt'],['trailMap']],['worn',['wornAt'],['wearMap']],['running',['runoffAt'],['runoffMap']],[null,['onStrip','inStrip'],[]]]:[[m.name??null,m.fns,Object.keys(m.uni)]]
 const block=f=>{const i=body.search(new RegExp('^const '+f+' = ','m')),j=body.indexOf('\nconst ',i+5);return body.slice(i,j<0?undefined:j)}
 let out='',reads=new Set(),deps=new Map()
 for(const [name,fns,us] of parts){const text=m.split?fns.map(block).join('\n'):body,uni=Object.fromEntries(us.map(u=>[u,m.uni[u]]))
  const {lines,read,from}=unit(m,name,text,uni,fns,name&&m.also)
  for(const h of ['see','fetch'])if(new RegExp('\\b'+h+'\\(').test(text))reads.add(h)
  for(const [o,w] of from){const d=deps.get(o)??new Set();o.name?d.add(o.name):w.forEach(x=>d.add(x));deps.set(o,d)}
  if(!name){out+=text.replace(/^const /gm,'export const ')+'\n';continue}
  read.forEach(r=>reads.add(r))
  const needs=JSON.stringify(Object.keys(uni)).replace(/"/g,"'").replace(/\]$/,[...from.keys()].filter(o=>o.name).map(o=>`,...${o.name}.needs`).join('')+']')
  const pull=[...from].filter(([o])=>o.name).map(([o,w])=>`{${w.join(', ')}} = ${o.name}(slots)`)
  // so many to a line
  let rows=[''];for(const [n,w] of lines){const q=`${n} = ${w}`;if((rows.at(-1)+q).length>150)rows.push('');rows[rows.length-1]+=(rows.at(-1)?', ':'')+q}
  rows=[...rows,...pull].filter(Boolean)
  out+=`export const ${name} = kept(${needs},slots => {\n  const ${rows.join(',\n    ')}\n${inner(text)}\n  return {${[...us.filter(u=>u!=='shadowMap'),...fns].join(', ')}}\n})\n`}
 const has=n=>new RegExp('(?<![\\w.$])'+n+'\\b(?!:)').test(out)
 const tsl=[...new Set([...m.used,'float','bool'])].filter(n=>TSL[n]&&has(n)&&!m.fns.includes(n)).sort()
 writeFileSync(new URL('../src/shading/'+m.file+'.js',import.meta.url),`import { ${tsl.join(', ')} } from 'three/tsl'\n`+[...deps].map(([o,w])=>`import { ${[...w].join(', ')} } from './${o.file}.js'\n`).join('')+(reads.size?`import { ${[...reads].sort().join(', ')} } from './read.js'\n`:'')+`\n/* The same as in ${m.twin}, in the language that WebGPU can read too. Change both. */\n`+out)
 console.log(m.file.padEnd(8),m.fns.length)}
writeFileSync(new URL('./shared.json',import.meta.url),JSON.stringify(modules.filter(m=>m.out).map(({file,key,name,fns,src,uni,split})=>({file,key,name,fns,src,uni,split}))))
process.exit()
