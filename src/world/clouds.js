import * as THREE from 'three'

/*
 * Two sheets of painted cloud, made once. `heaps` is how fair-weather cloud looks from the
 * side: round tops piled on a flat base, eight of them, each in a square of its own. `bellies` is what hangs overhead, from below.
 * Both keep round lumps and not a noise, so that a cloud has a lit side and a shaded one.
 * r is how deep inside a cloud a place is, .5 being its edge: whoever draws it can let the
 * cloud swell or shrink by moving that line. g and b are which way the lump faces.
 */
const clamp = (v, a = 0, b = 1) => Math.max(a,Math.min(b,v))

function dice(seed) {
  return () => (seed = seed*16807%2147483647)/2147483647
}

/* Every lump is x, y, r and how far forward it stands. `whole`, if there is one, says which
   way the cloud faces at a place if it were only one big lump, and how high up in it that is. */
function stamp(w, h, lumps, whole) {
  const depth = new Float32Array(w*h).fill(-999), inside = new Float32Array(w*h).fill(-1), ways = new Float32Array(w*h*2)
  for (const {x,y,r,z} of lumps) {
    const reach = r+2
    for (let j = Math.floor(y-reach); j <= y+reach; j++) {
      if (whole && (j < 0 || j >= h)) continue
      for (let i = Math.floor(x-reach); i <= x+reach; i++) {
        if (whole && (i < 0 || i >= w)) continue
        const dx = (i+.5-x)/r, dy = (j+.5-y)/r, d = Math.hypot(dx,dy)
        if (d > 1+2/r) continue
        const at = ((j%h+h)%h)*w+(i%w+w)%w
        if (1-d > inside[at]) inside[at] = 1-d
        const front = d < 1 ? z+r*Math.sqrt(1-d*d) : z-r*(d-1)*3-99
        if (front > depth[at]) {
          const far = Math.max(1,d*d*1.4)
          depth[at] = front
          ways[at*2] = dx/far
          ways[at*2+1] = dy/far
        }
      }
    }
  }
  // Under the flat base it goes on as if it were cloud, or the base would count as an edge.
  if (whole) for (let j = 0; j < base*h; j++) for (let i = 0; i < w; i++) inside[j*w+i] = inside[Math.ceil(base*h)*w+i]
  // How far in from its edge a place is, all lumps taken together: shrinking by that keeps
  // a cloud in one piece, and shrinking lump by lump would leave it a heap of bubbles.
  const deep = edges(inside,w,h,!whole), data = new Uint8Array(w*h*4)
  for (let i = 0; i < w*h; i++) {
    let x = ways[i*2], y = ways[i*2+1], up = 0
    if (whole) {
      const [bx,by,high] = whole(i%w+.5,Math.floor(i/w)+.5)
      x = x*.55+bx*.6
      y = y*.55+by*.6
      up = high
    }
    data[i*4] = clamp(.5+deep[i]/w*2.6+Math.max(0,inside[i])*.05)*255
    data[i*4+1] = clamp(.5+.5*x)*255
    data[i*4+2] = clamp(.5+.5*y)*255
    data[i*4+3] = clamp(up)*255
  }
  return data
}

/* Going over it there and back, passing on how far the nearest edge is. */
function edges(inside, w, h, wraps) {
  const away = new Float32Array(w*h).fill(99)
  const row = j => wraps ? (j+h)%h : clamp(j,0,h-1)
  for (let turn = 0; turn < (wraps ? 4 : 2); turn++) {
    const back = turn%2, step = back ? 1 : -1
    for (let n = 0; n < h; n++) {
      const j = back ? h-1-n : n, own = j*w, last = row(j+step)*w
      for (let m = -2; m < w; m++) {
        const i = ((back ? w-1-m : m)+w)%w, at = own+i, l = (i+w+step)%w, r = (i+w-step)%w
        const beside = own+l, under = last+i
        if (inside[at] > 0 !== inside[beside] > 0 || inside[at] > 0 !== inside[under] > 0) away[at] = Math.min(away[at],.5)
        away[at] = Math.min(away[at],away[beside]+1,away[under]+1,away[last+l]+1.414,away[last+r]+1.414)
      }
    }
  }
  return away.map((d,i) => inside[i] > 0 ? d : -d)
}

