import * as THREE from 'three'
import { gathered } from '../plants/flora.js'

/*
 * The shape of a small bird, about half a unit from beak to tail, and the
 * joints that move it. It looks along +z and stands on y = 0.
 */
const size = 1.95
const hip = .096
const coats = {
  he:{cap:'#7fa6d4', cheek:'#f59676', back:'#8c5440', breast:'#ffa582', belly:'#fff0de', rump:'#7f8a68', wing:'#3f3a47', edge:'#8c7867', bar:'#fbf3e4', tail:'#37333f', beak:'#7e8ca0'},
  she:{cap:'#96784f', cheek:'#dcbc8c', back:'#927449', breast:'#f8dfb0', belly:'#fcf1da', rump:'#8f8a5c', wing:'#463a32', edge:'#9c866a', bar:'#fbf0da', tail:'#4e433c', beak:'#a08b76'}
}

const shaded = (position, color) => {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  return geometry
}
/* A skin over a row of rings along z: [z, y, half width, half height]. Each
   face has one colour, picked by where its middle is. */
export function skin(rings, sides, paint) {
  const position = [], color = [], tone = new THREE.Color()
  const point = ([z,y,w,h], j) => { const a = (j+.5)/sides*2*Math.PI; return [Math.sin(a)*w,y+Math.cos(a)*h,z] }
  const face = (...at) => {
    const middle = i => (at[0][i]+at[1][i]+at[2][i])/3
    tone.set(typeof paint === 'function' ? paint(middle(0),middle(1),middle(2)) : paint)
    for (const p of at) { position.push(...p); color.push(tone.r,tone.g,tone.b) }
  }
  for (let i = 0; i < rings.length-1; i++) for (let j = 0; j < sides; j++) {
    const a = point(rings[i],j), b = point(rings[i],j+1), c = point(rings[i+1],j), d = point(rings[i+1],j+1)
    if (rings[i][2]) face(a,c,b)
    if (rings[i+1][2]) face(b,c,d)
  }
  return shaded(position,color)
}
/* Flat pieces such as feathers, seen from both sides. Each is a fan of points. */
export function blades(list) {
  const position = [], color = [], tone = new THREE.Color()
  for (const [paint,...at] of list) {
    tone.set(paint)
    for (let i = 1; i < at.length-1; i++) for (const p of [at[0],at[i],at[i+1],at[0],at[i+1],at[i]]) { position.push(...p); color.push(tone.r,tone.g,tone.b) }
  }
  return shaded(position,color)
}
export const joined = shapes => shaded(...['position','color'].map(name => shapes.flatMap(shape => [...shape.attributes[name].array])))

