/*
 * The strokes that finish the painting, planned in the page. After the last wash each side of a stone, each petal and each
 * leaf gets its own, which never go over its edge, and then each blade of grass one, from its root to its tip, the ones
 * further back first. What is still off after that gets a few fine ones. They have no color: the painter takes it from
 * the picture of the hour, all along the stroke. So whatever decides here has to do what `mark` in public/painting/painter.js does.
 */
export const thin = 1024 // added to the width of what gets thinner towards its end
const close = (v, least, most) => Math.min(most,Math.max(least,v)), mix = (a, b, t) => a+(b-a)*t

/* Where the thin coat of the shade goes on first, and where last: long curves along whatever is there, from him outwards. */
export function shading(picture, him) {
  const {width:w, height:h} = picture, {roll, off} = dice(7), way = ways(levels(picture)), list = []
  for (let i = 0; i < 5840; i++) {
    const x = roll()*w, y = roll()*h, [dx,dy] = way(x,y,1), long = 12+roll()*20, far = Math.hypot(x-him[0],(y-him[1])*.8)/600
    list.push([x-dx*long,y-dy*long,x+off(5),y+off(5),x+dx*long,y+dy*long,30+roll()*16,.02+.62*Math.min(1,far)+.03*roll(),0])
  }
  return list.sort((a,b) => a[7]-b[7])
}

function dice(seed) {
  const roll = () => (seed = seed*16807%2147483647)/2147483647
  return {roll, off:much => (roll()+roll()-1)*much}
}

/* The picture at ever coarser scales, as the card has it. */
function levels({data, width, height}) {
  const all = [{w:width, h:height, d:Float32Array.from({length:width*height*3},(_,i) => data[(i/3|0)*4+i%3]/255)}]
  while (all.length < 6) {
    const {w:wide, d:from} = all.at(-1), w = wide>>1, h = all.at(-1).h>>1, d = new Float32Array(w*h*3)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
      const i = (y*2*wide+x*2)*3+k
      d[(y*w+x)*3+k] = (from[i]+from[i+3]+from[i+wide*3]+from[i+wide*3+3])/4
    }
    all.push({w,h,d})
  }
  return all
}

/* Which way things run at a spot of the picture, at one of the scales: across the steepest change of light. */
function ways(levels) {
  const fields = [0,1,2].map(l => {
    const {w, h, d} = levels[l], light = i => d[i*3]*.3+d[i*3+1]*.59+d[i*3+2]*.11, all = [0,1,2].map(() => new Float32Array(w*h))
    for (let y = 1; y < h-1; y++) for (let x = 1; x < w-1; x++) {
      const i = y*w+x, a = light(i+1)-light(i-1), b = light(i+w)-light(i-w)
      all[0][i] = a*a
      all[1][i] = b*b
      all[2][i] = a*b
    }
    for (const field of all) for (let n = 0; n < 2; n++) {
      const was = field.slice()
      for (let y = 1; y < h-1; y++) for (let x = 1; x < w-1; x++) {
        const i = y*w+x
        field[i] = (was[i]*2+was[i-1]+was[i+1]+was[i-w]+was[i+w]+.5*(was[i-w-1]+was[i-w+1]+was[i+w-1]+was[i+w+1]))/8
      }
    }
    return {w,h,all}
  })
  const [{w:wide, h:high}] = levels
  return (x, y, l) => {
    const {w, h, all} = fields[l], i = close(y/high*h|0,0,h-1)*w+close(x/wide*w|0,0,w-1), [a,b,c] = all.map(field => field[i])
    const turn = .5*Math.atan2(2*c,a-b)+Math.PI/2
    return [Math.cos(turn),Math.sin(turn)]
  }
}

/* What belongs together, on a map twice as fine as the picture: one petal, one leaf, one side of a stone. `part` has the number of its
   region for each dot, below nought for the ground and its grass, and `own` a small number for each region that none of those next to it has. */
