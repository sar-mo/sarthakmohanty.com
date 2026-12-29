import * as THREE from 'three'
import { bank, breadth, level, pond, pools, run, sand } from '../world/terrain.js'
import { mix, planter, slab, sprig, twice } from './sprig.js'
import { fluff } from './fluff.js'

const green = '#5f8a4c', deep = '#2a4a30', grey = '#8fae78', straw = '#c0a868', husk = '#8d7443'

/* Bulrush: a flat fan of straps rising nearly straight from one root, this
   year's green and last year's straw, with brown heads on stems of their own. */
function bulrush(span, heads, {broken = false, ripe = false} = {}) {
  const s = sprig()
  // Everything springs from a short line of rootstock, not from a point.
  for (let i = 0; i < 7; i++) {
    const k = i/6*2-1, old = i%4 === 3, tall = span(1.05,1.6)*(1-.22*k*k), x = k*.15, z = span(-.07,.07)
    const turn = k > 0 ? span(-.5,.5) : 3.14+span(-.5,.5)
    s.blade(x,z,turn,tall*(old ? .8 : 1),.05+Math.abs(k)*span(.16,.42),.115,old ? husk : deep,old ? straw : mix(green,grey,span(0,1)),{joints:3,droop:old ? span(.3,.5) : span(.02,.2),belly:.15})
  }
  let tip
  for (let i = 0; i < heads; i++) {
    const x = span(-.09,.09)+(i-.5)*.05, z = span(-.05,.05), h = i ? span(1.12,1.25) : span(1.38,1.52), lx = span(-.07,.07), lz = span(-.04,.04)
    const at = y => [x+lx*y,y,z+lz*y]
    s.stem([at(0),at(h*.5),at(h+.05)],.045,deep,'#a3a05c')
    s.thin = 0
    s.turned(at(h),[[0,.024],[.035,.07],[.18,.076],[.28,.064],[.32,.018]],6,['#3f2416','#58331e','#6b4128','#7a4d30','#8c5f3c'],{lean:[lx,lz]})
    // Gone to seed: the head has burst and the down hangs out of it.
    if (ripe && !i) s.turned([at(h)[0]+.02,h+.1,at(h)[2]+.01],[[0,.03],[.05,.085],[.12,.075],[.2,.09],[.25,.02]],5,['#a48a64','#d8c7a4','#c2ab84','#e6d9bc','#b79f78'],{lean:[lx+.12,lz]})
    s.thin = 1
    s.stem([at(h+.3),at(h+.45)],.022,'#a88a55')
    if (!i) tip = at(h+.31)
  }
  // Snapped by last winter's wind, its top hanging.
  if (broken) {
    s.strip([[.12,0,.03],[.17,.45,.03],[.24,.84,.03]],.04,husk,straw,{end:.036})
    s.strip([[.24,.84,.03],[.46,.74,.09],[.74,.36,.14]],.055,straw,'#a5905a')
  }
  // Dead straps lying about its feet.
  for (let i = 0; i < 3; i++) s.blade(0,0,span(0,6.28),.14,span(.35,.55),.05,husk,straw,{droop:.7})
  return s.done(.8,tip)
}

/* Common reed: a few broad leaves standing off one side and then the other of a
   green cane, all swung round by the wind, and a soft plume that nods over. */
function reed(span, plume, fine = false) {
  const s = sprig(), tall = span(1.3,1.62), lean = span(-.05,.2)
  const at = t => [lean*t*t,tall*t,.05*t*t]
  s.stem([at(0),at(.45),at(1)],.07,green,'#8b9a58')
  for (let i = 0; i < 4; i++) {
    const t = .26+i*.19, p = at(t), long = .62*(1-.3*Math.abs(t-.5)*2)
    s.blade(p[0],p[2],(i%2 ? -.45 : 2.75)+span(-.3,.3),long*.42,long*span(.85,1.1),.19,mix(deep,green,.7+.1*i),mix(green,grey,span(.5,1)),{droop:.62,y:p[1],belly:.5})
  }
  // The plume: loose tresses, all falling to the lee side.
  if (plume && fine) for (let i = 0; i < 26; i++) {
    const p = at(.8+.2*i/26), a = i*2.4, long = .16+.1*Math.sin(3.14*i/26), out = [Math.cos(a)*.35+.65,Math.sin(a)*.4]
    s.strip([p,[p[0]+long*.5*out[0],p[1]+.1,p[2]+long*.5*out[1]],[p[0]+long*out[0]+.03,p[1]+.045,p[2]+long*out[1]]],.034,'#8a6a56',i%3 ? '#cdb395' : '#b9907c',{belly:.4,flat:true,across:[-out[1]*.5,.8,out[0]*.5]})
  }
  else if (plume) for (let i = 0; i < 3; i++) {
    const p = at(.84+i*.06), side = i%2 ? -.3 : 1, long = .22+.03*i
    s.strip([p,[p[0]+long*.5*side+.02,p[1]+.13,p[2]+.02],[p[0]+long*side+.06,p[1]+.08-.004*i,p[2]+.05]],.19,'#8a6a56','#cdb395',{belly:.7})
  }
  return s.done(.95,at(1))
}

