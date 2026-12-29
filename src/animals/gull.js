import * as THREE from 'three'
import { hoop, limb, mirrored, skin, stick } from './shellwork.js'

/* One gull, a herring gull or near enough. It faces +z. Its root is the middle
   of its body; standing, that is `tall` above the ground. */
export const tall = .27
const tibia = .13, tarsus = .155
const white = '#f4f1ea', shaded = '#dcdde2', grey = '#8f9bab', light = '#a3adba', black = '#262730', bill = '#e5b13c'
const lerp = THREE.MathUtils.lerp

let made = null
function shapes() {
  // Deep in the breast, long and flat behind.
  const torso = skin([
    hoop(8,.21,.025,.03,.035,.04), hoop(8,.17,.015,.08,.07,.09), hoop(8,.08,.003,.112,.086,.122), hoop(8,-.04,0,.108,.085,.108),
    hoop(8,-.16,.01,.076,.066,.07), hoop(8,-.26,.024,.042,.034,.036)
  ],(i, j, m, n) => n.y > .25 && m.z < .13 ? (m.z > -.2 ? grey : white) : n.y < -.45 ? shaded : white)
  const tail = skin([[-.045,0],[-.065,-.12],[-.078,-.16]].map(([w,z],i) => [[w,0,z],[0,.012-i*.003,z-i*.008],[-w,0,z],[0,-.006,z-i*.008]]),(i, j, m, n) => n.y > 0 ? white : shaded)
  const skull = skin([hoop(6,-.075,-.005,.022,.022), hoop(6,-.045,.004,.047,.043,.045), hoop(6,.005,.006,.05,.047,.046), hoop(6,.05,-.002,.032,.03,.03), hoop(6,.066,-.006,.017,.02,.014)],
    (i, j, m, n) => n.y < -.5 ? shaded : white)
  const upper = skin([hoop(4,.06,-.002,.017,.018,.006), hoop(4,.115,-.003,.013,.017,.004), hoop(4,.142,-.007,.009,.013,.005), hoop(4,.158,-.022,.002,.004,.006)],bill)
  const lower = skin([hoop(4,.058,-.01,.014,.004,.012), hoop(4,.112,-.01,.011,.004,.015), hoop(4,.14,-.013,.004,.002,.004)],(i, j, m, n) => i === 1 || n.y < -.8 && m.z > .09 ? '#e8755a' : bill)
  const eye = skin([[[.034,.004,.036],[.036,.026,.026],[.044,.018,.004],[.044,-.002,.016]],[[.053,.013,.021],[.053,.013,.021],[.053,.013,.021],[.053,.013,.021]]],'#2a2622')
  // Ribs of a wing: leading edge, the thick of the arm, trailing edge. The last
  // strip behind is white; ahead of it grey, or black toward the tip.
  const rib = (x, z0, z1, thick, y = 0) => [[x,y,z0],[x,y+thick,lerp(z0,z1,.28)],[x,y+thick*.45,lerp(z0,z1,.84)],[x,y,z1],[x,y-thick*.25,lerp(z0,z1,.4)]]
  const vane = (ribs, top) => {
    const paint = (i, j, m, n) => j > 2 ? (top(i,j,true) ?? white) : top(i,j,false) ?? (j === 2 ? white : j ? grey : light)
    return [skin(ribs,paint),skin(mirrored(ribs),paint)]
  }
  const arm = vane([rib(0,.07,-.115,.022),rib(.13,.1,-.122,.024,.004),rib(.27,.105,-.1,.018)],() => null)
  const hand = vane([rib(-.012,.088,-.115,.018),rib(.12,.08,-.115,.014),rib(.25,.044,-.106,.011)],() => null)
  const tip = vane([rib(-.012,.07,-.07,.011),rib(.07,.052,-.075,.01),rib(.17,.008,-.088,.008),rib(.205,-.014,-.094,.007),rib(.25,-.05,-.102,.006),rib(.275,-.08,-.1,.003)],
    (i, j, below) => i === 0 ? (j === 0 ? black : below ? shaded : grey) : i === 2 && !below && j < 2 ? white : i === 4 ? white : black)
  // The wing put away: a smooth shell along the side that the rest slides under.
  const cover = vane([
    [[.05,.055,.15],[.07,.06,.15],[.075,.03,.155],[.06,.01,.15]], [[.02,.092,.09],[.085,.075,.09],[.118,.02,.085],[.09,-.035,.08]],
    [[.012,.1,-.03],[.085,.082,-.03],[.122,.018,-.04],[.09,-.045,-.04]], [[.01,.092,-.15],[.07,.078,-.15],[.1,.022,-.16],[.075,-.03,-.15]],
    [[.012,.074,-.235],[.045,.066,-.24],[.066,.03,-.24],[.05,0,-.22]], [[.018,.05,-.285],[.028,.048,-.29],[.034,.036,-.29],[.03,.03,-.28]]
  ],(i, j) => j > 2 ? grey : i > 3 ? white : j === 0 ? (i%2 ? light : grey) : j === 1 ? grey : i ? '#98a3b2' : light)
  const pink = '#e2a396'
  const web = skin([[[0,.012,-.02],[.006,.012,-.02],[-.006,.012,-.02]],[[0,.012,.01],[.022,.003,.012],[-.022,.003,.012]],[[0,.004,.085],[.048,.003,.066],[-.048,.003,.066]]],pink)
  return {torso,tail,skull,upper,lower,eyes:[eye,skin([[[-.034,.004,.036],[-.036,.026,.026],[-.044,.018,.004],[-.044,-.002,.016]],[[-.053,.013,.021],[-.053,.013,.021],[-.053,.013,.021],[-.053,.013,.021]]],'#2a2622')],
    neck:skin([hoop(6,0,0,.07,.062,.075),hoop(6,.5,0,.052,.05),hoop(6,1,0,.042,.042)],(i, j, m, n) => n.y < -.5 ? shaded : white),
    arm,hand,tip,cover,web,tibia:stick(tibia,.034,.016,(i, j, m) => m.y < .06 ? white : pink),tarsus:stick(tarsus,.015,.013,pink)}
}

