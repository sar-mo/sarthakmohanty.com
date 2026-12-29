import "/private/tmp/claude-501/s/822615949901/scratchpad/gate.mjs"
import {readFileSync} from 'node:fs'
const root=process.env.ROOT,{source}=await import(root+'/tests/server.js'),{browser,sizes}=await import(root+'/tests/browser.js');sizes.fold={width:820,height:850,mobile:true}
const clock=/const clock = `([\s\S]*?)`\n/.exec(readFileSync(root+'/tests/replay.js','utf8'))[1]
const site=await source()
for(const size of ['desk','fold']){const p=await browser({size,before:'window.realNow=performance.now.bind(performance);window.realWait=setTimeout.bind(window);'+clock});await p.goto(site.origin+'/?seed=5&hour=13&tsl=ab');await p.until('window.robot?.wild&&queue.length',40)
const R=await p.run(`for(let i=0;i<8;i++)tick(25);[...document.querySelectorAll('button')].find(b=>b.textContent==='Explore').click();const r=robot,gl=r.renderer.getContext(),px=new Uint8Array(4),out=[],f=r.post.render
const nap=ms=>new Promise(d=>realWait(d,ms)),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
const old=soils.old,q=(a,k)=>a.sort((x,y)=>x-y)[Math.floor(a.length*k)]
// build
let neu;for(let k=0;k<4;k++){const was=old.clone();was.onBeforeCompile=s=>{old.onBeforeCompile(s);s.fragmentShader+='\\n// '+k+Math.random()};was.customProgramCacheKey=()=>'x'+k;was.defines={...old.defines}
const t0=realNow();neu=soils.make();const made=realNow()-t0;if(k)neu.colorNode=neu.colorNode;for(const [n,m] of [['glsl',was],['tsl',neu]]){const tile=r.scene.children.find(o=>o.material===old&&o.geometry.index)??0,mesh=tile.clone();mesh.material=m;const before=new Set(r.renderer.info.programs);fin();r.renderer.setRenderTarget(r.post.frame);const a=realNow();r.renderer.compile(mesh,r.camera,r.scene);const b=realNow();r.renderer.setRenderTarget(null);const fresh=r.renderer.info.programs.filter(x=>!before.has(x));while(!fresh.every(x=>x.isReady()))await nap(1);out.push('build '+n+' script '+(b-a+(n==='tsl'?made:0)).toFixed(1)+' ms, graphics driver '+(realNow()-b).toFixed(0)+' ms, new programs '+fresh.length)}}
for(const eye of [0,1]){r.eyes.on=!!eye;for(const [name,x,z] of [['meadow',0,4],['beach',-16,-6]]){for(let i=0;i<40;i++){r.player.set(x,0,z);tick(16.7);if(i%8==0)await nap(5)}
let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(16.7);r.post.render=f;const tiles=[];r.scene.traverse(o=>{if(o.isMesh&&o.material===old)tiles.push(o)})
const T={old:[[],[]],neu:[[],[]]},go=(m,k)=>{for(const t of tiles)t.material=m;f.apply(r.post,A);f.apply(r.post,A);fin();for(let i=0;i<8;i++){const a=realNow();f.apply(r.post,A);const b=realNow();fin();T[k][0].push(b-a);T[k][1].push(realNow()-a)}}
for(let i=0;i<30;i++){const first=Math.random()<.5;go(first?old:neu,first?'old':'neu');go(first?neu:old,first?'neu':'old');if(i%5==0)await nap(5)}
for(const t of tiles)t.material=old
const s=(k,j)=>q(T[k][j],.5);out.push((eye?'eyes ':'above ')+name+'  script old '+s('old',0).toFixed(2)+' new '+s('neu',0).toFixed(2)+'   whole old '+s('old',1).toFixed(2)+' new '+s('neu',1).toFixed(2)+' ms  ('+(100*(s('neu',1)/s('old',1)-1)).toFixed(1)+'%)')}}
return out`)
console.log('== '+size);for(const l of R)console.log(l);if(p.errors.length)console.log(p.errors[0]);await p.close()}
await site.close();process.exit()
