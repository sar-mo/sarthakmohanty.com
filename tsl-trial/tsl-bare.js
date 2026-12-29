const f=r.post.render,old=soils.old,neu=soils.make(),W=c.width,H=c.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true})
const sh={uniforms:{},vertexShader:'',fragmentShader:''};old.onBeforeCompile(sh);const u=sh.uniforms
const run=async(n,x,z)=>{for(let i=0;i<n;i++){r.post.render=i%20==5?f:()=>{};r.player.set(x,0,z);tick(25);if(i%10==0)await new Promise(d=>setTimeout(d,2))}r.post.render=f}
r.eyes.on=true;await run(20,0,4);r.eyes.on=false;r.mind.play('pause')
const set=o=>{const was=Object.entries(o).map(([k,v])=>[k,u[k].value,v]);for(const [k,,v] of was)u[k].value=v;return ()=>{for(const [k,w] of was)u[k].value=w}}
const V=(...a)=>{const v=u.blast.value.clone();v.set(...a);return v}
const T3=r.scene.children.find(o=>o.isMesh),vecs=(k,f)=>u[k].value.forEach((v,i)=>v.set(...f(i)))
const burnAt_=(x,z)=>{r.burn.disc({x:x-1.4,z},1.5);r.burn.disc({x:x+1.4,z:z+.8},1.2);r.burn.disc({x:x,z:z+2},1)}
const DT=u.scorch.value.constructor,wild=(n,F)=>{const d=new Float32Array(n*n*4);for(let i=0;i<n*n;i++)d.set(F(i%n/n,i/n/n),i*4);const t=new DT(d,n,n,1023,1015);t.magFilter=t.minFilter=1006;t.needsUpdate=true;return t}
const sea1=wild(64,(a,b)=>[a,b,.5+.5*Math.sin(b*90+a*20),.5+.5*Math.sin(a*30)]),pr=wild(256,(a,b)=>[.06*Math.sin(a*300)*Math.sin(b*300),0,0,0])
const states=[['ember',0,8.2,{},8],['scum',0,8.2,{},300],['scum2',0,8.2,{},300],['black',0,8.2,{},160],['flies',0,4,{night:1},-1]]
for(const [name,x,z,o,burn] of states){
for(const eye of [0,1]){r.eyes.on=!!eye;await run(40,x,z);if(burn>0){burnAt_(x+(eye?.7:0),z-(eye?2:0));await run(burn,x,z)}
if(burn<0){vecs('flies',i=>[x-2+i*.6,r.player.y+.6,z-1+(i%3)*.7,1]);vecs('fires',i=>[x-3+i,.5,z-2+(i%2),.9])}let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(25);r.post.render=f
if(eye&&A[2]?.eye){A[2].eye.rotation.set(-.6,/foam/.test(name)?.4:.3,0,'YXZ');A[2].eye.updateMatrixWorld()}
const tiles=[],hid=[];r.scene.traverse(t=>{if(t.isMesh&&t.material===old)tiles.push(t)});r.scene.traverse(t=>{if((t.isMesh||t.isPoints||t.isLine)&&t.material!==old&&t.visible&&1){t.visible=false;hid.push(t)}})
for(const t of tiles)t.visible=false;f.apply(r.post,A);f.apply(r.post,A);g.drawImage(c,0,0);const none=g.getImageData(0,0,W,H).data;for(const t of tiles)t.visible=true;const undo=set(o),go2=m=>{for(const t of tiles)t.material=m;f.apply(r.post,A);f.apply(r.post,A);g.drawImage(c,0,0);return [g.getImageData(0,0,W,H).data,c.toDataURL()]}
if(burn<0){vecs('flies',i=>[x-2+i*.6,r.player.y+.6,z-1+(i%3)*.7,1]);vecs('fires',i=>[x-3+i,r.player.y+.3,z-2+(i%2),.9])}const a=go2(old),b=go2(neu),a2=go2(old);let self=0;for(let i=0;i<a[0].length;i++)self+=Math.abs(a[0][i]-a2[0][i]);const im=g.createImageData(W,H);for(let i=0;i<a[0].length;i++)im.data[i]=i%4==3?255:Math.min(255,6*Math.abs(a[0][i]-b[0][i]));g.putImageData(im,0,0);pics[(eye?'e':'a')+name+2]=cv.toDataURL();let d=0,most=0,over=0;for(let i=0;i<a[0].length;i++){const e=Math.abs(a[0][i]-b[0][i]);d+=e;if(e>most)most=e;if(e>8)over++}
pics[(eye?'e':'a')+name+0]=a[1];pics[(eye?'e':'a')+name+1]=b[1];log.push((eye?'eyes ':'above ')+name+' mean '+(d/W/H/3).toFixed(4)+' max '+most+' over8 '+over+' of '+W*H*3+' ground covers '+(()=>{let n=0;for(let i=0;i<none.length;i+=4)if(Math.abs(none[i]-a[0][i])+Math.abs(none[i+1]-a[0][i+1])+Math.abs(none[i+2]-a[0][i+2])>6)n++;return (100*n/W/H).toFixed(0)})()+'% itself '+(self/W/H/3).toFixed(4))
undo();for(const t of hid)t.visible=true;for(const t of tiles)t.material=old}}
