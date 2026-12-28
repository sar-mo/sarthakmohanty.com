// The mesh, grass, and feet sample the same trail.
export const path = z => .85*Math.sin(z*.36) + .3*Math.sin(z*.83)

function hill(x, z) {
  const rise = Math.max(0, Math.min(1, (4 - z + .6 * Math.sin(x * .6)) / 13))
  return 4.5 * rise * rise * (3 - 2 * rise) + .24 * Math.sin(x * .8) * Math.cos(z * .55)
}

// A low rise with one tree on it, and nothing else.
export const grove = {x:7.3, z:-.6, radius:4.2}

// Shallow puddles, where the trail is level enough to hold water.
export const pools = [
  [path(7.3)+.5, 7.3, 1.6, 1.08], [path(10.9)-.45, 10.9, 1.85, 1.22],
  [path(5.3)-1.3, 5.3, .8, .54], [path(-11.6)+.2, -11.6, 1.75, 1.18]
].map(([x,z,rx,rz]) => ({x,z,rx,rz,level:hill(x,z)-.05}))

// How far out from the middle of the nearest puddle: 1 is its edge.
export const wet = (x, z) => Math.min(...pools.map(pool => Math.hypot((x-pool.x)/pool.rx,(z-pool.z)/pool.rz)))

export function height(x, z) {
  let y = hill(x,z)
  const knoll = Math.max(0,1-((x-grove.x)**2+(z-grove.z)**2)/27)
  y += .72*knoll*knoll*(3-2*knoll)
  for (const pool of pools) {
    const q = Math.hypot((x-pool.x)/pool.rx,(z-pool.z)/pool.rz)
    if (q > 1.8) continue
    const t = Math.max(0,Math.min(1,(1.8-q)/.7))
    y += (pool.level-y)*t*t*(3-2*t)
  }
  return y
}

export const poolShader = `
  const vec4 pools[${pools.length}] = vec4[](${pools.map(p => `vec4(${[p.x,p.z,p.rx,p.rz].map(v => v.toFixed(3)).join(',')})`).join(',')});
  float poolAt(vec2 p) {
    float q = 9.;
    for (int i = 0; i < ${pools.length}; i++) q = min(q, length((p-pools[i].xy)/pools[i].zw));
    return q;
  }
`

// Where the robot keeps its tower of stones, just off the trail.
export const cairn = {x:path(1.4)-1.75, z:1.4}

// Open ground where the grass stays short and dandelions take over.
export const clearing = {x:-7, z:10.5, radius:2.9}
export function glade(x, z) {
  const angle = Math.atan2(z-clearing.z,x-clearing.x)
  const edge = clearing.radius*(1+.13*Math.sin(angle*3+.6)+.08*Math.sin(angle*5+2))
  return Math.max(0,Math.min(1,(edge-Math.hypot(x-clearing.x,z-clearing.z))/.9))
}

// Under the branches, where little grows and the leaves collect.
export function shade(x, z) {
  const angle = Math.atan2(z-grove.z,x-grove.x)
  const edge = grove.radius*(1+.1*Math.sin(angle*3+1)+.07*Math.sin(angle*5))
  const t = Math.max(0,Math.min(1,(edge-Math.hypot(x-grove.x,z-grove.z))/2.3))
  return t*t*(3-2*t)
}
export const shadeShader = `
  float shadeOf(vec2 p) {
    vec2 q = p-vec2(${grove.x},${grove.z});
    float a = atan(q.y,q.x);
    return smoothstep(0.,2.3,${grove.radius}*(1.+.1*sin(a*3.+1.)+.07*sin(a*5.))-length(q));
  }
`

// How far a spot is outside the worn part of the trail. Each side wanders on
// its own, so the trail pinches and widens the way a real one does.
export function verge(x, z) {
  const side = x > path(z) ? 1 : -1
  return Math.abs(x-path(z)) - 1.22 - .34*Math.sin(z*.83+side*1.9) - .24*Math.sin(z*2.17+side*4.1) - .1*Math.sin(z*5.3+x*2)
}
// Patches where the meadow is taking the trail back, from 0 to 1.
export function reclaimed(x, z) {
  const n = Math.sin(x*1.9+z*.7+.6)+Math.sin(z*1.45-x*1.1+2.2)+.6*Math.sin(x*3.7+z*3.1)
  return Math.max(0,Math.min(1,(n-.55)/1.1))
}
export const vergeShader = `
  float vergeAt(vec2 p) {
    float middle = .85*sin(p.y*.36)+.3*sin(p.y*.83);
    float side = p.x > middle ? 1. : -1.;
    return abs(p.x-middle)-1.22-.34*sin(p.y*.83+side*1.9)-.24*sin(p.y*2.17+side*4.1)-.1*sin(p.y*5.3+p.x*2.);
  }
  float reclaimedAt(vec2 p) {
    float n = sin(p.x*1.9+p.y*.7+.6)+sin(p.y*1.45-p.x*1.1+2.2)+.6*sin(p.x*3.7+p.y*3.1);
    return clamp((n-.55)/1.1,0.,1.);
  }
`
