import * as THREE from 'three'
import { diceOf } from '../random.js'
import { bounds, cairn, clearing, height, verge } from '../world/terrain.js'
import { roomAt } from '../world/solids.js'
import { burrows, within } from './plot.js'

const known = new Map()
// Mixing is done in linear light, so colours are looked up once and kept.
const tone = name => {
  if (typeof name !== 'string') return name
  if (!known.has(name)) known.set(name,new THREE.Color(name).toArray())
  return known.get(name)
}
export const mix = (a, b, t) => {
  a = tone(a)
  b = tone(b)
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}
const add = (a, b, k = 1) => [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
export const unit = v => { const l = Math.hypot(v[0],v[1],v[2]) || 1; return [v[0]/l,v[1]/l,v[2]/l] }
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]

// To the right on screen. The view never turns, so a stem can be a flat strip
// that faces it.
const right = [.949,0,-.316]
// Leaves are lit as if they lay open to the sky, like the grass.
const open = unit([.1,.9,.35])
const none = [0,0,0]

/*
 * Makes a plant twice with the same throws of the dice: once to be seen from above, and once, in
 * its userData.fine, for whoever stands beside it. A builder is told so by a last argument.
 */
let round = false
export const twice = span => (make, ...how) => {
  const thrown = [], plain = make((a, b) => { const v = span(a,b); thrown.push(v); return v },...how)
  let next = 0
  round = true
  plain.userData.fine = make(() => thrown[next++%thrown.length],...how,true)
  round = false
  return plain
}
// More points along the same line, so that it bends instead of being bent.
const eased = points => points.flatMap((p,i) => {
  const q = points[i+1]
  if (!q) return [p]
  const o = points[i-1] ?? add(add(p,p),q,-1), r = points[i+2] ?? add(add(q,q),p,-1)
  return [p,[0,1,2].map(k => (9*(p[k]+q[k])-o[k]-r[k])/16)]
})

