// wet: water and pigment really simulated on paper (after Curtis et al. 1997, simplified). node bake-wet.mjs -> ideas/wet-0..3.webp
// Colors are kept as optical density (-ln of what the paint lets through, r g b), so mixing in the water and glazing are both plain sums.
import { kinds as K, w, h, W, H, N } from './world.js'
const PAPER=[243,240,216]
const n=w*h,T=.75
let seed=20270101;const dice=()=>(seed=seed*48271%2147483647)/2147483647
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),step=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t
const hash=(x,y)=>{let v=Math.imul(x,374761393)+Math.imul(y,668265263)|0;v=Math.imul(v^v>>>13,1274126177);return((v^v>>>16)>>>0)/4294967296}
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
const fbm=(x,y)=>(noise(x,y)*4+noise(x*2.1+9,y*2.1+5)*2+noise(x*4.3+3,y*4.3+7))/7
const lum=(r,g,b)=>.3*r+.59*g+.11*b,dens=c=>c.map((v,i)=>Math.max(0,-Math.log(clamp(v,8,250)/PAPER[i])))
const blur=(a,W,H,r,times=3)=>{let s=a,o=new Float32Array(a.length);if(s===a)s=Float32Array.from(a);for(let q=0;q<times;q++){const k=1/(2*r+1)
 for(let y=0;y<H;y++){let t=0;const e=y*W;for(let x=-r;x<=r;x++)t+=s[e+clamp(x,0,W-1)];for(let x=0;x<W;x++){o[e+x]=t*k;t+=s[e+Math.min(W-1,x+r+1)]-s[e+Math.max(0,x-r)]}}
 for(let x=0;x<W;x++){let t=0;for(let y=-r;y<=r;y++)t+=o[clamp(y,0,H-1)*W+x];for(let y=0;y<H;y++){s[y*W+x]=t*k;t+=o[Math.min(H-1,y+r+1)*W+x]-o[Math.max(0,y-r)*W+x]}}}return s}

/* ---------- water and pigment ----------
   label: -1 = masked; water only runs between spots of the same label. strokes: {from,till,path:[x,y,r…],load(x,y)->[r,g,b],water,set,only}. */
function wash({w,h,label,strokes,sets,steps,dry,flow=.2,creep=.42,edge=3,grain=.3,settle=.02}){
 const n=w*h,C=sets*3,A=new Float32Array(n),P=Array.from({length:C},()=>new Float32Array(n)),G=Array.from({length:C},()=>new Float32Array(n)),paper=new Float32Array(n),rim=new Float32Array(n),first=Array.from({length:sets},()=>new Float32Array(n).fill(-1)),trace=[]
 for(let i=0;i<n;i++)paper[i]=fbm(i%w*.33,(i/w|0)*.33)
 const open=[];for(let i=0;i<n;i++)if(label[i]>=0)open.push(i);const cells=Int32Array.from(open)
 const seen=new Map(strokes.map(s=>[s,new Uint8Array(n)]));for(const s of strokes){s.long=0;s.at=[0];for(let i=1;i<s.path.length;i++)s.at.push(s.long+=Math.hypot(s.path[i][0]-s.path[i-1][0],s.path[i][1]-s.path[i-1][1]))}
 const tip=(s,d)=>{let i=1;while(i<s.path.length-1&&s.at[i]<d)i++;const a=s.path[i-1],b=s.path[i]??a,f=clamp((d-s.at[i-1])/((s.at[i]-s.at[i-1])||1));return[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]}
 for(let t=0;t<steps;t++){
  for(const s of strokes){if(t<s.from||t>s.till+1)continue
   const f=q=>step(-.15,1.1,(q-s.from)/(s.till-s.from))/step(-.15,1.1,1)*s.long,d0=Math.max(0,f(t-1)),d1=Math.min(s.long,f(t)),mark=seen.get(s),parts=Math.max(1,Math.ceil((d1-d0)/4))
   for(let q=1;q<=parts;q++){const d=mix(d0,d1,q/parts),[X,Y,R0]=tip(s,d),R=R0*(.55+.45*step(0,R0*1.2,d))*(.8+.2*step(0,R0,s.long-d)),a=Math.max(0,X-R-2|0),b=Math.min(w-1,X+R+2|0),c=Math.max(0,Y-R-2|0),e=Math.min(h-1,Y+R+2|0)
    for(let y=c;y<=e;y++)for(let x=a;x<=b;x++){const i=y*w+x;if(label[i]<0||mark[i]||s.only&&!s.only(i))continue
     const g=Math.hypot(x-X,y-Y)+(paper[i]-.5)*Math.min(5,R*.3)+(noise(x*.09+s.from,y*.09)-.5)*R*.3;if(g>R)continue;mark[i]=1
     A[i]=Math.max(A[i],s.water);const o=s.set*3,l=s.load(x,y);if(!l)continue;if(first[s.set][i]<0)first[s.set][i]=t
     for(let k=0;k<3;k++){const has=P[o+k][i]+G[o+k][i];P[o+k][i]+=s.add?l[k]:Math.max(0,l[k]-has)}}}}
  if(t%6===0){const wet=new Float32Array(n);for(const i of cells)wet[i]=A[i]>.01?1:0;const s=blur(wet,w,h,2,2);for(const i of cells)rim[i]=1-s[i]}
  // Water runs towards less water and lower paper, and takes the pigment with it; into dry paper it only creeps if there is enough.
  const pair=(a,b)=>{if(label[a]!==label[b])return;let p=A[a]+paper[a]*.12-A[b]-paper[b]*.12,s=a,d=b;if(p<0){s=b;d=a;p=-p}
   const u=A[s];if(u<.02)return;if(A[d]<.01&&u<creep*(.75+.5*paper[d]))return
   const q=Math.min(u*.22,flow*p),f=q/u;A[s]-=q;A[d]+=q
   const m=A[d]>.03?.055*Math.min(1,Math.min(u,A[d])):0
   for(let k=0;k<C;k++){const O=P[k],g=O[s]*f*.9+m*(O[s]-O[d]);O[s]-=g;O[d]+=g}}
  if(t&1)for(let c=0;c<cells.length;c++){const i=cells[c];if(i%w<w-1&&A[i]+A[i+1]>.02)pair(i,i+1);if(i<n-w&&A[i]+A[i+w]>.02)pair(i,i+w)}
  else for(let c=cells.length-1;c>=0;c--){const i=cells[c];if(i%w&&A[i]+A[i-1]>.02)pair(i,i-1);if(i>=w&&A[i]+A[i-w]>.02)pair(i,i-w)}
  for(let c=0;c<cells.length;c++){const i=cells[c];if(A[i]<=0)continue;A[i]-=dry*(1+edge*rim[i]);const gone=A[i]<=.01;if(gone)A[i]=0
   const r=gone?1:settle*(1+grain*(1-2*paper[i])),l=gone?0:.006*A[i]
   for(let k=0;k<C;k++){const g=P[k][i]*r-G[k][i]*l;P[k][i]-=g;G[k][i]+=g}
   for(let s=0;s<sets;s++)if(first[s][i]<0&&P[s*3][i]+P[s*3+1][i]+P[s*3+2][i]+G[s*3][i]+G[s*3+2][i]>.05)first[s][i]=t}
  if(sets>1&&t%4===0){const o=3,g=new Float32Array(n);for(const i of cells)g[i]=P[o][i]+G[o][i]+P[o+2][i]+G[o+2][i];trace.push([t,g])}}
 for(let k=0;k<C;k++)for(const i of cells)G[k][i]+=P[k][i]
 if(sets>1)for(const i of cells){const all=G[3][i]+G[5][i];first[1][i]=-1;if(all>.02){const f=trace.find(([,g])=>g[i]>all*.5);first[1][i]=f?f[0]:steps}}
 return {G,first}}

