// Everything in window.ported: one frozen frame drawn with the GLSL, with the nodes, with the GLSL again and without the thing.
// What seldom happens is put there by filling its attributes. WANT=names picks some (written in front by whoever calls it).
const f=r.post.render,W=c.width,H=c.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true})
const wait=()=>new Promise(d=>setTimeout(d,2)),run=async(n,x,z)=>{for(let i=0;i<n;i++){if(x!==undefined)r.player.set(x,0,z);tick(25);if(i%10==0)await wait()}}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,btw=(a,b)=>a+rnd()*(b-a)
const meshOf=name=>{let m=null;r.scene.traverse(o=>{if(o.material&&ported[name].includes(o.material))m=o});return m}
const set=(m,name,make)=>{const a=m.geometry.attributes[name];for(let i=0;i<a.count;i++)a.array.set(make(i),i*a.itemSize);a.clearUpdateRanges?.();a.needsUpdate=true}
const around=(m,reach=r.eyes.on?6:3)=>{const p=r.player,a=btw(0,6.283),q=reach*Math.sqrt(rnd());const x=p.x+Math.sin(a)*q,z=p.z+Math.cos(a)*q;return [x,ground(x,z),z]}
const {surface:ground}=await import('/src/world/terrain.js')
const fills={
  spatter:m=>{set(m,'place',()=>{const [x,y,z]=around();return [x,y+.06,z,btw(.05,.3)]});set(m,'tint',i=>i%2?[.05,.04,.05,btw(.05,.34)]:[btw(.3,1),btw(.3,1),1,-btw(.05,.4)]);m.geometry.instanceCount=120},
  puffs:m=>{set(m,'position',()=>{const [x,y,z]=around();return [x,y+btw(.2,1.8),z]});set(m,'shade',i=>i%3==0?[.12,.09,.13,btw(.05,.34)]:i%3==1?[btw(.2,1),btw(.2,1),btw(.2,1),btw(.1,1)]:[1,.5,.2,-btw(.1,1)]);set(m,'width',i=>i%2?btw(.05,.13):btw(.15,.7));m.geometry.setDrawRange(0,90)},
  slivers:m=>{set(m,'flight',()=>{const [x,y,z]=around();return [x,y+btw(.2,1.8),z,btw(.04,.14)]});set(m,'speed',i=>i%9==0?[0,0,0,rnd()]:[btw(-6,6),btw(-3,6),btw(-6,6),rnd()]);m.geometry.instanceCount=160},
  beads:m=>{set(m,'bead',()=>{const [x,y,z]=around();return [x,y+btw(.2,1.8),z,btw(.03,.12)]});set(m,'course',i=>i%9==0?[0,0,0]:[btw(-5,5),btw(-3,5),btw(-5,5)]);set(m,'dye',()=>[btw(.2,1),btw(.4,1),1,btw(.3,.86)]);m.geometry.instanceCount=160},
  prints:m=>{const now=m.material.uniforms.now.value;set(m,'where',()=>{const [x,y,z]=around();return [x,y+.06,z,btw(0,6.3)]});set(m,'how',()=>[btw(-.2,.2),btw(-.2,.2),now-btw(0,140),btw(.5,1)])},
  slime:m=>{const now=m.material.uniforms.now.value,n=m.geometry.attributes.starting.count,at=Array.from({length:n},()=>around());set(m,'starting',i=>{const [x,y,z]=at[i];return [x,y+.07,z,now-btw(0,80)]});set(m,'ending',i=>{const [x,y,z]=at[i];return [x+btw(-.4,.4),y+.07,z+btw(-.4,.4),now-btw(0,80)]});set(m,'across',()=>[btw(-.07,.07),0,btw(-.07,.07)])},
  barrier:m=>{const u=m.material.uniforms;u.shown.value=window.wallShown??0;u.near.value.z=.7;const k=m.wallAt;for(let i=0;i<5;i++)u.hits.value[i].set(u.near.value.x+btw(-4,4),btw(.2,2),u.clock.value-btw(0,2.5),1)},
  strokes:m=>{const u=m.material.uniforms,P=m.geometry.attributes,al=73;for(let k=0;k<16;k++){const [x,y,z]=around(m,4),a=btw(0,6.3),w=btw(.05,.105),win=btw(.4,.6),b=u.clock.value-btw(.3,.9);for(let i=0;i<al;i++)for(const s of [0,1]){const n=(k*al+i)*2+s,d=(i/72-.5)*9;P.position.setXYZ(n,x+Math.sin(a)*d,y+1.2+.3*Math.sin(d),z+Math.cos(a)*d);const q=Math.hypot(1,.3*Math.cos(d));P.way.setXYZ(n,Math.sin(a)/q,.3*Math.cos(d)/q,Math.cos(a)/q);P.stroke.setXYZW(n,i/72,s*2-1,w,win);P.birth.setXY(n,b,1.05)}}for(const n of ['position','way','stroke','birth'])P[n].needsUpdate=true},
  ...window.moreFills}
