import * as THREE from 'three'
import { height } from '../world/terrain.js'

const {PI} = Math

// Facets, each one flat colour. `inside` is any point on the inner side.
export function facets() {
  const position = [], color = [], tone = new THREE.Color()
  const u = new THREE.Vector3(), v = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3()
  let seed = 77
  const api = {
    tri(a, b, d, inside, paint) {
      n.crossVectors(u.subVectors(b,a),v.subVectors(d,a))
      if (n.lengthSq() < 1e-12) return
      n.normalize()
      c.copy(a).add(b).add(d).divideScalar(3)
      const out = n.dot(u.subVectors(c,inside)) > 0
      if (!out) n.negate()
      seed = seed*16807%2147483647
      tone.set(typeof paint === 'function' ? paint(c,n) : paint).multiplyScalar(.975+.05*seed/2147483647)
      for (const p of out ? [a,b,d] : [a,d,b]) { position.push(p.x,p.y,p.z); color.push(tone.r,tone.g,tone.b) }
    },
    // Rings along z: [z, y, half width, up, down]. No width is a point.
    loft(rings, sides, paint, half = 0) {
      const loops = rings.map(([z,y,w,up,down]) => Array.from({length:sides}, (_,k) => {
        const a = (k+half)*2*Math.PI/sides, h = Math.cos(a)
        return new THREE.Vector3(w*Math.sin(a),y+h*(h > 0 ? up : down),z)
      }))
      const middle = i => new THREE.Vector3(0,rings[i][1]+(rings[i][3]-rings[i][4])/2,rings[i][0])
      for (let i = 0; i < loops.length-1; i++) {
        const inside = middle(i).lerp(middle(i+1),.5)
        for (let k = 0; k < sides; k++) {
          const m = (k+1)%sides, [a,b,d,e] = [loops[i][k],loops[i][m],loops[i+1][m],loops[i+1][k]]
          api.tri(a,b,d,inside,paint)
          api.tri(a,d,e,inside,paint)
        }
      }
      for (const [i,next] of [[0,1],[loops.length-1,loops.length-2]]) {
        if (rings[i][2] < 1e-4) continue
        for (let k = 1; k < sides-1; k++) api.tri(loops[i][0],loops[i][k],loops[i][k+1],middle(next),paint)
      }
      return api
    },
    done(turn = 0) {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
      if (turn) geometry.rotateX(turn)
      geometry.computeVertexNormals()
      return geometry
    }
  }
  return api
}

// The buck is russet, the doe a soft grey: told apart at a glance.
const furs = [
  {back:'#8c6647', flank:'#a8835f', nape:'#a5734c', ear:'#836043', foot:'#d6b48c'},
  {back:'#8d8690', flank:'#a59ea6', nape:'#978f99', ear:'#7f7883', foot:'#d3ccd0'}
].map(coat => ({belly:'#f1e6d0', tip:'#5a4438', blush:'#e6a596', eye:'#1c1416', white:'#fbf6ea', ...coat}))

/* The parts of a rabbit, nose toward +z, sized for a small adult. The body is
   one smooth egg, which bends and squashes between its hips and its shoulders. */
