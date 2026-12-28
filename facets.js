import * as THREE from 'three'

/*
 * Small faceted shapes for animals, made from rings of points: a body is a few
 * rings along its spine, a wing a few ribs along its arm. Every facet gets one
 * flat colour from `paint(ring, side, middle, facing)`.
 */
const tint = new THREE.Color()
export function skin(rings, paint) {
  const faces = [], count = rings[0].length
  const same = (a, b) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]) < 1e-5
  const face = (a, b, c, i, j) => { if (!same(a,b) && !same(b,c) && !same(c,a)) faces.push([a,b,c,i,j]) }
  for (let i = 0; i < rings.length-1; i++) for (let j = 0; j < count; j++) {
    const k = (j+1)%count, p = rings[i], q = rings[i+1]
    face(p[j],p[k],q[j],i,j)
    face(p[k],q[k],q[j],i,j)
  }
  const last = rings.length-1
  for (let j = 1; j < count-1; j++) {
    face(rings[0][0],rings[0][j+1],rings[0][j],0,j)
    face(rings[last][0],rings[last][j],rings[last][j+1],last-1,j)
  }
  return solid(faces,paint)
}
/* A ring round the z axis at `z`, w wide and h high to each side. `low` is how
   far down it goes, if that is not as far as up. */
export const hoop = (sides, z, y, w, h, low = h, x = 0) => Array.from({length:sides}, (_, j) => {
  const a = (j+.5)/sides*2*Math.PI, c = Math.cos(a)
  return [x+Math.sin(a)*w,y+c*(c > 0 ? h : low),z]
})
export const mirrored = rings => rings.map(ring => ring.map(([x,y,z]) => [-x,y,z]))

export function solid(faces, paint) {
  // Turned right side out if it was put together inside out.
  let volume = 0
  for (const [a,b,c] of faces) volume += a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])
  const position = [], color = [], u = new THREE.Vector3(), v = new THREE.Vector3(), middle = new THREE.Vector3()
  for (const [a,b,c,i,j] of faces) {
    const [p,q,r] = volume < 0 ? [a,c,b] : [a,b,c]
    middle.set((p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3,(p[2]+q[2]+r[2])/3)
    u.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).cross(v.set(r[0]-p[0],r[1]-p[1],r[2]-p[2])).normalize()
    tint.set(typeof paint === 'function' ? paint(i,j,middle,u) : paint)
    for (const at of [p,q,r]) { position.push(...at); color.push(tint.r,tint.g,tint.b) }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  return geometry
}
/* A tapering stick up the y axis; with no far end it runs to a point. */
export const stick = (length, near, far = 0, color = '#ffffff', sides = 3) => {
  const ring = (y, r) => Array.from({length:sides}, (_, j) => [Math.sin(j/sides*2*Math.PI)*r,y,Math.cos(j/sides*2*Math.PI)*r])
  return skin([ring(0,near),ring(length,far)],color)
}

const up = new THREE.Vector3(0,1,0), way = new THREE.Vector3()
/* Lays a stick from one point toward another. */
export function aim(node, ax, ay, az, bx, by, bz) {
  node.position.set(ax,ay,az)
  way.set(bx-ax,by-ay,bz-az)
  const long = way.length()
  if (long > 1e-6) node.quaternion.setFromUnitVectors(up,way.divideScalar(long))
}
const bent = new THREE.Vector3()
/* Two sticks of lengths a and b from a hip to a foot, the joint pushed out
   toward (px,py,pz). */
export function limb(upper, lower, a, b, hx, hy, hz, fx, fy, fz, px, py, pz) {
  let dx = fx-hx, dy = fy-hy, dz = fz-hz
  const reach = Math.hypot(dx,dy,dz) || 1e-6, d = Math.min(a+b-1e-4,Math.max(Math.abs(a-b)+1e-4,reach))
  dx /= reach; dy /= reach; dz /= reach
  const s = (a*a-b*b+d*d)/(2*d), out = Math.sqrt(Math.max(0,a*a-s*s))
  const along = px*dx+py*dy+pz*dz
  bent.set(px-dx*along,py-dy*along,pz-dz*along).normalize()
  const kx = hx+dx*s+bent.x*out, ky = hy+dy*s+bent.y*out, kz = hz+dz*s+bent.z*out
  aim(upper,hx,hy,hz,kx,ky,kz)
  aim(lower,kx,ky,kz,hx+dx*d,hy+dy*d,hz+dz*d)
}

/*
 * Feet that stay where they are put. A group of feet lets go together, when
 * the body has moved far enough from where they stand, and only while every
 * other foot is down. `home(foot, out)` says where a foot belongs just now.
 */
export const foothold = group => ({group, x:0, z:0, up:0, t:1, fx:0, fz:0, tx:0, tz:0, landed:false})
const spot = new THREE.Vector3()
export function tread(gait, feet, home, vx, vz, dt, slack, quick, lift) {
  const pace = Math.hypot(vx,vz)
  let down = true, next = -1, far = 0
  for (const foot of feet) {
    foot.landed = false
    if (foot.t >= 1) continue
    foot.t = Math.min(1,foot.t+dt/gait.span)
    // Until late in the step it can still change its mind about where to land.
    if (foot.t < .7) {
      home(foot,spot)
      const ahead = (1-foot.t)*gait.span+(pace > .02 ? slack*.85/pace : 0)
      foot.tx = spot.x+vx*ahead; foot.tz = spot.z+vz*ahead
    }
    const t = foot.t, k = t*t*(3-2*t)
    foot.x = foot.fx+(foot.tx-foot.fx)*k; foot.z = foot.fz+(foot.tz-foot.fz)*k
    foot.up = Math.sin(Math.PI*t)*lift
    if (t < 1) down = false
    else { foot.up = 0; foot.landed = true }
  }
  if (!down) return false
  for (const foot of feet) {
    home(foot,spot)
    // Never the same ones twice while the others are waiting.
    const off = Math.hypot(foot.x-spot.x,foot.z-spot.z)*(foot.group === gait.last ? .55 : 1)
    if (off > far) { far = off; next = foot.group }
  }
  if (far < slack*(pace > .02 ? .8 : .45)) return false
  gait.last = next
  gait.span = Math.min(quick,Math.max(.05,slack*1.5/Math.max(.01,pace)))
  for (const foot of feet) if (foot.group === next) { foot.fx = foot.tx = foot.x; foot.fz = foot.tz = foot.z; foot.t = 0 }
  return true
}

export const ease = (rate, dt) => 1-Math.exp(-rate*dt)
export const between = (a, b) => a+Math.random()*(b-a)
export const turned = a => { a = (a+Math.PI)%(2*Math.PI); return a < 0 ? a+Math.PI : a-Math.PI }
/* One of {name:weight}, but not the same thing twice running. */
export function pick(weights, last) {
  let total = 0
  for (const name in weights) if (name !== last) total += Math.max(0,weights[name])
  let at = Math.random()*total
  for (const name in weights) if (name !== last && weights[name] > 0 && (at -= weights[name]) <= 0) return name
  return last
}