function shapes(coat) {
  const body = skin([[-.118,.012,0,0],[-.105,.012,.02,.017],[-.06,.004,.045,.043],[.0,-.002,.059,.06],[.055,.004,.057,.06],[.098,.024,.04,.044],[.122,.04,.022,.026]],8,(x,y,z) => {
    if (y > .03+.1*Math.max(0,z)) return z < -.05 ? coat.rump : z > .085 ? coat.cap : coat.back
    if (z < -.045) return coat.belly
    return z < .015 && y < -.015 ? coat.belly : coat.breast
  })
  // Measured from the neck, and a little flat on top.
  const head = joined([
    skin([[-.036,.006,0,0],[-.026,.012,.03,.03],[.006,.018,.043,.041],[.036,.014,.034,.032],[.053,.008,.014,.014]],7,(x,y,z) => y > .03 || z < -.012 && y > .005 ? coat.cap : coat.cheek),
    // The eye is only a dark facet, so it never stares.
    blades([-1,1].map(s => ['#1d1a1f',[s*.0425,.030,.015],[s*.0405,.030,.030],[s*.0405,.017,.030],[s*.0435,.017,.015]])),
    skin([[.044,.011,.013,.010],[.094,.005,0,0]],4,coat.beak)
  ])
  const jaw = skin([[0,0,.010,.006],[.04,.004,0,0]],3,coat.beak)
  // Two halves with a notch between, pale at the outer edges.
  const tail = blades([-1,1].flatMap(s => [
    [coat.tail,[0,.004,.01],[s*.017,.002,.01],[s*.026,0,-.125],[s*.004,.004,-.112]],
    [coat.bar,[s*.017,.001,.0],[s*.026,-.002,-.02],[s*.036,-.003,-.122],[s*.026,-.001,-.125]]
  ]))
  // Shut wings, lying along the flanks and crossing over the rump.
  const shut = blades([-1,1].flatMap(s => [
    [coat.back,[s*.036,.046,.062],[s*.062,.016,.056],[s*.056,.036,.024],[s*.040,.052,.0]],
    [coat.bar,[s*.050,.038,.030],[s*.062,.0,.044],[s*.067,-.002,.0],[s*.058,.036,-.004]],
    [coat.wing,[s*.040,.052,.0],[s*.062,.024,.004],[s*.067,-.002,.006],[s*.052,-.004,-.055],[s*.018,.022,-.150],[s*.022,.044,-.07]],
    [coat.edge,[s*.0665,.012,.0],[s*.0665,.004,.0],[s*.050,.006,-.062],[s*.034,.018,-.095]]
  ]))
  // An open wing, elbow to shoulder and wrist to tip. It spreads along +x.
  const arm = blades([
    [coat.back,[0,0,.034],[.095,.004,.052],[.098,.002,.016],[0,0,.004]],
    [coat.bar,[0,.001,.006],[.098,.003,.018],[.099,.002,-.004],[0,.0,-.012]],
    [coat.wing,[0,0,-.010],[.099,.002,-.004],[.102,-.002,-.055],[.0,-.004,-.052]]
  ])
  const hand = blades([
    [coat.wing,[0,0,.052],[.075,0,.036],[.150,0,-.022],[.146,0,-.036],[.112,0,-.052],[.066,0,-.062],[0,0,-.055]],
    [coat.bar,[0,.0015,.016],[.052,.0015,.008],[.050,.0015,-.008],[0,.0015,-.006]]
  ])
  return {body,head,jaw,tail,shut,arm,hand}
}

const shank = '#8c6656'
const leg = gathered([
  {geometry:new THREE.CylinderGeometry(.0085,.0065,.096,3).translate(0,-.048,0),color:shank},
  {geometry:new THREE.ConeGeometry(.012,.052,3).rotateX(Math.PI/2).translate(0,-.091,.016),color:shank},
  {geometry:new THREE.ConeGeometry(.008,.03,3).rotateX(-Math.PI/2).translate(0,-.091,-.012),color:shank}
])
const twig = gathered([
  {geometry:new THREE.CylinderGeometry(.009,.012,.27,3).rotateZ(Math.PI/2),color:'#6b4836'},
  {geometry:new THREE.CylinderGeometry(.006,.009,.08,3).rotateZ(.9).translate(.05,.026,0),color:'#8a6850'}
])
const blade = blades([
  ['#d9c377',[-.12,-.045,-.03],[-.05,.003,-.006],[-.05,-.007,.006]],
  ['#c8b45e',[-.05,.003,-.006],[-.05,-.007,.006],[.05,-.007,.006],[.05,.003,-.006]],
  ['#e2d08c',[.05,.003,-.006],[.05,-.007,.006],[.14,-.06,.0]]
])

const X = new THREE.Vector3(1,0,0)
const level = new THREE.Quaternion(), glance = new THREE.Quaternion(), way = new THREE.Euler(0,0,0,'YXZ')

/* What can be asked of a bird. All of it eases toward whatever was last asked. */
export const relaxed = {pitch:.52, crouch:.1, turn:0, nod:0, tilt:0, tail:-.12, fan:0, beak:0, fluff:0, roll:0}
const quick = {pitch:15, crouch:16, turn:26, nod:24, tilt:20, tail:18, fan:14, beak:30, fluff:4, roll:12}
const joints = Object.keys(relaxed)

