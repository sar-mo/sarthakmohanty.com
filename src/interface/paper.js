import { bank, height, offshore, path, pools, sand, steps } from '../world/terrain.js'
import { boulders } from '../plants/meadow.js'
import { burrows, posts, tilled } from '../plants/plot.js'

/*
 * What the field book is made of: paper, and a map of the meadow, all of it painted
 * here in short flat strokes, with pixels as large as those of the world behind it.
 */
const dice = seed => () => {
  seed = Math.imul(seed^seed>>>15,seed|1)^seed+Math.imul(seed^seed>>>7,seed|61)
  return ((seed^seed>>>14)>>>0)/4294967296
}
function canvas(wide, tall) {
  const made = document.createElement('canvas'), pen = made.getContext('2d')
  made.width = Math.round(wide/2)
  made.height = Math.round(tall/2)
  return {made, pen, w:made.width, h:made.height}
}
function shape(pen, color, points) {
  pen.fillStyle = color
  pen.beginPath()
  for (const [x,y] of points) pen.lineTo(x,y)
  pen.fill()
}
// One dab of a flat brush.
function dab(pen, color, x, y, long, wide, turn = 0) {
  const c = Math.cos(turn)*long/2, s = Math.sin(turn)*long/2, p = -Math.sin(turn)*wide/2, q = Math.cos(turn)*wide/2
  shape(pen,color,[[x-c+p,y-s+q],[x+c+p,y+s+q],[x+c-p,y+s-q],[x-c-p,y-s-q]])
}
// Not quite straight along any side, as if cut by hand and turned by many thumbs.
function rim(w, h, luck, rough) {
  const points = []
  const side = (x0,y0,x1,y1,n) => {
    for (let i = 0; i < n; i++) {
      const t = i/n
      const x = x0+(x1-x0)*t+(y1 !== y0 ? luck()*rough : 0)
      const y = y0+(y1-y0)*t+(x1 !== x0 ? luck()*rough : 0)
      points.push([x,y])
    }
  }
  side(rough,0,w-rough*2,0,7)
  side(w-rough,rough,w-rough,h-rough*2,9)
  side(w-rough,h-rough,rough,h-rough,7)
  side(0,h-rough,0,rough,9)
  return points
}

const tones = ['#f3e8cd','#f0e4c5','#f5ecd4','#eee1c0','#f2e7cb']
export function page(wide, tall) {
  const {made, pen, w, h} = canvas(wide,tall), luck = dice(990)
  shape(pen,'#f1e6c9',rim(w,h,luck,1.2))
  pen.globalCompositeOperation = 'source-atop'
  for (let i = 0; i < w*h/85; i++) dab(pen,tones[Math.floor(luck()*tones.length)],luck()*w,luck()*h,5+luck()*20,1.5+luck()*2.5,(luck()-.5)*.3)
  // Browned by the light from outside in, and grey where thumbs have been.
  for (let i = 0; i < w*h/50; i++) {
    const x = luck()*w, y = luck()*h, near = Math.min(x,w-x,y,h-y), much = Math.max(0,1-near/15)
    if (luck() < much*much) dab(pen,near < 3 ? '#d8c494' : luck() < .5 ? '#dfcd9f' : '#e6d6ad',x,y,5+luck()*12,1.5+luck()*2,(luck()-.5)*.3)
  }
  for (let i = 0; i < 9; i++) { const x = luck()*w, y = luck()*h; dab(pen,'#dcc797',x,y,1+luck()*2,1+luck()*2) }
  return made
}

/* ---- The map ---- */
// How much of the world it holds, in metres.
const west = -29, across = 52.8
const top = aspect => 3.4-across*aspect/2
/* Where a place is on it: how far across and down, from 0 to 1. */
export function onMap(x, z, aspect) {
  return {u:(x-west)/across, v:(z-top(aspect))/across/aspect}
}
const wash = {sea:['#7fb0ae','#8dbab3','#77a7a9'], shallow:['#a5cbbd','#b3d3c1','#9cc4ba'], sand:['#ecd6a3','#e6cd96','#f0ddb0'], water:['#8db7bd','#9cc2c3','#83adb7'], trail:['#e0c691','#d9bd86','#e6cf9d'],
  earth:['#c49a6c','#b98d60','#cda678'], low:['#c3cb84','#b7c277','#ccd290'], mid:['#b3bf72','#a7b567','#bdc77d'], high:['#a2b065','#97a65b','#acb970']}