function parts({id, normal, plain, blade}, W, H) {
  const N = W*H, part = new Int32Array(N).fill(-1), regions = []
  // Where a blade stands in front it is grass, whatever is behind.
  const solid = i => id[i*4] > 1 && !blade[i*4+2]
  const differ = (map, i, j) => Math.abs(map[i*4]-map[j*4])+Math.abs(map[i*4+1]-map[j*4+1])+Math.abs(map[i*4+2]-map[j*4+2])
  const alike = (i, j) => differ(id,i,j) === 0 && differ(normal,i,j) <= 22 && differ(plain,i,j) <= 70
  for (let first = 0; first < N; first++) {
    if (part[first] >= 0 || !solid(first)) continue
    const all = [first]
    part[first] = regions.length
    for (let n = 0; n < all.length; n++) {
      const i = all[n], x = i%W
      for (const j of [x ? i-1 : -1,x < W-1 ? i+1 : -1,i-W,i+W]) {
        if (j < 0 || j >= N || part[j] >= 0 || !solid(j) || !alike(i,j)) continue
        part[j] = regions.length
        all.push(j)
      }
    }
    regions.push(all)
  }
  // Crumbs go with a neighbour of the same thing.
  for (const [n,all] of regions.entries()) {
    if (all.length >= 9) continue
    const votes = new Map()
    for (const i of all) for (const j of [i-1,i+1,i-W,i+W]) {
      if (j < 0 || j >= N || part[j] < 0 || part[j] === n || id[j*4+2] !== id[i*4+2]) continue
      votes.set(part[j],(votes.get(part[j]) ?? 0)+1)
    }
    if (!votes.size) continue
    const [to] = [...votes].reduce((best,one) => one[1] > best[1] ? one : best)
    for (const i of all) part[i] = to
    regions[to].push(...all)
    regions[n] = []
  }
  const touching = regions.map(() => new Set())
  for (let i = 0; i < N-W*2-2; i++) for (const j of [i+1,i+2,i+W,i+W*2,i+W+1]) {
    const a = part[i], b = part[j]
    if (a === b) continue
    if (a >= 0) touching[a].add(b)
    if (b >= 0) touching[b].add(a)
  }
  const own = regions.map(() => 0), bySize = [...regions.keys()].filter(n => regions[n].length).sort((a,b) => regions[b].length-regions[a].length)
  for (const n of bySize) {
    const taken = new Set([...touching[n]].map(m => m < 0 ? 0 : own[m]))
    own[n] = 1
    while (taken.has(own[n])) own[n]++
  }
  return {part,regions,own}
}

/*
 * `picture` is the real one and `dry` what is there before the first stroke, both w by h, and the maps are twice as fine: see world.js.
 * Gives the strokes, [two ends and the bend between them, width, moment, how long it takes], and `map`, which has the small
 * number of the region for each spot of the picture.
 */
