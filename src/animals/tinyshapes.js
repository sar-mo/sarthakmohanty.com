import * as THREE from 'three'
import { gem, joined, mirrored, patterned, rod, sheer } from './pieces.js'

const {clamp, smoothstep} = THREE.MathUtils

/*
 * What the smallest animals are made of. All of them face -z. They are mostly seen as a few
 * pixels, but somebody may take a picture of one, so everything is there that tells what it is.
 */
const both = make => [-1,1].flatMap(make)
const outline = points => new THREE.ShapeGeometry(new THREE.Shape(points.map(([x,z]) => new THREE.Vector2(x,-z)))).rotateX(-Math.PI/2)
/* A pair of wings lying out to the sides: the clear part, and the veins that hold it up. */
function wings(edge, veins, wide, dark, mark) {
  const clear = joined([[outline(edge),'#ffffff']])
  const ribs = veins.map(line => [rod(line.map(([x,z]) => [x,.001,z]),line.map((_,i) => wide*(1-.6*i/(line.length-1)))),dark])
  if (mark) ribs.push([sheer(outline(mark)).translate(0,.003,0),dark])
  const frame = joined(ribs)
  return {clear:[clear,mirrored(clear)], frame:[frame,mirrored(frame)]}
}

/* A wood ant: a dark head and tail with a red chest between them, on a waist as thin as a
   thread. `limb` says what each corner does: swing with the walk, feel about, or be carried. */
export function antShape() {
  const parts = [], limb = []
  const add = (geometry, tone, swing = 0, job = 0) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    parts.push([flat,tone])
    for (let i = 0; i < flat.attributes.position.count; i++) limb.push(swing,job)
  }
  const head = gem(.02,.0155,.022), {position} = head.attributes
  // Broad at the back and narrow at the jaws.
  for (let i = 0; i < position.count; i++) position.setX(i,position.getX(i)*(1+12*position.getZ(i)))
  add(head.translate(0,.029,-.052),(x,y) => y > .034 ? '#84402a' : '#55251b')
  add(gem(.0125,.0135,.017).translate(0,.031,-.02),(x,y) => y > .034 ? '#b4602f' : '#8c4124')
  add(gem(.0095,.0105,.014).translate(0,.027,.001),(x,y) => y > .03 ? '#a85529' : '#7d3a21')
  add(gem(.0045,.011,.004,0).translate(0,.026,.0195),'#a85529')
  add(rod([[0,.022,.008],[0,.021,.032]],[.0032,.0032]),'#7d3a21')
  add(gem(.024,.0225,.033,2).translate(0,.029,.058),(x,y) => y > .043 ? '#503129' : y > .03 ? '#3a2420' : '#291816')
  for (const s of [-1,1]) {
    add(gem(.0045,.005,.006,0).translate(s*.0185,.033,-.053),'#120c0d')
    add(rod([[s*.008,.022,-.068],[s*.0115,.02,-.079],[s*.001,.019,-.087]],[.0038,.003,.0008]),'#34160f')
    const legs = [[[.008,.022,-.026],[.03,.043,-.044],[.05,.006,-.064],[.057,.001,-.074]],[[.008,.022,-.014],[.036,.046,-.01],[.06,.006,-.001],[.069,.001,.004]],[[.008,.022,-.001],[.036,.05,.022],[.061,.006,.054],[.068,.001,.067]]]
    legs.forEach((leg,i) => add(rod(leg.map(([x,y,z]) => [s*x,y,z]),[.0034,.003,.0019,.0014]),(x,y) => y < .008 ? '#33180f' : '#6b3020',(i+(s > 0 ? 1 : 0))%2 ? 1 : -1))
    add(rod([[s*.006,.036,-.066],[s*.025,.052,-.08],[s*.021,.041,-.1],[s*.013,.035,-.118]],[.002,.0018,.0021,.0024]),'#4b2019',0,-1)
  }
  // A bit of leaf with a crease down it, held up in its jaws.
  const leaf = outline([[0,-.045],[.026,-.03],[.034,.004],[.018,.036],[-.014,.04],[-.034,.012],[-.027,-.028]]), at = leaf.attributes.position
  for (let i = 0; i < at.count; i++) at.setY(i,Math.abs(at.getX(i))*.45)
  add(leaf.rotateX(-.95).translate(0,.06,-.062),x => x > 0 ? '#ffffff' : '#d9d9d9',0,1)
  const shape = joined(parts)
  shape.setAttribute('limb',new THREE.Float32BufferAttribute(limb,2))
  return shape
}