/* Draws one plant out of a few flat shapes, standing on y = 0. */
export function sprig() {
  const position = [], normal = [], color = [], shut = [], thin = [], index = []
  const api = {
    // How much light comes through what is drawn next.
    thin:1,
    put(p, c, n = open, closed) {
      position.push(p[0],p[1],p[2]); normal.push(n[0],n[1],n[2]); color.push(...tone(c)); thin.push(api.thin)
      const s = closed ? add(closed,p,-1) : none
      shut.push(s[0],s[1],s[2])
      return position.length/3-1
    },
    face(a, b, c) { index.push(a,b,c) },
    /* Faces between rows of points. Each row closes on itself, unless it is `open`. */
    skin(rows, open = false) {
      for (let j = 0; j+1 < rows.length; j++) for (let k = 0, n = rows[j].length; k < (open ? n-1 : n); k++) {
        const a = rows[j], b = rows[j+1], l = (k+1)%n
        index.push(a[k],a[l],b[k],a[l],b[l],b[k])
      }
    },
    /* A strip along some points, tapering from `wide` to `end`. */
    strip(points, wide, from, to = from, {end = 0, across = right, n = open, belly = 0, flat = false} = {}, crossing = false) {
      if (round && !crossing) {
        // From beside it a flat strip would be gone, so it has another one through it.
        points = eased(points)
        if (!flat) {
          const along = add(points[points.length-1],points[0],-1), other = unit(cross(unit(along),across))
          api.strip(points,wide*.8,mix(from,[0,0,0],.14),mix(to,[0,0,0],.1),{end:end*.8,across:other,n,belly},true)
        }
      }
      let a, b
      points.forEach((p,i) => {
        const t = i/(points.length-1), w = (wide+(end-wide)*t*t)*(1-belly*(1-t)*(1-t)), c = mix(from,to,t)
        if (w < .001) { index.push(a,b,api.put(p,c,n)); return }
        const l = api.put(add(p,across,-w/2),c,n), r = api.put(add(p,across,w/2),c,n)
        if (i) index.push(a,b,l,b,r,l)
        a = l; b = r
      })
    },
    stem(points, wide, from, to) { api.strip(points,wide,from,to,{end:wide*.7}) },
    /* A blade that rises and arches over. A `droop` above .5 brings the tip
       back down. */
    blade(x, z, turn, tall, out, wide, from, to, {joints = 2, droop = .15, y = 0, belly = 0} = {}) {
      const dx = Math.cos(turn), dz = Math.sin(turn), points = []
      const crest = droop > .5 ? 1/(4*droop) : 1-droop
      for (let i = 0; i <= joints; i++) {
        const t = i/joints
        points.push([x+dx*out*t*t,y+tall*(t-droop*t*t)/crest,z+dz*out*t*t])
      }
      // Seen edge-on it would vanish, so it is turned part way to the view.
      const facing = dx*right[2]-dz*right[0] > 0 ? 1 : -1
      api.strip(points,wide,from,to,{belly,across:unit(add([-dz*facing,0,dx*facing],right,.8)),n:unit([dx*.35,.9,dz*.35+.2])})
    },
    /* A pointed leaf from p along v, widest at `at`. */
    leaf(p, v, wide, from, to = from, {lift = 0, at = .42} = {}) {
      const long = Math.hypot(v[0],v[1],v[2]) || 1
      const side = unit(cross(v,Math.abs(v[1]) > .9*long ? [.3,0,1] : [0,1,0]))
      const m = add(p,v,at), up = unit(add([0,1,0],v,.25/long)), c = mix(from,to,.5)
      m[1] += lift
      const a = api.put(p,from,up), l = api.put(add(m,side,-wide/2),c,up), r = api.put(add(m,side,wide/2),c,up), b = api.put(add(p,v),to,up)
      index.push(a,l,r,l,b,r)
    },
    /* A flat flower: petals round a middle, facing n. `notch` is how far in the
       gaps between them reach. Those with `shuts` close at night. */
    bloom(p, r, petals, notch, outer, inner, n, {cup = 0, turn = 0, shuts = false} = {}) {
      n = unit(n)
      const u = unit(cross(n,[.2,.1,1])), w = cross(n,u), hub = api.put(p,inner,n), ring = []
      for (let i = 0; i < petals*2; i++) {
        const a = turn+i/petals*Math.PI, far = r*(i%2 ? notch : 1)
        const out = [u[0]*Math.cos(a)+w[0]*Math.sin(a),u[1]*Math.cos(a)+w[1]*Math.sin(a),u[2]*Math.cos(a)+w[2]*Math.sin(a)]
        ring.push(api.put(add(add(p,out,far),n,cup*far),i%2 ? mix(inner,outer,.6) : outer,n,shuts && add(add(p,out,far*.24),n,far*.92)))
      }
      ring.forEach((v,i) => index.push(hub,v,ring[(i+1)%ring.length]))
    },
    /* A small solid head of blossom, like the ones in the meadow. */
    puff(p, r, light, shade, {flat = .75, turn = 0, sides = 5} = {}) {
      const was = api.thin
      api.thin = 0
      api.turned([p[0],p[1]-r*flat*.8,p[2]],[[0,r*.35],[r*flat*.75,r],[r*flat*1.45,r*.66],[r*flat*1.75,0]],sides,[shade,mix(shade,light,.75),light,light],{turn})
      api.thin = was
    },
    /* The rest is for looking at from up close. A stem that is round. */
    pipe(points, from, to, low, high, sides = 5) {
      api.skin(points.map((p,i) => {
        const t = i/(points.length-1), r = from+(to-from)*t, next = points[Math.min(i+1,points.length-1)], last = points[Math.max(0,i-1)]
        const along = unit(add(next,last,-1)), u = unit(cross(along,[.3,.1,1])), w = cross(along,u), c = mix(low,high,t)
        return Array.from({length:sides}, (_,k) => {
          const a = k/sides*2*Math.PI, n = add(add(none,u,Math.cos(a)),w,Math.sin(a))
          return api.put(add(p,n,r),mix(c,[c[0]*.7,c[1]*.75,c[2]*.7],k%2),unit(add(n,[0,1,0],.5)))
        })
      }))
    },
    /* A leaf with a rib, folded a little along it, with a toothed edge if `teeth` is more than 0. */
    folded(p, v, wide, from, to, {lift = 0, rows = 5, teeth = 0, fold = .3, at = .42, droop = 0} = {}) {
      const long = Math.hypot(v[0],v[1],v[2]) || 1
      const side = unit(cross(v,Math.abs(v[1]) > .9*long ? [.3,0,1] : [0,1,0]))
      const up = unit(cross(side,v))
      if (up[1] < 0) for (let k = 0; k < 3; k++) up[k] *= -1
      let was
      for (let i = 0; i <= rows; i++) {
        const t = i/rows, m = add(p,v,t), bell = Math.sin(Math.PI*Math.pow(t,Math.log(.5)/Math.log(at)))
        m[1] += lift*bell-droop*long*t*t
        let full = 0
        if (i === 0) full = .12
        else if (i < rows) full = Math.max(.16,bell)*(1+teeth*(i%2 ? 1 : -1))
        const half = wide/2*full
        const c = mix(from,to,t), rib = mix(c,[1,1,.7],.12)
        const row = [-1,1].map(k => {
          const n = unit(add(add([0,.8,.15],up,.6),side,-k*.55)), edge = add(add(m,side,k*half),up,half*fold)
          return [api.put(m,rib,n),api.put(edge,mix(c,[0,.05,.01],k > 0 ? .1 : 0),n)]
        })
        if (was) for (const k of [0,1]) index.push(was[k][0],was[k][1],row[k][0],was[k][1],row[k][1],row[k][0])
        was = row
      }
    },
    /* The smallest of flowers: petals broad at the end, with gaps between them. */
    floret(p, r, petals, outer, inner, n, turn = 0) {
      n = unit(n)
      const u = unit(cross(n,[.2,.1,1])), w = cross(n,u), hub = api.put(p,inner,n)
      for (let i = 0; i < petals; i++) {
        const [a,b] = [-.4,.4].map(k => {
          const at = turn+(i+k)/petals*2*Math.PI, far = r*(1-.12*(i%2))
          return api.put(add(add(add(p,u,Math.cos(at)*far),w,Math.sin(at)*far),n,r*.22),outer,n)
        })
        index.push(hub,a,b)
      }
    },
    /* One petal out of a flat flower's middle at p, facing n: narrow at its foot, notched at its end. */
    petal(p, n, turn, near, far, wide, from, to, {cup = 0, droop = 0, notch = .1, shuts = false} = {}) {
      n = unit(n)
      const u = unit(cross(n,[.2,.1,1])), w = cross(n,u), c = Math.cos(turn), d = Math.sin(turn)
      const out = [0,1,2].map(k => u[k]*c+w[k]*d), across = cross(n,out)
      const at = (r, x, up = 0) => add(add(add(p,out,r),across,x),n,cup*r-droop*(r/far)**2*far+up)
      const put = (r, x, up, colour, tip) => api.put(at(r,x,up),colour,unit(add(n,across,tip)),shuts && add(add(add(p,out,r*.24),n,r*.92),across,x*.6))
      const mid = near+(far-near)*.6, half = mix(from,to,.55), groove = mix(half,from,.35)
      const a = put(near,-wide*.24,0,from,-.2), b = put(near,wide*.24,0,from,.2)
      const l = put(mid,-wide/2,.004,half,-.35), m = put(mid,0,-.004,groove,0), r = put(mid,wide/2,.004,half,.35)
      const x = put(far,-wide*.24,0,to,-.2), y = put(far*(1-notch),0,-.002,mix(to,from,.2),0), z = put(far,wide*.24,0,to,.2)
      index.push(a,l,m,a,m,b,b,m,r,l,x,m,x,y,m,m,y,z,m,z,r)
    },
    /* Something round, given as [height, radius] from the bottom up. */
    turned(p, profile, sides, colors, {turn = 0, lean = [0,0]} = {}) {
      if (round) sides = Math.max(sides,9)
      const rings = profile.map(([y,r],k) => {
        const c = Array.isArray(colors) && typeof colors[0] !== 'number' ? colors[Math.min(k,colors.length-1)] : colors
        const [y0,r0] = profile[Math.max(0,k-1)], [y1,r1] = profile[Math.min(profile.length-1,k+1)]
        const slope = r0-r1, rise = Math.max(.001,y1-y0), x = p[0]+lean[0]*y, z = p[2]+lean[1]*y
        if (r < .001) return [api.put([x,p[1]+y,z],c,[0,k ? 1 : -1,0])]
        return Array.from({length:sides}, (_,j) => {
          const a = turn+j/sides*2*Math.PI, dx = Math.cos(a), dz = Math.sin(a)
          return api.put([x+dx*r,p[1]+y,z+dz*r],c,unit([dx*rise,slope,dz*rise]))
        })
      })
      for (let k = 0; k+1 < rings.length; k++) for (let j = 0; j < sides; j++) {
        const a = rings[k], b = rings[k+1], i = (j+1)%sides
        if (b.length > 1) index.push(a[j%a.length],b[j],b[i])
        if (a.length > 1) index.push(a[j],b[i%b.length],a[i])
      }
    },
    /* Bends more the higher up, up to `flex` at the top. `tip` is where on it
       something could land. */
    done(flex = 1, tip) {
      let top = .001
      for (let i = 1; i < position.length; i += 3) top = Math.max(top,position[i])
      const shape = new THREE.BufferGeometry(), sway = []
      for (let i = 1; i < position.length; i += 3) sway.push(flex < 0 ? flex : flex*Math.max(0,position[i]/top))
      for (const [name,list,wide] of [['position',position,3],['normal',normal,3],['color',color,3],['shut',shut,3],['sway',sway,1],['thin',thin,1]]) {
        shape.setAttribute(name,new THREE.Float32BufferAttribute(list,wide))
      }
      shape.setIndex(index)
      if (tip) shape.userData.tip = [...tip,flex*tip[1]/top]
      return shape
    }
  }
  return api
}

