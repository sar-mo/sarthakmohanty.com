// Flowers and stems (instanced, shared geometry), motes (points): the same frame with the old and the new material
const f=r.post.render,W=c.width,H=c.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true})
const wait=()=>new Promise(d=>setTimeout(d,2)),run=async(n,x,z)=>{for(let i=0;i<n;i++){r.player.set(x,0,z);tick(25);if(i%10==0)await wait()}}
const night=/hour=2/.test(location.search)
r.eyes.on=true;await run(20,0,4);r.eyes.on=false
for(const [name,x,z] of [['meadow',0,4],['field',9,12]])for(const eye of [0,1]){r.eyes.on=!!eye;r.mind.play('pause');r.post.render=()=>{};await run(60,x,z);let A;r.post.render=function(...a){A=a;return f.apply(this,a)};tick(25);r.post.render=f
for(const [what,pairs] of [['flowers',grown],['motes',[[specks.old,specks.neu]]]]){if(what=='motes'&&!eye)continue
const things=[];r.scene.traverse(o=>{const p=pairs.find(p=>p[0]===o.material);if(p)things.push([o,p])})
const shotOf=k=>{for(const [o,p] of things)o.material=k<0?p[0]:p[k];if(k<0)for(const [o] of things)o.layers.disableAll();f.apply(r.post,A);f.apply(r.post,A);if(k<0)for(const [o] of things)o.layers.set(0);g.drawImage(c,0,0);return [g.getImageData(0,0,W,H).data,c.toDataURL()]}
const a=shotOf(0),b=shotOf(1),a2=shotOf(0),none=shotOf(-1);let d=0,most=0,over=0,self=0,there=0;for(let i=0;i<a[0].length;i++){if(i%4==3)continue;const e=Math.abs(a[0][i]-b[0][i]);d+=e;if(e>most)most=e;if(e>8)over++;self+=Math.abs(a[0][i]-a2[0][i]);there+=Math.abs(a[0][i]-none[0][i])}
if(what=='motes'){let lone=0,both=0,na=0,nb=0;for(let i=0;i<a[0].length;i+=4){const p=Math.abs(a[0][i]-none[0][i])+Math.abs(a[0][i+1]-none[0][i+1]),q=Math.abs(b[0][i]-none[0][i])+Math.abs(b[0][i+1]-none[0][i+1]);if(p>3)na++;if(q>3)nb++;if(p>3&&q>3)both++}log.push('   pixels with a mote old '+na+' new '+nb+' both '+both)}
const N=W*H*3,key=(eye?'e':'a')+name+what;pics[key+'0']=a[1];pics[key+'1']=b[1]
log.push(key.padEnd(20)+things.length+' meshes  mean '+(d/N).toFixed(4)+' max '+most+' over8 '+(100*over/N).toFixed(4)+'%  old against itself '+(self/N).toFixed(4)+'  what they add at all '+(there/N).toFixed(3))
for(const [o,p] of things)o.material=p[0]}}
log.push('gl '+r.renderer.getContext().getError())