/* Soft rush: a sheaf of dark round spikes, each with a brown tuft on its side. */
function rush(span) {
  const s = sprig()
  for (let i = 0; i < 13; i++) {
    const turn = i*2.4, out = Math.sqrt((i+.3)/13), tall = span(.62,.92)*(1-.32*out*out), reach = .05+out*span(.16,.36)
    const dx = Math.cos(turn), dz = Math.sin(turn), dead = i%7 === 5
    const mid = [dx*(.07*out+reach*.35),tall*.58,dz*(.07*out+reach*.35)]
    s.strip([[dx*.07*out,0,dz*.07*out],mid,[dx*reach,tall,dz*reach]],.07,dead ? husk : '#28452a',dead ? straw : mix('#557c44','#6f8f4a',span(0,1)))
    if (i%4 === 1) s.leaf([mid[0]*1.35,tall*.77,mid[2]*1.35],[.09*Math.sign(dx),.07,.03],.08,'#5f4128','#8d673a')
  }
  return s.done(.55)
}

/* Pendulous sedge: a fountain of leaves, and arching stems hung with catkins. */
function sedge(span) {
  const s = sprig()
  for (let i = 0; i < 11; i++) s.blade(0,0,i*2.4+span(-.2,.2),span(.26,.5),span(.24,.5),.095,'#2f5029',mix('#6b9640','#a2a853',span(0,.7)),{joints:3,droop:span(.35,.72),belly:.4})
  for (let i = 0; i < 3; i++) {
    const side = [1,-1,.4][i], tall = span(.66,.84)
    s.stem([[0,0,0],[side*.07,tall*.68,.03],[side*.2,tall*.97,.06],[side*.36,tall*.93,.08]],.055,'#5c7a3c','#8a9150')
    // Two full ones: any thinner or darker and they are specks on the grass.
    for (let k = 0; k < 2; k++) s.leaf([side*(.34-k*.13),tall*(.94+.03*k),.07],[side*.04,-.24,.02],.11,'#8f9150','#a5803f')
  }
  return s.done(.7)
}

/* Kingcup: round glossy leaves in a cushion, and wide yellow cups held just
   clear of them, five petals each. */
function kingcup(span, fine = false) {
  const s = sprig()
  for (let i = 0; i < 11; i++) {
    const a = i*2.4, r = .05+.082*Math.sqrt(i), y = .19-r*.42+span(0,.05), size = span(.1,.14)
    const n = [Math.cos(a)*.45,1,Math.sin(a)*.45+.15], c = mix('#4a7d33','#6a9c42',span(0,1))
    const hub = s.put([Math.cos(a)*(r-size*.5),y+.01,Math.sin(a)*(r-size*.5)],'#35602a',n), ring = []
    // Kidney shaped: a round leaf with a bite out of it where the stalk joins.
    for (let k = 0; k <= 6; k++) {
      const b = a+(k/6*2-1)*2.45
      ring.push(s.put([Math.cos(a)*r+Math.cos(b)*size,y-.05*(1-Math.cos(b-a)*.5)+.03*(k%2),Math.sin(a)*r+Math.sin(b)*size],c,n))
    }
    for (let k = 0; k < 6; k++) s.face(hub,ring[k],ring[k+1])
  }
  for (let i = 0; i < 5; i++) {
    const a = i*2.1+.5, r = .05+.055*i, y = .33-r*.25+span(-.03,.03), p = [Math.cos(a)*r,y,Math.sin(a)*r]
    s.stem([[p[0]*.4,.05,p[2]*.4],p],.022,'#5d8a3c')
    if (!fine) { s.puff(p,.08,'#f7c63c','#d1941f',{flat:.6,turn:a}); continue }
    const n = [Math.cos(a)*.3,1,Math.sin(a)*.3+.1]
    for (let k = 0; k < 5; k++) s.petal(p,n,a+k*1.257,.008,.082,.075,'#d99a1e','#fbd04a',{cup:.55,droop:.12,notch:-.04})
    s.puff([p[0],p[1]+.012,p[2]],.02,'#ffe27a','#c98f22',{sides:7})
  }
  return s.done(.22)
}

