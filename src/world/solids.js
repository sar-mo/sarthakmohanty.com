import * as THREE from 'three'
import { bounds, steps } from './terrain.js'

/*
 * Whatever nobody walks through. Each has a `center`, a `radius` that all of it is within, and
 * gap(): how far outside it a spot is, and with a `normal`, which way is out. That is its real size.
 * Whoever asks knows how big he is himself. `crest` is how high up it ends, for a head that could go
 * by above it, and `berth` how far his head keeps from it, where that is not as usual. bumped()
 * is for one that does something when he runs into it, and says whether everybody has heard it by
 * then. One that he can shove() gives way instead. Small ones go under what is `open`, like a fence.
 * Whoever makes one adds it to the list at once, and whoever asks goes by the list as it is then.
 */
/* Is there room for something this big? */
export const roomAt = (solids, x, z, size = 0) => solids.every(thing => thing.gap(x,z) > size)

// Half the width of the body. The feet look after themselves.
export const hull = .8

/* Something round to walk around. */
export const post = (center, radius, crest) => ({center, radius, crest, gap(x, z, normal) {
  const dx = x-center.x, dz = z-center.z, d = Math.hypot(dx,dz) || .001
  normal?.set(dx/d,0,dz/d)
  return d-radius
}})

/* Something straight, from one place to another. */
export const wall = (a, b, radius, crest) => {
  const ex = b.x-a.x, ez = b.z-a.z, l = ex*ex+ez*ez
  return {center:new THREE.Vector3((a.x+b.x)/2,a.y,(a.z+b.z)/2), radius:radius+Math.sqrt(l)/2, crest, gap(x, z, normal) {
    const t = Math.max(0,Math.min(1,((x-a.x)*ex+(z-a.z)*ez)/l)), dx = x-a.x-ex*t, dz = z-a.z-ez*t, d = Math.hypot(dx,dz) || .001
    normal?.set(dx/d,0,dz/d)
    return d-radius
  }}
}

/* Something long up in the air: only a head at that height, `y`, meets it. */
export const bough = (from, to, radius) => {
  const along = to.clone().sub(from), center = from.clone().addScaledVector(along,.5), long = along.lengthSq() || 1
  return {center, gap(x, z, normal, y) {
    const t = THREE.MathUtils.clamp(((x-from.x)*along.x+(y-from.y)*along.y+(z-from.z)*along.z)/long,0,1)
    const dx = x-from.x-along.x*t, dz = z-from.z-along.z*t, d = Math.hypot(dx,dz) || .001
    normal?.set(dx/d,0,dz/d)
    return Math.hypot(d,y-from.y-along.y*t)-radius
  }}
}

