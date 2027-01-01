import * as THREE from 'three'
import { gathered } from '../plants/flora.js'

/*
 * The shape of a small bird, about half a unit from beak to tail, and the
 * joints that move it. It looks along +z and stands on y = 0.
 */
const size = 1.95
const hip = .096
const coats = {
  he:{cap:'#7fa6d4', cheek:'#f59676', back:'#8c5440', breast:'#ffa582', belly:'#fff0de', rump:'#7f8a68', wing:'#3f3a47', edge:'#8c7867', bar:'#fbf3e4', tail:'#37333f', under:'#8f8896', beak:'#7e8ca0'},
  she:{cap:'#96784f', cheek:'#dcbc8c', back:'#927449', breast:'#f8dfb0', belly:'#fcf1da', rump:'#8f8a5c', wing:'#463a32', edge:'#9c866a', bar:'#fbf0da', tail:'#4e433c', under:'#a3937f', beak:'#a08b76'}
}

export const shaded = (position, color) => {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  geometry.computeVertexNormals()
  return geometry
}
/* A skin over a row of rings along z: [z, y, half width, half height]. Each
   face has one colour, picked by where its middle is, or by which one it is. */
export function skin(rings, sides, paint) {
  const position = [], color = [], tone = new THREE.Color()
  const point = ([z,y,w,h], j) => { const a = (j+.5)/sides*2*Math.PI; return [Math.sin(a)*w,y+Math.cos(a)*h,z] }
  const face = (i, j, ...at) => {
    const middle = i => (at[0][i]+at[1][i]+at[2][i])/3
    tone.set(typeof paint === 'function' ? paint(middle(0),middle(1),middle(2),i,j) : paint)
    for (const p of at) { position.push(...p); color.push(tone.r,tone.g,tone.b) }
  }
  for (let i = 0; i < rings.length-1; i++) for (let j = 0; j < sides; j++) {
    const a = point(rings[i],j), b = point(rings[i],j+1), c = point(rings[i+1],j), d = point(rings[i+1],j+1)
    if (rings[i][2]) face(i,j,a,c,b)
    if (rings[i+1][2]) face(i,j,b,c,d)
  }
  return shaded(position,color)
}
/* Flat pieces such as feathers, seen from both sides. Each is a fan of points. From below
   they are `under`, if that is given: a wing with the sky behind it lets some light through. */
export function blades(list, under) {
  const position = [], color = [], tone = new THREE.Color()
  for (const [paint,...at] of list) for (let i = 1; i < at.length-1; i++) {
    const [a,b,c] = [at[0],at[i],at[i+1]], up = (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]) > 0
    for (const [top,...face] of [[up,a,b,c],[!up,a,c,b]]) {
      tone.set(top || !under ? paint : under[paint] ?? paint)
      for (const p of face) { position.push(...p); color.push(tone.r,tone.g,tone.b) }
    }
  }
  return shaded(position,color)
}
/* An eye on the side `s` of a head: a little dome, and in it the sky. */
export function eye(s, x, y, z, r, {turn = .3, dark = '#17131a', rim} = {}) {
  const c = Math.cos(turn), n = Math.sin(turn)
  const on = (a, k, out) => { const along = Math.cos(a)*k*r; return [s*(x-along*n+out*r*c),y+Math.sin(a)*k*r,z+along*c+out*r*n] }
  const ring = (k, out) => Array.from({length:7},(_,i) => on(i/7*2*Math.PI,k,out))
  const edge = ring(1,.1), fan = edge.map((p,i) => [dark,on(0,0,.42),p,edge[(i+1)%7]])
  if (rim) fan.unshift([rim,...ring(1.38,.03)])
  return blades([...fan,['#fffdf6',on(1.1,.72,.36),on(2,.5,.5),on(1.5,.12,.6),on(.5,.5,.5)]])
}
export const joined = shapes => shaded(...['position','color'].map(name => shapes.flatMap(shape => [...shape.attributes[name].array])))

function shapes(coat) {
  // The line between one feather and the next.
  const vane = `#${new THREE.Color(coat.wing).lerp(new THREE.Color(coat.edge),.45).getHexString()}`
  const under = {[coat.wing]:coat.under, [coat.back]:coat.under, [coat.tail]:coat.under}
  const body = skin([[-.118,.012,0,0],[-.105,.012,.02,.017],[-.06,.004,.045,.043],[.0,-.002,.059,.06],[.055,.004,.057,.06],[.098,.024,.04,.044],[.122,.04,.022,.026],[.13,.042,0,0]],8,(x,y,z) => {
    if (y > .03+.1*Math.max(0,z)) return z < -.05 ? coat.rump : z > .085 ? coat.cap : coat.back
    if (z < -.045) return coat.belly
    return z < .015 && y < -.015 ? coat.belly : coat.breast
  })
  // Measured from the neck, and a little flat on top.
  const head = joined([
    skin([[-.036,.006,0,0],[-.026,.012,.03,.03],[.006,.018,.043,.041],[.036,.014,.034,.032],[.053,.008,.014,.014],[.056,.007,0,0]],7,(x,y,z) => y > .03 || z < -.012 && y > .005 ? coat.cap : coat.cheek),
    ...[-1,1].map(s => eye(s,.0395,.0235,.0215,.0088)),
    skin([[.044,.011,.013,.010],[.094,.005,0,0]],4,coat.beak)
  ])
  const jaw = skin([[0,0,.010,.006],[.04,.003,0,0]],3,coat.beak)
  // Two halves with a notch between, pale at the outer edges.
  const tail = blades([-1,1].flatMap(s => [
    [coat.tail,[0,.004,.01],[s*.017,.002,.01],[s*.026,0,-.125],[s*.015,.003,-.127],[s*.004,.004,-.112]],
    [coat.bar,[s*.017,.001,.0],[s*.026,-.002,-.02],[s*.036,-.003,-.122],[s*.026,-.001,-.125]],
    // Down and short feathers under the root of it, or it would be a card stuck in his back.
    [coat.belly,[0,-.016,.012],[s*.02,-.004,.012],[s*.017,-.003,-.05],[0,-.008,-.062]]
  ]),under)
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
    [coat.wing,[0,0,-.010],[.099,.002,-.004],[.102,-.002,-.055],[.084,-.003,-.05],[.07,-.003,-.058],[.05,-.003,-.05],[.035,-.004,-.057],[.0,-.004,-.052]],
    ...[.035,.07].map(x => [vane,[x+.006,.0005,-.012],[x+.002,-.0022,-.054],[x-.002,-.0022,-.054]])
  ],under)
  const hand = blades([
    // The long feathers stand apart at the tip.
    [coat.wing,[0,0,.052],[.075,0,.036],[.152,0,-.02],[.137,0,-.026],[.143,0,-.042],[.119,0,-.041],[.117,0,-.057],[.091,0,-.051],[.082,0,-.066],[.056,0,-.055],[.044,0,-.064],[.02,0,-.054],[0,0,-.057]],
    [coat.bar,[0,.0015,.016],[.052,.0015,.008],[.050,.0015,-.008],[0,.0015,-.006]],
    ...[[.137,-.036],[.112,-.051],[.079,-.06],[.042,-.058]].map(([x,z]) => [vane,[x*.35,.0012,-.012],[x+.002,.0012,z],[x-.002,.0012,z-.001]])
  ],under)
  return {body,head,jaw,tail,shut,arm,hand}
}