export function anatomy(which = 0) {
  const fur = furs[which], v = (x, y, z) => new THREE.Vector3(x,y,z)
  const coat = (c, n) => n.y < -.42 || c.y < -.075 ? fur.belly : c.z < -.16 && c.y < .02 ? fur.white : n.y > .55 ? fur.back : fur.flank
  const body = facets().loft([[-.212,.0,0,0,0],[-.192,.0,.062,.064,.055],[-.135,.01,.115,.12,.1],[-.05,.018,.137,.138,.112],[.035,.012,.122,.118,.104],[.105,.008,.095,.094,.09],[.16,.012,.056,.056,.058],[.182,.014,0,0,0]],10,coat,.5).done()
  const neck = facets().loft([[-.05,-.01,.07,.066,.07],[.05,0,.055,.052,.058]],8,(c,n) => n.y > .3 ? fur.nape : n.y < -.3 ? fur.belly : fur.flank,.5).done()
  // Round in the cheek and short in the muzzle, with eyes set wide.
  const head = facets().loft([[-.066,.0,.026,.03,.03],[-.045,.004,.06,.06,.056],[.002,.01,.079,.073,.066],[.048,.002,.07,.058,.062],[.086,-.014,.045,.035,.04],[.108,-.02,.02,.016,.02]],8,
    (c,n) => n.y < -.3 || c.z > .06 && c.y < -.012 ? fur.belly : which && Math.abs(c.x) < .02 && c.z > .05 ? fur.white : n.y > .5 ? fur.nape : fur.flank,.5)
  head.tri(v(-.015,-.006,.108),v(.015,-.006,.108),v(0,-.024,.117),v(0,-.02,.05),fur.blush)
  for (const s of [1,-1]) {
    const at = v(s*.069,.02,.036), ring = k => Array.from({length:8},(_,i) => { const a = i*PI/4; return v(at.x+s*(.003-.004*Math.abs(Math.sin(a))),at.y+.03*k*Math.sin(a),at.z+.026*k*Math.cos(a)) })
    // Sink the outer lid into the cheek where it falls away toward the nose.
    const rim = ring(1), lid = ring(1.22), top = v(at.x+s*.0135,at.y,at.z), inner = v(0,.01,.03)
    for (const p of lid) p.x -= s*(.006+.65*Math.max(0,p.z-at.z)+.54*Math.max(0,p.y-at.y))
    rim.forEach((p,i) => {
      const n = (i+1)%8
      head.tri(p,rim[n],top,inner,fur.eye)
      head.tri(p,rim[n],lid[n],inner,fur.foot)
      head.tri(p,lid[n],lid[i],inner,fur.foot)
    })
    // A speck of light in it, or it would look like a hole.
    head.tri(v(at.x+s*.012,.037,.041),v(at.x+s*.013,.029,.048),v(at.x+s*.016,.027,.039),inner,'#fffdf6')
    // The split in its lip, and the corner of its mouth.
    head.tri(v(0,-.024,.1165),v(s*.0022,-.0345,.108),v(0,-.036,.109),v(0,-.02,.05),fur.tip)
    head.tri(v(0,-.0335,.1095),v(s*.018,-.0385,.0985),v(0,-.037,.1075),v(0,-.02,.05),fur.tip)
  }
  // Ears stand on y; the open, blushing side faces +z.
  const ear = (rings, dark) => facets().loft(rings,6,(c,n) => n.y < -.5 ? fur.blush : dark && c.z > .06 ? fur.tip : fur.ear).done(-PI/2)
  const earBase = ear([[-.014,0,.019,.017,.01],[.05,0,.039,.022,.01],[.115,0,.042,.02,.01]])
  const earTip = ear([[-.004,0,.042,.02,.01],[.055,0,.032,.014,.008],[.092,0,.012,.006,.004],[.1,0,0,0,0]],true)
  // The buck lost the end of one in a fight.
  const earTorn = ear([[-.004,0,.042,.02,.01],[.03,0,.026,.012,.007],[.04,0,.01,.006,.004]],true)
  const scut = facets().loft([[-.06,.01,0,0,0],[-.044,.01,.036,.038,.034],[-.008,.006,.05,.05,.046],[.024,0,.026,.026,.026]],7,() => fur.white).done()
  // A big round thigh, and the shin folded under it. Hangs from its joint.
  const haunch = facets().loft([[-.075,.012,.012,.03,.03],[-.045,.018,.04,.08,.07],[.015,.022,.05,.1,.082],[.075,.012,.04,.078,.06],[.125,.0,.022,.04,.03],[.155,0,.016,.022,.018]],8,
    c => c.z > .135 ? fur.foot : fur.flank).done(PI/2)
  const foot = facets().loft([[-.03,.014,.018,.016,.014],[.05,.016,.027,.02,.016],[.14,.014,.029,.018,.014],[.18,.01,.012,.01,.01]],6,(c,n) => n.y > .3 ? fur.foot : fur.belly,.5).done()
  const arm = facets().loft([[-.02,.004,.032,.034,.034],[.06,.004,.024,.025,.024],[.108,0,.02,.02,.02],[.136,.01,.023,.028,.014]],6,
    c => c.z > .092 ? fur.foot : fur.flank,.5).done(PI/2)
  const root = facets().loft([[-.02,0,.012,.012,.012],[0,0,.024,.024,.024],[.07,0,.014,.014,.014],[.13,0,0,0,0]],5,'#f6832b')
  root.loft([[-.02,0,.01,.01,.01],[-.09,.012,.03,.03,.02],[-.13,.03,0,0,0]],3,'#5d8a35')
  return {body, neck, head:head.done(), earBase, earTip, earTorn, scut, haunch, foot, arm, carrot:root.done()}
}

