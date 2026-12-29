// The mesh, grass, and feet sample the same trail.
export const path = z => .85*Math.sin(z*.36) + .3*Math.sin(z*.83)

const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

// The hill runs down to the coast in the west instead of ending in a cliff.
function hill(x, z) {
  const rise = Math.max(0, Math.min(1, (4 - z + .6 * Math.sin(x * .6)) / 13))
  return 4.5 * rise * rise * (3 - 2 * rise) * smooth(-14, -2.5, x) + .24 * Math.sin(x * .8) * Math.cos(z * .55)
}

/*
 * The coast. The sea lies to the west, where the sun goes down. Everything
 * about it is measured from the waterline: positive out to sea, negative up
 * the beach.
 */
export const tide = -1.15
// The sea comes a little way in to meet the stream.
const inlet = z => Math.exp(-(((z - 17.1) / 2.3) ** 2))
export const shoreline = z => -20.6 + 1.15 * Math.sin(z * .17 + .6) + .5 * Math.sin(z * .43 + 2.1) + 1.35 * inlet(z)
export const offshore = (x, z) => shoreline(z) - x
// How far out things stop being carried by the wash.
export const deep = 2.3

// How far the sea stands above or below its usual level just now, and what that
// does to the waterline. The beach keeps its shape; only the water moves.
export const flood = {value:0}
export const seaward = (x, z) => offshore(x, z) + flood.value * 11
// Where the water's edge is now, between waves.
export const waterline = z => shoreline(z) + flood.value * 11
export const floodShader = `
  uniform float flood;
  float seaward(vec2 p) { return offshore(p)+flood*11.; }
`

// The bed, from the shallows up to where the meadow takes over.
function beach(s, z) {
  // Shallow enough to wade as far as the edge of the world, then it drops away.
  if (s > 0) return tide - .09 * s + .0027 * s * s - .03 * Math.max(0, s - 17) ** 2
  return tide - .1 * s + .035 * smooth(0, 3, -s) * Math.sin(z * .7 + s * 1.3) + .016 * Math.max(0, -s - 3) ** 2
}
// How sandy the ground is, from 0 to 1. The meadow gives out unevenly.
export function sand(x, z) {
  const s = offshore(x, z)
  return 1 - smooth(-.7, .6, -s - 5.1 - .9 * inlet(z) - .75 * Math.sin(z * .83 + x * .4) - .4 * Math.sin(z * 2.1 - x * .7) - .2 * Math.sin(z * 4.7 + x * 1.9))
}
export const coastShader = `
  float inlet(float z) { float d = (z-17.1)/2.3; return exp(-d*d); }
  float shoreline(float z) { return -20.6+1.15*sin(z*.17+.6)+.5*sin(z*.43+2.1)+1.35*inlet(z); }
  float offshore(vec2 p) { return shoreline(p.y)-p.x; }
  float sandAt(vec2 p) {
    float s = offshore(p);
    return 1.-smoothstep(-.7,.6,-s-5.1-.9*inlet(p.y)-.75*sin(p.y*.83+p.x*.4)-.4*sin(p.y*2.1-p.x*.7)-.2*sin(p.y*4.7+p.x*1.9));
  }
`

/*
 * A thin stream, from beyond the eastern edge down to the sea. It widens where
 * the trail fords it, and again into a pond just above the beach. Written twice,
 * once for the shaders, like the rest of the land. In the east it comes down from
 * the north in steps, turned so that they can be seen from here.
 */