/* A seven-spotted ladybird, standing on y = 0. The wing cases turn about `hinge`. */
export function ladybirdShapes() {
  const hinge = [.005,.03,-.032], [a,b,c] = [.047,.044,.052], [y0,z0] = [.012,.01]
  const body = joined([
    [gem(.037,.012,.047).translate(0,.017,.006),'#1d1517'], [gem(.035,.026,.042).translate(0,.02,.01),'#30232a'],
    // Black, with white cheeks.
    [new THREE.SphereGeometry(1,10,3,0,Math.PI*2,0,Math.PI/2).scale(.033,.028,.024).translate(0,.013,-.032),(x,y,z) => Math.abs(x) > .016 && z < -.029 ? '#f6eddb' : '#211a1f'],
    [gem(.0165,.012,.0135).translate(0,.02,-.056),'#211a1f'],
    ...both(s => [
      [gem(.005,.0035,.005,0).translate(s*.0085,.0285,-.058),'#f6eddb'],
      [rod([[s*.008,.021,-.064],[s*.017,.027,-.074],[s*.023,.025,-.081]],[.0018,.0015,.003]),'#211a1f'],
      ...[-.026,.002,.03].map(z => [rod([[s*.024,.013,z],[s*.05,.018,z*1.2],[s*.058,.001,z*1.45]],[.004,.0034,.0018]),'#211a1f'])])
  ])
  const dome = (x, z, up = 0) => {
    const high = Math.sqrt(Math.max(0,1-(x/a)**2-(z/c)**2))
    return new THREE.Vector3(x,b*high,z).addScaledVector(new THREE.Vector3(x/a,high,z/c).normalize(),up)
  }
  const half = new THREE.SphereGeometry(1,8,5,Math.PI/2,Math.PI,0,Math.PI/2).scale(a,b,c)
  // One facet is paler, where the sky would shine on it.
  const parts = [[half,(x,y,z) => y > .033 && x > .008 && x < .03 && z < -.004 ? '#f0705a' : y < .012 ? '#a9231c' : '#d8331f']]
  const patch = list => {
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(list.flatMap(v => v.toArray()),3))
    parts.push([shape,'#1d1419'])
  }
  for (const [x,z,r] of [[0,-.034,.0125],[.026,-.014,.0105],[.021,.017,.0125],[.036,.014,.0085]]) {
    const ring = Array.from({length:7},(_,k) => dome(Math.max(0,x+Math.sin(k/7*6.283)*r),z+Math.cos(k/7*6.283)*r,.0022))
    const middle = dome(x,z,.0032)
    patch(ring.flatMap((p,k) => [middle,p,ring[(k+1)%7]]))
  }
  // The line down the back, where the two of them meet.
  for (let i = 0; i < 8; i++) {
    const [p,q] = [i,i+1].map(k => (k/8*2-1)*c*.985)
    patch([dome(0,p,.0016),dome(0,q,.0016),dome(.0024,p,.0016),dome(.0024,p,.0016),dome(0,q,.0016),dome(.0024,q,.0016)])
  }
  const shell = sheer(joined(parts).translate(-hinge[0],y0-hinge[1],z0-hinge[2]))
  return {hinge, body, shells:[shell,mirrored(shell)],
    ...wings([[0,0],[.035,-.016],[.1,-.018],[.122,.004],[.108,.03],[.05,.036],[.012,.018]],[[[0,0],[.035,-.016],[.1,-.018],[.12,.002]],[[.01,.004],[.06,.008],[.1,.018]]],.0022,'#6f5d58')}
}