const shank = '#8c6656'
const leg = gathered([
  {geometry:new THREE.CylinderGeometry(.0085,.0065,.096,3).translate(0,-.048,0),color:shank},
  // Three toes in front and one behind, each to hold on with.
  ...[-.5,0,.5].map(turn => ({geometry:new THREE.ConeGeometry(.0068,turn ? .042 : .052,3).rotateX(Math.PI/2).translate(0,0,.018).rotateY(turn).translate(0,-.091,-.004),color:shank})),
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
const relaxed = {pitch:.52, crouch:.1, turn:0, nod:0, tilt:0, tail:-.12, fan:0, beak:0, fluff:0, roll:0, open:0, reach:0, rate:0, tuck:0}
const quick = {pitch:15, crouch:16, turn:26, nod:24, tilt:20, tail:18, fan:14, beak:30, fluff:4, roll:12, open:20, reach:20, rate:30, tuck:14}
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
  jaw.position.set(0,.0005,.046)
  neck.add(head,jaw)
  body.add(trunk,shut,tail,neck)
  const held = {twig:zoo.part(twig), grass:zoo.part(blade)}
  for (const thing of Object.values(held)) {
    thing.position.set(0,.003,.088)
    thing.visible = false
    thing.scale.set(1.35,1.8,1.8)
    neck.add(thing)
  }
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
    root, now, goal,
    // Where in the beat its wings are, and how far down it sits.
    beat:0, sit:0,
    // Whatever is not asked for goes back to how it is at rest, the wings and legs too.
    ask(changes) { Object.assign(goal,relaxed,changes) },
    // How far open, and if they are beating how wide and how fast.
    wings(open, reach = 0, rate = 0) { goal.open = open; goal.reach = reach; goal.rate = rate },
    hold(what) { for (const name in held) held[name].visible = name === what },
    get holding() { return held.twig.visible ? 'twig' : held.grass.visible ? 'grass' : null },
    // Where the end of its beak is in the world.
    tip(target) { neck.updateWorldMatrix(true,false); return target.set(0,.002,.094).applyMatrix4(neck.matrixWorld) },
    pose(dt) {
      for (const joint of joints) now[joint] += (goal[joint]-now[joint])*(1-Math.exp(-quick[joint]*dt))
      bird.beat += now.rate*dt
      const tall = hip*(1-.62*now.crouch)*(1-.55*bird.sit)
      body.position.y = tall
      body.rotation.set(-now.pitch,0,now.roll)
      const full = 1+now.fluff
      trunk.scale.set(full,full,1+now.fluff*.3)
      shut.scale.set(full,full,1)
      // The head keeps level whatever the body does.
      neck.quaternion.copy(level.setFromAxisAngle(X,now.pitch)).multiply(glance.setFromEuler(way.set(now.nod,now.turn,now.tilt)))
      jaw.rotation.x = -.11+.62*now.beak
      tail.rotation.x = now.tail
      tail.scale.x = 1+now.fan*2.2
      const spread = now.open > .06
      shut.visible = now.open < .55
      for (const {side,shoulder,wrist,arm,hand} of wings) {
        arm.visible = hand.visible = spread
        if (!spread) continue
        // Down hard and flat, up again with the wrist folded in.
        const down = Math.sin(bird.beat), lag = Math.sin(bird.beat-1.1)
        shoulder.rotation.set(-.12*lag,side*(1-now.open)*1.35,side*(.16+.95*down*now.reach))
        shoulder.scale.set(side*(.45+.55*now.open),1,.6+.4*now.open)
        const fold = Math.max(0,Math.cos(bird.beat))*now.reach
        wrist.rotation.set(0,fold*.5+(1-now.open)*1.1,.5*lag*now.reach-.1)
      }
      const show = now.tuck < .75 && bird.sit < .5
      for (const part of legs) {
        part.visible = show
        part.position.y = tall
        part.rotation.x = now.tuck*1.15
        part.scale.y = tall/hip*(1-.3*now.tuck)
      }
    }
  }
  return bird
}