const grab=()=>{g.drawImage(c,0,0);return g.getImageData(0,0,W,H)}
const judge=(key,a,b,a2,none)=>{let d=0,most=0,over=0,self=0,there=0,seen=0;const D=new ImageData(W,H);for(let i=0;i<a.data.length;i+=4){let px=0;for(let k=i;k<i+3;k++){const e=Math.abs(a.data[k]-b.data[k]),t=Math.abs(a.data[k]-none.data[k]);d+=e;most=Math.max(most,e);if(e>8)over++;self+=Math.abs(a.data[k]-a2.data[k]);there+=t;px=Math.max(px,t);D.data[k]=Math.min(255,e*8)}D.data[i+3]=255;if(px>6)seen++}
const N=W*H*3;log.push((d/N>.005?'LOOK ':'     ')+key.padEnd(34)+'mean '+(d/N).toFixed(4)+' max '+most+' over8 '+(100*over/N).toFixed(4)+'%  self '+(self/N).toFixed(4)+'  adds '+(there/N).toFixed(3)+' on '+(100*seen/W/H).toFixed(2)+'% of it')
const o=document.createElement('canvas');o.width=W*3;o.height=H;const q=o.getContext('2d');q.putImageData(a,0,0);q.putImageData(b,W,0);q.putImageData(D,2*W,0);pics[key.replace(/\W+/g,'_')]=o.toDataURL()}
const compare=(tag,A,names)=>{for(const name of names){const group=Object.keys(ported).filter(k=>k===name||k.startsWith(name+' ')).map(k=>ported[k]),pair=group[0],pairOf=o=>group.find(p=>p.includes(o.material))??(name==='scorch'&&o.userData.age?pair:null),news=new Map(),things=[];r.scene.traverse(o=>{if(!o.material)return;const p=pairOf(o);if(p){things.push(o);news.set(o,p[1])}});if(!things.length){log.push('LOOK '+tag+name+' not in the scene');continue}
const was=new Map(),keep=o=>{if(!was.has(o))was.set(o,[o.visible,o.layers.mask,o.material])};for(const o of things){keep(o);for(let up=o;up;up=up.parent){keep(up);up.visible=true}}fills[name]?.(things[0])
const draw=k=>{for(const o of things){if(k<0)o.layers.disableAll();else{o.material=k?news.get(o):was.get(o)[2];o.layers.mask=was.get(o)[1]}}f.apply(r.post,A);f.apply(r.post,A);return grab()}
judge(tag+name,draw(0),draw(1),draw(0),draw(-1));if(![...news.values()].every(m=>m._latestBuilder))log.push('LOOK '+name+': nodes never drawn');for(const [o,[v,l,m]] of was){o.visible=v;o.layers.mask=l;if(m)o.material=m}}}
const capture=()=>{let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(25);r.post.render=f;return A}
const freeze=async(x,z)=>{r.post.render=()=>{};await run(50,x,z);r.post.render=f;return capture()}
const spell=async s=>{for(let i=0;i<s*40;i++){r.post.render=i%40?()=>{}:f;tick(25);if(i%20==0)await wait()}r.post.render=f}
r.eyes.on=true;await run(20,0,4);r.eyes.on=false