/* ---------- a hand going to and fro over a shape; several hands sharing the work ---------- */
function zigzag(at,w,{r,gap=1.5,turn=0,wave=.25,out=.5}){const c=Math.cos(turn),s=Math.sin(turn),rows=new Map;let lo=1e9,hi=-1e9
 const P=at.map(i=>{const x=i%w,y=i/w|0;const v=y*c-x*s;lo=Math.min(lo,v);hi=Math.max(hi,v);return[x*c+y*s,v]}),many=Math.max(1,Math.round((hi-lo)/(r*gap))),gapv=(hi-lo)/many
 for(const[u,v]of P){const k=Math.min(many-1,(v-lo)/gapv|0);(rows.get(k)??rows.set(k,[]).get(k)).push(u)}
 const path=[];let way=1;for(let k=0;k<many;k++){const u=rows.get(k);if(!u||u.length<4)continue;u.sort((a,b)=>a-b);let a=u[u.length*(out>0?.02:0)|0]+r*out,b=u[out>0?u.length*.98|0:u.length-1]-r*out;if(a>b)a=b=(a+b)/2;if(way<0)[a,b]=[b,a];way=-way
  const v=lo+(k+.5)*gapv,m=Math.max(2,Math.ceil(Math.abs(b-a)/(r*1.2)));for(let j=0;j<=m;j++){const U=mix(a,b,j/m),V=v+(noise(U*.5/r+seed%97,v)-.5)*r*wave*2;path.push([U*c-V*s,V*c+U*s,r*(.9+.2*noise(U/r,v+40))])}}
 if(path.length===1)path.push([path[0][0]+1,path[0][1]+1,path[0][2]]);return path}
const long=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0)
function hands(jobs,many,from,till,look=3,lift=60){const at=Array.from({length:many},()=>({t:0,x:null})),left=[...jobs];let end=0
 while(left.length){const m=at.reduce((a,b)=>b.t<a.t?b:a);let best=0;if(m.x)for(let i=1;i<Math.min(look,left.length);i++){const d=j=>Math.hypot(left[j].path[0][0]-m.x[0],left[j].path[0][1]-m.x[1]);if(d(i)<d(best))best=i}
  const [j]=left.splice(best,1);j.from=m.t;m.t+=(j.cost??Math.max(lift,long(j.path)));j.till=m.t;m.t+=lift*.25;m.x=j.path.at(-1);end=Math.max(end,j.till)}
 for(const j of jobs){j.from=mix(from,till,j.from/end);j.till=mix(from,till,j.till/end)}return jobs}

/* ---------- a wet front: when water set off from some spots at some times gets where; it is quicker along the channels of the paper ---------- */
const ridge=(x,y)=>{const u=x+14*(noise(x*.03+7,y*.03)-.5)*2,v=y+14*(noise(x*.03,y*.03+60)-.5)*2;return(1-Math.abs(2*noise(u*.075,v*.075)-1))*.62+(1-Math.abs(2*noise(u*.19+30,v*.19)-1))*.38}
function front(from,ok,cost,most=1e9){const at=new Map,heap=[];const push=(v,i)=>{let k=heap.length;heap.push([v,i]);while(k){const q=k-1>>1;if(heap[q][0]<=v)break;heap[k]=heap[q];k=q}heap[k]=[v,i]}
 const pop=()=>{const o=heap[0],l=heap.pop();if(heap.length){let k=0;for(;;){let c=2*k+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[k]=heap[c];k=c}heap[k]=l}return o}
 for(const[i,v]of from)if(ok(i)&&v<(at.get(i)??1e9)){at.set(i,v);push(v,i)}
 while(heap.length){const[v,i]=pop();if(v>at.get(i))continue;const x=i%w,y=i/w|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||x+a<0||x+a>=w||y+b<0||y+b>=h)continue;const j=i+b*w+a;if(!ok(j))continue;const q=v+cost[j]*(a&&b?1.414:1);if(q<most&&q<(at.get(j)??1e9)){at.set(j,q);push(q,j)}}}return at}
const along1=(path,t0,t1)=>{const all=long(path)||1,o=[];let d=0;for(let k=1;k<path.length;k++){const[x,y]=path[k-1],[X,Y]=path[k],l=Math.hypot(X-x,Y-y),m=Math.max(1,Math.ceil(l/2));for(let q=0;q<=m;q++){const f=q/m;o.push([clamp(mix(x,X,f)|0,0,w-1),clamp(mix(y,Y,f)|0,0,h-1),mix(t0,t1,(d+l*f)/all),mix(path[k-1][2],path[k][2],f)])}d+=l}return o}

export function water({picture,kind,side,regions,coast}){
/* ---------- what there is ---------- */
const clock=Date.now(),say=s=>console.log(((Date.now()-clock)/1000).toFixed(1)+'s',s)
const solid=k=>k===K.rock||k===K.robot,ground=k=>k>=1&&k<=3||k===K.green
const parts=(mask,W,H)=>{const id=new Int32Array(W*H).fill(-1),all=[];for(let s=0;s<id.length;s++){if(!mask[s]||id[s]>=0)continue;const l=[s];id[s]=all.length;for(let m=0;m<l.length;m++){const i=l[m],x=i%W;for(const j of[x&&i-1,x<W-1&&i+1,i-W,i+W])if(j>0&&j<id.length&&mask[j]&&mask[j]===mask[s]&&id[j]<0){id[j]=id[s];l.push(j)}}all.push(l)}return{id,all}}
// The picture, very soft, as seen on one kind of ground only.
const small=new Uint8Array(n),pic=[0,1,2].map(()=>new Float32Array(n));for(let i=0;i<n;i++){const I=(i/w|0)*2*W+i%w*2;small[i]=kind[I];for(let k=0;k<3;k++)pic[k][i]=(picture[I*4+k]+picture[I*4+4+k]+picture[(I+W)*4+k]+picture[(I+W)*4+4+k])/4}
const softly=(ok,r)=>{const m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=ok(small[i])?1:0;const M=blur(m,w,h,r);return pic.map(p=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=p[i]*m[i];const b=blur(a,w,h,r);for(let i=0;i<n;i++)b[i]=M[i]>1e-4?b[i]/M[i]:p[i];return b})}
const meadow=softly(k=>k===K.grass,16),broad=softly(k=>k===K.grass,60),near=softly(k=>k===K.grass,7),dust=softly(k=>k===K.trail,26),brook=softly(k=>k===K.water,50)
say('seen')