/* A pill bug: seven plates and a few small ones, each lying over the next like roof tiles. */
export function pillbugShapes(plates, long) {
  const gap = long/plates
  const girth = Array.from({length:plates},(_,i) => .064*Math.sin((i+1.1)/(plates+1.2)*Math.PI)**.5)
  const rows = [[-.72,.93],[.5,1.04],[.72,1.06]], sides = 8
  const segments = girth.map((r,i) => {
    const list = []
    const at = (row, k) => {
      const [z,wide] = rows[row], a = k/sides*Math.PI
      return [-Math.cos(a)*r*wide*1.04,Math.sin(a)*r*wide,(z+(k%sides ? 0 : .22))*gap]
    }
    for (let row = 0; row < 2; row++) for (let k = 0; k < sides; k++) list.push(at(row,k),at(row+1,k),at(row,k+1),at(row,k+1),at(row+1,k),at(row+1,k+1))
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(list.flat(),3))
    return joined([[shape,(x,y,z) => {
      if (z > .42*gap) return '#8e8a97'
      if (Math.abs(Math.abs(x)-r*.52) < r*.2 && i > 0 && i < 7) return '#948c86'
      if (y > r*.7) return i%2 ? '#75727f' : '#807d8a'
      return '#57555f'
    }]])
  })
  const head = joined([[gem(.035,.029,.016),'#57555f'],...both(s => [[gem(.0065,.0065,.0055,0).translate(s*.022,.013,-.009),'#17141a']])])
  const tail = joined([[gem(.032,.026,.014),'#66636f'],...both(s => [[rod([[s*.01,-.012,.008],[s*.012,-.015,.016]],[.005,.001]),'#aaa5ae']])])
  // Two sets of legs that take turns.
  const legs = [0,1].map(odd => joined(both(s => Array.from({length:7},(_,i) => i).filter(i => (i+(s > 0 ? 1 : 0))%2 === odd)
    .map(i => {
      const z = (i-3)*.021
      return [rod([[s*.035,.02,z],[s*.066,.022,z*1.06],[s*.078,.001,z*1.12]],[.0045,.0036,.0014]),'#cbbca6']
    }))))
  const feelers = joined(both(s => [[rod([[s*.012,.024,-.098],[s*.036,.036,-.112],[s*.045,.03,-.13],[s*.056,.01,-.15]],[.0035,.0032,.0028,.0012]),'#8d7f82']]))
  return {gap, girth, segments, head, tail, legs, feelers}
}

/* A bumblebee, whose coat is rows of tufts that lie over one another: yellow at the collar
   and round the middle, white at the tail. */
export function beeShapes() {
  const coat = [], yellow = '#efb52f', black = '#2b2229', white = '#f7f0e2', sides = 9
  // From, how wide there, to, how wide there.
  for (const [n,[z0,r0,z1,r1,tone]] of [[-.118,.018,-.088,.045,yellow],[-.1,.038,-.062,.05,black],[-.07,.044,-.036,.044,'#3b2f35'],
    [-.046,.03,-.014,.053,yellow],[-.022,.045,.018,.055,black],[.01,.046,.042,.05,black],[.032,.042,.066,.037,white],[.056,.03,.086,.012,white]].entries()) {
    const list = [], ring = (r, z, k) => { const a = k/sides*2*Math.PI+n*.35; return [Math.sin(a)*r,Math.cos(a)*r*.96,z] }
    for (let k = 0; k < sides; k++) {
      const p = ring(r0,z0,k), q = ring(r0,z0,k+1), u = ring(r1,z1-.012,k), v = ring(r1,z1-.012,k+1), tuft = ring(r1*1.05,z1+.006,k+.5)
      list.push(p,u,q, q,u,v, u,tuft,v)
    }
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(list.flat(),3))
    coat.push([shape,tone])
  }
  const body = joined([...coat, [gem(.04,.038,.04).translate(0,0,-.068),'#3b2f35'],
    [gem(.025,.026,.018).translate(0,-.012,-.12),black], [gem(.012,.012,.008,0).translate(0,-.006,-.137),yellow],
    ...both(s => [
      [gem(.009,.016,.012).translate(s*.022,-.008,-.124),'#0f0b12'],
      [rod([[s*.008,.006,-.134],[s*.019,.02,-.15],[s*.024,.01,-.172]],[.0026,.0024,.0034]),black]])
  ])
  const legs = joined(both(s => [
    [rod([[s*.02,-.034,-.09],[s*.044,-.05,-.098],[s*.05,-.075,-.108]],[.0055,.0045,.002]),black],
    [rod([[s*.022,-.036,-.066],[s*.054,-.05,-.06],[s*.062,-.08,-.056]],[.0055,.0045,.002]),black],
    [rod([[s*.022,-.034,-.046],[s*.05,-.036,-.014],[s*.05,-.066,.03],[s*.054,-.08,.044]],[.006,.0065,.006,.002]),black]]))
  const load = new THREE.OctahedronGeometry(.017,1).scale(.8,1.2,1.4)
  return {body, legs, load, ...wings(
    [[0,-.006],[.05,-.022],[.1,-.014],[.112,.008],[.096,.026],[.07,.03],[.074,.05],[.05,.06],[.02,.04],[0,.014]],
    [[[0,-.006],[.05,-.022],[.1,-.014],[.112,.008]],[[.004,.004],[.05,.004],[.094,.022]],[[.004,.01],[.04,.032],[.056,.055]]],.0024,'#5b4a4e')}
}

/* A dragonfly: two great eyes, a thick green chest, and a long blue tail ringed with black.
   The head turns by itself, on a neck at `neck`. */
