const scenes=/hour=2/.test(location.search)?[['night',0,0,4],['nightpuddle',0,-.9,9.4]]:[['meadow',0,0,4],['beach',0,-19,-6],['stream',0,-8,15],['puddle',0,-.9,9.4],['burnt',0,4,4],['rain',0,1,6]]
const f=r.post.render,old=soils.old,neu=soils.make(),W=c.width,H=c.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true})
log.push('canvas '+W+'x'+H);let warned=0
const wait=()=>new Promise(d=>setTimeout(d,2))
const run=async(n,x,z)=>{for(let i=0;i<n;i++){r.player.set(x,0,z);tick(25);if(i%10==0)await wait()}}
const stage=async n=>{if(n=='burnt'){for(const [a,b] of [[.2,-3],[-.4,-2.2],[.6,-3.8],[.3,-1.6],[-.9,9.4],[-.6,10]])r.blaze.light(a,b)}if(n=='rain')r.weather.begin('downpour')}
r.eyes.on=true;await run(20,0,4);r.eyes.on=false
for(const [name,,x,z] of scenes){r.post.render=()=>{};await stage(name);await run(name=='rain'?700:name=='burnt'?300:60,x,z)
for(const eye of [0,1]){r.eyes.on=!!eye;r.mind.play('pause');r.post.render=()=>{};await run(30,x,z);let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(25);r.post.render=f
if(eye&&A[2]?.eye){A[2].eye.rotation.set(-.35,({beach:1.3,stream:.6,burnt:0,puddle:.2})[name]??.3,0,'YXZ');A[2].eye.updateMatrixWorld()}
const tiles=[];r.scene.traverse(o=>{if(o.isMesh&&(o.material===old||o.material===neu))tiles.push(o)})
const shotOf=m=>{for(const o of tiles)o.material=m;const t=r.renderer.shadowMap.autoUpdate;f.apply(r.post,A);f.apply(r.post,A);g.drawImage(c,0,0);return [g.getImageData(0,0,W,H).data,c.toDataURL()]}
const a=shotOf(old),b=shotOf(neu),a2=shotOf(old)
let d=0,most=0,over=0,self=0;for(let i=0;i<a[0].length;i++){if(i%4==3)continue;const e=Math.abs(a[0][i]-b[0][i]);d+=e;if(e>most)most=e;if(e>8)over++;self+=Math.abs(a[0][i]-a2[0][i])}
const im=g.createImageData(W,H);for(let i=0;i<a[0].length;i++)im.data[i]=i%4==3?255:Math.min(255,6*Math.abs(a[0][i]-b[0][i]));g.putImageData(im,0,0);pics[(eye?'e':'a')+name+'2']=cv.toDataURL();const N=W*H*3;pics[(eye?'e':'a')+name+'0']=a[1];pics[(eye?'e':'a')+name+'1']=b[1]
log.push((eye?'eyes  ':'above ')+name.padEnd(8)+' mean '+(d/N).toFixed(3)+' max '+most+' over8 '+(100*over/N).toFixed(3)+'%  old against itself '+(self/N).toFixed(3))
for(const o of tiles)o.material=old}}
log.push('gl '+r.renderer.getContext().getError()+' shader chars '+neu._latestBuilder?.fragmentShader.length);log.push('###'+neu._latestBuilder?.fragmentShader)
