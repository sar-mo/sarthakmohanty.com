import * as THREE from 'three'
import { blades, joined, skin } from './finch.js'

/*
 * The shape of a small bird that has only just got out of its egg. It is a ball of down
 * with a second ball sunk into it: no neck, eyes low and wide apart, and a mouth that
 * is too wide for it, with the soft pale corners only young birds have. The stubs of
 * its first feathers are the blue of its father's cap. It looks along +z and stands on y = 0.
 */
const down = '#ffda66', soft = '#ffe592', pale = '#ffeaa8', crown = '#fcce66'
const quill = '#74879c', bar = '#fff3d2', bill = '#ee7f22', lip = '#ffe67c', gape = '#f2603a', deep = '#a92c2c', shank = '#dc8250', dark = '#1c1518'
// It lives in the shade, and has to be seen there.
export const glow = geometry => {
  const {array} = geometry.attributes.color
  for (let i = 0; i < array.length; i++) array[i] *= 1.6
  return geometry
}

// Each ball: how high its middle is, half its height, width and depth, and how much wider it is below.
const body = {y:.053, h:.047, w:.0665, d:.064, sag:.14}, head = {y:.032, h:.047, w:.0575, d:.0545, sag:.1}
// The skin of one, never quite even. Each face has one colour, picked by where its middle is.
function ball({y, h, w, d, sag}, paint) {
  const geometry = new THREE.IcosahedronGeometry(1,2), {position} = geometry.attributes, color = [], tone = new THREE.Color(), at = new THREE.Vector3(), mid = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    at.fromBufferAttribute(position,i)
    const wide = (1-sag*at.y)*(1+.022*Math.sin(at.x*9+at.y*13+at.z*7))
    position.setXYZ(i,at.x*w*wide,y+at.y*h,at.z*d*wide)
  }
  for (let i = 0; i < position.count; i += 3) {
    mid.set(0,0,0)
    for (let j = 0; j < 3; j++) mid.add(at.fromBufferAttribute(position,i+j))
    mid.divideScalar(3)
    tone.set(paint(mid.x,mid.y,mid.z)).multiplyScalar(1+.035*Math.sin(i*2.3))
    for (let j = 0; j < 3; j++) color.push(tone.r,tone.g,tone.b)
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  return geometry
}
// A point on it, `turn` round from the front.
function on({y:middle, h, w, d, sag}, turn, y) {
  const up = (y-middle)/h, wide = Math.sqrt(1-up*up)*(1-sag*up)
  return v(Math.sin(turn)*w*wide,y,Math.cos(turn)*d*wide)
}
const v = (x, y, z) => new THREE.Vector3(x,y,z)
// A pointed wisp, three sided, with its foot just under the skin.
function wisp(paint, foot, tip, wide) {
  const along = tip.clone().sub(foot).normalize(), side = new THREE.Vector3(0,1,0).cross(along)
  if (side.lengthSq() < .01) side.set(1,0,0)
  side.normalize()
  const over = along.clone().cross(side), at = [0,1,2].map(i => foot.clone().addScaledVector(side,Math.cos(i*2.1+.5)*wide).addScaledVector(over,Math.sin(i*2.1+.5)*wide).toArray())
  return at.map((a, i) => [paint,a,at[(i+1)%3],tip.toArray()])
}
// Down that lies in tufts over the skin and lifts at the ends, so that it has no clean edge.
const fluff = (shape, rows, paint) => blades(rows.flatMap(([y,count,long,from,to]) => Array.from({length:count}, (_, i) => {
  const turn = from+(to-from)*(i+.5+.35*Math.sin(i*4.7+y*200))/count, foot = on(shape,turn,y+.007*Math.sin(i*2.7)), {y:up} = foot
  const lift = .45+.25*Math.sin(i*4.1), out = v(Math.sin(turn+.3*Math.sin(i*3.1))*lift,-1,Math.cos(turn+.3*Math.sin(i*3.1))*lift).multiplyScalar(long*(1+.3*Math.sin(i*5.3)))
  return wisp(paint(foot.x,up,foot.z),foot.clone().multiply(v(.93,1,.93)),foot.add(out),.011)
}).flat()))

const coat = (x, y, z) => z > .008 && y < .052 ? pale : y > .06 && z < -.02 ? crown : y < .04 ? soft : down
const face = (x, y, z) => y > .056 || z < -.026 && y > .02 ? crown : y < .028 ? soft : down

// Where an eye is: low, and further round than ours.
const look = .82, eyeline = .034
const placed = (geometry, side, {x, z} = on(head,side*look,eyeline)) => geometry.rotateY(side*look).translate(x,0,z)