// Heights and distances from the middle of the body on the ground. Pitches lean
// the nose down when positive and do not add up along the body.
const names = ['hipY','hipZ','hipP','chestY','chestZ','chestP','neckP','headP','tail','ear','spread','fore','foreY','foreZ','foreX','hind','hindY','hindZ','hindP','tilt']
export const I = Object.fromEntries(names.map((name,i) => [name,i]))
const rest = {hipY:.152,hipZ:-.1,hipP:.02,chestY:.132,chestZ:.105,chestP:.0,neckP:-.55,headP:.11,tail:0,ear:.35,spread:.22,fore:0,foreY:.2,foreZ:.12,foreX:.035,hind:0,hindY:.1,hindZ:-.3,hindP:1.8,tilt:0}
const pose = changes => Float32Array.from(names, name => ({...rest,...changes})[name])
export const poses = {
  rest:pose({}),
  graze:pose({chestY:.118,chestZ:.115,chestP:.3,neckP:.7,headP:.95,ear:.75,spread:.3}),
  chew:pose({chestY:.142,neckP:-.35,headP:.35,ear:.3}),
  sit:pose({hipY:.15,hipZ:-.085,hipP:-.4,chestY:.204,chestZ:.042,chestP:-.42,neckP:-1.05,headP:.12,ear:.02,spread:.14}),
  stand:pose({hipY:.172,hipZ:-.075,hipP:-1.1,chestY:.36,chestZ:0,chestP:-1.2,neckP:-1.2,headP:.05,ear:-.02,spread:.12,fore:1,foreY:.235,foreZ:.1}),
  wash:pose({hipY:.15,hipZ:-.085,hipP:-.55,chestY:.25,chestZ:.03,chestP:-.65,neckP:-.55,headP:.62,ear:.55,spread:.3,fore:1,foreY:.3,foreZ:.16,foreX:.022}),
  // Loaded, before a jump.
  crouch:pose({hipY:.142,hipZ:-.075,hipP:.05,chestY:.112,chestZ:.085,neckP:-.42,headP:.06,ear:.8,spread:.14}),
  loaf:pose({hipY:.145,chestY:.12,chestP:.08,neckP:-.3,headP:.28,ear:1.35,spread:.1}),
  // Pressed into the grass, hoping not to have been seen.
  flat:pose({hipY:.128,hipZ:-.12,chestY:.092,chestZ:.13,chestP:.03,neckP:-.02,headP:.1,ear:1.62,spread:.03}),
  flop:pose({hipY:.15,hipZ:-.12,chestY:.13,chestZ:.12,neckP:-.12,headP:.05,ear:1.26,spread:.18,fore:1,foreY:.06,foreZ:.27,hind:1,hindY:.05,hindZ:-.43,hindP:2.6,tilt:1.26}),
  stretch:pose({hipY:.2,hipZ:-.11,hipP:.2,chestY:.095,chestZ:.16,chestP:.12,neckP:-.6,headP:-.25,ear:1.2,tail:.7}),
  reach:pose({hipY:.17,hipZ:-.085,chestY:.142,chestZ:.15,chestP:-.05,neckP:-.12,headP:.2,ear:-.12,spread:.1}),
  dig:pose({hipY:.195,hipZ:-.1,hipP:.28,chestY:.1,chestZ:.1,chestP:.4,neckP:.25,headP:.6,ear:1.2,spread:.1,tail:.5,fore:1,foreY:.02,foreZ:.17}),
  hold:pose({hipY:.15,hipZ:-.085,hipP:-.35,chestY:.205,chestZ:.055,chestP:-.35,neckP:-.2,headP:.6,ear:.4,fore:1,foreY:.16,foreZ:.19,foreX:.02}),
  hop:pose({hipY:.18,chestY:.165,neckP:-.6,headP:.22,ear:.6,spread:.16}),
  run:pose({hipY:.175,chestY:.165,neckP:-.35,headP:.16,ear:1.25,spread:.06,tail:1})
}

/*
 * A front door in the ledge: a dark arch, and in front of it the pale earth that
 * has been kicked out over the years. The stones round it are set by rabbits().
 */
export function warren(at, seed, size = 1) {
  const random = () => (seed = seed*16807%2147483647)/2147483647
  const on = (x, z, tall) => new THREE.Vector3(x*size,height(at.x+x*size,at.z+z*size)-at.y+tall*size,z*size)
  const v = (x, y, z) => new THREE.Vector3(x*size,y*size,z*size)
  const shape = facets(), steps = 8, soil = ['#8f7350','#9a7d59','#836847','#a1855f']
  const arch = (wide, tall, z) => Array.from({length:steps+1}, (_,i) => { const a = i/steps*PI; return v(Math.cos(a)*wide,Math.sin(a)**.8*tall-.06,z) })
  const inner = arch(.4,.68,-.2), lip = arch(.5,.8,-.08), behind = v(0,.2,-2), middle = v(0,.0,-.2)
  for (let i = 0; i < steps; i++) {
    shape.tri(inner[i],inner[i+1],middle,behind,'#140e0c')
    shape.tri(inner[i],inner[i+1],lip[i+1],v(0,2,-.1),'#4a3626')
    shape.tri(inner[i],lip[i+1],lip[i],v(0,2,-.1),'#4a3626')
  }
  const under = v(0,-2,.5)
  const fan = [[-.3,.36,.0],[.1,.5,.045],[.55,.74,.05],[1,.72,.035],[1.4,.42,-.04]].map(([z,wide,tall]) => [-1,-.5,0,.5,1].map(k =>
    on(k*wide*(1+(random()-.5)*.24),z+(random()-.5)*.1-.12*k*k,(Math.abs(k) === 1 ? -.05 : tall)+(random()-.5)*.015)))
  for (let i = 0; i < fan.length-1; i++) for (let k = 0; k < 4; k++) {
    const tone = () => i ? soil[Math.floor(random()*soil.length)] : '#5a432f'
    shape.tri(fan[i][k],fan[i][k+1],fan[i+1][k+1],under,tone())
    shape.tri(fan[i][k],fan[i+1][k+1],fan[i+1][k],under,tone())
  }
  return shape.done()
}
