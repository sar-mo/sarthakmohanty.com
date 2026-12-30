// The whole picture, everything in nodes against everything in GLSL, in one frozen frame after another. For look.mjs, with
// `&tsl` in the address (so it is also built when a visitor would) or `&tsl=ab`. There: at=meadow,pond,... views=a,e
// then=rain,sunshower,burnt,laser,photo,foams  ahead=1 opens #debug first  keep=1 saves every picture, else only what differs. A line with LOOK says which shaders it is.
const Q=new URLSearchParams(location.search),f=r.post.render,W=c.width,H=c.height,gl=r.renderer.getContext(),cv=document.createElement('canvas');cv.width=W;cv.height=H
const g=cv.getContext('2d',{willReadFrequently:true}),wait=()=>new Promise(d=>setTimeout(d,2)),plain=Q.get('tsl')===''
const deps=performance.getEntriesByType('resource').map(e=>e.name),three=await import(deps.find(n=>/deps\/three\.js/.test(n)))
// GLSL lets a color fall below nothing at the edge of a petal, nodes do not. Known, single pixels; see trap 27.
if(plain&&!Q.get('raw'))three.ShaderChunk.opaque_fragment='outgoingLight = max(outgoingLight,vec3(0.));\n'+three.ShaderChunk.opaque_fragment
const {inside}=await import('/src/drawing/inside.js'),P=r.post.parts;if(plain)for(const m of [P.gather,P.compose])inside.wears(m)
const names=Object.keys(ported),olds=[...passed.made.keys()],pass=new Map(olds.map((o,i)=>['pass '+(o===P.gather?'gather':o===P.soften?'soften':o===P.compose?'compose':o===r.post.last?'enlarge':o.uniforms.simple?'lens':o.uniforms.asked?'sight':'develop'),o]))
const put=(k,only)=>{const pairs=new Map();for(const n of names){const q=ported[n],use=k&&(!only||only===n)?1:0;for(const m of q)pairs.set(m,q[use])}
r.scene.traverse(o=>{const m=o.material&&pairs.get(o.material);if(m)o.material=m;
// Each scorch mark has an age of its own, and in GLSL a material of its own for it.
const age=o.userData.age;if(age&&ported.scorch){const own=o.userData.old??=Object.assign(ported.scorch[0].clone(),{uniforms:{age}});o.material=k&&(!only||only==='scorch')?ported.scorch[1]:own}});for(const [n,o] of pass)k&&(!only||only===n)?passed.off.delete(o):passed.off.add(o)}
let A;const catching=()=>{r.post.render=function(...a){A=a;return f.apply(this,a)};tick(25);r.post.render=f}
const run=async(n,x,z)=>{put(plain?1:0);r.post.render=()=>{};for(let i=0;i<n;i++){if(x!==undefined)r.player.set(x,0,z);if(i%40==39)r.post.render=f;tick(25);r.post.render=()=>{};if(i%10==0)await wait()}catching()}
const draw=(k,only)=>{put(k,only);for(let i=0;i<4;i++)f.apply(r.post,A);g.drawImage(c,0,0);return g.getImageData(0,0,W,H)}
const T=16,judge=(a,b)=>{const D=new ImageData(W,H),tiles=new Float32Array(Math.ceil(W/T)*Math.ceil(H/T));let d=0,most=0,over=0;for(let i=0;i<a.data.length;i+=4){let e3=0;for(let k=i;k<i+3;k++){const e=Math.abs(a.data[k]-b.data[k]);e3+=e;if(e>most)most=e;if(e>8)over++;D.data[k]=Math.min(255,e*12)}D.data[i+3]=255;d+=e3;const p=i/4;tiles[Math.floor(p/W/T)*Math.ceil(W/T)+Math.floor(p%W/T)]+=e3/T/T/3}
let w=0;tiles.forEach((v,i)=>{if(v>tiles[w])w=i});const n=W*H*3;return {mean:d/n,most,over:100*over/n,tile:tiles[w],where:[w%Math.ceil(W/T)*T,Math.floor(w/Math.ceil(W/T))*T],D}}
const say=j=>'mean '+j.mean.toFixed(4)+' max '+j.most+' over8 '+j.over.toFixed(3)+'% tile '+j.tile.toFixed(2)+' at '+j.where
const compare=label=>{const a=draw(0),b=draw(1),j=judge(a,b),self=judge(a,draw(0)),bad=j.mean>.01||j.tile>2
log.push((bad?'LOOK ':'     ')+label.padEnd(20)+say(j)+' | self '+self.mean.toFixed(4))
if(bad){const who=[];for(const n of [...names,...pass.keys()]){const one=judge(a,draw(1,n));if(one.mean>.002||one.tile>.5)who.push([one.mean,n+' '+one.mean.toFixed(4)+'/'+one.tile.toFixed(1)])}log.push('       '+who.sort((x,y)=>y[0]-x[0]).slice(0,7).map(w=>w[1]).join(', '))}
if(bad||Q.get('keep')){const o=document.createElement('canvas');o.width=W*3;o.height=H;const q=o.getContext('2d');q.putImageData(a,0,0);q.putImageData(b,W,0);q.putImageData(j.D,W*2,0);pics[label.replace(/\W+/g,'_')]=o.toDataURL()}
const err=gl.getError();if(err)log.push('LOOK gl error '+err+' '+label);put(plain?1:0)}
const at={meadow:[0,4],pond:[-10,14.4],beach:[-16,-6],hill:[1,-8],oak:[4.6,2.8],garden:[13.4,10.2],hibiscus:[-11.8,6.6]}
const look=async(label,views,n=60)=>{const [x,z]=[r.player.x,r.player.z];for(const v of views){r.eyes.on=v==='e';r.mind.play('pause');await run(n,x,z);if(v==='e'&&A[2]?.eye){const e=A[2].eye;e.rotation.set(-.3,e.rotation.y,0,'YXZ');e.updateMatrixWorld()}compare(v+' '+label)}r.eyes.on=false}
const views=(Q.get('views')??'a,e').split(',')
log.push('gl at the start '+gl.getError()+', '+W+'x'+H+', '+names.length+' things and '+pass.size+' passes')
const known=new Set(Object.values(ported).flat()),left={};r.scene.traverse(o=>{const m=o.material;if(!m||known.has(m)||m.isNodeMaterial)return;const own=m.isShaderMaterial||Object.hasOwn(m,'onBeforeCompile');const k=(own?'OURS ':'plain ')+m.type+' '+(m.name||o.name||o.geometry.name||o.type);left[k]=(left[k]??0)+1})
log.push('not in nodes: '+JSON.stringify(left))
// The way in for whoever opens #debug: all for his eyes is built in the background first.
if(Q.get('ahead')){location.hash='debug';const n=r.renderer.info.programs.length;let same=0,last=0;for(let i=0;i<900&&same<150;i++){r.player.set(0,0,4);tick(25);await new Promise(d=>setTimeout(d,8));const k=r.renderer.info.programs.length;same=k===last&&k>n?same+1:0;last=k}log.push('built ahead: '+n+' programs, then '+last+', gl '+gl.getError())}
r.eyes.on=true;await run(40,0,4);r.eyes.on=false;await run(10,0,4)
for(const name of (Q.get('at')??'meadow,pond,beach,hill,oak').split(',').filter(Boolean)){r.player.set(at[name][0],0,at[name][1]);await look(name,views)}
for(const what of (Q.get('then')??'').split(',').filter(Boolean)){
if(what==='rain'||what==='sunshower'){r.weather.begin(what==='rain'?'downpour':what);for(const [n,name] of [[760,'meadow'],[80,'pond'],[80,'beach']]){await run(n,...at[name]);await look(what+' '+name,views,30)}
if(what==='sunshower'){r.weather.stop();for(const v of views){r.eyes.on=v==='e';await run(200,...at.oak);P.compose.uniforms.bow.value.set(0,.95,1.6,.6);if(v==='e'){const e=A[2].eye,[p,q]=r.bow.ends;e.rotation.set(.1,Math.atan2(e.position.x-(p.x+q.x)/2,e.position.z-(p.z+q.z)/2),0,'YXZ');e.updateMatrixWorld()}compare(v+' rainbow')}r.eyes.on=false}r.weather.stop();await run(900,...at.meadow)}
if(what==='burnt'){await run(40,...at.meadow);const p=r.player;for(const [dx,dz,s] of [[1.5,.5,1.2],[-2,1,.9],[.3,-2,1]])r.burn.disc({x:p.x+dx,z:p.z+dz},s);for(let i=0;i<4;i++)r.blaze.light(p.x-1+i,p.z-1.5);await look('burnt',views,20);await run(1200,...at.meadow);await look('grown back',views,20)}
if(what==='foams'){const first=r.foam.choice;for(const name of r.foam.names){r.foam.choice=name;for(const where of ['beach','pond']){await run(where==='beach'?240:120,...at[where]);await look(name+' '+where,views,10)}if(r.foam.choice!==name)log.push('LOOK '+name+' was not to be had')}r.foam.choice=first}
if(what==='laser')for(const v of views){r.eyes.on=v==='e';await run(40,...at.meadow);let spot=[.62,.6];const go=t=>c.dispatchEvent(new PointerEvent(t,{clientX:innerWidth*spot[0],clientY:innerHeight*spot[1],button:0,buttons:1,pointerId:1,pointerType:'mouse',bubbles:true}));if(v==='a'){key('keydown','w');await run(12);key('keyup','w')}go('pointermove');go('pointerdown');let was=0;for(let i=0;i<90&&!(was>.5&&!r.fire.charge);i++){was=r.fire.charge;await run(1);if(i===20&&!r.fire.charge){go('pointerup');spot=[.3,.4];go('pointermove');go('pointerdown')}if(was<.5&&r.fire.charge>=.5)compare(v+' charging')}log.push('     after a charge of '+was.toFixed(2));go('pointerup');for(const n of [0,1,3,8,40]){await run(n);compare(v+' shot '+n)}r.eyes.on=false}
if(what==='photo'){await run(40,...at.meadow);const take=k=>{put(k);const p=r.portrait.take(r.camera,{x:0,y:0,wide:innerWidth,tall:innerHeight});return p.getContext('2d').getImageData(0,0,p.width,p.height)};const a=take(0),b=take(1);let d=0,most=0;for(let i=0;i<a.data.length;i++){const e=Math.abs(a.data[i]-b.data[i]);d+=e;most=Math.max(most,e)}log.push('     photo mean '+(d/a.data.length*4/3).toFixed(4)+' max '+most+' of '+a.width+'x'+a.height)}}
const units={};for(const p of r.renderer.info.programs){const n=gl.getProgramParameter(p.program,gl.ACTIVE_UNIFORMS);let k=0;for(let i=0;i<n;i++){const u=gl.getActiveUniform(p.program,i);if([35678,36289,36290,35679,35680,35682,36298,36306].includes(u.type))k+=u.size}units[k]=(units[k]??0)+1}
log.push('pictures in one shader: programs '+JSON.stringify(units)+', at most '+gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS));log.push('gl at the end '+gl.getError())
