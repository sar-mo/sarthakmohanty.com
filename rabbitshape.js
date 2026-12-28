import * as THREE from 'three'
import { height } from './terrain.js'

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
      tone.set(typeof paint === 'function' ? paint(c,n) : paint).multiplyScalar(.95+.1*seed/2147483647)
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

const fur = {back:'#8b7259', flank:'#a68c6d', belly:'#dfd2b8', nape:'#ab7748', rump:'#8f8068', ear:'#7f6850', tip:'#4f4035', blush:'#d99d8c', eye:'#17110f', white:'#f4eee0', foot:'#c3a985'}
const coat = (c, n) => n.y > .5 ? c.z > .02 && c.z < .1 ? fur.nape : fur.back : n.y < -.45 ? fur.belly : fur.flank

/* The parts of a rabbit, nose toward +z, sized for a small adult. */
export function anatomy() {
  const v = (x, y, z) => new THREE.Vector3(x,y,z)
  // The rump: high, round and heavy, steepest at the tail. From the hip joint.
  const rump = facets().loft([[-.158,-.02,.03,.03,.04],[-.128,-.005,.085,.085,.075],[-.05,0,.116,.142,.1],[.05,.005,.112,.142,.1],[.15,0,.08,.1,.085]],8,
    (c,n) => n.y > .4 ? fur.rump : n.y < -.45 ? fur.belly : c.z < -.1 ? fur.rump : fur.flank,.5).done()
  // Ribs and shoulders: narrower and lower. From between the shoulders.
  const chest = facets().loft([[-.15,.01,.075,.105,.075],[-.05,.005,.096,.098,.082],[.04,.005,.082,.082,.078],[.1,.015,.045,.055,.05]],7,coat).done()
  const neck = facets().loft([[-.03,0,.058,.052,.058],[.065,0,.044,.042,.046]],6,(c,n) => n.y > .3 ? fur.nape : n.y < -.4 ? fur.belly : fur.flank).done()
  // A short muzzle, deepest at the cheek, with the eyes on its sides.
  const skull = star => {
    const shape = facets().loft([[-.045,.002,.036,.043,.045],[.005,.006,.063,.059,.059],[.052,.004,.056,.05,.059],[.091,-.012,.036,.029,.036],[.112,-.015,.014,.012,.018]],8,
      (c,n) => c.z > .104 ? fur.blush : n.y < -.35 ? fur.belly : n.y > .5 ? star && Math.abs(c.x) < .018 && c.z > .025 ? fur.foot : fur.back : c.z > .09 ? fur.foot : fur.flank,.5)
    for (const s of [1,-1]) {
      const eye = [[.028,.019],[.05,.041],[.071,.022],[.051,.002]].map(([z,y]) => v(s*.054,y,z)), top = v(s*.066,.022,.051)
      for (let i = 0; i < 4; i++) shape.tri(eye[i],eye[(i+1)%4],top,v(0,.015,.055),fur.eye)
    }
    return shape.done()
  }
  // Ears stand on y; the open, blushing side faces +z.
  const ear = (rings, dark) => facets().loft(rings,5,(c,n) => n.y < -.55 ? fur.blush : dark && c.z > .035 ? fur.tip : fur.ear).done(-Math.PI/2)
  const earBase = ear([[-.012,0,.014,.014,.008],[.045,0,.034,.02,.008],[.1,0,.035,.016,.008]])
  const earTip = ear([[-.004,0,.035,.016,.008],[.05,0,.021,.01,.006],[.082,0,0,0,0]],true)
  // The buck lost the end of one in a fight.
  const earTorn = ear([[-.004,0,.035,.016,.008],[.022,0,.017,.01,.006],[.03,0,.004,.004,.003]],true)
  const scut = facets().loft([[-.074,.016,.0,0,0],[-.034,.01,.044,.04,.043],[.012,0,.022,.02,.022]],5,(c,n) => n.y > .8 ? fur.rump : fur.white).done()
  // Hip to heel, bulging forward where the knee is folded. Hangs from its joint.
  const haunch = facets().loft([[-.045,.02,.022,.05,.04],[.02,.02,.042,.082,.062],[.085,.012,.034,.07,.045],[.155,0,.015,.02,.018]],6,
    c => c.z > .13 ? fur.foot : fur.flank).done(Math.PI/2)
  const foot = facets().loft([[-.014,.012,.016,.016,.012],[.06,.014,.021,.017,.014],[.172,.008,.013,.009,.008]],4,(c,n) => n.y > .5 ? fur.foot : fur.belly,.5).done()
  const arm = facets().loft([[-.02,.004,.028,.03,.03],[.06,.004,.017,.018,.018],[.112,0,.013,.013,.013],[.134,.006,.016,.02,.012]],4,
    c => c.z > .1 ? fur.belly : fur.flank,.5).done(Math.PI/2)
  const root = facets().loft([[-.02,0,.012,.012,.012],[0,0,.024,.024,.024],[.07,0,.014,.014,.014],[.13,0,0,0,0]],5,'#e0752c')
  root.loft([[-.02,0,.01,.01,.01],[-.09,.012,.03,.03,.02],[-.13,.03,0,0,0]],3,'#5d8a35')
  const leaf = facets()
  leaf.tri(v(-.03,0,0),v(.03,0,0),v(0,.012,.08),v(0,-1,0),'#d8682c')
  leaf.tri(v(-.03,0,0),v(.03,0,0),v(0,.01,-.05),v(0,-1,0),'#c9582a')
  leaf.tri(v(-.03,0,0),v(.03,0,0),v(0,.012,.08),v(0,1,0),'#b8502a')
  return {rump, chest, neck, head:skull(false), star:skull(true), earBase, earTip, earTorn, scut, haunch, foot, arm, carrot:root.done(), leaf:leaf.done()}
}

