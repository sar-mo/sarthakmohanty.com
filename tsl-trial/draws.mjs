// Script time for one draw of the ground, old against nodes: many draws, nothing else
import "/private/tmp/claude-501/s/822615949901/scratchpad/gate.mjs"
import {readFileSync} from 'node:fs'
const root=process.env.ROOT,{source}=await import(root+'/tests/server.js'),{browser}=await import(root+'/tests/browser.js')
const clock=/const clock = `([\s\S]*?)`\n/.exec(readFileSync(root+'/tests/replay.js','utf8'))[1]
const site=await source();for(const size of ['desk','phone']){const p=await browser({size,before:'window.realNow=performance.now.bind(performance);window.realWait=setTimeout.bind(window);'+clock});await p.goto(site.origin+'/?seed=5&hour=13&tsl=ab');await p.until('window.robot?.wild&&queue.length',40)
const R=await p.run(`for(let i=0;i<8;i++)tick(25);[...document.querySelectorAll('button')].find(b=>b.textContent==='Explore').click();const r=robot,gl=r.renderer.getContext(),px=new Uint8Array(4),f=r.post.render,out=[],old=soils.old,neu=soils.make(),nap=ms=>new Promise(d=>realWait(d,ms)),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
for(const eye of [0,1]){r.eyes.on=!!eye;for(let i=0;i<40;i++){r.player.set(0,0,4);tick(16.7);if(i%8==0)await nap(5)}
let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(16.7);r.post.render=f;const tiles=[];r.scene.traverse(o=>{if(o.isMesh&&o.material===old)tiles.push(o)})
const pairs=[['ground',[old,neu],tiles]];if(window.grown){const t=[];r.scene.traverse(o=>{const p=grown.find(p=>p[0]===o.material);if(p)t.push([o,p])});pairs.push(['flowers',null,t])}
for(const [what,two,list] of pairs){const put=k=>{for(const t of list)if(two)t.material=two[k];else t[0].material=t[1][k]}
let n=0;const orig=r.renderer.renderBufferDirect;const T=[[],[]];put(1);f.apply(r.post,A);f.apply(r.post,A);
r.renderer.renderBufferDirect=function(c,s,g,m,...z){if(two?two.includes(m):grown.flat().includes(m))n++;return orig.call(this,c,s,g,m,...z)};f.apply(r.post,A);r.renderer.renderBufferDirect=orig
for(let i=0;i<90;i++){for(const k of i%2?[0,1]:[1,0]){put(k);f.apply(r.post,A);f.apply(r.post,A);fin();for(let j=0;j<6;j++){const a=realNow();f.apply(r.post,A);T[k].push(realNow()-a);fin()}}if(i%8==0)await nap(4)}
put(0);const q=a=>{a.sort((x,y)=>x-y);const k=a.slice(0,Math.floor(a.length*.85));return k.reduce((x,y)=>x+y,0)/k.length},a=q(T[0]),b=q(T[1]);out.push((eye?'eyes  ':'above ')+what.padEnd(8)+n+' draws  script per picture old '+a.toFixed(3)+' nodes '+b.toFixed(3)+' ms, so '+(1000*(b-a)/n).toFixed(1)+' us more a draw')}}
return out`);console.log('== '+size);for(const l of R)console.log(l);if(p.errors.length)console.log(String(p.errors[0]).slice(0,300));await p.close()}
await site.close();process.exit()