export function dragonflyShapes() {
  const dark = '#22303a', tail = []
  // Every joint a little lower than the one before, and swollen again near the end.
  const joints = [[-.012,.024,.021],[.03,.027,.017],[.078,.026,.0145],[.13,.022,.014],[.18,.016,.016],[.222,.009,.0175],[.25,.004,.011]]
  for (let i = 1; i < joints.length; i++) {
    const [[z0,y0,r0],[z1,y1,r1]] = [joints[i-1],joints[i]], long = z1-z0
    const part = new THREE.CylinderGeometry(r1,r0,long,6,2,i === joints.length-1).rotateX(Math.PI/2).rotateX(Math.atan2(y0-y1,long)).translate(0,(y0+y1)/2,(z0+z1)/2)
    tail.push([part,(x,y,z) => z > (z0+z1)/2 && i < 6 && z > z1-long*.42 ? dark : i > 4 ? '#6fd0ea' : y > (y0+y1)/2 ? '#4aa9dc' : '#2f78b0'])
  }
  tail.push(...both(s => [[rod([[s*.004,.004,.248],[s*.009,.002,.272]],[.0045,.0015]),dark]]))
  const body = joined([...tail,
    [gem(.03,.036,.046).translate(0,.028,-.05),(x,y,z) => Math.abs(z+.052) < .009 ? dark : y > .035 ? '#8dbb4c' : '#5f9440'],
    [gem(.018,.02,.016,0).translate(0,.03,-.092),dark],
    ...both(s => [-.082,-.068,-.054].map((z,i) => [rod([[s*.012,.004,z],[s*(.034+.006*i),-.012,z-.016],[s*(.026+.008*i),-.038,z-.012+.012*i]],[.0042,.0034,.0016]),dark]))
  ])
  const head = joined([[gem(.019,.017,.014).translate(0,-.004,-.016),'#d9d27a'], [gem(.01,.008,.008,0).translate(0,-.008,-.028),dark],
    ...both(s => [[gem(.021,.023,.021).translate(s*.0175,.005,-.012),(x,y) => y > .012 ? '#3fb7ae' : '#1d6f78']])])
  const wide = .0032
  return {body, head, neck:[0,.033,-.1],
    fore:wings([[0,-.008],[.05,-.022],[.16,-.026],[.212,-.014],[.22,.002],[.19,.018],[.1,.022],[.03,.014]],[[[0,-.008],[.05,-.022],[.16,-.026],[.216,-.008]],[[0,0],[.1,-.006],[.2,.006]]],wide,dark,[[.17,-.025],[.2,-.017],[.198,-.008],[.169,-.015]]),
    hind:wings([[0,-.006],[.05,-.016],[.15,-.014],[.2,.002],[.202,.018],[.16,.038],[.08,.05],[.025,.04]],[[[0,-.006],[.05,-.016],[.15,-.014],[.202,.008]],[[0,.004],[.09,.014],[.17,.026]]],wide,dark,[[.155,-.013],[.186,-.003],[.183,.006],[.153,-.003]])}
}

/* An orb-weaver, its back toward +y. A limb is one long, to be made as long as it should be. */
export function weaverShapes() {
  const belly = new THREE.SphereGeometry(1,9,7)
  const at = belly.attributes.position
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i)
    // Broad shoulders in front, drawn to a point at the spinnerets.
    const wide = (.056+.012*smoothstep(-z,-.6,.6))*(1-.32*smoothstep(z,.25,1))
    at.setXYZ(i,x*wide,y*.046+.006*(1-z*z),z*.066)
  }
  const abdomen = patterned(belly,(x,y,z) => {
    if (y < -.008) return '#4a3226'
    const side = Math.abs(x)
    // A pale leaf shape down the middle, with a dark scalloped border.
    if (side < .014+.012*Math.max(0,Math.sin(z*95+.5)) && y > .02) return '#fbeecb'
    if (side > .036 || Math.sin(z*95+2.4) > .8) return '#6a3a22'
    return '#d8862c'
  })
  const chest = patterned(new THREE.SphereGeometry(1,7,5).scale(.036,.026,.048),(x,y,z) => Math.abs(x) < .012 && z > -.02 ? '#d9b98a' : '#8a5a38')
  const limb = (thick,thin,bands) => patterned(new THREE.CylinderGeometry(thin,thick,1,4,bands.length).rotateX(-Math.PI/2).translate(0,0,-.5),
    (x,y,z) => bands[clamp(Math.floor(-z*bands.length),0,bands.length-1)])
  return {abdomen, chest,
    thigh:limb(.0135,.012,['#a8672f','#a8672f','#6e4326']),
    shin:limb(.012,.006,['#c08a4c','#a8672f','#6e4326']),
    palp:limb(.008,.006,['#c99a5c','#5a3723'])}
}