function sheet(data, w, h) {
  const map = new THREE.DataTexture(data,w,h)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

// Where the flat bases are, up from the bottom of the sheet.
export const base = .1
// How high each bank has its base, how many squares of the sheet go round it, how small they
// are drawn, and how soon it fills up. The nearest come first.
export const banks = [[.44,9,.1,.12],[.27,11,.4,0],[.2,17,.9,-.05],[.125,19,1.1,.08],[.085,25,1.5,0],[.052,26,1.7,0],[.024,31,2,.02]]

function heaps() {
  const size = 256, random = dice(77), w = size*4, h = size*2, data = new Uint8Array(w*h*4)
  const between = (a, b) => a+random()*(b-a)
  // [width, height, where it is highest, a second top], in squares. Towers, loaves and scraps.
  const shapes = [[.94,.42,-.3,.4],[.92,.62,.16,-.5],[.96,.27,.35,-.4],[.76,.5,-.15,.6],[.96,.34,-.5,.35],[.7,.22,.1,-.6],[.94,.5,.4,-.3],[.5,.2,-.2,.5]]
  const map = sheet(data,w,h)
  // One at a time, so that nobody has to wait for all eight.
  const paint = n => {
    const [wide,tall,lean,second] = shapes[n]
    const lumps = []
    const crown = s => Math.max(.12,(1-Math.abs(s)**4)*(.5+.5*Math.max(Math.exp(-(((s-lean)/.42)**2)),.8*Math.exp(-(((s-second)/.3)**2)))))
    const body = Math.round(12+26*wide), under = Math.round(4+8*wide)
    for (let i = 0; i < body+under; i++) {
      // First a row of broad ones for it to stand on, and then the pile.
      const low = i < under, s = ((low ? i : i-under)+between(.1,.9))/(low ? under : body)*2-1
      const k = low ? .1 : random()**.4, up = crown(s)*tall*k
      const r = Math.min(tall*.5,.07+.13*tall+.05*wide)*between(.75,1.3)*(1-.3*k)*(.75+.25*(1-s*s))
      const x = .5+s*(wide*.5-r), y = base+(low ? r*.35 : Math.max(r*.3,up-r*.6)), z = (1-k)*tall*.42+between(0,.02)
      lumps.push({x:x*size,y:y*size,r:r*size,z:z*size})
      // Smaller ones sit along the back of the high ones, as on a cauliflower.
      if (k > .55) for (let c = 0; c < 4; c++) {
        const a = between(.1,3.04), q = r*between(.3,.52)
        lumps.push({x:(x+Math.cos(a)*r*.8)*size,y:(y+Math.sin(a)*r*.8)*size,r:q*size,z:z*size})
      }
    }
    const one = stamp(size,size,lumps,(x,y) => {
      const s = (x/size-.5)/(wide*.5), v = (y/size-base)/tall
      return [clamp(s,-1,1)*.9,clamp(v*1.5-.55,-1,1),v]
    })
    const from = Math.floor(n/4)*size*w+n%4*size
    for (let j = 0; j < size; j++) data.set(one.subarray(j*size*4,(j+1)*size*4),(from+j*w)*4)
    if (n+1 < shapes.length) setTimeout(paint,0,n+1)
    else map.needsUpdate = true
  }
  paint(0)
  return {data,w,h,map}
}

function bellies() {
  const w = 256, h = 256, random = dice(311), lumps = [], high = new Float32Array(w*h)
  const between = (a, b) => a+random()*(b-a)
  for (let c = 0; c < 15; c++) {
    const mx = random()*w, my = random()*h, size = between(13,34), turn = random()*3.14
    for (let i = 0; i < 6+size*.5; i++) {
      const a = random()*6.283, k = Math.sqrt(random()), px = Math.cos(a)*k*size*1.5, py = Math.sin(a)*k*size*.8, r = size*between(.24,.5)*(1.1-.5*k)
      lumps.push({x:mx+px*Math.cos(turn)-py*Math.sin(turn),y:my+px*Math.sin(turn)+py*Math.cos(turn),r,z:between(0,8)})
    }
  }
  // High thin cloud is combed out by the wind into tufts of hair that all bend the same way.
  for (let tuft = 0; tuft < 13; tuft++) {
    const mx = random()*w, my = (tuft+between(.2,.8))/13*h, long = between(34,96), slant = between(-.16,.1), bend = between(.0025,.0075), many = 7+Math.floor(random()*9)
    for (let i = 0; i < many; i++) {
      const own = long*between(.45,1), wide = between(.6,2), strong = between(.35,.95)
      let x = mx+between(-13,13), y = my+(i/many-.5)*between(12,17), turn = slant+between(-.05,.05)
      for (let s = 0; s < own; s += .7) {
        const k = s/own, r = wide*Math.min(1,k*7+.2)*(1-k)**.6, dark = strong*(1-k)**.8
        for (let j = Math.floor(y-r-1); j <= y+r+1; j++) {
          const at = ((j%h+h)%h)*w+(Math.floor(x)%w+w)%w
          high[at] = Math.max(high[at],dark*clamp(r+.7-Math.abs(j+.5-y)))
        }
        x += Math.cos(turn)*.7
        y += Math.sin(turn)*.7
        turn += bend*.7*(1+k*2)
      }
    }
  }
  const data = stamp(w,h,lumps)
  for (let i = 0; i < w*h; i++) data[i*4+3] = high[i]*255
  return {data,w,h,map:sheet(data,w,h)}
}

/*
 * The underside of rain cloud, dark where it is light on the sheet: billows that hang over
 * one another. Each is cut off sharply in front, where it is lowest, and goes up and away
 * into nothing behind. Large ones in r, and small ones in g.
 */
function billows() {
  const w = 256, h = 256, random = dice(58), data = new Uint8Array(w*h*4).fill(90)
  const between = (a, b) => a+random()*(b-a)
  for (const [channel,rows,across] of [[0,7,5],[1,15,11]]) {
    const all = [], tall = h/rows
    for (let row = 0; row < rows; row++) for (let i = 0; i < across; i++) {
      const r = tall*between(.62,1.25)
      all.push({x:(i+row%2*.5+between(-.35,.35))*w/across,y:(row+between(-.35,.35))*tall,r,wide:r*between(1.1,1.7),turn:random()*6.28,dark:between(150,250)})
    }
    // Round the sheet once more at either end, so that it tiles.
    const line = [-h,0,h].flatMap(on => all.map(one => ({...one,y:one.y+on}))).sort((a, b) => b.y-a.y)
    for (const {x,y,r,wide,turn,dark} of line) for (let j = Math.max(0,Math.floor(y-r)); j < Math.min(h,y+r*1.2); j++) for (let i = Math.floor(x-wide*1.1); i < x+wide*1.1; i++) {
      const u = (i-x)/wide, v = (j-y)/r, far = Math.sqrt(u*u+v*v)
      if (far > 1.08 || v < -.95) continue
      const bump = .1*Math.abs(Math.sin(u*4.3+turn))+.05*Math.abs(Math.sin(u*9+turn*2))
      const in_ = clamp((1.08-bump-far)*r*.7)*clamp((v+.95)/1.1)
      if (in_ <= 0) continue
      const at = (j*w+(i%w+w)%w)*4+channel, belly = clamp((v+.75)/1.35)
      data[at] += (40+(dark-40)*belly*belly*(3-2*belly)-data[at])*in_
    }
  }
  return {data,w,h,map:sheet(data,w,h)}
}

export const painted = () => ({heaps:heaps(),bellies:bellies(),billows:billows()})

/* What the graphics card would find there, for whoever has to know it as well. */
export function lookUp({data,w,h,width = w,height = h}, u, v) {
  const x = (u-Math.floor(u))*width-.5, y = (v-Math.floor(v))*height-.5, i = Math.floor(x), j = Math.floor(y), s = x-i, t = y-j
  const at = (a, b) => data[((b+height)%height*width+(a+width)%width)*4]/255
  return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
}