export function gull(zoo, size = 1) {
  const s = made ??= shapes()
  const root = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group()
  root.rotation.order = torso.rotation.order = head.rotation.order = 'YXZ'
  root.scale.setScalar(size)
  const tail = zoo.part(s.tail), neck = zoo.part(s.neck), jaw = zoo.part(s.lower)
  tail.position.set(0,.03,-.235)
  neck.rotation.order = 'YXZ'
  torso.add(zoo.part(s.torso),tail)
  head.add(zoo.part(s.skull),zoo.part(s.upper),jaw,...s.eyes.map(eye => zoo.part(eye)))
  root.add(torso,neck,head)
  const wings = [1,-1].map((side, i) => {
    const arm = new THREE.Group(), hand = new THREE.Group(), tip = new THREE.Group()
    for (const joint of [arm,hand,tip]) joint.rotation.order = 'YZX'
    const upper = zoo.part(s.arm[i]), outer = zoo.part(s.hand[i]), cover = zoo.part(s.cover[i])
    arm.add(upper,hand)
    hand.add(outer,tip)
    const end = zoo.part(s.tip[i])
    tip.add(end)
    torso.add(arm,cover)
    return {side,arm,hand,tip,end,upper,outer,cover}
  })
  const legs = [1,-1].map(side => {
    const upper = zoo.part(s.tibia), lower = zoo.part(s.tarsus), web = zoo.part(s.web)
    web.rotation.order = 'YXZ'
    root.add(upper,lower,web)
    return {side,upper,lower,web,x:side*.05,y:-tall,z:.0,droop:0,turn:0}
  })
  zoo.add(root)

  return {
    root, torso, head, tail, legs, jaw,
    /* fold: 0 spread, 1 put away. lift, bend: up at the shoulder and at the
       wrist. sweep: how far back the hand is swept. twist: leading edge down. */
    spread(fold, lift, bend, sweep, twist = 0, lean = 0) {
      const f = fold*fold*(3-2*fold), open = 1-f
      for (const {side,arm,hand,tip,end,upper,outer,cover} of wings) {
        const put = f > .82
        upper.visible = outer.visible = end.visible = !put
        cover.visible = f > .55
        cover.scale.setScalar(lerp(.72,1,THREE.MathUtils.smoothstep(f,.55,.95)))
        const short = lerp(1,.16,f)
        arm.position.set(side*lerp(.07,.03,f),lerp(.05,.045,f),lerp(.075,.045,f))
        arm.rotation.set(twist*open,-side*.05*open,side*(lift*open+lean*side*open))
        upper.scale.x = short
        hand.position.set(side*.255*short,0,lerp(.012,.02,f))
        hand.rotation.set(lerp(twist*.4,1.02,f),side*lerp(sweep,1.6,f),side*lerp(bend,.05,f))
        tip.position.set(side*.24,0,-.028)
        tip.rotation.set(0,side*lerp(sweep*.6+.03,.03,f),side*lerp(bend*.7,-.02,f))
      }
      // One lies over the other where they cross above the tail.
      wings[0].hand.position.y = .012*f
    },
    /* The head goes to a point measured from the root, the neck after it. */
    face(x, y, z, yaw, pitch, roll = 0) {
      head.position.set(x,y,z)
      head.rotation.set(pitch,yaw,roll)
      const lean = torso.rotation.x, bx = 0, by = torso.position.y+.035*Math.cos(lean)-.12*Math.sin(lean), bz = torso.position.z+.12*Math.cos(lean)+.035*Math.sin(lean)
      const dx = x-bx, dy = y-.012-by, dz = z-bz, long = Math.hypot(dx,dy,dz)
      neck.position.set(bx,by,bz)
      neck.rotation.set(-Math.asin(dy/(long || 1)),Math.atan2(dx,dz),0)
      neck.scale.set(1,1,long)
    },
    /* Both legs reach for where their feet are: x, y, z from the root. */
    stand() {
      const lean = torso.rotation.x, hy = torso.position.y-.055, hz = torso.position.z-.02
      for (const leg of legs) {
        const {side,upper,lower,web,x,y,z,droop,turn} = leg
        // The joint that bends backward is its ankle.
        limb(upper,lower,tibia,tarsus,side*.042,hy+.02*Math.sin(lean),hz,x,y+.012,z-.012,0,0,-1)
        web.position.set(x,y,z)
        web.rotation.set(droop,turn,0)
      }
    },
    get wet() { return !legs[0].web.visible },
    /* Floating, there is nothing to see of its legs. */
    set wet(on) { for (const {upper,lower,web} of legs) upper.visible = lower.visible = web.visible = !on }
  }
}