/* ---------- first pass: wet in wet ---------- */
const S1=350,END=.42,when=s=>s/S1*END
const label=new Int32Array(n);for(let i=0;i<n;i++)label[i]=solid(small[i])||small[i]===K.leaf?-1:small[i]===K.water?1:0
// flowers and plants standing in the water or on it belong to what is around them
{const g=blur(Float32Array.from(small,k=>k===K.water?1:0),w,h,4,2),e=blur(Float32Array.from(small,k=>k===K.grass||k===K.trail?1:0),w,h,4,2);for(let i=0;i<n;i++)if(small[i]>=6&&label[i]>=0)label[i]=g[i]>e[i]?1:0}
const L=(p,i)=>lum(p[0][i],p[1][i],p[2][i]),warm=(p,i)=>(p[0][i]-p[2][i])/(L(p,i)+1)
// its own colors, a clean step lighter: so much of their density, a little livelier
const own=(p,i,much,thin)=>{const c=[p[0][i],p[1][i],p[2][i]],l=lum(...c);return dens(c.map(v=>clamp(l+(v-l)*much,8,250))).map(v=>v*thin)}
const at=(x,y)=>clamp(y|0,0,h-1)*w+clamp(x|0,0,w-1)
const tint=(x,y)=>noise(x*.0085+3,y*.0125+8)*.62+fbm(x*.02+70,y*.03+20)*.38 // 0 = cool, 1 = warm
const grassA=(x,y)=>{const v=step(.3,.7,tint(x,y)),c=own(meadow,at(x,y),1.24,mix(.66,.5,v)*mix(.82,1.12,fbm(x*.017+5,y*.026+90)));return[c[0]*mix(1.1,.72,v),c[1]*mix(.95,.86,v),c[2]*mix(.74,1.08,v)]}
const coolB=(x,y,m)=>{const c=own(meadow,at(x,y),1.15,m);return[c[0]*1.2,c[1]*.8,c[2]*.72]},deepB=(x,y,m)=>{const c=own(near,at(x,y),1.3,m);return[c[0]*1.1,c[1]*.9,c[2]*.95]}
const jobsA=[],jobsB=[]
{// the grass, divided into fields as broad as they are lazy
 const at=[];for(let y=3;y<h;y+=6)for(let x=3;x<w;x+=6)if(small[y*w+x]===K.grass||small[y*w+x]===K.green||small[y*w+x]===K.flower)at.push([x,y])
 const far=(a,b)=>Math.hypot((a[0]-b[0])/1.5,a[1]-b[1]),mid=[at[0]];while(mid.length<26){let b=0,w1=-1;for(const p of at){const d=Math.min(...mid.map(m=>far(p,m)));if(d>w1){w1=d;b=p}}mid.push(b)}
 let own;for(let q=0;q<12;q++){own=mid.map(()=>[]);for(const p of at){let b=0;for(let m=1;m<mid.length;m++)if(far(p,mid[m])<far(p,mid[b]))b=m;own[b].push(p)}own.forEach((o,m)=>{if(o.length)mid[m]=[0,1].map(k=>o.reduce((s,p)=>s+p[k],0)/o.length)})}
 const fields=own.map((o,m)=>[mid[m],o]).filter(([,o])=>o.length>12).sort((a,b)=>a[0][1]-b[0][1])
 for(const[,o]of fields)jobsA.push({path:zigzag(o.map(p=>p[1]*w+p[0]),w,{r:28,gap:1.5,turn:-.16,wave:.45}),load:grassA,water:1.15,set:0,only:i=>small[i]!==K.trail&&label[i]===0})

 var fieldsMany=fields.length}
// trail, puddles, stream: along their length
const along=(l,r1)=>{let a=1e9,b=0,c=1e9,d=0;for(const i of l){const x=i%w,y=i/w|0;a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}const flat=b-a>d-c,cut=new Map;for(const i of l){const u=flat?i%w:i/w|0,v=flat?i/w|0:i%w,k=u/12|0,e=cut.get(k)??[1e9,-1e9];e[0]=Math.min(e[0],v);e[1]=Math.max(e[1],v);cut.set(k,e)}
 return[...cut].sort((a,b)=>a[0]-b[0]).map(([k,[p,q]])=>{const u=k*12+6,v=(p+q)/2,r=Math.max(5,(q-p)/2*r1);return flat?[u,v,r]:[v,u,r]})}