// Heights and distances from the middle of the body on the ground. Pitches lean
// the nose down when positive and do not add up along the body.
const names = ['hipY','hipZ','hipP','chestY','chestZ','chestP','neckP','headP','tail','ear','spread','fore','foreY','foreZ','foreX','hind','hindY','hindZ','hindP','tilt']
export const I = Object.fromEntries(names.map((name,i) => [name,i]))
const rest = {hipY:.165,hipZ:-.1,hipP:.02,chestY:.148,chestZ:.105,chestP:.0,neckP:-.55,headP:.11,tail:0,ear:.35,spread:.22,fore:0,foreY:.2,foreZ:.12,foreX:.035,hind:0,hindY:.1,hindZ:-.3,hindP:1.8,tilt:0}
const pose = changes => Float32Array.from(names, name => ({...rest,...changes})[name])
export const poses = {
  rest:pose({}),
  graze:pose({chestY:.118,chestZ:.115,chestP:.3,neckP:.7,headP:.95,ear:.75,spread:.3}),
  chew:pose({chestY:.142,neckP:-.35,headP:.35,ear:.3}),
  sit:pose({hipY:.15,hipZ:-.085,hipP:-.4,chestY:.204,chestZ:.042,chestP:-.42,neckP:-1.05,headP:.12,ear:.02,spread:.14}),
  stand:pose({hipY:.172,hipZ:-.075,hipP:-1.1,chestY:.36,chestZ:0,chestP:-1.2,neckP:-1.2,headP:.05,ear:-.02,spread:.12,fore:1,foreY:.235,foreZ:.1}),
  wash:pose({hipY:.15,hipZ:-.085,hipP:-.55,chestY:.25,chestZ:.03,chestP:-.65,neckP:-.55,headP:.62,ear:.55,spread:.3,fore:1,foreY:.3,foreZ:.16,foreX:.022}),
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
 * The mouth of a burrow: a dark hole under a lip of thrown up earth. It follows
 * the bank it is dug into. The spill in front is apart, because it grows.
 */
export function warren(at, facing, seed) {
  const random = () => (seed = seed*16807%2147483647)/2147483647
  const c = Math.cos(facing), s = Math.sin(facing)
  const point = (x, z, tall) => {
    const wx = x*c+z*s, wz = -x*s+z*c
    return new THREE.Vector3(wx,height(at.x+wx,at.z+wz)-at.y+tall,wz)
  }
  const shape = facets(), steps = 9
  const soil = ['#7b563a','#8d6646','#694730','#9a7350']
  const earth = () => soil[Math.floor(random()*soil.length)]
  const ring = (wide, tall, back, sink, rough) => Array.from({length:steps+1}, (_,i) => {
    const a = i/steps*Math.PI, k = 1+(random()-.5)*rough, up = Math.sin(a)
    return point(Math.cos(a)*wide*k,sink-back*up,tall*up*k-.03)
  })
  const inner = ring(.31,.47,.1,.05,.1), lip = ring(.45,.62,.12,.1,.22), crest = ring(.62,.5,.5,-.02,.25), skirt = ring(.98,-.02,1.05,-.1,.2)
  const deep = point(0,-.42,.02), under = point(0,-.4,-.6)
  for (let i = 0; i < steps; i++) {
    shape.tri(inner[i],inner[i+1],deep,point(0,-.9,.2),'#130d0b')
    for (const [a,b,dark] of [[inner,lip,true],[lip,crest],[crest,skirt]]) {
      shape.tri(a[i],a[i+1],b[i+1],under,dark ? '#4d3424' : earth())
      shape.tri(a[i],b[i+1],b[i],under,dark ? '#5a3e2a' : earth())
    }
  }
  const spill = facets()
  const fan = [[-.42,.05,-.02],[.02,.32,.02],[.35,.5,.07],[.75,.56,.05],[1.2,.3,-.03]].map(([z,wide,tall]) => [-1,-.35,.35,1].map(k =>
    point(k*wide*(1+(random()-.5)*.35),z+(random()-.5)*.12,(Math.abs(k) === 1 ? -.03 : tall)+(random()-.5)*.02)))
  for (let i = 0; i < fan.length-1; i++) for (let k = 0; k < 3; k++) {
    const tone = () => i ? earth() : '#24180f'
    spill.tri(fan[i][k],fan[i][k+1],fan[i+1][k+1],under,tone())
    spill.tri(fan[i][k],fan[i+1][k+1],fan[i+1][k],under,tone())
  }
  return {mouth:shape.done(), spill:spill.done()}
}