// The outline of a rock seen from above, as a counterclockwise loop.
function outline(points) {
  points.sort((a,b) => a[0]-b[0] || a[1]-b[1])
  const cross = (o,a,b) => (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
  const half = list => {
    const loop = []
    for (const p of list) {
      while (loop.length > 1 && cross(loop.at(-2),loop.at(-1),p) <= 0) loop.pop()
      loop.push(p)
    }
    return loop.slice(0,-1)
  }
  return [...half(points),...half([...points].reverse())]
}

/* Rocks block with their real outline, so the gaps you see are gaps. */
export function rockCollision(rocks) {
  const vertex = new THREE.Vector3()
  const outlines = rocks.map(rock => {
    const center = rock.getWorldPosition(new THREE.Vector3())
    const points = rock.geometry.attributes.position
    const loop = []
    let far = 0, crest = -Infinity
    for (let i = 0; i < points.count; i++) {
      vertex.fromBufferAttribute(points,i).applyMatrix4(rock.matrixWorld)
      loop.push([vertex.x,vertex.z])
      crest = Math.max(crest,vertex.y)
      far = Math.max(far,Math.hypot(vertex.x-center.x,vertex.z-center.z))
    }
    const edges = outline(loop)
    // Signed distance to the outline; negative inside.
    function edge(x, z, normal) {
      let inside = -Infinity, near = Infinity, nx = 0, nz = 0, ix = 0, iz = 0
      for (let i = 0; i < edges.length; i++) {
        const a = edges[i], b = edges[(i+1)%edges.length]
        const ex = b[0]-a[0], ez = b[1]-a[1], l = Math.hypot(ex,ez)
        if (l < .0001) continue
        const depth = ((x-a[0])*ez-(z-a[1])*ex)/l
        if (depth > inside) { inside = depth; ix = ez/l; iz = -ex/l }
        const t = THREE.MathUtils.clamp(((x-a[0])*ex+(z-a[1])*ez)/(l*l),0,1)
        const dx = x-a[0]-ex*t, dz = z-a[1]-ez*t, d = Math.hypot(dx,dz)
        if (d < near) { near = d; nx = dx/(d || 1); nz = dz/(d || 1) }
      }
      if (inside <= 0) { normal?.set(ix,0,iz); return inside }
      normal?.set(nx,0,nz)
      return near
    }
    return {center,far,edge,crest}
  })
  const obstacles = outlines.map(({center,far,edge,crest}) => ({center, radius:far, crest, edge, gap(x, z, normal) {
    // Most rocks are nowhere near.
    const rough = Math.hypot(x-center.x,z-center.z)-far
    if (rough > 1.3) { normal?.set(1,0,0); return rough }
    return edge(x,z,normal)
  }}))
  const start = new THREE.Vector3()
  const normal = new THREE.Vector3()
  function move(player, direction, distance) {
    start.copy(player)
    player.addScaledVector(direction,distance)
    const pressed = Math.max(0,Math.hypot(player.x,player.z)-bounds(player.x,player.z))
    // Resolve corners as well as individual faces, preserving tangential motion.
    for (let pass = 0; pass < 8; pass++) {
      const out = Math.hypot(player.x,player.z), rim = bounds(player.x,player.z)
      if (out > rim) player.multiplyScalar(rim/out)
      let clear = true
      for (const obstacle of obstacles) {
        const gap = obstacle.gap(player.x,player.z,normal)-hull
        if (gap >= -.0001) continue
        clear = false
        player.addScaledVector(normal,-gap)
      }
      if (clear) return pressed
    }
    player.copy(start)
    return pressed
  }
  /* Draw a foothold in toward the body until it is clear of the rocks. */
  function footing(foot, body, inside) {
    // Over the ford it reaches for a stone, if there is one near enough.
    if (foot.z > 13 && Math.abs(foot.x) < 3) {
      let best = null, near = .66
      for (const step of steps) {
        const d = Math.hypot(foot.x-step.x,foot.z-step.z)
        if (d < near) { near = d; best = step }
      }
      if (best && near > best.r*.45) {
        foot.x = best.x+(foot.x-best.x)*best.r*.45/near
        foot.z = best.z+(foot.z-best.z)*best.r*.45/near
      }
    }
    for (const {center:{x,z},radius,round} of obstacles) {
      if (!round) continue
      const dx = foot.x-x, dz = foot.z-z, d = Math.hypot(dx,dz), clear = radius+.17
      if (d >= clear) continue
      // Round things turn it aside instead, toward whichever way the body is.
      const bx = dx/(d || 1)+.8*(body.x-x)/Math.hypot(body.x-x,body.z-z), bz = dz/(d || 1)+.8*(body.z-z)/Math.hypot(body.x-x,body.z-z), l = Math.hypot(bx,bz) || 1
      foot.x = x+bx/l*clear
      foot.z = z+bz/l*clear
    }
    for (const {center,radius,edge} of obstacles) {
      if (!edge || Math.hypot(foot.x-center.x,foot.z-center.z) > radius+.3) continue
      // Just as far as it has to go: in whole steps it would jump back and forth.
      for (let i = 0; i < 12; i++) {
        const short = .23-edge(foot.x,foot.z), away = Math.hypot(body.x-foot.x,body.z-foot.z)
        if (short < .002 || away < .05) break
        const t = Math.min(1,short/away)
        foot.x += (body.x-foot.x)*t
        foot.z += (body.z-foot.z)*t
      }
    }
    // Whoever looks down along his legs sees what they stand in, so there they keep out of the
    // rest as well: the trunk, posts, the boat and the smaller stones. Straight off it and no
    // further than that, or his knee comes up before his eye.
    if (inside) aside(foot)
  }
  function aside(foot) {
    for (const thing of obstacles) {
      if (thing.edge || Math.hypot(foot.x-thing.center.x,foot.z-thing.center.z) > thing.radius+.3) continue
      const short = .24-thing.gap(foot.x,foot.z,normal)
      if (short > 0) foot.addScaledVector(normal,Math.min(short,.5))
    }
  }
  // On its way from one side of a trunk to the other a foot goes round it.
  footing.aside = aside
  return {move, obstacles, footing}
}