/* Yellow flag: flat fans of swords, and flowers with three hanging falls. */
function flag(span, flowers, fine = false) {
  const s = sprig()
  for (let i = 0; i < 8; i++) {
    const k = i/7*2-1, tall = span(.78,1.08)*(1-.3*Math.abs(k)), z = span(-.05,.05)
    s.strip([[k*.09,0,z],[k*.14,tall*.5,z],[k*.3,tall*.96,z*2]],.078,'#35593a',mix('#6b9450','#93ae62',span(0,1)),{belly:.2})
  }
  // One leaf has folded over.
  s.strip([[.05,0,.06],[.18,.55,.08],[.34,.66,.1]],.07,'#35593a','#8aa75e',{end:.055})
  s.strip([[.34,.66,.1],[.5,.44,.13]],.055,'#8aa75e','#a7ac62')
  for (let i = 0; i < flowers; i++) {
    const x = i ? .17 : -.05, y = i ? .86 : 1.08, z = i ? .1 : .03, turn = span(-.7,-.3)
    s.stem([[x*.3,0,0],[x*.8,y*.6,z*.6],[x,y,z]],.034,'#44693a','#7a9a4c')
    for (let k = 0; k < 3; k++) {
      const a = turn+k*2.094, c = Math.cos(a), d = Math.sin(a)
      // From close by it is broader, bent down in the middle, with dark lines on its yellow.
      if (fine) {
        const over = [[0,.03,.02],[.05,.07,.045],[.1,.08,.075],[.145,.045,.095],[.168,-.02,.088],[.17,-.085,.03]]
        const row = over.map(([r,h,w],j) => [-1,-.35,0,.35,1].map(e => s.put([x+c*r-d*w*e*.8,y+h+.012*e*e,z+d*r+c*w*e*.8],e ? mix('#c98a22','#f8d24e',Math.min(1,j/3)) : j < 4 ? '#8d5a1f' : '#eab83a',[c*.4-d*e*.2,.85,d*.4+c*e*.2])))
        for (let j = 0; j < 5; j++) for (let e = 0; e < 4; e++) { s.face(row[j][e],row[j][e+1],row[j+1][e]); s.face(row[j][e+1],row[j+1][e+1],row[j+1][e]) }
        s.folded([x,y+.03,z],[Math.cos(a+1.05)*.06,.15,Math.sin(a+1.05)*.06],.06,'#dfa62a','#f8da6a',{rows:4,at:.6})
        continue
      }
      // Out over a shoulder, then straight down.
      s.strip([[x,y+.03,z],[x+c*.1,y+.075,z+d*.1],[x+c*.17,y-.01,z+d*.17],[x+c*.17,y-.1,z+d*.17]],.115,'#b97c20','#f5ca45',{belly:.65,across:[-d*.55+.6,0,c*.55-.2]})
      s.leaf([x,y+.03,z],[Math.cos(a+1.05)*.05,.15,Math.sin(a+1.05)*.05],.05,'#dfa62a','#f8da6a')
    }
    s.leaf([x,y-.24,z],[.06,.22,.01],.06,'#4f7a3c','#8a9a4c')
    s.leaf([x+.02,y-.14,z],[.09,.2,.02],.05,'#6d8f40','#d9b440')
  }
  return s.done(.45)
}

