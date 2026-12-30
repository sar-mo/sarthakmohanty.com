// What all of it costs: one page, one frozen picture, everything in GLSL and then in nodes, taking turns.
// ALONE=1 ROOT=<worktree> node swap.mjs <lap|hand> <hour> [meadow,pond,beach]   NULL=1: GLSL against itself, to see how far to trust it
import "/private/tmp/claude-501/s/822615949901/scratchpad/gate.mjs"
import {readFileSync} from 'node:fs'
const root=process.env.ROOT,[size,hour,where='meadow,pond,beach']=process.argv.slice(2),{source}=await import(root+'/tests/server.js'),{browser,sizes}=await import(root+'/tests/browser.js')
setTimeout(()=>{console.log('gave up');process.exit(1)},150000)
sizes.hand={width:412,height:915,mobile:true};sizes.lap={width:1440,height:900,mobile:false}
const clock=/const clock = `([\s\S]*?)`\n/.exec(readFileSync(root+'/tests/replay.js','utf8'))[1]
const site=await source(),p=await browser({size,before:'window.realNow=performance.now.bind(performance);window.realWait=setTimeout.bind(window);'+clock});await p.send('Emulation.setDeviceMetricsOverride',{...sizes[size],deviceScaleFactor:size==='lap'?2:2.6})
await p.goto(site.origin+'/?seed=5&hour='+hour+'&tsl=ab');await p.until('window.robot?.wild&&queue.length',40)
const R=await p.run(`for(let i=0;i<8;i++)tick(25);[...document.querySelectorAll('button')].find(b=>b.textContent==='Explore').click();const r=robot,gl=r.renderer.getContext(),px=new Uint8Array(4),f=r.post.render,out=[],nap=ms=>new Promise(d=>realWait(d,ms)),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);r.mind.play('pause')
const spots={meadow:[0,4],pond:[-10,14.4],beach:[-16,-6]}
for(const place of '${where}'.split(','))for(const eye of [0,1]){const [x,z]=spots[place];r.eyes.on=!!eye;for(let i=0;i<60;i++){r.player.set(x,0,z);tick(25);if(i%8==0)await nap(3)}
let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(16);r.post.render=f
const things=[],pairs=Object.values(ported),olds=[...passed.made.keys()];r.scene.traverse(o=>{const q=o.material&&pairs.find(q=>q.includes(o.material));if(q)things.push([o,q])})
const put=k=>{if(${!!process.env.NULL})k=0;for(const [o,q] of things)o.material=q[k];for(const o of olds)k?passed.off.delete(o):passed.off.add(o)}
for(const k of [1,0,1,0]){put(k);for(let i=0;i<4;i++)f.apply(r.post,A)}
r.renderer.info.autoReset=false;r.renderer.info.reset();f.apply(r.post,A);const n=r.renderer.info.render.calls;r.renderer.info.autoReset=true
const T=[[],[]],J=[[],[]],D=[];for(let i=0;i<36;i++){const row=[];for(const k of i%2?[0,1]:[1,0]){put(k);f.apply(r.post,A);f.apply(r.post,A);fin();const t=realNow();for(let j=0;j<12;j++)f.apply(r.post,A);J[k].push((realNow()-t)/12);fin();row[k]=(realNow()-t)/12;T[k].push(row[k])}D.push(row[1]/row[0]-1);if(i%4==0)await nap(3)}
put(0);const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)],pc=v=>(100*v).toFixed(1)+'%'
out.push('${size} h${hour} '+(eye?'eyes  ':'above ')+place.padEnd(7)+String(n).padStart(4)+' draws  whole '+q(T[0],.4).toFixed(2)+' -> '+q(T[1],.4).toFixed(2)+' ms  '+pc(q(D,.5))+' ('+pc(q(D,.25))+'…'+pc(q(D,.75))+')  script '+q(J[0],.4).toFixed(2)+' -> '+q(J[1],.4).toFixed(2))}
out.push('gl '+gl.getError());return out`);for(const l of R)console.log(l);if(p.errors.length)console.log(String(p.errors[0]).slice(0,300));await p.close();await site.close();process.exit()