const trail=parts(Float32Array.from(small,k=>k===K.trail||k===K.robot?1:0),w,h).all.filter(l=>l.length>900),water=parts(Float32Array.from(small,(k,i)=>label[i]===1?1:0),w,h).all.filter(l=>l.length>60)
const broadly=l=>l.reduce((sum,i)=>sum+coast[i],0)>l.length/2
const sands=trail.filter(broadly),seas=water.filter(broadly);for(const l of[...sands,...seas])trail.includes(l)?trail.splice(trail.indexOf(l),1):water.splice(water.indexOf(l),1)
const dusty=(x,y)=>{const v=noise(x*.02,y*.014+4),c=own(dust,at(x,y),1.1,mix(.46,.66,v));return[c[0]*.96,c[1]*.96,c[2]*mix(1.2,1.06,v)]},briny=(x,y)=>{const v=noise(x*.022,y*.05),c=own(brook,at(x,y),1,mix(.42,.72,v));return[c[0]*1.06,c[1]*.98,c[2]*.8]}
for(const[ls,load,ok]of[[sands,dusty,i=>small[i]===K.trail],[seas,briny,i=>label[i]===1]])for(const l of ls)jobsA.push({path:zigzag(l,w,{r:28,gap:1.5,turn:-.16,wave:.45}),load,water:1.1,set:0,only:ok})
say('sand '+sands.length+' sea '+seas.length)
for(const l of trail)jobsA.push({path:along(l,.8),load:(x,y)=>{const v=noise(x*.02,y*.014+4),c=own(dust,at(x,y),1.1,mix(.46,.66,v));return[c[0]*.96,c[1]*.96,c[2]*mix(1.2,1.06,v)]},water:1.05,set:0,cost:long(along(l,.8))*1.5,only:i=>small[i]===K.trail})
for(const l of water)jobsA.push({path:along(l,1.15),load:(x,y)=>{const v=noise(x*.022,y*.05),c=own(brook,at(x,y),1,mix(.42,.72,v));return[c[0]*1.06,c[1]*.98,c[2]*.8]},water:1.1,set:0,only:i=>label[i]===1})
jobsA.sort((a,b)=>Math.min(...a.path.map(p=>p[1]))-Math.min(...b.path.map(p=>p[1])))
const SPAN=[.025,.33];hands(jobsA,7,2,S1*.84)
const A=wash({w,h,label,strokes:jobsA,sets:1,steps:430,dry:.0044,creep:.4,edge:2.2})
// when it got wet: the brush, and the water going on by itself from there
const wetAt=new Float32Array(n).fill(-1),T0=s=>mix(...SPAN,(s-2)/(S1*.84-2)),slow=new Float32Array(n);for(let i=0;i<n;i++)slow[i]=.0026*Math.pow(1.02-ridge(i%w,i/w|0),1.5)+.00032
const zone=i=>label[i]<0?-1:label[i]===1?2:small[i]===K.trail?1:0
{const go=[[],[],[]];for(const j of jobsA){for(const[x,y,t]of along1(j.path,T0(j.from),T0(j.till))){const i=y*w+x,q=zone(i);if(q>=0&&j.only(i))go[q].push([i,t])}}
 go.forEach((g,q)=>{for(const[i,t]of front(g,i=>zone(i)===q,slow))wetAt[i]=t})}
/* into the wet: cool washes that meet the warm one, drops of deeper color that bloom, and clean water that pushes the pigment away */
const B=[0,1,2].map(()=>new Float32Array(n)),whenB=new Float32Array(n).fill(-1),sumB=new Float32Array(n),sumT=new Float32Array(n),price=new Float32Array(n);for(let i=0;i<n;i++)price[i]=.42+4.2*Math.pow(1.02-ridge(i%w+300,(i/w|0)+90),1.8)
const many=[0,0,0];function charge({path,reach,color,t,last,kind:what,q}){
 const ok=i=>zone(i)===q,pts=along1(path,0,1),born=new Map;for(const[x,y,f,r]of pts)for(let b=-r|0;b<=r;b+=1)for(let a=-r|0;a<=r;a+=1){if(a*a+b*b>r*r||x+a<0||x+a>=w||y+b<0||y+b>=h)continue;const i=(y+b)*w+x+a;if(!born.has(i))born.set(i,f)}
 const T=front([...born.keys()].map(i=>[i,0]),ok,price,reach),near=new Map;let got=new Float32Array(n);many[what]++
 // where the front came from does not matter much; the time of the nearest part of the stroke does
 for(const[i,v]of T){const x=i%w,y=i/w|0;let f=born.get(i);if(f===undefined){let d=1e9;for(let k=0;k<pts.length;k+=4){const e=(pts[k][0]-x)**2+(pts[k][1]-y)**2;if(e<d){d=e;f=pts[k][2]}}}
  const u=v/reach,set=Math.max(t+f*last+u*u*.15+u*.03,wetAt[i]+.012);let a;if(what===2){a=-.42*(1-step(.45,.97,u))+.5*Math.exp(-(((u-.9)/.07)**2))}else a=(1-step(what?.05:.12,1,u))*(what?1:.95)+(what?.16*Math.exp(-(((u-.72)/.16)**2)):0)
  const c=what===2?[0,1,2].map(k=>A.G[k][i]):color(x,y);for(let k=0;k<3;k++)B[k][i]+=c[k]*a;const m=Math.abs(a)+.02;sumB[i]+=m;sumT[i]+=m*set}}
{const spots=(score,far,most,least=-1e9)=>{const o=[],all=[];for(let y=14;y<h-10;y+=5)for(let x=14;x<w-14;x+=5)if(zone(y*w+x)===0)all.push([score(x,y),x,y]);all.sort((a,b)=>b[0]-a[0]);for(const[v,x,y]of all){if(o.length>=most||v<least)break;if(o.every(p=>Math.hypot((p[0]-x)/1.3,p[1]-y)>far))o.push([x,y])}return o.sort((a,b)=>a[1]-b[1])}
 const before=(x,y)=>wetAt[y*w+x],shady=(x,y)=>L(broad,y*w+x)-L(near,y*w+x)
 for(const[x,y]of spots((x,y)=>-tint(x,y)*40+shady(x,y)*.5,88,26)){const path=[],l=70+50*dice();for(let j=0;j<=7;j++){const u=j/7-.5;path.push([x+u*l,y+Math.sin(u*5+x)*9-u*14,9*(1-Math.abs(u))+3])}charge({path,reach:mix(34,52,dice()),color:(x,y)=>coolB(x,y,.42),t:before(x,y)+.02,last:.05,kind:0,q:0})}
 for(const[x,y]of spots((x,y)=>shady(x,y)+6*noise(x*.05,y*.05+9),74,24)){charge({path:[[x-9,y+2,5],[x,y-1,7],[x+9,y,4]],reach:mix(26,42,dice()),color:(x,y)=>deepB(x,y,.3),t:before(x,y)+.055,last:.02,kind:1,q:0})}
 for(const[x,y]of spots((x,y)=>tint(x,y)*30-Math.abs(shady(x,y))+14*noise(x*.04+50,y*.04),130,12)){charge({path:[[x-3,y,3],[x+4,y+1,3]],reach:mix(24,38,dice()),t:before(x,y)+.11,last:.01,kind:2,q:0})}
 for(const l of trail){const p=along(l,.3);for(let j=0;j<p.length-4;j+=12){const c=p.slice(j,j+11).map(([x,y,r],m)=>[x+r*(1.7+.9*noise(m*.6,j)),y,Math.max(2,r*.4)]),[x,y]=c[0];if(wetAt[at(x-8,y)]<0)continue;charge({path:c,reach:22,color:(x,y)=>own(dust,at(x,y),1.1,.24),t:wetAt[at(x-8,y)]+.03,last:.07,kind:0,q:1})}}
 for(const l of water)if(l.length>1500){const p=along(l,.34);for(let j=0;j<p.length-3;j+=10){const c=p.slice(j,j+8).map(([x,y,r])=>[x,y+r*1.3,r*.6]),[x,y]=p[Math.min(j+3,p.length-1)];charge({path:c,reach:24,color:(x,y)=>{const c=own(brook,at(x,y),1,.32);return[c[0]*1.1,c[1],c[2]*.82]},t:wetAt[at(x,y)]+.03,last:.06,kind:0,q:2})}}}