export function finch(zoo, sex) {
  const shape = shapes(coats[sex])
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group()
  root.rotation.order = 'YXZ'
  body.rotation.order = 'YXZ'
  root.scale.setScalar(sex === 'he' ? size : size*.97)
  root.add(body)
  const trunk = zoo.part(shape.body), shut = zoo.part(shape.shut), tail = zoo.part(shape.tail)
  tail.position.set(0,.014,-.095)
  neck.position.set(0,.046,.104)
  const head = zoo.part(shape.head), jaw = zoo.part(shape.jaw)
  jaw.position.set(0,-.001,.046)
  neck.add(head,jaw)
  body.add(trunk,shut,tail,neck)
  const held = {twig:zoo.part(twig), grass:zoo.part(blade)}
  for (const thing of Object.values(held)) { thing.position.set(0,.003,.088); thing.visible = false; thing.scale.set(1.35,1.8,1.8); neck.add(thing) }
  const wings = [-1,1].map(side => {
    const shoulder = new THREE.Group(), arm = zoo.part(shape.arm), wrist = new THREE.Group(), hand = zoo.part(shape.hand)
    shoulder.position.set(side*.04,.034,.036)
    shoulder.scale.x = side
    shoulder.rotation.order = 'YXZ'
    wrist.position.set(.098,.002,0)
    wrist.add(hand)
    shoulder.add(arm,wrist)
    body.add(shoulder)
    return {side,shoulder,wrist,arm,hand}
  })
  const legs = [-1,1].map(side => {
    const part = zoo.part(leg)
    part.position.set(side*.025,hip,-.004)
    part.rotation.y = side*.22
    root.add(part)
    return part
  })
  zoo.add(root)
  const now = {...relaxed}, goal = {...relaxed}
  const bird = {
    root, neck, now, goal,
    // Wings: how far open, and where in the beat. Legs: how far drawn up.
    open:0, beat:0, reach:1, tuck:0, sit:0,
    ask(changes) { Object.assign(goal,relaxed,changes) },
    hold(what) { for (const name in held) held[name].visible = name === what },
    get holding() { return held.twig.visible ? 'twig' : held.grass.visible ? 'grass' : null },
    // Where the end of its beak is in the world.
    tip(target) { neck.updateWorldMatrix(true,false); return target.set(0,.002,.094).applyMatrix4(neck.matrixWorld) },
    pose(dt) {
      for (const joint of joints) now[joint] += (goal[joint]-now[joint])*(1-Math.exp(-quick[joint]*dt))
      const tall = hip*(1-.62*now.crouch)*(1-.55*bird.sit)
      body.position.y = tall
      body.rotation.set(-now.pitch,0,now.roll)
      const full = 1+now.fluff
      trunk.scale.set(full,full,1+now.fluff*.3)
      shut.scale.set(full,full,1)
      // The head keeps level whatever the body does.
      neck.quaternion.copy(level.setFromAxisAngle(X,now.pitch)).multiply(glance.setFromEuler(way.set(now.nod,now.turn,now.tilt)))
      jaw.rotation.x = .12+.5*now.beak
      tail.rotation.x = now.tail
      tail.scale.x = 1+now.fan*2.2
      const spread = bird.open > .06
      shut.visible = bird.open < .55
      for (const {side,shoulder,wrist,arm,hand} of wings) {
        arm.visible = hand.visible = spread
        if (!spread) continue
        // Down hard and flat, up again with the wrist folded in.
        const down = Math.sin(bird.beat), lag = Math.sin(bird.beat-1.1)
        shoulder.rotation.set(-.12*lag,side*(1-bird.open)*1.35,side*(.16+.95*down*bird.reach))
        shoulder.scale.set(side*(.45+.55*bird.open),1,.6+.4*bird.open)
        const fold = Math.max(0,Math.cos(bird.beat))*bird.reach
        wrist.rotation.set(0,fold*.5+(1-bird.open)*1.1,.5*lag*bird.reach-.1)
      }
      const show = bird.tuck < .75 && bird.sit < .5
      for (const part of legs) {
        part.visible = show
        part.position.y = tall
        part.rotation.x = bird.tuck*1.15
        part.scale.y = tall/hip*(1-.3*bird.tuck)
      }
    }
  }
  return bird
}
