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
let neu;const TSL=await import(performance.getEntriesByType('resource').map(e=>e.name).find(n=>/deps\\/three_tsl/.test(n)));
for(let k=0;k<5;k++){const odd=(1+Math.random()*1e-3).toFixed(7),was=old.clone();was.onBeforeCompile=s=>{old.onBeforeCompile(s);s.fragmentShader=s.fragmentShader.replace('float n = grain(p*1.3)','float n = '+odd+'*grain(p*1.3)')};was.customProgramCacheKey=()=>'x'+k;was.defines={...old.defines}
const t0=realNow();neu=soils.make();const made=realNow()-t0;neu.outputNode=neu.outputNode.mul(TSL.float(+odd))
for(const [n,m] of k%2?[['glsl',was],['tsl',neu]]:[['tsl',neu],['glsl',was]]){const mesh=r.scene.children.find(o=>o.material===old&&o.geometry.index).clone();mesh.material=m;const before=new Set(r.renderer.info.programs);fin();r.renderer.setRenderTarget(r.post.frame);const a=realNow();r.renderer.compile(mesh,r.camera,r.scene);const b=realNow();r.renderer.setRenderTarget(null);const fresh=r.renderer.info.programs.filter(x=>!before.has(x));while(!fresh.every(x=>x.isReady()))await nap(1);out.push('build '+n+' script '+(b-a+(n==='tsl'?made:0)).toFixed(1)+' ms, driver '+(realNow()-b).toFixed(0)+' ms')}}
neu=soils.make();for(const eye of [0,1]){r.eyes.on=!!eye;for(let i=0;i<40;i++){r.player.set(0,0,4);tick(16.7);if(i%8==0)await nap(5)}let n=0;const seen=o=>{if(o.material===old&&!o.seen){o.onBeforeRender=()=>n++}};r.scene.traverse(seen);tick(16.7);out.push((eye?'eyes':'above')+' ground draws in a frame '+n)}
return out`)
console.log('== '+size);for(const l of R)console.log(l);if(p.errors.length)console.log(p.errors[0]);await p.close()}
await site.close();process.exit()