for(let i=0;i<n;i++)if(sumB[i]>0)whenB[i]=sumT[i]/sumB[i]
for(let k=0;k<3;k++)B[k].set(blur(B[k],w,h,1,1))
{const even=(a,r)=>{for(let z=0;z<3;z++){const m=Float32Array.from(a,(v,i)=>v>=0&&zone(i)===z?1:0),q=blur(m.map((v,i)=>v*a[i]),w,h,r,2),b=blur(m,w,h,r,2);for(let i=0;i<n;i++)if(m[i])a[i]=q[i]/b[i]}};even(wetAt,1);even(whenB,2)}
// no stray holes in the grass
for(let q=0;q<40;q++){const add=[];for(let i=w;i<n-w;i++)if(zone(i)===0&&A.G[0][i]+A.G[2][i]<.05)for(const j of[i-1,i+1,i-w,i+w])if(zone(j)===0&&A.G[0][j]+A.G[2][j]>=.05){add.push([i,j]);break}if(!add.length)break;for(const[i,j]of add)for(const g of A.G)g[i]=g[j]*.97}
{const m=Float32Array.from({length:n},(_,i)=>zone(i)===0?1:0),b=blur(m,w,h,5,2);for(const g of A.G){const q=blur(g.map((v,i)=>v*m[i]),w,h,5,2);for(let i=0;i<n;i++)if(m[i])g[i]=mix(g[i],q[i]/b[i],.6)}}
say(`wet in wet: ${fieldsMany} fields, ${jobsA.length} washes, ${many} charges, drops, backruns`)

/* ---------- sheets at full size ---------- */
const sheet=[0,1,2].map(()=>[0,1,2].map(()=>new Float32Array(N))),moment=[0,1,2].map(()=>new Float32Array(N).fill(-1))
// Paint ends at the line, now and then a hair short of it.
const family=new Uint8Array(N);for(let i=0;i<N;i++){const k=kind[i];family[i]=k===K.trail||k===K.grass||k===K.green?1:k===K.water?2:k}
const rim=new Float32Array(N).fill(99);for(let i=0;i<N;i++)if(i%W&&family[i]!==family[i-1]||i>=W&&family[i]!==family[i-W])rim[i]=0
const grow=far=>{for(let i=0;i<N;i++){if(i%W)far[i]=Math.min(far[i],far[i-1]+1);if(i>=W)far[i]=Math.min(far[i],far[i-W]+1,far[i-W+1]+1.4)}for(let i=N-1;i>=0;i--){if(i%W<W-1)far[i]=Math.min(far[i],far[i+1]+1);if(i<N-W)far[i]=Math.min(far[i],far[i+W]+1,far[i+W-1]+1.4)}return far};grow(rim)
const short=i=>{const v=noise(i%W*.021+40,(i/W|0)*.021);return rim[i]<(v>.66?4.5*(v-.66)/.34+.8:-1)}
{// the ground: spread a little under what stands on it, then enlarged
 const G=[...A.G.map(g=>Float32Array.from(g)),...B],F=[wetAt,whenB],has=Uint8Array.from(label,l=>l>=0?1:0)
 for(let q=0;q<4;q++){const add=[];for(let i=w;i<n-w;i++)if(!has[i])for(const j of[i-1,i+1,i-w,i+w])if(has[j]){add.push([i,j]);break}for(const[i,j]of add){has[i]=1;for(const g of G)g[i]=g[j];for(const f of F)f[i]=f[j]}}
 for(let i=0;i<N;i++){const k=kind[i];if(!ground(k)&&k!==K.other||short(i))continue;const x=clamp((i%W-.5)/2,0,w-1.01),y=clamp(((i/W|0)-.5)/2,0,h-1.01),X=x|0,Y=y|0,f=x-X,g=y-Y,j=Y*w+X,near=((i/W|0)>>1)*w+(i%W>>1)
  for(let s=0;s<2;s++){if(F[s][near]<0)continue;moment[s][i]=F[s][near];for(let c=0;c<3;c++){const a=G[s*3+c];sheet[s][c][i]=mix(mix(a[j],a[j+1],f),mix(a[j+w],a[j+w+1],f),g)}}}}
/* ---------- second pass: wet on dry, flat side by flat side ---------- */
const clean=(c,much=1.4,light=1)=>{const l=lum(...c),q=c.map(v=>l+(v-l)*much),top=Math.max(...q),s=mix(1,232/top,light);return q.map(v=>clamp(v*s,10,246))}
const S2=170,base=[.012,.4],glaze=[.1,.47]
const body=new Uint8Array(N);for(let i=0;i<N;i++)body[i]=kind[i]===K.rock?1:kind[i]===K.robot?2:kind[i]===K.leaf?3:0
const things=parts(body,W,H),tone=new Int8Array(N),lab1=new Int32Array(N).fill(-1),lab2=new Int32Array(N).fill(-1),loads1=[0,1,2].map(()=>new Float32Array(N)),loads2=[0,1,2].map(()=>new Float32Array(N)),jobs1=[],jobs2=[]
const shade=dens([180,175,173]),dim=dens([158,154,206]),leafSoft=[0,1,2].map(k=>blur(Float32Array.from({length:N},(_,i)=>picture[i*4+k]),W,H,4,2)),leafWide=blur(Float32Array.from({length:N},(_,i)=>kind[i]===K.leaf?lum(...picture.subarray(i*4,i*4+3)):190),W,H,16,2)
const vivid=r=>r.lit[0]>r.lit[1]+45||Math.max(...r.own)-Math.min(...r.own)>60||Math.max(...r.lit)-Math.min(...r.lit)>70&&r.lit[0]>r.lit[1]+25
things.all.forEach((l,t)=>{if(l.length<14)return;const what=body[l[0]],sides=new Map;for(const i of l)sides.set(side[i],(sides.get(side[i])??0)+1)
 const row=[...sides].map(([s,m])=>[lum(...regions[s].lit),m,s]).sort((a,b)=>b[0]-a[0]);let sum=0,top=row[0][0];for(const[v,m]of row){sum+=m;if(sum>l.length*(what===2?.3:.12)){top=v;break}}
 const all=[0,1,2].map(k=>l.reduce((s,i)=>s+picture[i*4+k],0)/l.length)
 // rocks: a warm and a cool grey, each a real color; him: lavender, his face pink, its heart yellow
 const hue=clean(all,what===2?2.2:2.6),rock=clean(all,1.35,.8).map((v,k)=>mix(v,[216,210,200][k],.5)),stone=[203,199,198],c0=l.reduce((a,b)=>Math.min(a,b),1e9)/W|0,c1=l.reduce((a,b)=>Math.max(a,b),0)/W|0,lav=[212,208,240]
 const face=new Map;for(const[,m,s]of row){let b=s,most=m;for(const[,m2,s2]of row){const p=regions[s].normal,q=regions[s2].normal;if(m2>most&&p[0]*q[0]+p[1]*q[1]+p[2]*q[2]>.87*Math.hypot(...p)*Math.hypot(...q)&&regions[s].box[0]<=regions[s2].box[1]&&regions[s].box[1]>=regions[s2].box[0]&&regions[s].box[2]<=regions[s2].box[3]&&regions[s].box[3]>=regions[s2].box[2]-2){b=s2;most=m2}}face.set(s,what===1?b:s)}
 for(const i of l){const r=regions[face.get(side[i])],rel=lum(...r.lit)/top;let d,lt=0
  if(what===3){const q=[leafSoft[0][i],leafSoft[1][i],leafSoft[2][i]],v=noise(i%W*.02,(i/W|0)*.02);d=dens([mix(250,246,v),mix(206,164,v*.8+.2*step(170,120,q[1])),mix(70,58,v)]);const dark=lum(...q)-leafWide[i];lt=dark<-22?2:dark<-3?1:0}
  else if(what===2&&vivid(r)){d=dens(clean(r.lit,1.35)).map(v=>v*(r.lit[1]<150?1.35:1));lt=rel<.6?1:0}
  else{const q=clamp(((i/W|0)-c0)/(c1-c0+1)*.9+(noise(i%W*.016,(i/W|0)*.016)-.5)*.9);d=dens(what===2?lav:rock.map((v,k)=>mix(v,stone[k],q))).map(v=>v*(rel>(what===2?1.15:.97)?.45:1));lt=what===2?(rel>.88?0:rel>.6?1:2):rel>.87?0:rel>.66?1:2}
  tone[i]=lt;lab1[i]=what===2&&vivid(r)?1e6+t*10+(r.lit[2]>150&&r.lit[1]<225?1:2):t;for(let k=0;k<3;k++)loads1[k][i]=d[k]}})
{// tiny sides go with their neighbours
 const lv=[0,1,2].map(q=>blur(Float32Array.from(tone,(t,i)=>body[i]&&t===q?1:0),W,H,2,2));for(let i=0;i<N;i++)if(body[i]&&body[i]!==2)tone[i]=lv[2][i]>lv[1][i]&&lv[2][i]>lv[0][i]?2:lv[1][i]>lv[0][i]?1:0}