/* A floating leaf, slit to the middle, its rim just lifted. */
function pad(span, curled = false) {
  const s = sprig(), n = 13, slit = .2
  const hub = s.put([.03,.014,0],'#8fa75a',[0,1,0]), ring = []
  for (let i = 0; i <= n; i++) {
    const a = slit+(6.283-2*slit)*i/n, curl = curled && i > 8 && i < 12, r = (1+span(-.03,.03))*(curl ? .88 : 1)
    ring.push(s.put([Math.cos(a)*r,curl ? .17 : .012+.02*(i%2),Math.sin(a)*r],curl ? '#9a5f4c' : mix('#3f6b37','#6f9448',(i*5%4)/3)))
  }
  for (let i = 0; i < n; i++) s.face(hub,ring[i+1],ring[i])
  return s.done(0)
}

// Lily petals in rings, each its own piece so that the flower can close.
function petals(count, long, rise, wide, from, to, turn) {
  const s = sprig(), half = mix(from,to,.6)
  for (let i = 0; i < count; i++) {
    const a = turn+i/count*6.283, c = Math.cos(a), d = Math.sin(a)
    const at = (r, y, w) => [c*r-d*w,y,d*r+c*w]
    const root = s.put(at(.03,.03,0),from), l = s.put(at(long*.58,rise*.45,-wide/2),half), r = s.put(at(long*.58,rise*.45,wide/2),half), tip = s.put(at(long,rise,0),to)
    for (const [a,b,c] of [[root,l,r],[l,tip,r]]) { s.face(a,b,c); s.face(a,c,b) }
  }
  return s.done(0)
}

