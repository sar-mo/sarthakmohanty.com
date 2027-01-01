/* In the page: the strokes of the brush, from the real picture, one after the other, each only if it brings the painting nearer. */
export function strokes({W, H, picture, spots, seen, him, sheets, painter}) {
const finish = 1, N = W*H
const real = picture.data
let seed = 7; const roll = () => (seed = seed*16807%2147483647)/2147483647, off = a => (roll()+roll()-1)*a, mixed = (a,b,t) => a+(b-a)*t
// The picture at ever coarser scales, as the card has it.
const levels = [{w:W,h:H,d:Float32Array.from({length:N*3},(_,i) => real[(i/3|0)*4+i%3]/255)}]
for (let l = 1; l < 6; l++) { const a = levels[l-1], w = a.w>>1, h = a.h>>1, d = new Float32Array(w*h*3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) d[(y*w+x)*3+c] = (a.d[(y*2*a.w+x*2)*3+c]+a.d[(y*2*a.w+x*2+1)*3+c]+a.d[((y*2+1)*a.w+x*2)*3+c]+a.d[((y*2+1)*a.w+x*2+1)*3+c])/4; levels.push({w,h,d}) }
const one = (l,x,y,c) => { const {w,h,d} = levels[l]; x = Math.min(w-1.001,Math.max(0,x/W*w-.5)); y = Math.min(h-1.001,Math.max(0,y/H*h-.5)); const i = x|0, j = y|0, f = x-i, g = y-j, at = (j*w+i)*3+c; return (d[at]*(1-f)+d[at+3]*f)*(1-g)+(d[at+w*3]*(1-f)+d[at+w*3+3]*f)*g }
const tone = (x,y,lod) => { lod = Math.min(4.99,Math.max(0,lod)); const l = lod|0, f = lod-l; return [0,1,2].map(c => one(l,x,y,c)*(1-f)+one(l+1,x,y,c)*f) }
const kind = (x,y) => spots[Math.min(H-1,Math.max(0,y|0))*W+Math.min(W-1,Math.max(0,x|0))]
// Which way things run at a spot, at some scale, and how clearly.
const fields = [1,2,3].map(l => { const {w,h,d} = levels[l], g = i => d[i*3]*.3+d[i*3+1]*.59+d[i*3+2]*.11, xx = new Float32Array(w*h), yy = new Float32Array(w*h), xy = new Float32Array(w*h)
 for (let y = 1; y < h-1; y++) for (let x = 1; x < w-1; x++) { const i = y*w+x, a = g(i+1)-g(i-1), b = g(i+w)-g(i-w); xx[i] = a*a; yy[i] = b*b; xy[i] = a*b }
 for (const f of [xx,yy,xy]) for (let n = 0; n < 2; n++) { const o = f.slice(); for (let y = 1; y < h-1; y++) for (let x = 1; x < w-1; x++) { const i = y*w+x; f[i] = (o[i]*2+o[i-1]+o[i+1]+o[i-w]+o[i+w]+.5*(o[i-w-1]+o[i-w+1]+o[i+w-1]+o[i+w+1]))/8 } }
 return {w,h,xx,yy,xy} })
function way(x, y, l) { const f = fields[l], i = Math.min(f.h-1,Math.max(0,y/H*f.h|0))*f.w+Math.min(f.w-1,Math.max(0,x/W*f.w|0)), a = f.xx[i], b = f.yy[i], c = f.xy[i], sum = a+b, clear = Math.hypot(a-b,2*c)/(sum+2e-5)
 const turn = .5*Math.atan2(2*c,a-b)+Math.PI/2, t = tone(x,y,2), grass = kind(x,y) === 1 && t[1] > t[0]*1.03
 let d = [Math.cos(turn),Math.sin(turn)]
 // Grass grows up and a little to the right, whatever the light does.
 const base = grass ? [.3+.22*Math.sin(x*.05)+.2*Math.cos(y*.06),-1] : kind(x,y) === 6 ? [1,.12] : kind(x,y) === 1 ? [.35,-1] : null
 if (base) { const s = Math.sign(d[0]*base[0]+d[1]*base[1]) || 1, n = Math.hypot(...base), m = grass ? .62 : Math.max(0,.7-clear); d = [mixed(d[0]*s,base[0]/n,m),mixed(d[1]*s,base[1]/n,m)] }
 const n = Math.hypot(...d) || 1; return [d[0]/n,d[1]/n] }

/* ---- where the shade goes on first, and where last ---- */
const shade = []
for (let i = 0; i < 5840; i++) { const x = roll()*W, y = roll()*H, d = way(x,y,1), l = 12+roll()*20; shade.push([x-d[0]*l,y-d[1]*l,x+off(5),y+off(5),x+d[0]*l,y+d[1]*l,30+roll()*16,.02+.62*Math.min(1,Math.hypot(x-him[0],(y-him[1])*.8)/600)+.03*roll(),0]) }
shade.sort((a,b) => a[7]-b[7])

/* ---- the strokes ---- */
const says = [], out = {shade}, blank = new ImageData(8,8)
const plans = {
 brush:{widths:[10,5.6,3.4,2.1,1.4],share:[.17,.21,.23,.22,.17],most:[900,2000,3200,4000,3200],good:[.0028,.0018,.0016,.0018,.0022],long:[3,3.8,4.8,5.5,7]},
 both:{widths:[5,3.2,2,1.4],share:[.27,.27,.25,.21],most:[1900,3000,4300,3800].map(n => n*2.25|0),good:[.003,.002,.0018,.002],long:[3.6,5.5,8,8]},
 pencil:{widths:[3.2,2.2,1.5],share:[.33,.37,.3],most:[3600,4700,4300],good:[.0022,.002,.002],long:[7,8,8]}}
for (const name of ['both']) {
 seed = 11
 const plan = plans[name], P = painter(blank)
 P.size(W,H,[0,0,W,H],['#f3f0d8','#39443a']); P.fill({picture,sheets,lists:[new Float32Array(shade.flat()),new Float32Array(0)]}); P.at(0,30,0); const two = new OffscreenCanvas(W,H).getContext('2d'); two.drawImage(P.canvas,0,0); const px = two.getImageData(0,0,W,H).data, C = new Float32Array(N*3); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) C[i*3+c] = px[i*4+c]/255
 const far = lod => { let s = 0, m = 0; for (let y = 4; y < H; y += 7) for (let x = 4; x < W; x += 7) { if (!seen(x,y)) continue; m++; const r = tone(x,y,lod), i = (y*W+x)*3; s += Math.hypot(C[i]-r[0],C[i+1]-r[1],C[i+2]-r[2]) } return s/m }
 const before = far(1)
 // Patches of the picture, each taken up when the hand gets to it. He is one of them, and it comes back to him.
 const seeds = [[...him,0]]; for (let y = 40; y < H; y += 105) for (let x = 20; x < W; x += 105) seeds.push([x+off(40),y+off(40),0]); for (const s of seeds) s[2] = Math.hypot(s[0]-him[0],(s[1]-him[1])*.8)/620+off(.16); seeds[0][2] = 0
 const patch = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let b = 1e9, k = 0; const u = x+9*Math.sin(y*.05), v = y+9*Math.sin(x*.06); seeds.forEach((s,i) => { const d = (i ? 1 : .55)*Math.hypot(u-s[0],v-s[1]); if (d < b) { b = d; k = i } }); patch[y*W+x] = k }
 const jobs = [], starts = []; let sum = 0; plan.share.forEach((s,l) => { starts[l] = sum; sum += s }); plan.widths.forEach((w,l) => seeds.forEach((s,i) => jobs.push({l,i,at:starts[l]+Math.max(0,Math.min(1,s[2]))*.47,end:0}))); jobs.sort((a,b) => a.at-b.at)
 const list = [], counts = plan.widths.map(() => 0)
 const each = (q,w,act) => { const [ax,ay,bx,by,cx,cy] = q, x0 = Math.max(0,Math.floor(Math.min(ax,bx,cx)-w)), x1 = Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)+w)), y0 = Math.max(0,Math.floor(Math.min(ay,by,cy)-w)), y1 = Math.min(H-1,Math.ceil(Math.max(ay,by,cy)+w)), n = 9, pts = []; for (let i = 0; i <= n; i++) { const s = i/n, u = (1-s)*(1-s), v = 2*s*(1-s); pts.push([u*ax+v*bx+s*s*cx,u*ay+v*by+s*s*cy]) }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let d = 1e9; for (let i = 0; i < n; i++) { const [px,py] = pts[i], dx = pts[i+1][0]-px, dy = pts[i+1][1]-py, t = Math.min(1,Math.max(0,((x+.5-px)*dx+(y+.5-py)*dy)/(dx*dx+dy*dy+1e-6))); d = Math.min(d,Math.hypot(x+.5-px-dx*t,y+.5-py-dy*t)) } const a = Math.min(1,Math.max(0,(w/2-d)/Math.max(.7,w*.12)+.35)); if (a > 0) act((y*W+x)*3,a,x,y) } }
 const cells = plan.widths.map(w => { const g = Math.max(2,w*.62), by = seeds.map(() => []); for (let y = g/2; y < H; y += g) for (let x = g/2; x < W; x += g) if (seen(x,y)) by[patch[(y|0)*W+(x|0)]].push([x,y,g]); return by })
 const press = w => finish === 2 || finish === 1 && w < 2.8 ? .68 : .95
 for (const job of jobs) { const {l,i} = job, w = plan.widths[l], strong = press(w), lod = Math.max(0,Math.log2(w*.8)), goal = Math.max(0,Math.log2(w*.45)), found = []
  const quota = Math.ceil(plan.most[l]*cells[l][i].length/cells[l].reduce((a,c) => a+c.length,0)*(i ? 1 : 1.9))
  for (const [gx,gy,g] of cells[l][i]) { let worst = 0, x = gx, y = gy; for (let n = 0; n < 5; n++) { const u = gx+off(g*.5), v = gy+off(g*.5), q = (Math.min(H-1,Math.max(0,v|0))*W+Math.min(W-1,Math.max(0,u|0)))*3, r = tone(u,v,goal), e = Math.hypot(C[q]-r[0],C[q+1]-r[1],C[q+2]-r[2]); if (e > worst) { worst = e; x = u; y = v } } if (worst > .035) found.push([x,y,worst]) }
  found.sort((a,b) => b[2]-a[2]); const took = []
  for (const [x,y] of found) { if (took.length >= quota) break
   const col = tone(x,y,lod), ends = []
   for (const sign of [1,-1]) { let u = x, v = y, d0 = null; const step = Math.max(1,w*.5), most = w*plan.long[l]*(.35+.4*roll()); for (let s = 0; s < most; s += step) { let d = way(u,v,l < 2 ? 2 : l < 4 && plan.widths.length > 4 ? 1 : 0); if (d0 ? d[0]*d0[0]+d[1]*d0[1] < 0 : sign < 0) d = [-d[0],-d[1]]; if (d0) d = [mixed(d[0],d0[0],.4),mixed(d[1],d0[1],.4)]; d0 = d; const a = u+d[0]*step, b = v+d[1]*step, r = tone(a,b,goal), q = (Math.min(H-1,Math.max(0,b|0))*W+Math.min(W-1,Math.max(0,a|0)))*3; if (s > step && Math.hypot(r[0]-col[0],r[1]-col[1],r[2]-col[2]) > Math.hypot(r[0]-C[q],r[1]-C[q+1],r[2]-C[q+2])*.95) break; u = a; v = b } ends.push([u,v]) }
   const [e,f] = ends, c = [2*x-(e[0]+f[0])/2,2*y-(e[1]+f[1])/2], q = [f[0],f[1],...c,e[0],e[1]], width = w*(.8+.4*roll()), mid = [.25*q[0]+.5*q[2]+.25*q[4],.25*q[1]+.5*q[3]+.25*q[5]], own = tone(...mid,Math.max(0,Math.log2(width*.8)))
   let gain = 0, area = 0; each(q,width,(j,a,px,py) => { const r = tone(px+.5,py+.5,goal); for (let k = 0; k < 3; k++) { const was = C[j+k], now = was+(own[k]-was)*a*strong; gain += (was-r[k])**2-(now-r[k])**2 } area += a })
   if (area < 1 || gain/area < plan.good[l]) continue
   each(q,width,(j,a) => { for (let k = 0; k < 3; k++) C[j+k] += (own[k]-C[j+k])*a*strong })
   took.push([...q,width,job.at,0]) }
  // The hand goes through a patch, it does not jump about in it.
  const turn = roll()*3.14, u = Math.cos(turn), v = Math.sin(turn), band = w*5+20; took.sort((a,b) => { const p = Math.floor((a[0]*v-a[1]*u)/band), q = Math.floor((b[0]*v-b[1]*u)/band); return p-q || (p&1 ? -1 : 1)*((a[0]*u+a[1]*v)-(b[0]*u+b[1]*v)) })
  const long = plan.share[l]*1.02; took.forEach((s,n) => { s[7] = job.at+long*n/took.length; s[8] = .012+.018*Math.min(1,w/20)+.004*roll() }); counts[l] += took.length; list.push(...took) }
 const last = Math.max(...list.map(s => s[7]+s[8])); for (const s of list) { s[7] /= last*1.002; s[8] /= last*1.002 }
 list.sort((a,b) => a[7]-b[7]); out.strokes = list; says.push(name+' '+list.length+' strokes '+counts+' off by '+before.toFixed(3)+' then '+far(1).toFixed(3)+', fine '+far(0).toFixed(3)) }
const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i,i+32768)); return btoa(s) }
return {shade:out.shade, strokes:out.strokes, says}
}