things.all.forEach((l,t)=>{if(l.length<14)return;const what=body[l[0]],xs=l.map(i=>i%W),ys=l.map(i=>i/W|0);let a=1e9,b=0,c=1e9,d=0;for(const x of xs){a=Math.min(a,x);b=Math.max(b,x)}for(const y of ys){c=Math.min(c,y);d=Math.max(d,y)}
 const wide=b-a,tall=d-c,turn=wide>tall*1.5?0:Math.PI/2-.12,r=clamp(Math.min(wide,tall)*.26,4,what===2?17:34)
 for(const i of l){const q=tone[i];if(!q)continue;lab2[i]=t*4+q;const d=what===3?dens(q===2?[206,84,40]:[240,140,62]):what===2?dim:shade;for(let k=0;k<3;k++)loads2[k][i]=d[k]*(what===3?.8:what===2?(q===2?1.05:.5):q===2?1.3:.66)*(1+.25*(noise(i%W*.03,(i/W|0)*.03)-.5))}
 const use=l.filter((_,j)=>j%7===0),on=i=>lab1[i]>=0&&things.id[i]===t,on2=i=>lab2[i]>=0&&things.id[i]===t
 jobs1.push({path:zigzag(use.length>6?use:l,W,{r,gap:1.35,turn,out:-.1}),load:(x,y)=>{const i=y*W+x;return[loads1[0][i],loads1[1][i],loads1[2][i]]},water:.95,set:0,only:on,size:l.length,t,y:c,what})
 const g=l.filter((i,j)=>lab2[i]>=0);if(g.length>20)jobs2.push({path:zigzag(g.length>60?g.filter((_,j)=>j%5===0):g,W,{r:r*.9,gap:1.3,turn:turn?turn+.25:0,out:-.1}),load:(x,y)=>{const i=y*W+x;return[loads2[0][i],loads2[1][i],loads2[2][i]]},water:.9,set:0,only:on2,size:l.length,t,y:c,what})})
const big=things.all.reduce((a,l,t)=>body[l[0]]===1&&l.length>(things.all[a]?.length??0)?t:a,-1),order=j=>(j.what===2&&j.size>4e3?0:j.t===big?1:1e3+(j.what===2?0:j.y));jobs1.sort((a,b)=>order(a)-order(b));jobs2.sort((a,b)=>order(a)-order(b))
for(const j of[...jobs1,...jobs2])j.cost=Math.max(j.size<900?16:60,long(j.path)*(j.what===2?1.6:1));hands(jobs1,5,2,S2*.62,1);hands(jobs2,5,2,S2*.62,1)
for(const[q,jobs,lab,[a,b]]of[[0,jobs1,lab1,base],[1,jobs2,lab2,glaze]]){const R=wash({w:W,h:H,label:lab,strokes:jobs,sets:1,steps:S2,dry:.0075,creep:.3,edge:2.6,flow:.24});const f=R.first[0];for(let q=0;q<26;q++){const add=[];for(let i=W;i<N-W;i++)if(lab[i]>=0&&f[i]<0)for(const j of[i-1,i+1,i-W,i+W])if(f[j]>=0&&lab[j]===lab[i]){add.push([i,j]);break}if(!add.length)break;for(const[i,j]of add){f[i]=f[j]+.35;for(const g of R.G)g[i]=g[j]}}
 for(let i=0;i<N;i++)if(lab[i]>=0&&R.first[0][i]>=0&&!short(i)){moment[q][i]=Math.max(mix(a,b,R.first[0][i]/(S2*.62)),q?moment[0][i]+.045:0);for(let k=0;k<3;k++)sheet[q][k][i]=R.G[k][i]}}
say(`wet on dry: ${jobs1.length} + ${jobs2.length}`)

