import * as THREE from 'three'
import { recall, keep } from '../keep.js'
import { skin } from './finch.js'

/*
 * The nest, on the low bare limb, in the crook of a shoot: under the leaves, not up
 * among them, where nobody would ever find it. It is laid one stick or straw at a time: a rough platform first, then
 * a ring that climbs and closes in, paler and finer as it goes.
 */
export const whole = 40
// Where it rests, measured from the foot of the tree.
export const fork = new THREE.Vector3(-1.18,2.98,.38)
const between = (a, b) => a+Math.random()*(b-a)

// A stick bent round part of a circle, thinner at the ends and lying on y = 0.
function bent(round, away, thick, links = 4) {
  const position = [], index = []
  for (let i = 0; i <= links; i++) {
    const t = i/links, a = (t-.5)*round, r = away*(1+.1*Math.cos(t*9)), w = thick*(i === 0 ? .9 : 1-.55*t)
    for (const [out,up] of [[1,-.5],[-1,-.5],[0,1]]) position.push(Math.sin(a)*(r+out*w),up*w+.02*Math.sin(t*5),Math.cos(a)*(r+out*w))
  }
  for (let i = 0; i < links; i++) for (let j = 0; j < 3; j++) {
    const a = i*3+j, b = i*3+(j+1)%3
    index.push(a,a+3,b,b,a+3,b+3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setIndex(index)
  const flat = geometry.toNonIndexed()
  flat.computeVertexNormals()
  return flat
}

export function nest({zoo, oak}) {
  const root = new THREE.Group(), cup = new THREE.Group()
  root.add(cup)
  cup.scale.setScalar(1.5)
  const stick = bent(1.9,.2,.017), straw = bent(2.5,.19,.013,5), spar = bent(.35,1.3,.018,2)
  // Turn each stick about its middle while the beak lays it down.
  spar.translate(0,0,-1.3)
  stick.translate(0,0,-.2)
  straw.translate(0,0,-.19)
  // The same nest every visit, so its shape comes from its own dice.
  let seed = 77
  const dice = (a, b) => (seed = seed*16807%2147483647, a+(b-a)*seed/2147483647)
  const woods = ['#7d5d47','#a07a5b','#8e6b52','#b18d68'], hays = ['#f0d894','#dcbc74','#ffeab0','#cda868']
  const pieces = Array.from({length:whole}, (_, i) => {
    const t = i/(whole-1), hay = i > 9 && (i%3 !== 0 || i > 30)
    const node = i < 6 ? zoo.part(spar,woods[i%4]) : zoo.part(hay ? straw : stick,(hay ? hays : woods)[Math.floor(dice(0,4))])
    const turn = i*2.4+dice(-.3,.3)
    node.rotation.order = 'YXZ'
    if (i < 6) {
      // Laid across each other, not round.
      node.scale.setScalar(.95)
      node.rotation.set(dice(-.06,.06),turn,dice(-.14,.14))
      node.position.set(-Math.sin(turn)*1.235,-.075+i*.008,-Math.cos(turn)*1.235)
    } else {
      const high = (i-6)/(whole-7), wide = .74+.42*Math.sqrt(high)
      node.scale.set(wide*dice(.92,1.08),1.15,wide*dice(.92,1.08))
      node.rotation.set(dice(-.13,.13),turn,dice(-.13,.13))
      node.position.y = -.05+.19*high+dice(-.012,.012)
    }
    node.translateZ(node.scale.z*(i < 6 ? 1.3 : hay ? .19 : .2))
    node.home = {at:node.position.clone(), turn:node.quaternion.clone()}
    node.visible = false
    cup.add(node)
    return node
  })
  const floor = zoo.part(skin([[-.03,0,0,0],[-.024,0,.1,.1],[.012,0,.17,.17],[.02,0,0,0]],7,(x,y,z) => z > .014 ? '#b8965c' : '#86664c'))
  floor.rotation.x = -Math.PI/2
  cup.add(floor)
  const egg = skin([[-.034,0,0,0],[-.024,0,.018,.018],[0,0,.026,.026],[.022,0,.018,.018],[.034,0,0,0]],6,'#c9dcdc')
  const eggs = [[-.035,.02,.5],[.04,.035,2.1],[.005,-.04,4]].map(([x,z,turn]) => {
    const node = zoo.part(egg)
    node.position.set(x,.012,z)
    node.rotation.set(.15,turn,0,'YXZ')
    node.visible = false
    cup.add(node)
    return node
  })
  zoo.add(root)

  // They carry on while nobody is looking, but slowly: a piece an hour or so.
  const away = Math.max(0,(Date.now()-recall('nestSeen',Date.now()))/3.6e6)
  let count = Math.min(whole,Math.max(3,recall('nest',0)+Math.min(9,Math.floor(away*.8))))
  let laid = recall('eggs',0)
  if (laid < 3 && count === whole && away > 8) laid++
  const remember = () => { keep('nest',count); keep('eggs',laid); keep('nestSeen',Date.now()) }
  remember()
  const from = new THREE.Vector3(), turned = new THREE.Quaternion(), sway = new THREE.Vector3()
  let fresh = null, age = 0, sag = 0, fall = 0

  function show() {
    pieces.forEach((piece, i) => { piece.visible = i < count })
    eggs.forEach((node, i) => { node.visible = i < laid })
    const lined = THREE.MathUtils.clamp((count-12)/16,0,1)
    floor.visible = lined > 0
    floor.scale.set(.5+.5*lined,.5+.5*lined,1)
  }
  show()
  const api = {
    root, at:root.position,
    get count() { return count }, get laid() { return laid }, get done() { return count >= whole },
    // How high the rim stands above the middle.
    get rim() { return .03+.19*Math.max(0,(count-6)/(whole-7)) },
    /* A new piece, from the beak at `tip` to its place in the ring. */
    add(tip) {
      if (count >= whole) return
      fresh = pieces[count++]
      age = 0
      cup.updateWorldMatrix(true,false)
      from.copy(tip)
      cup.worldToLocal(from)
      turned.setFromAxisAngle(sway.set(0,1,0),between(0,6))
      show()
      remember()
    },
    /* The last one comes out again: it would not do. */
    undo() {
      if (count <= 7) return false
      count--
      show()
      remember()
      return true
    },
    lay() { if (laid < 3) { laid++; show(); remember() } },
    /* Leaning on the rim, or treading round inside, gives it a little. */
    press(force) { fall -= force },
    update(dt) {
      oak.shift(fork.y,sway)
      root.position.copy(oak.base).add(fork).add(sway)
      fall += (-sag*160-fall*11)*dt
      sag += fall*dt
      cup.position.y = sag*.05
      cup.rotation.z = sag*.12
      if (!fresh) return
      age += dt
      const t = THREE.MathUtils.smoothstep(age,0,.45)
      fresh.position.lerpVectors(from,fresh.home.at,t)
      fresh.quaternion.slerpQuaternions(turned,fresh.home.turn,t)
      if (t >= 1) fresh = null
    }
  }
  api.update(.01)
  return api
}
