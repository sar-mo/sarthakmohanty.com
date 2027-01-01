import * as THREE from 'three'
import { smooth } from '../sums.js'
import { facets } from '../drawing/facets.js'
import { spoke, soot } from './crops.js'
import { keep, recall } from '../keep.js'

const {sin, cos, PI, min, max, abs} = Math
const cloth = '#a39bb5', worn = '#b8b0c6', dark = '#7d758f', sacking = '#c8bba8', stick = '#8e8470', twine = '#c9ab73'

/*
 * Two crossed sticks in an old coat. Whoever made him had seen the robot go by,
 * or it is the other way round. He turns a little in the wind, the cloth hangs
 * loose, and birds get used to him in the end.
 */
export function strawman({zoo, wind, life, coarse}, stand, dice, age) {
  const between = (a, b) => a+(b-a)*dice()
  const shape = () => facets(dice)
  const him = new THREE.Group(), turning = new THREE.Group()
  him.position.set(stand.x,stand.y,stand.z)
  him.rotation.set(.03,.12,-.035)
  him.add(turning)
  const hang = (geometry, x = 0, y = 0, z = 0, on = turning) => {
    const node = zoo.part(geometry)
    node.position.set(x,y,z)
    on.add(node)
    return node
  }
  // A box with its corners taken off, as a ring at one height.
  const box = (x, y, w, d, trim = .22) => [[-w,-1],[-w*(1-trim),1],[w*(1-trim),1],[w,-1]].map(([u,edge]) => [x+u,y,edge > 0 ? d : d*(1-trim*2)])
    .concat([[w,-1],[w*(1-trim),1],[-w*(1-trim),1],[-w,-1]].map(([u,edge]) => [x+u,y,edge > 0 ? -d : -d*(1-trim*2)]))
  const bundle = (at, toward, amount, long, spread) => {
    const made = shape()
    for (let i = 0; i < amount; i++) {
      const w = () => between(-spread,spread), l = long*between(.6,1.15), s = .017
      const base = at.map(v => v+w()*.6), end = base.map((v,k) => v+toward[k]*l+w()*1.2)
      made.paint(['#d9b566','#c49b4c','#e6cb86'][i%3]).tri([base[0]-s,base[1]+s,base[2]],[base[0]+s,base[1]-s,base[2]+s],end,{both:true})
    }
    return made.done()
  }

  hang(shape().paint(stick,{vary:.08}).beam([[0,-.25,0],[.01,.9,0],[0,1.6,0]],[.062,.055,.05],{rough:.15,sides:5}).done(),0,0,0,him)
  hang(shape().paint(cloth,{vary:.05}).skin([box(0,.8,.31,.215),box(0,1.12,.27,.2),box(0,1.42,.3,.185),box(0,1.5,.16,.12)])
    .paint(twine).skin([box(0,.79,.325,.23),box(0,.85,.32,.226)])
    // Where it buttons, and where somebody once mended it.
    .paint(dark).quad([-.012,.86,.226],[.012,.86,.226],[.014,1.4,.207],[-.01,1.4,.207],{from:[0,1.1,0]})
    .paint('#c9a7a0').quad([.09,.97,.226],[.23,.99,.221],[.22,1.13,.212],[.08,1.12,.216],{from:[0,1.1,0]})
    .paint(stick,{vary:.08}).beam([[-1.02,1.36,-.02],[0,1.42,0],[1,1.33,.02]],[.034,.042,.03],{rough:.15,sides:4}).done())

  const sleeves = [], legs = [], stuffing = []
  for (const side of [-1,1]) {
    const sleeve = shape().paint(side < 0 ? cloth : worn,{vary:.05}).skin([[0,.1,-.13,.12],[.3,.085,-.16,.105],[.53,.09,-.22,.125]].map(([s,hi,lo,d]) =>
      [[hi,d*.7],[hi*.2,d],[lo,d*.55],[lo,-d*.55],[hi*.2,-d],[hi,-d*.7]].map(([y,z]) => [s*side,y,z])))
    sleeves.push(hang(sleeve.done(),side*.24,1.385,0))
    for (const [drop,z] of [[-.02,.03],[-.1,-.02]]) stuffing.push(hang(bundle([side*.5,drop,z],[side*.7,-.6,z*4],coarse ? 4 : 7,.25,.055),0,0,0,sleeves.at(-1)))
    // Trousers, stuffed, planted wide.
    const leg = shape().paint(dark,{vary:.06}).skin([box(0,.02,.13,.13),box(side*.05,-.3,.125,.125),box(side*.1,-.56,.14,.14)])
      .paint('#948cab').skin([box(side*.1,-.5,.15,.15),box(side*.105,-.57,.155,.155)])
    legs.push(hang(leg.done(),side*.16,.68,0))
    hang(bundle([side*.1,-.55,0],[side*.15,-.9,.1],7,.17,.07),0,0,0,legs.at(-1))
  }
  // The hem is loose, and torn along the bottom.
  const flap = (round, low) => {
    const made = shape().paint(cloth,{vary:.06})
    const at = (k, f, y) => [round[k][0]*f,y,round[k][1]*f]
    for (let i = 0; i+1 < round.length; i++) made.quad(at(i,1,0),at(i+1,1,0),at(i+1,1.24,-low[i+1]),at(i,1.24,-low[i]),{both:true})
    return hang(made.done(),0,.81,0)
  }
  const front = flap([[-.31,.02],[-.3,.13],[-.2,.215],[-.01,.22]],[.25,.31,.24,.33])
  const front2 = flap([[.015,.22],[.2,.215],[.3,.13],[.31,.02]],[.27,.34,.26,.3])
  const back = flap([[-.31,.02],[-.3,-.13],[-.1,-.215],[.12,-.215],[.3,-.13],[.31,.02]],[.25,.33,.36,.29,.35,.3])
  // Pushed back off his face, and gone soft at the edge.
  const brim = (k, i) => .05*(1+i*.5)*sin(k/11*2*PI)+.02*i*sin(k*1.9)
  // A sack with its corners still square, one dark opening across it, and his hat.
  const head = hang(shape().paint(sacking,{vary:.04}).skin([box(0,-.02,.1,.09),box(0,.07,.25,.21,.16),box(0,.4,.27,.225,.14),box(0,.48,.21,.18,.2)])
    .paint(twine).skin([box(0,-.03,.115,.105),box(0,.02,.12,.11)])
    .paint('#b3a4a6').quad([-.18,.1,.215],[.18,.1,.215],[.19,.375,.228],[-.19,.375,.228],{from:[0,.2,0]})
    .paint('#4a4150').quad([-.135,.2,.225],[.135,.185,.225],[.13,.255,.23],[-.135,.275,.23],{from:[0,.2,0]})
    .paint('#ccab62',{vary:.09}).turned([[.24,.44],[.38,.42],[.42,.4]],11,{wave:(k,i) => i === 2 ? 1+.06*sin(k*2.6)-(k === 3 ? .14 : 0) : 1,sag:brim,caps:[false,false],both:true})
    .paint('#7a6a8c').turned([[.25,.435],[.243,.5]],9,{caps:[false,false],sag:brim})
    .paint('#d3b46d',{vary:.08}).turned([[.243,.5],[.215,.64],[.12,.69]],9,{caps:[false,true],sag:brim,wave:k => 1+.05*sin(k*2)}).done(),0,1.52,.03)
  stuffing.push(hang(bundle([0,-.03,.08],[0,-.7,.4],6,.15,.08),0,0,0,head))

  // A seed among the straw. Come back often enough and it finds the light.
  if (age.visits > 2) {
    const grown = min(1,(age.visits-2)/4)
    const shoot = shape().paint('#8fb556').beam([[0,0,0],[.02,.12,.01],[-.01,.24,.03]],[.014,.012,.009],{sides:3})
    for (const [y,angle] of [[.08,.5],[.13,3.4],[.18,1.9]]) {
      const at = spoke(angle)
      shoot.paint('#9cc25f',{vary:.08})
        .tri(at(0,y),at(.07,y+.05,-.035),at(.14,y+.03),{both:true})
        .tri(at(0,y),at(.14,y+.03),at(.07,y+.05,.035),{both:true})
    }
    if (grown > .7) for (let k = 0; k < 8; k++) {
      const p = a => [-.01+cos(a)*.075,.25+sin(a)*.065,.05+sin(a)*.03]
      const a = k/8*2*PI
      shoot.paint('#f6d778',{vary:.05}).tri([-.01,.25,.04],p(a-.3),p(a+.3),{both:true})
    }
    hang(shoot.done(),.17,1.13,.2).scale.setScalar(.5+.6*grown)
  }
  zoo.add(him)

  // Straw goes a little at a time, and somebody fills him up again overnight.
  const today = Math.floor(Date.now()/864e5), old = recall('straw',null)
  let stock = old ? min(10,old[0]+(today-old[1])*3) : 10
  const fill = () => stuffing.forEach((node,i) => { node.visible = stock > i*2 })
  fill()
  // How far the birds have come round to him, remembered between visits.
  let known = recall('scarecrow',0)
  let angle = 0, spin = 0, rest = 0, wait = 20, char = 0, thought = 0, saved = known
  const loads = [0,0,0], dips = [0,0,0], sinks = [0,0,0]
  const supports = [...sleeves,head]
  const local = [[-.38,.09,0],[.38,.09,0],[0,.69,-.02]].map(at => new THREE.Vector3(...at))
  const perches = local.map(at => at.clone()), pale = new THREE.Color('#ffffff'), tone = new THREE.Color()
  const place = () => {
    him.updateMatrixWorld(true)
    for (let i = 0; i < 3; i++) perches[i].copy(local[i]).applyMatrix4(supports[i].matrixWorld)
  }
  place()
  life.add({kind:'scarecrow', rooted:true, at:him.position, size:1, startled(from, force, by) {
    // Nothing frightens him, but a shot going by sets him swinging.
    if (by === 'shot') spin += force*(from.x > him.position.x ? -1.3 : 1.3)
  }})
  return {
    at:him.position, perches,
    /* 1 while a bird would keep well clear of him, 0 once he is furniture. */
    get fear() { return 1-known },
    get straws() { return stock },
    /* How far round he has swung, and a shove to send him further. */
    get angle() { return angle },
    knock(force) { spin += force },
    /* A beakful. false once there is none within reach. */
    straw() {
      if (stock <= 0) return false
      stock--
      spin += Math.random()*.12-.06
      keep('straw',[stock,today])
      fill()
      return true
    },
    burn(now) {
      if (now === char) return
      char = now
      him.traverse(node => node.tint?.(tone.copy(pale).lerp(soot,char*.72)))
    },
    update(dt, time) {
      const squall = wind.at(him.position)
      if ((thought += dt) > .3) {
        for (let i = 0; i < 3; i++) {
          const load = life.near(perches[i],.35,['bird']) ? 1 : 0
          // The first few to dare it tell all the others.
          if (load > loads[i]) known = min(1,known+.03)
          loads[i] = load
        }
        known = abs(spin) > .5 ? max(0,known-.05*thought) : min(1,known+thought/5000)
        if (abs(known-saved) > .05) {
          saved = known
          keep('scarecrow',known)
        }
        thought = 0
      }
      // A stick gives when something lands on it.
      for (let i = 0; i < 3; i++) { sinks[i] += ((loads[i]*.05-dips[i])*70-6*sinks[i])*dt; dips[i] += sinks[i]*dt }
      // He creaks round before a gust, and does not come all the way back.
      if ((wait -= dt) < 0) { wait = 25+Math.random()*50; rest = (Math.random()-.5)*.18 }
      // A light air that comes and goes, never quite the same twice.
      const air = smooth(-.6,1.4,sin(time*.37)+.6*sin(time*.83+1))
      spin += ((rest-.16*air-1.05*squall+.12*squall*sin(time*5.1)-angle)*3.2-1.5*spin)*dt
      angle += spin*dt
      // Pivot about the lash where the crossbar meets the stake.
      const tilt = dips[0]*.6-dips[1]*.6-.12*squall*(1+.4*sin(time*6.3))
      turning.rotation.set(0,angle,tilt)
      turning.position.set(0,-1.42,0).applyQuaternion(turning.quaternion).y += 1.42
      const flutter = sin(time*2.3)*.6+sin(time*3.7+2)*.4
      const blow = .05+.17*air*(.6+.4*flutter)+squall*(.62+.1*sin(time*17)), c = cos(angle), s = sin(angle)
      // The loose cloth goes the way the wind does, whichever way he faces.
      const east = (.94*c+.34*s)*blow, north = (.34*c-.94*s)*blow
      front.rotation.set(max(-.1,north*.6)+.02*flutter,0,east+.03*sin(time*2.9))
      front2.rotation.set(max(-.1,north*.6)-.02*flutter,0,east*1.15+.03*sin(time*2.6+1))
      back.rotation.set(north*1.3+.05,0,east*.9+.02*sin(time*2.4+2))
      sleeves[0].rotation.set(squall*.05*sin(time*17),0,.1+.45*east+.012*flutter+dips[0])
      sleeves[1].rotation.set(-squall*.05*sin(time*16),0,-.1+.45*east-.012*sin(time*1.9)-dips[1])
      legs[0].rotation.z = legs[1].rotation.z = east*.12
      head.rotation.set(.02+.015*sin(time*.6)+squall*.05*sin(time*6)+dips[2]*2,.12-angle*.25,.06+east*.12)
      place()
    }
  }
}