/* A stone with a flat top, each side its own facet. */
export function slab(random, light, dark, flat = .3) {
  const s = sprig(), n = 6
  s.thin = 0
  const rim = Array.from({length:n}, (_,i) => {
    const a = (i+random()*.5)/n*2*Math.PI, r = .8+random()*.35
    return [Math.cos(a)*r,Math.sin(a)*r*.8]
  })
  const top = rim.map(([x,z]) => s.put([x*.78,flat*(.85+random()*.25),z*.78],light,[0,1,0]))
  for (let i = 2; i < n; i++) s.face(top[0],top[i],top[i-1])
  rim.forEach(([x,z],i) => {
    const [u,w] = rim[(i+1)%n], away = unit([x+u,.7,z+w])
    const a = s.put([x,-.2,z],dark,away), b = s.put([u,-.2,w],dark,away)
    const c = s.put([x*.78,flat*.95,z*.78],dark,away), d = s.put([u*.78,flat*.95,w*.78],dark,away)
    s.face(a,c,b); s.face(b,c,d)
  })
  return s.done(-1)
}

/*
 * Sets plants out in groups. The dice are always the same, so a place stays the
 * place you remember.
 */
export function planter(world, seed) {
  const random = diceOf(seed)
  const span = (a, b) => a+random()*(b-a)
  const pick = list => list[Math.floor(random()*list.length)]
  const dry = (x, z) => roomAt(world.obstacles,x,z,.06)
  // Kept free for feet, for what was here first, and for everyone's front door.
  const clear = (x, z) => verge(x,z) > .15 && Math.hypot(x-clearing.x,z-clearing.z) > 2.95 &&
    Math.hypot(x-cairn.x,z-cairn.z) > 1.6 && within(x,z) < -.35 && Math.hypot(x+14.4,z-5) > 2.5 &&
    burrows.every(b => Math.hypot(x-b.x,(z-b.z)*.8) > 1.5) && bounds(x,z) > 1 && dry(x,z)
  function set(shapes, x, z, {size = [.85,1.15], tall = [.92,1.1], spin = .5, tilt = .05, y, tip, facing = 0} = {}) {
    const shape = pick(shapes)
    return world.flora.add(shape,{
      x, z, y:y ?? height(x,z)-.02,
      size:span(...size), tall:span(...tall), spin:facing+span(-spin,spin), tilt:span(-tilt,tilt),
      tip:tip && shape.userData.tip
    })
  }
  return {
    random, span, dry, set,
    /* A drift: dense in the middle, ragged at the edge, longer than wide, the
       tallest where it is thickest. Gives back where each one went. */
    drift(shapes, x, z, count, long, wide, {turn = 0, gap = .3, fits = clear, size = [.85,1.15], ...how} = {}) {
      const taken = [], c = Math.cos(turn), s = Math.sin(turn), wanted = world.coarse ? Math.ceil(count*.5) : count
      for (let tries = 0; taken.length < wanted && tries < count*14; tries++) {
        const a = random()*2*Math.PI, r = random()**.7*(tries%7 ? 1 : 1.35), u = Math.cos(a)*r*long, v = Math.sin(a)*r*wide
        const px = x+u*c-v*s, pz = z+u*s+v*c, k = 1.06-.16*r
        if (taken.some(one => Math.hypot(one.x-px,one.z-pz) < gap) || !fits(px,pz)) continue
        taken.push({x:px,z:pz,stalk:set(shapes,px,pz,{...how,size:[size[0]*k,size[1]*k]})})
      }
      return taken
    }
  }
}