const turn = {from:23.5, to:31, by:5.2}
export const run = x => 15.8+1.3*Math.sin(x*.28)+.5*Math.sin(x*.61)-turn.by*smooth(turn.from,turn.to,x)
export const heading = x => {
  const t = Math.max(0,Math.min(1,(x-turn.from)/(turn.to-turn.from)))
  return .364*Math.cos(x*.28)+.305*Math.cos(x*.61)-turn.by*6*t*(1-t)/(turn.to-turn.from)
}
// Where each step is, and how far the water drops over it.
// The first is a small one just above the pond, where the ducks are.
export const falls = [{x:-6.2,drop:.26},{x:25.5,drop:.3},{x:26.9,drop:.92},{x:28.9,drop:.34}]
const lip = .2
// How far along the stream a spot is, going by the nearest place on it.
export const along = (x, z) => { const h = heading(x); return x+(z-run(x))*h/(1+h*h) }
const bell = (x, middle, wide) => Math.exp(-(((x-middle)/wide)**2))
export const pond = {x:-11, z:run(-11), rx:2.3, rz:2.2}
// Half its width, how deep it is in the middle, and where its surface lies.
export const breadth = x => .88+.17*Math.sin(x*1.1)+.07*Math.sin(x*2.7+1)+1.65*bell(x,-11,2.1)+.52*bell(x,-.2,1.6)+.5*bell(x,26.1,.8)+.4*bell(x,-6.9,.9)+1.3*smooth(-15.8,-20.5,x)
const depth = x => .24+.4*bell(x,-11,2.4)+.24*bell(x,26,.9)-.15*smooth(-14,-17,x)
export function level(x) {
  let high = -.56-.008*Math.max(0,20-Math.max(x,-8))
  if (x > -7) for (const {x:at,drop} of falls) high += drop*smooth(at,at+lip,x)
  return high+(tide+.08*(x+19.6)-.04-high)*smooth(-13.5,-16.5,x)
}
// The same, for a spot off to one side.
export const levelAt = (x, z) => level(falls.some(f => Math.abs(x-f.x) < 2.6) ? along(x,z) : x)
// How far a spot is outside the water's edge. Negative is in the stream.
export function bank(x, z) {
  return Math.abs(z-run(x))/Math.hypot(1,heading(x))-breadth(x)
}
// Banks are steeper in some places than others, and low where it meets sand.
const reach = (x, z) => 2.3+.7*Math.sin(x*.7+(z > run(x) ? 2 : 0))-1.1*smooth(-14,-17,x)
function carve(x, z, y) {
  // run stays in [8.8,17.6]. Outside this strip even its widest bend is clear.
  if (z < -.2 || z > 26.7) return y
  const far = Math.abs(z-run(x))
  if (far > 9) return y
  const width = breadth(x), e = far/Math.hypot(1,heading(x))-width, top = levelAt(x,z)
  if (e < 0) { const d = 1+e/width; return top-depth(x)*(1-d*d) }
  const t = smooth(0,reach(x,z),e)
  return (top+.3*e)*(1-t)+y*t
}
export const streamShader = `
  float bell(float x, float m, float w) { float d = (x-m)/w; return exp(-d*d); }
  float runAt(float x) { return 15.8+1.3*sin(x*.28)+.5*sin(x*.61)-${turn.by.toFixed(2)}*smoothstep(${turn.from.toFixed(2)},${turn.to.toFixed(2)},x); }
  float breadthAt(float x) { return .88+.17*sin(x*1.1)+.07*sin(x*2.7+1.)+1.65*bell(x,-11.,2.1)+.52*bell(x,-.2,1.6)+.5*bell(x,26.1,.8)+.4*bell(x,-6.9,.9)+1.3*(1.-smoothstep(-20.5,-15.8,x)); }
  float streamLevel(float x) {
    float high = -.56-.008*max(0.,20.-max(x,-8.));
    if (x > -7.) high += ${falls.map(f => `${f.drop.toFixed(2)}*smoothstep(${f.x.toFixed(2)},${(f.x+lip).toFixed(2)},x)`).join('+')};
    return mix(high,${tide.toFixed(2)}+.08*(x+19.6)-.04,1.-smoothstep(-16.5,-13.5,x));
  }
  float streamDepth(float x) { return .24+.4*bell(x,-11.,2.4)+.24*bell(x,26.,.9)-.15*(1.-smoothstep(-17.,-14.,x)); }
  // How much of the water here is the sea's, from 0 to 1. Where they mix it goes in drifts.
  float saltAt(vec2 p, float t) {
    return p.x > -12. ? 0. : 1.-smoothstep(-18.6,-13.2,p.x+.5*sin(p.y*1.7+p.x*.9+t*.21)+.3*sin(p.y*3.1-p.x*1.6-t*.33));
  }
  // Which way it runs here, as a slope of z over x.
  float streamTurn(float x) {
    float t = clamp((x-${turn.from.toFixed(2)})/${(turn.to-turn.from).toFixed(2)},0.,1.);
    return .364*cos(x*.28)+.305*cos(x*.61)-${(turn.by*6/(turn.to-turn.from)).toFixed(4)}*t*(1.-t);
  }
  float streamLevelAt(vec2 p) {
    if (p.x < -9. || p.x > -3. && p.x < 23.) return streamLevel(p.x);
    float h = streamTurn(p.x);
    return streamLevel(p.x+(p.y-runAt(p.x))*h/(1.+h*h));
  }
  float bankAt(vec2 p) {
    float far = abs(p.y-runAt(p.x));
    return far > 9. ? 9. : far/length(vec2(1.,streamTurn(p.x)))-breadthAt(p.x);
  }
  float carved(vec2 p, float y) {
    float e = bankAt(p);
    if (e > 4.) return y;
    float top = streamLevelAt(p);
    if (e < 0.) { float d = 1.+e/breadthAt(p.x); return top-streamDepth(p.x)*(1.-d*d); }
    float wide = 2.3+.7*sin(p.x*.7+(p.y > runAt(p.x) ? 2. : 0.))-1.1*(1.-smoothstep(-17.,-14.,p.x));
    return mix(top+.3*e,y,smoothstep(0.,wide,e));
  }
`