export function strokes({picture, dry, maps, him}) {
  const {width:w, height:h} = picture, n = w*h, W = w*2, H = h*2, {blade} = maps, {roll, off} = dice(11), says = []
  const scales = levels(picture), way = ways(scales), now = Float32Array.from({length:n*3},(_,i) => dry.data[(i/3|0)*4+i%3]/255)
  const {part, regions, own} = parts(maps,W,H), area = n/720500
  const spot = (x, y) => close(y|0,0,h-1)*w+close(x|0,0,w-1)

  const map = new Uint8Array(n), grassy = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    const at = (i/w|0)*2*W+i%w*2, votes = new Map()
    for (const j of [at,at+1,at+W,at+W+1]) { const mine = part[j] < 0 ? 0 : own[part[j]]; votes.set(mine,(votes.get(mine) ?? 0)+1) }
    map[i] = [...votes].reduce((best,one) => one[1] > best[1] ? one : best)[0]
    grassy[i] = +(blade[at*4+2] > 0)
  }

  const at = (l, x, y, k) => {
    const {w:wide, h:high, d} = scales[l], u = close(x/w*wide-.5,0,wide-1.001), v = close(y/h*high-.5,0,high-1.001), i = ((v|0)*wide+(u|0))*3+k
    return mix(mix(d[i],d[i+3],u%1),mix(d[i+wide*3],d[i+wide*3+3],u%1),v%1)
  }
  const tone = (x, y, scale) => { const l = close(scale,0,4.99), whole = l|0; return [0,1,2].map(k => mix(at(whole,x,y,k),at(whole+1,x,y,k),l-whole)) }
  const scaleOf = (width, slim) => Math.max(0,Math.log2(width*(slim ? .35 : .5)))
  // A blade stands out a little more from what is around it.
  const colorAt = (x, y, width, slim) => {
    const color = tone(x,y,scaleOf(width,slim)), around = slim && tone(x,y,scaleOf(width,slim)+2.5)
    return slim ? color.map((v,k) => close(v+(v-around[k])*.45,0,1)) : color
  }
  const points = ([ax,ay,bx,by,cx,cy]) => Array.from({length:11},(_,i) => { const s = i/10; return [mix(mix(ax,bx,s),mix(bx,cx,s),s),mix(mix(ay,by,s),mix(by,cy,s),s)] })
  /* Tells `act` of every spot that a stroke covers, on what it belongs to: which, how much, and in what color. */
  function over(line, width, slim, mine, act) {
    const way = points(line), xs = way.map(([x]) => x), ys = way.map(([,y]) => y), colors = way.map(([x,y]) => colorAt(x,y,width,slim)), reach = width/2+1
    const [left,right,top,bottom] = [Math.max(0,Math.floor(Math.min(...xs)-reach)),Math.min(w-1,Math.ceil(Math.max(...xs)+reach)),Math.max(0,Math.floor(Math.min(...ys)-reach)),Math.min(h-1,Math.ceil(Math.max(...ys)+reach))]
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (map[y*w+x] !== mine) continue
      let near = 1e9, along = 0
      for (let i = 0; i < 10; i++) {
        const [px,py] = way[i], dx = way[i+1][0]-px, dy = way[i+1][1]-py, t = close(((x+.5-px)*dx+(y+.5-py)*dy)/(dx*dx+dy*dy+1e-6),0,1), d = Math.hypot(x+.5-px-dx*t,y+.5-py-dy*t)
        if (d < near) { near = d; along = i+t }
      }
      const half = width/2*(slim ? 1-.9*(along/10)**1.4 : 1), much = close((half-near)/.8+.5,0,1)*.97, i = Math.min(9,along|0)
      if (much > 0) act((y*w+x)*3,much,colors[i].map((v,k) => mix(v,colors[i+1][k],along-i)))
    }
  }
  const lay = (line, width, slim, mine) => over(line,width,slim,mine,(i,much,color) => { for (let k = 0; k < 3; k++) now[i+k] += (color[k]-now[i+k])*much })

  // From him outwards, patch by patch. Each stage has its time, and in each patch it is one stroke after the other.
  const patches = [], list = []
  for (let y = 40; y < h+50; y += 88) for (let x = 20; x < w+50; x += 88) {
    const px = x+off(34), py = y+off(34)
    patches.push([px,py,close(Math.hypot(px-him[0],(py-him[1])*.9)/760+off(.07),0,1)])
  }
  function timed(name, [from,span,long], marks) {
    const by = new Map()
    for (const mark of marks) {
      const [x,y] = mark.at, near = patches.reduce((best,patch) => Math.hypot(patch[0]-x,patch[1]-y) < Math.hypot(best[0]-x,best[1]-y) ? patch : best)
      by.set(near,[...by.get(near) ?? [],mark])
    }
    for (const [[,,far],all] of by) for (const [i,{line,width,slim}] of all.entries()) {
      list.push([...line,width+(slim ? thin : 0),close(from+span*far+long*i/all.length,0,.97),.014+.02*Math.min(1,width/14)+(slim ? .012 : 0)])
    }
    says.push(`${marks.length} ${name}`)
  }

  /* Along its longer way, as many beside each other as it takes. */
  function sides() {
    const marks = []
    for (const [n,all] of regions.entries()) {
      if (all.length < 5) continue
      const mx = all.reduce((sum,i) => sum+i%W,0)/all.length, my = all.reduce((sum,i) => sum+(i/W|0),0)/all.length
      let a = 0, b = 0, c = 0
      for (const i of all) { const x = i%W-mx, y = (i/W|0)-my; a += x*x; b += y*y; c += x*y }
      const turn = .5*Math.atan2(2*c,a-b), u = [Math.cos(turn),Math.sin(turn)]
      const spots = all.map(i => { const x = i%W-mx, y = (i/W|0)-my; return [x*u[0]+y*u[1],y*u[0]-x*u[1]] })
      const low = spots.reduce((least,[,t]) => Math.min(least,t),1e9), high = spots.reduce((most,[,t]) => Math.max(most,t),-1e9)
      const wide = (high-low+1)/2, rows = Math.max(1,Math.round(wide/9)), width = Math.max(1.4,wide/rows*(rows > 1 ? 1.35 : 1.25))
      const place = (s, t) => [(mx+u[0]*s-u[1]*t+.5)/2,(my+u[1]*s+u[0]*t+.5)/2]
      for (let row = 0; row < rows; row++) {
        const t = mix(low,high,(row+.5)/rows), near = spots.filter(spot => Math.abs(spot[1]-t) <= Math.max(1.1,width))
        if (!near.length) continue
        // A little over both ends, so that it is filled to the corners.
        const from = near.reduce((least,[s]) => Math.min(least,s),1e9)-width*.3, till = near.reduce((most,[s]) => Math.max(most,s),-1e9)+width*.3
        const pieces = Math.max(1,Math.round((till-from)/92))
        for (let p = 0; p < pieces; p++) {
          const s0 = mix(from,till,(p-(p ? .06 : 0))/pieces), s1 = mix(from,till,(p+1)/pieces), line = [...place(s0,t),...place((s0+s1)/2,t+(wide > 8 ? off(wide*.1) : 0)),...place(s1,t)], middle = points(line)[5]
          if (map[spot(...middle)] !== own[n]) continue
          lay(line,width,false,own[n])
          marks.push({line,width,at:[mx/2,my/2],n,low:my})
        }
      }
    }
    return marks.sort((a,b) => a.low-b.low || a.n-b.n)
  }

  /* One for each blade that is to be seen, or for each piece of it. */
  function blades() {
    const used = new Uint8Array(W*H), all = []
    for (let first = 0; first < used.length; first++) {
      if (!blade[first*4+2] || used[first]) continue
      const dots = [first]
      used[first] = 1
      for (let k = 0; k < dots.length; k++) {
        const i = dots[k], x = i%W
        for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
          const j = i+dy*W+dx
          if (j < 0 || j >= used.length || x+dx < 0 || x+dx >= W || used[j] || !blade[j*4+2] || blade[j*4] !== blade[i*4] || blade[j*4+1] !== blade[i*4+1]) continue
          used[j] = 1
          dots.push(j)
        }
      }
      if (dots.length < 7) continue
      // Three points of it, by how far up on the blade each dot is.
      const ups = dots.map(i => blade[i*4+2]), low = Math.min(...ups), high = Math.max(...ups)+.01, thirds = [[],[],[]]
      for (const [k,i] of dots.entries()) { const s = (ups[k]-low)/(high-low); thirds[s < .25 ? 0 : s < .68 ? 1 : 2].push(i) }
      if (!thirds[0].length || !thirds[2].length) continue
      const [root,half,tip] = thirds.map(some => some.length ? [(some.reduce((sum,i) => sum+i%W,0)/some.length+.5)/2,(some.reduce((sum,i) => sum+(i/W|0),0)/some.length+.5)/2] : null)
      const middle = half ?? [0,1].map(k => (root[k]+tip[k])/2), a = [0,1].map(k => root[k]-(middle[k]-root[k])*.3), c = [0,1].map(k => tip[k]+(tip[k]-middle[k])*.55), long = Math.hypot(c[0]-a[0],c[1]-a[1])
      if (long < 2.2) continue
      all.push({line:[...a,...[0,1].map(k => 2*middle[k]-(a[k]+c[k])/2),...c],width:close(dots.length/4/long*1.75,1,7),slim:true,at:middle,low:root[1],size:dots.length})
    }
    const marks = all.sort((a,b) => b.size-a.size).slice(0,15000*area).sort((a,b) => a.low-b.low)
    for (const {line, width} of marks) lay(line,width,true,0)
    return marks
  }

  /* Smaller and smaller ones wherever it is still off, each only if it brings the painting nearer. */
  function rest() {
    const marks = []
    for (const [width,most,good,length] of [[3.4,2200,.0022,4],[2.2,3400,.0022,5],[1.5,3600,.0026,6]]) {
      const grid = Math.max(1.5,width*.6), goal = Math.max(0,Math.log2(width*.45)), found = []
      for (let y = grid/2; y < h; y += grid) for (let x = grid/2; x < w; x += grid) {
        let worst = .03, where = null
        for (let k = 0; k < 4; k++) {
          const u = close(x+off(grid*.5),0,w-1), v = close(y+off(grid*.5),0,h-1), i = spot(u,v)*3, wanted = tone(u,v,goal), wrong = Math.hypot(now[i]-wanted[0],now[i+1]-wanted[1],now[i+2]-wanted[2])
          if (wrong > worst) { worst = wrong; where = [u,v] }
        }
        if (where) found.push([...where,worst])
      }
      let many = 0
      for (const [x,y] of found.sort((a,b) => b[2]-a[2])) {
        if (many >= most*area) break
        const mine = map[spot(x,y)], grass = !mine && grassy[spot(x,y)], color = tone(x,y,scaleOf(width)), step = Math.max(1,width*.5), ends = []
        for (const sign of [1,-1]) {
          const far = width*length*(.35+.4*roll())
          let u = x, v = y, last = null
          for (let s = 0; s < far; s += step) {
            let d = way(u,v,0)
            // Grass grows up and a little to the right, whatever the light does.
            if (grass) { const up = Math.sign(d[0]*.34-d[1]*.94) || 1; d = [mix(d[0]*up,.34,.55),mix(d[1]*up,-.94,.55)] }
            if (last ? d[0]*last[0]+d[1]*last[1] < 0 : sign < 0) d = [-d[0],-d[1]]
            const a = u+d[0]*step, b = v+d[1]*step
            if (a < 0 || b < 0 || a >= w || b >= h || map[spot(a,b)] !== mine) break
            const there = tone(a,b,scaleOf(width))
            if (Math.hypot(there[0]-color[0],there[1]-color[1],there[2]-color[2]) > .3) break
            last = d
            u = a
            v = b
          }
          ends.push([u,v])
        }
        const [e,f] = ends, line = [...f,2*x-(e[0]+f[0])/2,2*y-(e[1]+f[1])/2,...e], wide = width*(.8+.4*roll())
        let gain = 0, size = 0
        over(line,wide,false,mine,(i,much,color) => {
          const wanted = tone(i/3%w+.5,(i/3/w|0)+.5,goal)
          for (let k = 0; k < 3; k++) gain += (now[i+k]-wanted[k])**2-(now[i+k]+(color[k]-now[i+k])*much-wanted[k])**2
          size += much
        })
        if (size < .8 || gain/size < good) continue
        lay(line,wide,false,mine)
        marks.push({line,width:wide,at:[x,y]})
        many++
      }
    }
    return marks
  }

  timed('sides of things',[.05,.38,.09],sides())
  timed('blades of grass',[.24,.52,.11],blades())
  timed('fine ones',[.44,.48,.08],rest())
  const last = list.reduce((most,row) => Math.max(most,row[7]+row[8]),0)*1.002
  for (const row of list) { row[7] /= last; row[8] /= last }
  let wrong = 0
  for (let i = 0; i < n*3; i += 15) wrong += Math.hypot(...[0,1,2].map(k => now[i+k]-scales[0].d[i+k]))/(n/5)
  says.push(`off by ${wrong.toFixed(3)}`)
  return {strokes:list.sort((a,b) => a[7]-b[7]), map, says}
}
