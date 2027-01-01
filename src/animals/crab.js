import * as THREE from 'three'
import { blades, joined } from './finch.js'
import { hoop, limb, skin, stick } from './shellwork.js'

/* One crab: its shell, and how it is held. It faces +z and walks along x. */
const thigh = .152, shin = .205
// Arm out, arm up, wrist in, wrist up, and how far the claw stands open.
export const holds = {
  rest:[.8,-.05,-1.75,.2,.08], tuck:[.62,.18,-2.05,.2,0], reach:[.42,.3,-.8,.28,.35], mouth:[.86,-.28,-2.4,-.05,.05],
  high:[1.05,-1.15,-.5,-.5,.55], low:[1.15,-.3,-1.1,-.1,.4], threat:[1.2,-.6,-1.15,-.35,.75]
}
let made = null
function shapes() {
  const outline = [[.07,.122],[.155,.112],[.19,.045],[.158,-.06],[.075,-.125]]
  const loop = (y, k, back = 0) => [...outline,...outline.map(([x,z]) => [-x,z]).reverse()].map(([x,z]) => [x*k,y,z*k+back])
  const plain = skin([loop(-.055,.55),loop(-.012,.96),loop(.012,1),loop(.062,.74,-.004),loop(.082,.34,-.012)],(i, j, m, n) => {
    if (i === 0) return '#eacdaa'
    if (i === 1) return '#c9785a'
    if (i === 2) return n.z > .3 ? '#dd9470' : '#cf8161'
    return m.z < -.03 ? '#d68c69' : '#e3a27c'
  })
  // Mouth plates under the front edge, that nobody sees from above.
  const shell = joined([plain,blades([-1,1].flatMap(s => [
    ['#f3d9b8',[s*.002,-.006,.129],[s*.026,-.008,.125],[s*.02,-.04,.103],[s*.002,-.044,.106]],
    ['#8a4a3c',[s*.03,-.009,.123],[s*.05,-.012,.12],[s*.036,-.034,.105]]
  ]))])
  const palm = skin([hoop(4,0,0,.014,.016),hoop(5,.03,0,.03,.036),hoop(5,.085,.004,.033,.042),hoop(5,.105,.012,.026,.03)].map(ring => ring.length === 4 ? [...ring,ring[3]] : ring),
    (i, j, m) => i === 2 ? '#ecbd98' : m.y > .01 ? '#e2906c' : '#d07c5b')
  const finger = (y, h, bend) => skin([hoop(3,0,y,.015,h),hoop(3,.045,y+bend,.011,h*.8),hoop(3,.09,y-bend*.4,.002,.003)],'#f4e2c8')
  const eye = joined([skin([hoop(4,0,0,.009,.009),hoop(4,.045,0,.008,.008),hoop(4,.05,0,.018,.016),hoop(4,.078,0,.018,.016),hoop(4,.088,0,.007,.007)],i => i < 2 ? '#d98f6c' : '#2b2028'),
    blades([['#fffdf6',[-.007,-.0165,.074],[.001,-.0168,.076],[-.005,-.0168,.066]]])])
  return {
    shell, palm, fixed:finger(-.018,.013,-.006), finger:finger(.014,.012,.012), eye,
    arm:stick(.11,.018,.022,'#cf7f5f',4), thigh:stick(thigh,.02,.024,'#d98c69'), shin:stick(shin,.022,.004,(i, j, m) => m.y > .1 ? '#efc9a6' : '#c97657')
  }
}

export function crab(zoo, size, strong) {
  const s = made ??= shapes()
  const root = new THREE.Group(), body = new THREE.Group()
  root.rotation.order = body.rotation.order = 'YXZ'
  root.scale.setScalar(size)
  root.add(body)
  body.add(zoo.part(s.shell))
  const eyes = [1,-1].map(side => {
    const eye = zoo.part(s.eye)
    eye.position.set(side*.062,.035,.112)
    body.add(eye)
    return eye
  })
  const claws = [1,-1].map((side,i) => {
    const arm = new THREE.Group(), hand = new THREE.Group(), stem = zoo.part(s.arm), finger = zoo.part(s.finger)
    arm.position.set(side*.095,-.012,.095)
    hand.position.z = .11
    arm.rotation.order = hand.rotation.order = 'YXZ'
    stem.rotation.x = Math.PI/2
    // One claw is always the heavier.
    hand.scale.setScalar(i === strong ? 1.28 : .95)
    const palm = zoo.part(s.palm), fixed = zoo.part(s.fixed)
    fixed.position.z = finger.position.z = .1
    hand.add(palm,fixed,finger)
    arm.add(stem,hand)
    body.add(arm)
    return {side,arm,hand,finger,now:[...holds.tuck]}
  })
  const legs = Array.from({length:8}, (_, i) => {
    const side = i < 4 ? 1 : -1, n = i%4
    const upper = zoo.part(s.thigh), lower = zoo.part(s.shin)
    // The front pair reaches forward and the last one back.
    const angle = [.62,.16,-.28,-.78][n], far = [.35,.4,.39,.33][n]
    root.add(upper,lower)
    return {upper, lower, group:(n+(side > 0 ? 0 : 1))%2, hx:side*.125, hz:.075-n*.052,
      x:side*(.1+Math.cos(angle)*far*.82), z:.02+Math.sin(angle)*far, px:side*.35}
  })
  zoo.add(root)
  return {
    root, body, claws, legs,
    /* Puts leg `i`'s foot at a point measured from the crab, y up from the
       middle of its shell. */
    step(i, x, y, z) {
      const {upper,lower,hx,hz,px} = legs[i], {position:p, rotation:r} = body
      // The hip goes where the shell goes.
      const roll = r.z, pitch = r.x
      limb(upper,lower,thigh,shin,p.x+hx*Math.cos(roll),p.y-.015+hx*Math.sin(roll)-hz*Math.sin(pitch),p.z+hz,x,y,z,px,1,hz*2)
    },
    hold(claw, pose, k) {
      const {now,arm,hand,finger,side} = claw
      for (let i = 0; i < 5; i++) now[i] += (pose[i]-now[i])*k
      arm.rotation.set(now[1],side*now[0],0)
      hand.rotation.set(now[3],side*now[2],0)
      finger.rotation.x = -now[4]
    },
    /* 0 lies flat in its groove, 1 stands up. */
    look(up, sway = 0) {
      for (let i = 0; i < 2; i++) eyes[i].rotation.set(-1.45*up+.25*(1-up),0,(i ? 1 : -1)*(.22+.5*(1-up))+sway,'YXZ')
    }
  }
}