// Flat stones across the ford, in two loose lines a stride apart. Feet use them;
// the ground mesh is too coarse to, so they are drawn on their own.
export const steps = [[-1.62,-.72,.35],[-1.05,.7,.4],[-.2,-.62,.44],[.42,.74,.37],[1.12,-.74,.4],[1.74,.6,.33]].map(([along,off,r],i) => {
  const z = run(path(15.6)+off)+along, x = path(z)+off
  return {x, z, r, turn:i*1.7, top:level(x)+[.12,.09,.13,.1,.12,.09][i]}
})
export const stepped = (x, z) => steps.find(s => Math.hypot(x-s.x,z-s.z) < s.r)
// What a foot comes down on.
export const tread = (x, z) => {
  const y = height(x,z)
  if (Math.abs(x) > 3 || z < 12) return y
  const s = stepped(x,z)
  return s ? Math.max(y,s.top) : y
}

// Low rises that keep the meadow from lying flat. The first has the tree on it,
// and the one to the east is where the rabbits dig.
const knolls = [[7.3,-.6,27,.72],[20.5,.6,24,.95],[12.5,21,30,.8],[-4.5,21.5,34,.95],[31,12,78,1.75],[-13.5,-4,26,.55],[15,-6,34,.7],
  [30.5,-3,40,.85],[23,-20,46,1.1],[-7,-27,40,.8],[16,28.5,44,1],[-12,29,36,.8]]

// A step in the ground on its south side, turf on top and rock in its face, with
// the rabbits' front doors along the foot of it. 1 is how high it stands.
export const ledge = {x:21.3, wide:3.9, tall:.92}
export const ledgeFoot = x => 1.76-.13*(x-19.4)+.1*Math.sin(x*2.1)
const ledgeRise = (x, z) => {
  const back = ledgeFoot(x)-z, side = Math.abs(x-ledge.x)
  if (back < 0 || back > 6 || side > ledge.wide) return 0
  return ledge.tall*smooth(0,.75,back)*(1-smooth(1,6,back))*(1-smooth(2.3,ledge.wide,side))
}

// The lie of the land without its small dips, for whatever has to follow it.
export const hillShader = `
  ${streamShader}
  float hillAt(vec2 p) {
    float rise = clamp((4.-p.y+.6*sin(p.x*.6))/13.,0.,1.);
    float y = 4.5*rise*rise*(3.-2.*rise)*smoothstep(-14.,-2.5,p.x)+.24*sin(p.x*.8)*cos(p.y*.55);
    const vec4 knolls[${knolls.length}] = vec4[](${knolls.map(k => `vec4(${k.map(v => v.toFixed(2)).join(',')})`).join(',')});
    for (int i = 0; i < ${knolls.length}; i++) {
      vec2 d = p-knolls[i].xy;
      float k = max(0.,1.-dot(d,d)/knolls[i].z);
      y += knolls[i].w*k*k*(3.-2.*k);
    }
    float back = 1.76-.13*(p.x-19.4)+.1*sin(p.x*2.1)-p.y;
    if (back > 0. && back < 6.) y += ${ledge.tall.toFixed(2)}*smoothstep(0.,.75,back)*(1.-smoothstep(1.,6.,back))*(1.-smoothstep(2.3,${ledge.wide.toFixed(2)},abs(p.x-${ledge.x.toFixed(2)})));
    return carved(p,mix(y,${tide.toFixed(2)},smoothstep(-9.5,-4.2,offshore(p))));
  }
`