const sweep=(i,x0,x1,y0)=>{const x=i%W,y=i/W|0;return(Math.hypot(x-x0+(noise(x*.03,y*.03)-.5)*50,(y-y0)*.8)+10)/(x1-x0+90)*.06}
/* ---------- third: plants, shadows on the ground, flowers, a few flicks ---------- */
const inner=new Float32Array(N).fill(99);for(let i=0;i<N;i++)if(i%W&&side[i]!==side[i-1]||i>=W&&side[i]!==side[i-W]){inner[i]=0;if(i%W)inner[i-1]=0}grow(inner)
{const heads=regions.map((r,s)=>({...r,s})).filter(r=>(r.kind===K.flower||r.kind===K.other)&&r.many>5)
 const left=heads.map(r=>({x:r.x,y:r.y,r}));left.sort((a,b)=>a.y-b.y);const lane=[[],[],[],[]];for(const q of left)lane[Math.min(3,q.y/H*4|0)].push(q);const due=new Map
 for(const l of lane){let c=l[0];const seq=[];while(c){seq.push(c);l.splice(l.indexOf(c),1);let b=null,d=1e9;for(const q of l){const e=Math.hypot(q.x-c.x,q.y-c.y);if(e<d){d=e;b=q}}c=b}seq.forEach((q,i)=>due.set(q.r.s,mix(.3,.58,i/seq.length)+(q.r.kind===K.other?.015:0)))}
 for(let i=0;i<N;i++){const s=side[i],t=due.get(s);if(t===undefined||rim[i]<.5&&noise(i%W*.1,(i/W|0)*.1)>.5)continue;const r=regions[s],white=Math.min(...r.own)>150&&Math.max(...r.own)-Math.min(...r.own)<50||Math.min(...r.lit)>185,far=Math.hypot(i%W-r.x,(i/W|0)-r.y)
  const c=r.kind===K.other?clean(r.lit,1.5,.35):clean(r.lit,1.5,1),d=white?dens([206,206,222]).map(v=>v*step(-3,8,(i/W|0)-r.y)*.8):dens(c).map(v=>v*(.5+.7*noise(i%W*.11,(i/W|0)*.11)+.3*Math.exp(-inner[i]/1.6)))
  moment[0][i]=t+Math.min(.02,far*.0008);moment[1][i]=-1;for(let k=0;k<3;k++){sheet[0][k][i]=d[k];sheet[1][k][i]=0}}
 // leaves of plants, over the dry wash
 const green=parts(Uint8Array.from(kind,k=>k===K.green?1:0),W,H).all.filter(l=>l.length>12),leafy=dens([120,158,92]),teal=dens([140,172,138])
 for(const l of green){let y1=0,y0=1e9,x0=0;for(const i of l){const y=i/W|0;y1=Math.max(y1,y);y0=Math.min(y0,y);x0+=i%W}x0/=l.length;const t=mix(.36,.54,(x0/W*.5+noise(x0*.01,y1*.01)*.5)),haze=step(.62,.28,warm(meadow,(y1>>1)*w+(x0>>1)))
  for(const i of l){moment[2][i]=t+(y1-(i/W|0))/(y1-y0+8)*.035;const v=.55+.45*noise(i%W*.05,(i/W|0)*.05)+.2*Math.exp(-inner[i]/1.5);for(let k=0;k<3;k++)sheet[2][k][i]=mix(leafy[k],teal[k]*.8,haze)*v}}
 // shadows lying on the trail and what the water mirrors: one glaze, from the picture made very simple
 const lo=blur(Float32Array.from({length:N},(_,i)=>lum(...picture.subarray(i*4,i*4+3))),W,H,3,2),mask=new Uint8Array(N)
 const level=k=>{const m=Float32Array.from(kind,q=>q===k?1:0),v=m.map((q,i)=>q*lo[i]),a=blur(m,W,H,70),b=blur(v,W,H,70);return b.map((q,i)=>q/(a[i]+1e-3))},tr=level(K.trail),wa=new Float32Array(N);for(const l of parts(Uint8Array.from(kind,k=>k===K.water?1:0),W,H).all){const v=l.map(i=>lo[i]).sort((a,b)=>a-b)[l.length*.7|0];for(const i of l)wa[i]=v}
 for(let i=0;i<N;i++)mask[i]=kind[i]===K.trail&&lo[i]<tr[i]*.87?1:kind[i]===K.water&&lo[i]<wa[i]*.82?2:0
 const dusk=dens([196,186,184]),mirror=dens([186,183,194]),d=new Float32Array(N).fill(99);for(let i=W;i<N;i++)if(mask[i]!==mask[i-1]||mask[i]!==mask[i-W])d[i]=0;grow(d)
 for(const l of parts(mask,W,H).all){if(l.length<500)continue;let x0=1e9,x1=0,y0=1e9;for(const i of l){x0=Math.min(x0,i%W);x1=Math.max(x1,i%W);y0=Math.min(y0,i/W|0)}const t=.4+.1*dice();for(const i of l){moment[2][i]=t+sweep(i,x0,x1,y0);const v=(mask[i]===2?1.05:.95)*(.85+.3*noise(i%W*.02,(i/W|0)*.02)+.3*Math.exp(-d[i]/2));for(let k=0;k<3;k++)sheet[2][k][i]=(mask[i]===2?mirror:dusk)[k]*v}}
 // one glaze over the dry meadow: the darker parts, their upper edge cut into blades
 const field=new Float32Array(n);for(let i=0;i<n;i++)field[i]=L(broad,i)-L(near,i)+8*(noise(i%w*.018+50,(i/w|0)*.032)-.5);
 const cut=[];for(let i=0;i<n;i+=7)if(small[i]===K.grass)cut.push(field[i]);cut.sort((a,b)=>b-a);const limit=cut[cut.length*.085|0],patch=new Uint8Array(N)
 const F=(x,y)=>{x=clamp(x,0,W-1);y=clamp(y,0,H-1);return field[(y>>1)*w+(x>>1)]},strong=new Float32Array(N)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(kind[i]!==K.grass)continue;const big=mix(.5,1.15,y/H);let on=F(x,y)>limit;if(!on)for(let q=0;q<2&&!on;q++){const wide=(q?13:21)*big,u=(x+y*(q?.2:.42)+q*77)/wide,c=Math.floor(u),tall=(q?30:46)*big*(.3+.9*hash(c,7+q))*Math.max(0,1-Math.abs(u-c-.5)*2);for(let d=3;d<tall;d+=3)if(F(x-d*(q?.2:.42)|0,y+d)>limit+1.5+d/big*.13){on=true;break}}
  if(on)patch[i]=1}
 for(let x=0;x<W;x++){let d=0;for(let y=H-1;y>=0;y--){const i=y*W+x;d=patch[i]?d+1:0;strong[i]=d}}
 {const s=blur(strong,W,H,5,2);strong.set(s)}
 const pd=new Float32Array(N).fill(99);for(let i=W;i<N;i++)if(patch[i]!==patch[i-1]||patch[i]!==patch[i-W])pd[i]=0;grow(pd)
 const fields=parts(patch,W,H).all.filter(l=>l.length>1800);fields.forEach((l,q)=>{let x0=1e9,x1=0,y0=0,y9=1e9;for(const i of l){x0=Math.min(x0,i%W);x1=Math.max(x1,i%W);y0+=(i/W|0)/l.length;y9=Math.min(y9,i/W|0)}const haze=step(.62,.28,warm(meadow,(y0>>1)*w+((x0+x1)>>2))),t=.4+.11*y0/H+.03*dice(),c=deepB(x0+x1>>2,y0>>1,.34)
  for(const i of l){moment[2][i]=t+sweep(i,x0,x1,y9)*clamp((x1-x0)/350,.5,1.5);const v=.72+.5*noise(i%W*.012,(i/W|0)*.02)+.28*Math.exp(-pd[i]/1.8)*step(10,40,strong[i]),z=step(0,mix(34,80,(i/W|0)/H),strong[i]);for(let k=0;k<3;k++)sheet[2][k][i]=c[k]*v*z}});say('grass glazes '+fields.length)
 // a few dozen tufts with a nearly dry brush
 const tufts=[];for(let q=0;q<16000&&tufts.length<80;q++){const x=dice()*W|0,y=40+dice()*(H-60)|0,i=y*W+x;if(kind[i]!==K.grass)continue;const s=(y>>1)*w+(x>>1);if(dice()>step(-8,10,L(broad,s)-L(near,s)))continue;if(tufts.some(p=>Math.hypot(p[0]-x,(p[1]-y)*1.3)<90))continue;tufts.push([x,y,s])}
 tufts.sort((a,b)=>a[1]-b[1]);tufts.forEach(([x,y,s],q)=>{const t=mix(.44,.58,(q%3*27+(q/3|0))/81),haze=step(.62,.28,warm(meadow,s)),c=deepB(x>>1,y>>1,.62),size=mix(18,50,y/H)*(.7+.6*dice()),many=3+dice()*5|0
  for(let b=0;b<many;b++){const u=(b+.5)/many-.5,lean=u*1.1+.3+(dice()-.5)*.3,l=size*(.5+.7*dice())*(1-.5*Math.abs(u)),bx=x+u*size*.5,wd=size*.035+.7;for(let j=0;j<=l*1.5;j++){const f=j/(l*1.5),X=bx+lean*l*f*f*.9+lean*l*.15*f,Y=y-l*f*(1-.18*Math.abs(lean)*f),R=wd*Math.sin(Math.PI*(.18+.8*f))
    for(let yy=Math.floor(Y-R);yy<=Y+R+1;yy++)for(let xx=Math.floor(X-R);xx<=X+R+1;xx++){const i=yy*W+xx;if(xx<0||xx>=W||yy<0||yy>=H||kind[i]!==K.grass)continue;const a=clamp(R+.5-Math.hypot(xx-X,yy-Y));if(a<=0)continue;if(moment[2][i]<0)moment[2][i]=t+b*.006+f*.014;for(let k=0;k<3;k++)sheet[2][k][i]=Math.max(sheet[2][k][i],c[k]*a*(.75+.35*noise(xx*.1,yy*.1)))}}}})
 say(`flowers ${due.size}, plants ${green.length}, tufts ${tufts.length}`)}