/* Reeds, rushes and whatever else keeps its feet wet. */
export function banks(world) {
  const {zoo, puddles, life, robot, wind, sparks, sky, coarse} = world
  const {random, span, drift, set, kinds} = planter(world,2207)
  const many = (n, make) => Array.from({length:n}, make)
  const both = twice(span)
  const plain = [both(bulrush,0),both(bulrush,0),both(bulrush,0,{broken:true})]
  const headed = [both(bulrush,1),both(bulrush,2)], ripe = [both(bulrush,1,{ripe:true})]
  const plumed = many(2,() => both(reed,true)), reeds = [plumed[0],...many(3,() => both(reed,false))]
  const rushes = many(2,() => both(rush)), sedges = many(2,() => both(sedge)), cups = many(2,() => both(kingcup))
  const flags = [both(flag,2),both(flag,1),both(flag,0)]
  const damp = [slab(random,'#a39c8f','#6f6a62',.32),slab(random,'#8f8c8d','#5f5d61',.26)]
  const heads = [], ripened = []

  // A spot given by how far along the stream it is and how far out of the
  // water, on the far side (-1) or the near one (1).
  const beside = (x, out, side = -1) => run(x)+side*(breadth(x)+out)*1.06
  const shallows = (x, z) => { const e = bank(x,z); return e > -.55 && e < .5 && sand(x,z) < .85 }
  const margin = (x, z) => bank(x,z) > .02 && bank(x,z) < 1 && Math.abs(x) > 2.1
  // A bed: mostly leaves, with heads standing in it that can be landed on.
  function bed(x, out, leafy, brown, long, wide, turn, how = {}) {
    const z = beside(x,out), kept = {fits:shallows,gap:.24,turn,...how}
    for (const {stalk} of drift('bulrush',headed,x,z,brown,long*.75,wide*.8,{...kept,tip:true,gap:.42})) heads.push(stalk)
    if (how.tall) for (const {stalk} of drift('bulrush',ripe,x+long*.2,z,1,long*.4,wide*.5,{...kept,tip:true})) { heads.push(stalk); ripened.push(stalk) }
    drift('bulrush',plain,x,z,leafy,long,wide,kept)
  }

  // The one big bed, at the back corner of the pond where it narrows: bulrushes
  // in the water, and reeds behind them. The rest of that bank is left open for
  // whoever wants to climb out.
  bed(-12.75,-.2,11,5,1.05,.4,.22,{tall:[1,1.2]})
  for (const {stalk} of drift('reed',plumed,-13.5,beside(-13.5,.16),3,.5,.2,{turn:.2,gap:.4,fits:shallows,tip:true,size:[1.1,1.25]})) ripened.push(stalk)
  drift('reed',reeds,-13.4,beside(-13.4,.12),11,.95,.32,{turn:.2,gap:.26,fits:shallows,size:[1,1.2],tall:[.9,1.12]})
  bed(-8.45,-.04,4,2,.42,.26,0,{size:[.85,1]})
  drift('rush',rushes,-9.3,beside(-9.3,.24),2,.35,.14,{fits:margin,gap:.38,size:[1,1.25]})
  // Low on the near side, so the water stays in view.
  drift('sedge',sedges,-13.2,beside(-13.2,.2,1),2,.5,.14,{fits:margin,gap:.45,size:[.6,.75]})
  drift('kingcup',cups,-8.1,beside(-8.1,.2,1),4,.55,.13,{fits:margin,gap:.29})

  // Upstream it is mostly grass, with something to look at every few strides.
  drift('flag',flags,-5.7,beside(-5.7,.12),6,.65,.2,{gap:.24,fits:margin})
  drift('kingcup',cups,2.6,beside(2.6,.2),4,.45,.12,{gap:.29,fits:margin})
  drift('rush',rushes,3.7,beside(3.7,.28),3,.5,.18,{gap:.42,fits:margin,size:[1.05,1.35]})
  bed(6.3,.06,4,2,.5,.2,-.2,{size:[.85,1]})
  drift('sedge',sedges,10,beside(10,.25),3,.6,.15,{gap:.45,fits:margin,size:[1,1.25]})
  drift('flag',flags,14.6,beside(14.6,.12),6,.6,.2,{gap:.24,fits:margin})
  drift('rush',rushes,18.6,beside(18.6,.2),3,.6,.2,{gap:.42,fits:margin,size:[1.05,1.35]})
  bed(22.4,.04,5,2,.7,.25,0,{size:[.9,1.05]})

  // Between the stones at each bend, low things fill in along the far side; on
  // the near one there is only a cushion here and there.
  for (const [x,side,name,shapes,n,long] of [[-7.6,-1,'sedge',sedges,3,.7],[-4.4,-1,'kingcup',cups,3,.4],[4.7,-1,'sedge',sedges,3,.6],[8.1,-1,'rush',rushes,3,.6],[11.4,-1,'kingcup',cups,4,.5],[12.6,-1,'sedge',sedges,2,.5],
    [16.4,-1,'sedge',sedges,3,.6],[20.2,-1,'flag',flags,5,.6],[-4.2,1,'kingcup',cups,3,.4],[7.7,1,'kingcup',cups,3,.4],[13.4,1,'kingcup',cups,3,.4],[24.4,-1,'rush',rushes,3,.6]])
    drift(name,shapes,x,beside(x,.24,side),n,long,.17,{gap:name === 'flag' ? .24 : .34,fits:margin,size:side > 0 ? [.75,.9] : [.95,1.2]})

  // Round the puddles: a clump at the back of each and a few stones at the lip,
  // as if the water had been coming back here for years.
  const lip = (pool, list) => list.forEach(([name,shapes,angle,out,how]) => set(name,shapes,pool.x+Math.cos(angle)*pool.rx*out,pool.z+Math.sin(angle)*pool.rz*out,how))
  const wide = {spin:3,tilt:.1,size:[.17,.27],tall:[.8,1]}, small = {...wide,size:[.09,.14]}
  lip(pools[0],[['rush',rushes,-2.55,1.18,{size:[1.2,1.3]}],['rush',rushes,-2.2,1.32,{size:[.85,.95]}],['sedge',sedges,-.35,1.2,{size:[.9,1]}],
    ['stone',damp,-1.9,1.1,wide],['stone',damp,-1.62,1.13,small],['stone',damp,2.7,1.08,small]])
  lip(pools[1],[['sedge',sedges,-2.8,1.18,{size:[1.1,1.2]}],['kingcup',cups,-2.42,1.2,{size:[.95,1.05]}],['kingcup',cups,-2.2,1.27,{size:[.75,.85]}],
    ['rush',rushes,-.5,1.24,{size:[1.05,1.15]}],['stone',damp,-.85,1.13,wide],['stone',damp,.2,1.1,small]])
  lip(pools[2],[['rush',rushes,-2.7,1.35,{size:[.75,.85]}],['stone',damp,2.4,1.25,small]])
  lip(pools[3],[['rush',rushes,-2.5,1.2,{size:[1.2,1.3]}],['sedge',sedges,-2.1,1.25,{size:[.85,.95]}],['stone',damp,-1.7,1.14,wide],['kingcup',cups,.25,1.2,{size:[.8,.9]}]])

  // Lilies in the slack water at the pond's upstream corner, each on its own
  // long stalk: free to wander a hand's breadth and no more.
  const floater = (root, r) => { zoo.add(root); return {root,home:{x:root.position.x,z:root.position.z},r,x:0,z:0,vx:0,vz:0,dip:0,sink:0} }
  const leaves = [pad(span),pad(span),pad(span,true)]
  const afloat = [[-9.75,-1.02,.37],[-9.32,-.6,.27],[-10.4,-1.3,.31],[-10,-.36,.22],[-8.98,-1,.21],[-10.62,-.72,.17]].slice(0,coarse ? 4 : 6).map(([x,off,r],i) => {
    const root = new THREE.Group(), leaf = zoo.part(leaves[i%3],['#ffffff','#e9f0d8','#fff4e0'][i%3])
    leaf.scale.set(r,1,r)
    leaf.rotation.y = random()*6.3
    root.add(leaf)
    root.position.set(x,level(x),run(x)+off)
    return floater(root,r)
  })
  const bloom = new THREE.Group()
  const rings = [[8,.27,.1,.13,'#d58f8f','#f0c9bd',0],[7,.22,.17,.12,'#e6b0a6','#f8e2d2',.4],[5,.12,.19,.09,'#f1d3bd','#fcf1de',.1]].map(ring => zoo.part(petals(...ring)))
  const heart = sprig()
  heart.turned([0,.05,0],[[0,.05],[.1,.055],[.12,0]],6,['#c07f1e','#e9b43a'])
  bloom.add(...rings,zoo.part(heart.done(0)))
  bloom.position.set(-10.08,level(-10),run(-10.08)-.88)
  afloat.push(floater(bloom,.2))

  let swimmers = [], look = 0, shut = -1
  const near = (at, reach) => Math.hypot(robot.at.x-at.x,robot.at.z-at.z) < reach
  const limit = THREE.MathUtils.clamp
  function float(one, dt, time) {
    const {root,home,r} = one, x = home.x+one.x, z = home.z+one.z
    // Shouldered aside by legs, ducks and one another; led home by the stalk.
    const shove = (px, pz, reach, force) => {
      const dx = x-px, dz = z-pz, d = Math.hypot(dx,dz) || .01
      if (d < reach) { one.vx += dx/d*(reach-d)*force*dt; one.vz += dz/d*(reach-d)*force*dt }
      return d
    }
    let trodden = 0
    for (const foot of robot.feet) if (foot.y < root.position.y+.35 && shove(foot.x,foot.z,r+.32,42) < r) trodden = 1
    for (const other of afloat) if (other !== one) shove(other.root.position.x,other.root.position.z,(r+other.r)*.93,16)
    for (const duck of swimmers) shove(duck.at.x,duck.at.z,r+.3,26)
    const away = Math.hypot(one.x,one.z), pull = .5+9*Math.max(0,away-.12)/(away || 1)
    one.vx += (-one.x*pull+.03*Math.sin(time*.23+home.x*3)-one.vx*1.7)*dt
    one.vz += (-one.z*pull+.03*Math.cos(time*.19+home.z*3)-one.vz*1.7)*dt
    one.x += one.vx*dt
    one.z += one.vz*dt
    // It lies on the water, so it tips with every ring that passes under it.
    const e = r*.7, sx = (puddles.level(x+e,z)-puddles.level(x-e,z))/(2*e), sz = (puddles.level(x,z+e)-puddles.level(x,z-e))/(2*e)
    const ease = 1-Math.exp(-14*dt)
    one.sink += (trodden-one.sink)*(1-Math.exp(-(trodden ? 12 : 2.2)*dt))
    one.dip += (limit(puddles.level(x,z)*.5,-.05,.07)-one.dip)*ease
    root.position.set(home.x+one.x,level(x)+.016+one.dip-one.sink*.09,home.z+one.z)
    root.rotation.x += (limit(-sz*1.1,-.3,.3)-root.rotation.x)*ease
    root.rotation.z += (limit(sx*1.1,-.3,.3)-root.rotation.z)*ease
    root.rotation.y += (one.vx-one.vz)*.4*dt
  }

  // Something lives down there. It is only ever a ring on the water, or a line
  // of reeds that shake one after another with nothing to be seen.
  const fish = {wait:25+Math.random()*50, again:0, x:0, z:0, along:0, among:[]}
  const drop = new THREE.Color()
  function stir(dt, now) {
    if (fish.again > 0 && (fish.again -= dt) <= 0) puddles.push(fish.x+.06,fish.z,.1,.7)
    if (fish.among.length && (fish.along -= dt) <= 0) { fish.among.shift().nudge(4.5,1.6); fish.along = .3+Math.random()*.4 }
    if ((fish.wait -= dt) > 0) return
    // They feed at the surface when the light is going.
    fish.wait = (now.hour > 16 && now.hour < 20 || now.dawn > .3 ? 18 : 55)*(.5+Math.random())
    if (near(pond,4.5) || swimmers.length && Math.random() < .6) return
    if (Math.random() < .3) { fish.among = heads.filter(one => one.x < -11.5 && one.x > -15).sort((a,b) => a.x-b.x); return }
    const a = Math.random()*6.28, r = Math.random()*.9
    fish.x = pond.x-.3+Math.cos(a)*r
    fish.z = pond.z+.2+Math.sin(a)*r*.7
    if (afloat.some(one => Math.hypot(one.home.x-fish.x,one.home.z-fish.z) < one.r+.3)) return
    puddles.push(fish.x,fish.z,.13,1.5)
    fish.again = .22
    drop.copy(sky.direct.value).multiplyScalar(.3).add(sky.ambient.value)
    for (let i = 0; i < 2; i++) sparks.droplet(fish.x,level(fish.x)+.04,fish.z,(Math.random()-.5)*.6,.9+Math.random()*.5,(Math.random()-.5)*.6,drop,.7,.035)
  }

  const down = fluff(world), from = new THREE.Vector3(), waits = new Map(ripened.map(stalk => [stalk,0]))
  // The brown heads can be landed on: `at` moves with the stalk, and sit() lets
  // it feel the weight, from 0 to 1.
  const perches = heads.map(stalk => ({kind:'reed', at:stalk.top(new THREE.Vector3()), stalk, sit:(load, dx, dz) => stalk.sit(load,dx,dz), get free() { return stalk.health > .9 }}))
  return {
    kinds, perches, lilies:afloat, loose:down.loose,
    // Where something small can sit without being seen.
    shelter:[[-12.9,.1,.6],[-8.45,.15,.35],[6.3,.15,.4],[22.4,.15,.5]].map(([x,out,reach]) => ({x,z:beside(x,out),reach})),
    update(dt, time) {
      for (const {at,stalk} of perches) stalk.top(at)
      if ((look -= dt) < 0) {
        look = .25
        swimmers = life.all.filter(one => (one.kind === 'duck' || one.kind === 'duckling') && Math.hypot(one.at.x-pond.x,one.at.z-pond.z) < 4)
      }
      // Ripe heads give up a little down to a gust, and to anyone who knocks them.
      for (const stalk of ripened) {
        const wait = waits.get(stalk)-dt
        waits.set(stalk,wait)
        if (wait > 0 || !near(stalk,16) || stalk.health < .9) continue
        const gust = wind.at(stalk), blown = gust > .35
        if (!blown && !(near(stalk,1.1) && robot.pace > .4)) continue
        down.loose(stalk.top(from),blown ? 2 : 3,gust*2)
        waits.set(stalk,blown ? .5+Math.random()*.9 : 4+Math.random()*4)
      }
      down.update(dt,time)
      if (!near(pond,17)) return
      stir(dt,life.now)
      for (const one of afloat) float(one,dt,time)
      // The lily draws its petals up one ring after another.
      const closed = world.flora.rest
      if (closed === shut) return
      shut = closed
      rings.forEach((ring,i) => {
        const t = THREE.MathUtils.smoothstep(closed,.05+i*.12,.65+i*.12)
        ring.scale.set(1-.72*t,1+(.75-.2*i)*t,1-.72*t)
      })
    }
  }
}