// The world is an ellipse, set west of the middle so it takes in some sea.
const world = {x:-.9, wide:34.6, long:33}
// How far out its edge is in each direction, or `more` past that.
export function bounds(x, z, more = 0) {
  const l = Math.hypot(x, z), a = world.wide + more, b = world.long + more
  // Dead in the middle, any direction will do.
  const u = (l ? x / l : 1) / a, v = (l ? z / l : 0) / b, off = world.x / a
  const far = u * u + v * v
  return (u * off + Math.sqrt(u * u * off * off + far * (1 - off * off))) / far
}

// A low rise with one tree on it, and nothing else.
export const grove = {x:7.3, z:-.6, radius:4.2}

// Shallow puddles, where the trail is level enough to hold water, and two hollows
// out toward the edge that are little more than damp until it rains.
export const pools = [
  [path(7.3)+.5, 7.3, 1.85, 1.22], [path(10.9)-.45, 10.9, 2.1, 1.4],
  [path(5.3)-1.3, 5.3, .8, .54], [path(-11.6)+.2, -11.6, 2, 1.32],
  [path(27)-.2, 27, 1.7, 1.1], [26.2, -8.6, 1.5, 1.1]
].map(([x,z,rx,rz]) => ({x,z,rx,rz,level:hill(x,z)-.05,deep:.25*Math.min(1,rz/1.2)}))

// How far out from the middle of the nearest puddle or the stream: 1 is its edge.
export const wet = (x, z) => Math.min(1+bank(x,z)/.6,...pools.map(pool => Math.hypot((x-pool.x)/pool.rx,(z-pool.z)/pool.rz)))

export function height(x, z) {
  let y = hill(x,z)
  for (const mound of knolls) {
    const d2 = (x-mound[0])**2+(z-mound[1])**2
    if (d2 >= mound[2]) continue
    const k = 1-d2/mound[2]
    y += mound[3]*k*k*(3-2*k)
  }
  if (x > 17) y += ledgeRise(x,z)
  for (const pool of pools) {
    if (Math.abs(x-pool.x) > 1.8*pool.rx || Math.abs(z-pool.z) > 1.8*pool.rz) continue
    const q = Math.hypot((x-pool.x)/pool.rx,(z-pool.z)/pool.rz)
    if (q > 1.8) continue
    const t = Math.max(0,Math.min(1,(1.8-q)/.7))
    y += (pool.level-y)*t*t*(3-2*t)
    // A shelf at the edge, and then it drops away.
    if (q < 1) y -= pool.deep*smooth(1,.4,q)
  }
  // Even at the easternmost shoreline (-18.95) the beach ends before -9.4.
  const s = x < -9.4 ? offshore(x,z) : -10
  if (s > -9.5) y += (beach(s,z)-y)*smooth(-9.5,-4.2,s)
  return carve(x,z,y)
}
const pooled = (x, z) => pools.find(pool => ((x-pool.x)/pool.rx)**2+((z-pool.z)/pool.rz)**2 < 1)?.level ?? -9
// Where something falling would land: the ground, or the water lying over it.
export const surface = (x, z) => Math.max(height(x,z),tide+flood.value,bank(x,z) < 0 ? levelAt(x,z) : pooled(x,z))
// How much fresh water a foot would go through on its way down.
export const depthAt = (x, z) => Math.max(0,(bank(x,z) < 0 ? levelAt(x,z) : pooled(x,z))-tread(x,z))

export const poolShader = `
  const vec4 pools[${pools.length}] = vec4[](${pools.map(p => `vec4(${[p.x,p.z,p.rx,p.rz].map(v => v.toFixed(3)).join(',')})`).join(',')});
  float poolAt(vec2 p) {
    float q = 81.;
    for (int i = 0; i < ${pools.length}; i++) {
      vec2 delta = (p-pools[i].xy)/pools[i].zw;
      q = min(q,dot(delta,delta));
    }
    return sqrt(q);
  }
  // The ground dips to meet each of them.
  float dipped(vec2 p, float y) {
    const float levels[${pools.length}] = float[](${pools.map(p => p.level.toFixed(3)).join(',')});
    for (int i = 0; i < ${pools.length}; i++) {
      float q = length((p-pools[i].xy)/pools[i].zw);
      if (q < 1.) y = levels[i];
    }
    return y;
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