function shapes() {
  const trunk = joined([
    ball(body,coat),
    fluff(body,[[.026,15,.008,.2,2*Math.PI+.2],[.044,13,.013,.3,2*Math.PI-.3],[.07,10,.015,.7,2*Math.PI-.7]],coat),
    // Hardly a tail at all.
    blades([-1,0,1].map(i => [quill,[i*.01-.007,.05,-.05],[i*.01+.007,.05,-.05],[i*.016+.006,.052,-.097+Math.abs(i)*.006],[i*.016-.006,.052,-.097+Math.abs(i)*.006]]))
  ])
  const skull = joined([
    ball(head,face),
    fluff(head,[[.008,11,.01,.75,2*Math.PI-.75],[.036,8,.013,1.35,2*Math.PI-1.35],[.058,7,.011,1.1,2*Math.PI-1.1]],face)
  ])
  // Measured from the line they shut on.
  const eyes = joined([-1,1].flatMap(side => [
    placed(skin([[-.004,0,.013,.014],[.0012,0,.012,.013],[.0034,0,.0075,.008],[.0037,0,0,0]],8,dark),side),
    placed(blades([['#ffffff',[-.0005,.0085,.004],[-.006,.005,.004],[-.0025,.0005,.0042],[.0025,.004,.0042]]]),side)
  ]))
  // What is left of the wet down stands up over its eyes.
  const tuft = blades([[-.03,.3,.009,-.008],[-.02,.6,.011,-.007],[-.005,1.1,.018,-.006],[.004,.8,.02,.005],[.021,.5,.011,.008],[.031,.4,.008,.007]].flatMap(([x,back,tall,sway]) =>
    wisp(crown,v(x,-.003-x*x*14,-.002),v(x+sway,tall-x*x*14,-.004-.018*back),.0065)))
  const wide = .022, long = .038
  const mandible = way => blades([
    [bill,[-wide,-.002,0],[0,-.002*way,long],[0,(way > 0 ? .0165 : -.0105),.002]],
    [bill,[wide,-.002,0],[0,-.002*way,long],[0,(way > 0 ? .0165 : -.0105),.002]]
  ])
  // The inside of the mouth: a kite between both tips and both corners, with a pale lip all round.
  const rim = [[0,1,1],[1,0,0],[0,-1,1],[-1,0,0]].map(([x,y,z]) => v(x*wide,y*long,z*long)), pit = v(0,0,.008)
  const inner = rim.map(p => p.clone().lerp(pit,.24)), mid = rim.map(p => p.clone().lerp(pit,.6))
  const throat = blades(rim.flatMap((p, i) => { const j = (i+1)%4; return [
    [lip,p.toArray(),rim[j].toArray(),inner[j].toArray(),inner[i].toArray()],
    [gape,inner[i].toArray(),inner[j].toArray(),mid[j].toArray(),mid[i].toArray()],
    [deep,mid[i].toArray(),mid[j].toArray(),pit.toArray()]
  ] }))
  const corners = joined([-1,1].map(side => skin([[-.008,0,0,0],[0,0,.0065,.0062],[.012,.001,0,0]],5,lip).rotateY(-side*.45).translate(side*wide,-.003,.001)))
  const wing = side => blades([
    [crown,[0,.012,.02],[0,.012,-.02],[side*.012,-.012,-.024],[side*.014,-.014,.017]],
    [bar,[side*.014,-.014,.017],[side*.012,-.012,-.024],[side*.0125,-.02,-.029],[side*.0145,-.022,.013]],
    [quill,[side*.0145,-.022,.013],[side*.0125,-.02,-.029],[side*.003,-.03,-.05],[side*.004,-.045,-.034],[side*.011,-.038,-.006]]
  ])
  const foot = blades([
    ...wisp(shank,v(0,.03,0),v(0,-.004,.001),.0055),
    ...[-.5,0,.5].flatMap(turn => wisp(shank,v(0,.004,-.002),v(Math.sin(turn)*.03,.001,Math.cos(turn)*.032),.0055)),
    ...wisp(shank,v(0,.004,.002),v(0,.001,-.018),.005)
  ])
  return {trunk,skull,eyes,tuft,upper:mandible(1),lower:mandible(-1),throat,corners,wings:[wing(-1),wing(1)],foot}
}

export function hatchling(zoo) {
  const shape = shapes(), part = name => zoo.part(glow(shape[name]))
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), legs = new THREE.Group()
  root.rotation.order = body.rotation.order = neck.rotation.order = 'YXZ'
  const [trunk,skull,eyes,tuft,upper,lower,throat,corners] = ['trunk','skull','eyes','tuft','upper','lower','throat','corners'].map(part)
  for (const piece of [upper,lower,throat,corners]) piece.position.set(0,.02,.053)
  eyes.position.y = eyeline
  tuft.position.y = .076
  const wings = shape.wings.map((wing, i) => {
    const node = zoo.part(glow(wing))
    node.position.set(i ? .052 : -.052,.08,.004)
    body.add(node)
    node.scale.setScalar(1.3)
    return node
  })
  glow(shape.foot)
  const feet = [-1,1].map(side => {
    const node = zoo.part(shape.foot)
    node.position.set(side*.026,0,.014)
    node.rotation.y = side*.25
    legs.add(node)
    return node
  })
  neck.position.y = nape
  neck.add(skull,eyes,tuft,upper,lower,throat,corners)
  body.add(trunk,neck)
  root.add(body,legs)
  zoo.add(root)
  return {root,body,neck,legs,eyes,tuft,upper,lower,throat,corners,wings,feet}
}
export const nape = .08
