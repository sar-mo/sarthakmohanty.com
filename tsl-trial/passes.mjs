// The finishing passes in GLSL against nodes, in one page: script time, and until the picture is done. `ALONE=1 ROOT=.. node passes.mjs`
import "/private/tmp/claude-501/s/822615949901/scratchpad/gate.mjs"
import {readFileSync} from 'node:fs'
const root=process.env.ROOT,{source}=await import(root+'/tests/server.js'),{browser}=await import(root+'/tests/browser.js')
const clock=/const clock = `([\s\S]*?)`\n/.exec(readFileSync(root+'/tests/replay.js','utf8'))[1]
const site=await source();for(const size of ['desk','phone']){const p=await browser({size,before:'window.realNow=performance.now.bind(performance);window.realWait=setTimeout.bind(window);'+clock});await p.goto(site.origin+'/?seed=5&hour=13&tsl=ab');await p.until('window.robot?.wild&&queue.length',40)
const R=await p.run(`for(let i=0;i<8;i++)tick(25);[...document.querySelectorAll('button')].find(b=>b.textContent==='Explore').click();const r=robot,gl=r.renderer.getContext(),px=new Uint8Array(4),f=r.post.render,out=[],nap=ms=>new Promise(d=>realWait(d,ms)),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
for(const eye of [0,1]){r.eyes.on=!!eye;for(let i=0;i<40;i++){r.player.set(-10,0,14.4);tick(16.7);if(i%8==0)await nap(5)}
let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(16.7);r.post.render=f;const olds=[...passed.made.keys()],put=k=>{passed.on.clear();if(k)for(const o of olds)passed.on.add(o)}
const T=[[],[]],G=[[],[]];put(1);f.apply(r.post,A);f.apply(r.post,A)
for(let i=0;i<70;i++){for(const k of i%2?[0,1]:[1,0]){put(k);f.apply(r.post,A);f.apply(r.post,A);fin();const a=realNow();for(let j=0;j<8;j++)f.apply(r.post,A);T[k].push((realNow()-a)/8);fin();G[k].push((realNow()-a)/8)}if(i%8==0)await nap(4)}
put(0);const q=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};out.push((eye?'eyes  ':'above ')+'script old '+q(T[0]).toFixed(3)+' nodes '+q(T[1]).toFixed(3)+' ms | whole picture old '+q(G[0]).toFixed(3)+' nodes '+q(G[1]).toFixed(3))
// Each pass by itself, many times over
const P=r.post.parts,big=P.compose.uniforms.image.value.renderTarget.clone(),half=P.compose.uniforms.glow.value.renderTarget.clone();r.renderer.shadowMap.autoUpdate=false
for(const [name,m,into,n] of [['gather',P.gather,half,30],['compose',P.compose,big,20],['soften',P.soften,half,60],['lens',olds.find(o=>o.uniforms.simple&&!o.uniforms.lamp),big,30]]){const S=[[],[]];for(let i=0;i<30;i++)for(const k of i%2?[0,1]:[1,0]){put(k);P.run(m,into);fin();const a=realNow();for(let j=0;j<n;j++)P.run(m,into);r.renderer.setRenderTarget(null);fin();S[k].push((realNow()-a)/n)}out.push('   '+name.padEnd(8)+q(S[0]).toFixed(3)+' -> '+q(S[1]).toFixed(3));await nap(4)}put(0)}
return out`);console.log('== '+size);for(const l of R)console.log(l);if(p.errors.length)console.log(String(p.errors[0]).slice(0,300));await p.close()}
await site.close();process.exit()