function ground(x, z) {
  const out = offshore(x,z)
  if (out > 0) return out > 1.6 ? 'sea' : 'shallow'
  if (bank(x,z) < 0) return 'water'
  if (sand(x,z) > .5) return 'sand'
  if (pools.some(pool => Math.hypot((x-pool.x)/pool.rx,(z-pool.z)/pool.rz) < 1)) return 'water'
  if (tilled(x,z) > .4) return 'earth'
  if (Math.abs(x-path(z)) < .62) return 'trail'
  const y = height(x,z)
  return y > 2.6 ? 'high' : y > .7 ? 'mid' : 'low'
}
export function map(wide, tall) {
  const {made, pen, w, h} = canvas(wide,tall), luck = dice(7)
  const scale = w/across, north = top(h/w), at = (x,z) => [(x-west)*scale,(z-north)*scale]
  const brush = Math.max(.5,Math.min(1,scale/7))
  // The paint has no straight edge.
  const inside = (px, py) => Math.min(px,w-px,py,h-py)-6 > 3*Math.sin(px*.11+py*.07)+2*Math.sin(py*.23-px*.17)
  for (let y = 0; y < h+3; y += 3*brush) for (let x = 0; x < w+4; x += 4*brush) {
    const px = x+luck()*4*brush, py = y+luck()*3*brush
    if (!inside(px,py)) continue
    const kind = ground(west+px/scale,north+py/scale), list = wash[kind]
    const grassy = ['low','mid','high'].includes(kind)
    const tone = list[Math.floor(luck()*list.length)]
    const long = kind === 'water' ? 6 : 9+luck()*6
    const turn = grassy ? -.5+luck()*.5 : (luck()-.5)*.16
    dab(pen,tone,px,py,long*brush,3.6*brush,turn)
  }
  // Where the waves turn back.
  for (let py = 0; py < h; py += 2) for (const out of [.1,1.7]) {
    const z = north+py/scale
    for (let x = west; x < west+14; x += .2) {
      const px = (x-west)*scale
      if (Math.abs(offshore(x,z)-out) < .11 && luck() < .8 && inside(px,py)) dab(pen,'#eef0dd',px,py,2.5,1.4,1.3)
    }
  }
  const dot = (x, z, r, lit, dark, sides) => {
    const turn = luck()*6, [px,py] = at(x,z), R = r*scale
    const ring = Array.from({length:sides},(_,i) => {
      const angle = turn+i/sides*6.283
      return [px+Math.cos(angle)*R*(.85+.3*luck()),py+Math.sin(angle)*R*(.75+.25*luck())]
    })
    if (!inside(px,py)) return
    shape(pen,dark,ring.map(([a,b]) => [a+.8,b+1.5]))
    shape(pen,dark,ring)
    shape(pen,lit,ring.map(([a,b]) => [px+(a-px)*.8-R*.12,py+(b-py)*.72-R*.2]))
  }
  for (const {x,z,r} of boulders) if (r > .36) dot(x,z,Math.max(.32,r*.9),'#aba4a2','#85808a',5)
  for (const {x,z,r} of steps) dot(x,z,r,'#cfc6b4','#8f8c8c',6)
  for (const {x,z} of burrows) dot(x,z,.42,'#6b4c39','#4d382f',6)
  // The fence, a post at a time.
  posts.forEach((from, i) => {
    const to = posts[(i+1)%posts.length], [ax,ay] = at(from.x,from.z), [bx,by] = at(to.x,to.z)
    if (!from.open) dab(pen,'#857b80',(ax+bx)/2,(ay+by)/2,Math.hypot(bx-ax,by-ay),1.2,Math.atan2(by-ay,bx-ax))
    dab(pen,'#6b6270',ax,ay-1,2,4)
  })
  // Flowers are only specks from up here.
  for (let i = 0; i < 150; i++) {
    const x = west+luck()*across, z = north+luck()*h/scale
    if (Math.sin(x*.7+z*.3)+Math.sin(z*.9-x*.4) < .5 || !['low','mid','high'].includes(ground(x,z)) || Math.hypot(x-7.3,z+.6) < 4) continue
    const [px,py] = at(x,z)
    if (inside(px,py)) dab(pen,['#de7a62','#f4ead0','#e9a23f'][Math.floor((x+30)/5+z/9)%3],px,py,2,2)
  }
  // The hibiscus.
  for (let i = 0; i < 9; i++) {
    const a = i*2.4, d = .24*Math.sqrt(i)*1.5
    dot(-14.4+Math.cos(a)*d,5.2+Math.sin(a)*d,.52,'#7d9a55','#58793f',5)
  }
  for (let i = 0; i < 5; i++) dot(-14.4+Math.cos(i*2.1+1)*.8,5.2+Math.sin(i*2.1+1)*.65,.2,'#e8836d','#c5584a',5)
  // The oak, all of it, from its shadow up.
  if (inside(...at(7.3,-.6))) {
    const [ox,oy] = at(7.3,-.6)
    pen.globalAlpha = .35
    shape(pen,'#5f6b3c',Array.from({length:9},(_,i) => [ox+3+Math.cos(i*.7)*scale*3.1,oy+6+Math.sin(i*.7)*scale*2.5]))
    pen.globalAlpha = 1
    for (let i = 0; i < 26; i++) {
      const a = i*2.4, d = .5*Math.sqrt(i)
      const lit = ['#eb9a3c','#e07f35','#f0b04c'][i%3], dark = ['#b95a2c','#a94a2a'][i%2]
      dot(7.3+Math.cos(a)*d,-.9+Math.sin(a)*d*.85,.95-.012*i,lit,dark,6)
    }
  }
  // The boat on the beach.
  const [bx,by] = at(-17.4,10.4)
  const boat = (color, points) => shape(pen,color,points.map(([x,y]) => [bx+x*brush,by+y*brush]))
  if (inside(bx,by)) { boat('#6d5145',[[-9,0],[-5,-3.5],[6,-3],[10,1],[4,4],[-6,3.5]]); boat('#a07a5c',[[-6,0],[-3,-1.8],[5,-1.5],[7,.8],[3,2],[-4,2]]) }
  return made
}