/* ---------- how it comes to life: him, rocks, tree, water, trail, flowers, the grass last ---------- */
const life=new Float32Array(N).fill(-1),him=things.all.map(l=>body[l[0]]===2?l:[]).sort((a,b)=>b.length-a.length)[0],mid=[him.reduce((s,i)=>s+i%W,0)/him.length,him.reduce((s,i)=>s+(i/W|0),0)/him.length]
const away=(x,y)=>Math.hypot(x-mid[0],y-mid[1])/1250
for(const l of things.all){const x=l.reduce((s,i)=>s+i%W,0)/l.length,y=l.reduce((s,i)=>s+(i/W|0),0)/l.length,r=Math.sqrt(l.length)+12,t=body[l[0]]===2?.615:.64+away(x,y)*.05;for(const i of l)life[i]=t+Math.min(1,Math.hypot(i%W-x,(i/W|0)-y)/r)*.02}
const land=new Uint8Array(N);for(let i=0;i<N;i++){if(life[i]>=0)continue;const k=kind[i],a=away(i%W,i/W|0);land[i]=k===K.grass||k===K.trail||k===K.green?255:0;life[i]=k===K.water?.655+a*.05:k===K.flower||k===K.other?.69+a*.07:.645+a*.1}
// what belongs to a thing reaches a hair over its line
{const l=Float32Array.from(life);for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=y*W+x;if(body[i])continue;let m=life[i];for(const j of[3,-3,3*W,-3*W,2*W+2,2*W-2,-2*W+2,-2*W-2])if(body[i+j]&&life[i+j]<m){m=life[i+j];land[i]=0}l[i]=m}life.set(l)}

// moments a little calmer within one wash, never across a border
{const s=moment[0],o=Float32Array.from(s);for(const c of[0,1]){const s=moment[c],o=Float32Array.from(s);for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){const i=y*W+x;if(s[i]<0||!ground(kind[i]))continue;let t=0,m=0;for(let b=-4;b<=4;b+=2)for(let a=-4;a<=4;a+=2){const v=s[i+b*W+a];if(v>=0&&Math.abs(v-s[i])<.02){t+=v;m++}}o[i]=t/m}s.set(o)}}
/* ---------- out: all of it as it is, cut.mjs takes the pieces from here ---------- */
const code=m=>clamp(Math.round(12+m/T*243),12,255)
const wide=a=>{const o=Float32Array.from(a),l=[];for(let i=0;i<n;i++)if(o[i]>=0)l.push(i);for(let m=0;m<l.length;m++){const i=l[m],x=i%w;for(const j of [x&&i-1,x<w-1&&i+1,i-w,i+w])if(j>0&&j<n&&o[j]<0){o[j]=o[i];l.push(j)}}return o},a=wide(wetAt),b=wide(whenB)
const earth=i=>ground(kind[i])&&moment[0][i]>=0,times=new Uint8Array(n*6)
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const I=y*2*W+x*2,o=(y*w+x)*6,i=y*w+x;for(let s=0;s<3;s++){let m=-1;for(const j of[I,I+1,I+W,I+W+1])if(moment[s][j]>=0&&(m<0||(s===2?moment[s][j]<m:moment[s][j]>m+.03)))m=moment[s][j];times[o+s]=m<0||s<2&&earth(I)?0:clamp(Math.round(code(m)/3)*3,12,255)}
 times[o+3]=earth(I)?255:0;times[o+4]=code(a[i]);times[o+5]=code(b[i])}
const sheets=sheet.map((own,s)=>{const o=new Uint8Array(N*3),top=s===1?255/1.4:255;for(let i=0;i<N;i++)for(let k=0;k<3;k++)o[i*3+k]=clamp(Math.round(top*Math.exp(-Math.min(2.2,own[k][i]))),0,255);return o})
say('out')
return {times,sheets}
}
