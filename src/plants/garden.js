import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { plot, posts, webSpan, scarecrow as stand, inPlot, inRow, dugTo } from './plot.js'
import { charred } from '../world/burn.js'
import { post } from './meadow.js'
import { facets, backed } from '../drawing/facets.js'
import { smooth, spoke, soot, vegetables } from './crops.js'
import { nearing } from './near.js'
import { strawman } from './scarecrow.js'
import { keep, recall } from '../keep.js'

const {sin, cos, PI, hypot, min, max, abs, exp} = Math

/* A straight thing to walk around, like post() but from one place to another. */
const wall = (a, b, radius, crest) => {
  const ex = b.x-a.x, ez = b.z-a.z, l = ex*ex+ez*ez
  return {center:new THREE.Vector3((a.x+b.x)/2,a.y,(a.z+b.z)/2), radius:radius+Math.sqrt(l)/2, crest, gap(x, z, normal) {
    const t = max(0,min(1,((x-a.x)*ex+(z-a.z)*ez)/l)), dx = x-a.x-ex*t, dz = z-a.z-ez*t, d = hypot(dx,dz) || .001
    normal?.set(dx/d,0,dz/d)
    return d-radius
  }}
}

/*
 * The old vegetable garden. Somebody kept it, stopped halfway along the last
 * row, and left the spade standing. It has looked after itself since.
 */
export function garden(world) {
  const {flora, zoo, wind, robot, burn, life, coarse, sky, say} = world
  let seed = 90210
  const dice = () => (seed = seed*16807%2147483647)/2147483647
  const between = (a, b) => a+(b-a)*dice()
  const shape = () => facets(dice)

  // It grows a little for every visit, and for every day between them.
  const now = Date.now(), age = recall('garden',null) ?? {since:now, last:0, visits:0}
  if (now-age.last > 3*36e5) age.visits++
  age.last = now
  keep('garden',age)
  const season = min(1,(age.visits-1)*.14+(now-age.since)/864e5*.05)

  /* ---- Wood ---- */
  const green = new THREE.Color('#77854a'), was = new THREE.Color()
  // Moss keeps to the side the sun never reaches, and thickest near the ground.
  const mossy = (geometry, much = 1) => {
    const {position, normal, color} = geometry.attributes
    for (let i = 0; i < position.count; i += 3) {
      const away = normal.getX(i)*.75-normal.getZ(i)*.6+normal.getY(i)*.25
      const thick = much*smooth(.1,.75,away+between(-.2,.2))*(1-.6*smooth(.25,.95,position.getY(i)))
      for (let k = i; k < i+3; k++) { was.fromBufferAttribute(color,k).lerp(green,thick*.8); color.setXYZ(k,was.r,was.g,was.b) }
    }
    return geometry
  }
  const perches = [], obstacles = [], rails = []
  const leans = posts.map(at => webSpan.includes(at) ? [.02,-.01] : [between(-.13,.13),between(-.12,.12)])
  posts.forEach((at,i) => {
    const [lx,lz] = leans[i], tall = at.tall*(webSpan.includes(at) ? 1 : between(.92,1.14)), slant = between(-.7,.7)
    const wood = shape().paint(['#a9a59d','#9a968f','#b0aba0'][i%3],{sway:-1,vary:.1})
      .beam([[0,-.2,0],[lx*.5,tall*.5,lz*.5],[lx,tall,lz]],[.1,.092,.078],{sides:5,rough:.22,turn:dice()*6})
    flora.add(mossy(wood.done((x,y,z) => [x,y > tall*.8 ? y+(x-lx)*slant : y,z])),{x:at.x,z:at.z})
    perches.push(new THREE.Vector3(at.x+lx,at.y+tall,at.z+lz))
    obstacles.push(post(new THREE.Vector3(at.x,at.y,at.z),.88,at.y+tall))
  })
  posts.forEach((a,i) => {
    if (a.open) return
    const j = (i+1)%posts.length, b = posts[j], whole = a === webSpan[0]
    const l = hypot(b.x-a.x,b.z-a.z), ex = (b.x-a.x)/l, ez = (b.z-a.z)/l
    rails.push(wall(a,b,.86,max(a.y,b.y)+.85))
    ;[.35,.77].forEach((up,k) => {
      // One has let go of its post and lies with an end in the grass.
      const fallen = i === 5 && k === 1
      const over = .08+.05*dice(), rise = whole ? 0 : between(-.04,.04), drop = whole ? .012 : .035
      const from = up+rise, to = fallen ? .1 : up+(whole ? 0 : between(-.05,.05)), out = .07*(k ? 1 : -1)
      const start = fallen ? over : -over, end = l+over
      const line = [0,.34,.68,1].map(t => {
        const s = start+(end-start)*t, w = s/l, y = fallen ? to+(from-to)*w : from+(to-from)*w
        const lx = leans[i][0]*(1-w)*from+leans[j][0]*w*to, lz = leans[i][1]*(1-w)*from+leans[j][1]*w*to
        const aside = out-(fallen ? .42*(1-w)**2 : 0)+(t%1 && !whole ? between(-.03,.03) : 0)
        const x = a.x+ex*s+lx-ez*aside, z = a.z+ez*s+lz+ex*aside
        return [x-a.x,y-drop*sin(t*PI)+(fallen ? height(x,z) : a.y+(b.y-a.y)*w)-a.y,z-a.z]
      })
      flora.add(mossy(shape().paint(['#b8b4aa','#a9a59c'][(i+k)%2],{sway:-1,vary:.09}).beam(line,[.052,.06,.056,.045],{rough:.25,flat:.72}).done(),.8),{x:a.x,z:a.z})
    })
  })

  // The gate, in the way in from the trail.
  const leaf = () => {
    const made = shape().paint('#aaa69c',{sway:-1,vary:.1}), wide = 1.16
    for (const y of [.2,.72]) made.beam([[0,y,0],[wide,y-.035,0]],[.036],{rough:.2,flat:1.5})
    made.beam([[.05,.2,.03],[wide-.05,.68,.03]],[.03],{rough:.2})
    for (let k = 0; k < 5; k++) { const x = .06+(wide-.12)*k/4; made.beam([[x,.08,-.05],[x+between(-.02,.02),.92+.06*sin(k*2),-.05]],[.042,.036],{rough:.2,flat:.5}) }
    return mossy(made.done(),.6)
  }
  const hinge = posts[8], leafing = new THREE.Group()
  leafing.position.set(hinge.x-.02,hinge.y+.03,hinge.z)
  leafing.rotation.order = 'YXZ'
  leafing.add(zoo.part(leaf()))
  zoo.add(leafing)
  // Along the fence line to the next post, seen from the hinge.
  const shut = Math.atan2(-(posts[9].z-hinge.z),posts[9].x-hinge.x)
  const gate = {at:leafing.position, open:1.05, turning:0, quiet:0, side:1}

  /* ---- The beds ---- */
  const until = row => row === 3 ? dugTo : 3.3
  const crest = (row, u) => .12*smooth(3.25,2.7,-u)*smooth(until(row),until(row)-.45,u)*(.74+.26*sin(u*2.3+row*1.7))
  for (let row = 0; row < 4; row++) {
    const o = inRow(row,0), earth = shape().paint('#6b4a31',{sway:-1,up:.35,vary:.13}), across = [], steps = row === 3 ? 12 : 17
    for (let i = 0; i <= steps; i++) {
      const u = -3.25+(until(row)+3.2)*i/steps, h = crest(row,u)
      across.push([-.34,-.13,.12,.33].map((off,k) => {
        const p = inRow(row,u+between(-.05,.05),off*(.9+.2*dice()))
        return [p.x-o.x,p.y-o.y+(k%3 ? h*between(.8,1.12) : -.035),p.z-o.z]
      }))
    }
    for (let i = 0; i < steps; i++) for (let k = 0; k < 3; k++) earth.quad(across[i][k],across[i+1][k],across[i+1][k+1],across[i][k+1])
    flora.add(earth.done(),{x:o.x,z:o.z})
  }
  const inBed = (row, u, off = 0) => { const p = inRow(row,u,off); return new THREE.Vector3(p.x,p.y+crest(row,u)*.85,p.z) }

  // Where the digging stopped: a few clods, and the spade.
  const clod = shape().paint('#5f4029',{sway:-1,up:.2,vary:.14}).turned([[.1,-.03],[.12,.05],[.05,.11]],5,{wave:k => 1+.25*sin(k*2.6),caps:[false,true]}).done()
  for (const [u,off,size] of [[.98,.16,1],[1.16,-.14,.8],[1.3,.1,.65],[.86,-.34,.7],[1.42,-.05,.45]]) { const p = inRow(3,u,off); flora.add(clod,{x:p.x,z:p.z,size,spin:u*20}) }
  const spadeAt = inRow(3,1.12,.02)
  const spade = shape().paint('#a08d72',{vary:.07}).beam([[0,.3,0],[0,1.08,.01]],[.027,.024],{sides:5}).beam([[-.095,1.12,.01],[.095,1.12,.01]],[.026],{sides:5})
    .beam([[0,1.0,.01],[-.075,1.12,.01]],[.017],{sides:3}).beam([[0,1.0,.01],[.075,1.12,.01]],[.017],{sides:3})
    .paint('#7d6a60',{vary:.1}).skin([[-.05,-.28,.14],[.31,-.03,.03]].map(([y,z0]) => [[-.105,y,z0*.1+.012],[.105,y,z0*.1+.012],[.105,y,z0*.1-.012],[-.105,y,z0*.1-.012]]))
    .paint('#8a5a40').skin([[.3],[.42]].map(([y]) => [[-.035,y,.035],[.035,y,.035],[.035,y,-.03],[-.035,y,-.03]])).done()
  const digging = new THREE.Group()
  digging.position.set(spadeAt.x,spadeAt.y,spadeAt.z)
  digging.rotation.set(-.1,.3,.13)
  digging.add(zoo.part(spade))
  zoo.add(digging)
  digging.updateMatrixWorld()
  const grip = digging.localToWorld(new THREE.Vector3(0,1.15,.01))
  perches.push(grip)
  obstacles.push(post(digging.position.clone(),.86))

  /* ---- Vegetables ---- */
  const patch = vegetables(world,dice)
  const crops = []
  const sow = (kind, row, u, how) => crops.push(patch.sow(kind,inBed(row,u,between(-.06,.06)),how))
  for (const [row,u,size,more] of [
    [1,-2.95,1.12],[1,-2.12,1.32,{tint:'#eef6ff'}],[1,-1.36,.8,{left:.6}],[1,-.6,1.08,{bolted:true}],[2,2.75,.95,{bolted:true}],
    // The last ones he set are still the smallest.
    [3,-2,1.22],[3,-1.2,1.02,{tint:'#fff6ee'}],[3,-.5,.9,{most:.62}],[3,.08,.8,{most:.45}],[3,.52,.9,{most:.17}]]) sow('cabbage',row,u,{size,...more})
  for (const [row,u,size,more] of [[2,-2.3,.9,{left:.7}],[2,-1.6,1.15],[2,-.98,1.25,{tint:'#dba890'}],[2,-.42,1.05,{bolted:true}],[2,.72,1.2],[2,.18,1,{tint:'#dba890'}]]) sow('lettuce',row,u,{size,...more})
  for (const [row,u] of [[0,-.75],[0,-.42],[0,-.18],[0,.25],[0,.52],[0,1.05],[1,2.55],[1,2.85],[2,1.35],[2,1.62],[2,2.05]]) sow('carrot',row,u,{size:between(.95,1.35)})

  /* ---- Pumpkins, and the vine that got away ---- */
  const lobed = tones => {
    const made = shape().paint(tones[0],{sway:.12,up:.72,vary:.09}), points = []
    for (let i = 0; i < 10; i++) {
      const angle = (i+.5)/10*2*PI, long = i%2 ? .62 : [1,.92,1.08,.92,1][i/2]
      points.push([cos(angle)*long,i%2 ? -.02 : -.16+between(-.06,.06),sin(angle)*long])
    }
    points.forEach((p,i) => { if (i !== 7) made.tri([0,.02,0],points[(i+1)%10],p,{colors:[tones[1],tones[0],tones[0]]}) })
    return made.done()
  }
  const pads = [lobed(['#6f9a4a','#93b567']),lobed(['#5f8b45','#86aa5e']),lobed(['#8d9c4c','#b0b066'])]
  const stem = shape().paint('#86a05a',{sway:.1,up:.4}).beam([[0,0,0],[0,1,0]],[.018,.014],{sides:3,caps:[false,false]}).done()
  const pad = (x, z, size, tall, i) => {
    flora.add(stem,{x,z,tall})
    flora.add(pads[i%3],{x,z,y:height(x,z)+tall,size,spin:dice()*6,tilt:between(-.3,.35)})
  }
  const creep = [[2.05,1.5],[2.3,1.85],[2.5,2.3],[2.62,2.7],[2.95,3],[3.35,3.25],[3.8,3.3],[4.25,3.12],[4.6,3.2]].map(([u,v]) => inPlot(u,v))
  for (let i = 0; i+1 < creep.length; i++) {
    const a = creep[i], b = creep[i+1]
    flora.add(shape().paint('#7f9a55',{sway:0,up:.4}).beam([[0,.05,0],[(b.x-a.x)/2,(b.y-a.y)/2+.1,(b.z-a.z)/2],[b.x-a.x,b.y-a.y+.05,b.z-a.z]],[.024],{sides:3,caps:[false,false]}).done(),{x:a.x,z:a.z})
    for (let k = 0; k < (coarse ? 1 : 2+(i > 2 && i < 6)); k++) {
      const t = dice(), off = between(.08,.24)*(k%2 ? 1 : -1)
      pad(a.x+(b.x-a.x)*t+off,a.z+(b.z-a.z)*t+off*.8,between(.24,.35)*(i > 6 ? .75 : 1),between(.2,.32)+(i > 1 ? .2 : 0),i+k)
    }
  }
  for (const [u,v] of [[1.5,1.32],[2.95,1.95],[2.5,1.02],[2.3,1.72]]) { const p = inPlot(u,v); pad(p.x,p.z,between(.24,.33),between(.2,.32),u*10|0) }

  // They swell and colour from one visit to the next, each in its own time.
  const gourd = shape().paint('#ffffff',{vary:.05}).turned([[.12,.02],[.31,.08],[.38,.21],[.31,.35],[.15,.4],[.05,.36]],16,{wave:(k,i) => k%2 ? (i > 3 ? .8 : .85) : 1.02,caps:[false,true]}).done()
  const stub = shape().paint('#8b8a55').beam([[0,.33,0],[.02,.46,.01],[.08,.5,.02]],[.045,.03,.035],{sides:4}).done()
  const skins = ['#7f9a52','#c2ae4c','#dd9a42','#d8803a'].map(c => new THREE.Color(c)), skin = new THREE.Color()
  const pumpkins = [[2.02,1.22,.66,1.3],[2.86,1.5,.38,1.05],[3.5,3.02,.12,.95]].map(([u,v,start,most],i) => {
    const p = inPlot(u,v), group = new THREE.Group(), ripe = min(1,start+season*.95), body = zoo.part(gourd)
    group.position.set(p.x,p.y+.02,p.z)
    group.rotation.set(.1,i*2.1,.08)
    group.scale.setScalar(most*(.42+.58*smooth(0,.8,ripe)))
    const c = min(2.999,ripe*3)
    skin.copy(skins[c|0]).lerp(skins[(c|0)+1],c%1)
    const own = skin.clone()
    group.add(body,zoo.part(stub))
    zoo.add(group)
    return {at:group.position, ripe, burn(x) { body.tint(skin.copy(own).lerp(soot,x*.7)) }}
  })
  // Its flowers open with the light and are shut again by noon.
  const petal = shape().paint('#f0ab45',{vary:.07})
  for (let k = 0; k < 5; k++) {
    const a = spoke(k/5*2*PI), b = spoke((k+1)/5*2*PI), m = spoke((k+.5)/5*2*PI)
    petal.tri(a(.03,0),b(.03,0),m(.11,.12),{both:true}).tri(a(.03,0),m(.11,.12),a(.09,.11),{both:true}).tri(b(.03,0),b(.09,.11),m(.11,.12),{both:true}).tri(a(.09,.11),m(.11,.12),spoke((k+.18)/5*2*PI)(.17,.15),{both:true})
  }
  const trumpet = petal.done()
  const blossoms = [[2.42,2.12],[3.1,2.85],[3.95,3.0]].map(([u,v],i) => {
    const p = inPlot(u,v), group = new THREE.Group(), node = zoo.part(trumpet)
    group.position.set(p.x,p.y+.52,p.z)
    group.rotation.set(.45,i*2,.1)
    group.scale.setScalar(1.25)
    group.add(node)
    zoo.add(group)
    return {at:group.position, open:0, node, luck:i*.25}
  })

  /* ---- Beans up a tepee of canes ---- */
  const tepee = inBed(0,-1.95), peak = [.2,1.95,.08]
  const tip = (t, i) => { const a = i/5*2*PI+.3; return [cos(a)*.45*(1-t)+peak[0]*t,peak[1]*t,sin(a)*.42*(1-t)+peak[2]*t] }
  const canes = shape().paint('#b79f6f',{sway:-1,vary:.1})
  for (let i = 0; i < 5; i++) canes.beam([tip(-.04,i),tip(1.02+.09*dice(),i)],[.024,.017],{sides:3})
  canes.paint('#8d7a58').skin([1.84,1.89,1.94].map((y,i) => Array.from({length:5},(_,k) => [peak[0]*y/1.95+cos(k*1.257)*[.05,.06,.045][i],y,peak[2]+sin(k*1.257)*[.05,.06,.045][i]])))
  flora.add(canes.done(),{x:tepee.x,z:tepee.z,y:tepee.y})
  obstacles.push(post(tepee,1.14))
  // One turn of the plant round its cane: three leaves of three, and now and
  // then a truss of flowers or a pair of beans.
  const whorl = kind => {
    const made = shape()
    for (let q = 0; q < 3; q++) {
      const at = spoke(q*2.1+kind*.7), y = q*.09-.1, r = between(.1,.15)
      for (const turn of [-.85,0,.85]) {
        const one = spoke(q*2.1+kind*.7+turn), c = at(r,y), l = turn ? .15 : .19, w = .06
        const on = (d, up, s) => { const p = one(d,up,s); return [c[0]+p[0],c[1]+p[1],c[2]+p[2]] }
        const root = on(.01,.01,0), end = on(l,-.1,0)
        made.paint(['#5f9147','#76a552','#528443'][(q+kind)%3],{vary:.1}).tri(root,on(l*.45,-.005,-w),end,{from:[0,-.4,0]}).tri(root,on(l*.45,-.005,w),end,{from:[0,-.4,0]})
      }
    }
    if (kind === 1) for (let q = 0; q < 4; q++) {
      const at = spoke(1.1), y = -.03+.055*q, s = .036
      made.paint(q%2 ? '#ea8f74' : '#dc7259').tri(at(.2,y-s,-s),at(.2,y-s,s),at(.23,y+s,0),{both:true}).tri(at(.19,y+s,-s),at(.19,y+s,s),at(.24,y-s*.3,0),{both:true})
    }
    if (kind === 2) for (const s of [-.03,.045]) made.paint('#9dbd62').tri(spoke(1)(.15,-.02,s),spoke(1)(.16,-.03,s+.03),spoke(1)(.18,-.29,s+.01),{both:true})
    return made.done()
  }
  const whorls = [whorl(0),whorl(1),whorl(2)]
  // From above nobody sees a leaf from behind, but he does. Nine leaves of two faces come first.
  const round = whorls.map(shape => backed(shape,54,2.2))
  // The growing end swings round and round, feeling for something to hold.
  const feeler = shape().paint('#a8c86a').beam([[0,0,0],[.02,.1,.01],[.07,.19,.02],[.13,.24,0]],[.014,.012,.01,.006],{sides:3}).done()
  const vines = new THREE.Group()
  vines.position.copy(tepee)
  const beans = Array.from({length:5},(_,i) => {
    const turns = []
    for (let k = 0; k < 6; k++) {
      const kind = (k*2+i)%3, node = zoo.part(whorls[kind]), t = (k+.6)/6.4
      node.position.fromArray(tip(t,i))
      node.rotation.y = i*1.3+k*2.2
      node.visible = false
      vines.add(node)
      turns.push({node,kind,t,size:1.6-.6*t,turn:node.rotation.y})
    }
    const end = zoo.part(feeler)
    vines.add(end)
    const reach = min(1,[.92,.55,.8,.4,.7][i]+season*.4)
    return {turns,end,reach,up:reach,cut:0,luck:i*1.7}
  })
  zoo.add(vines)

  /* ---- Sunflowers, gone to seed and bowed ---- */
  const seedheads = [[-.5,-2.1,1.8,.35],[-3.3,-1.9,1.55,.5]].map(([u,v,tall,spin]) => {
    const p = inPlot(u,v), group = new THREE.Group(), stalk = shape().paint('#9a8a56',{vary:.06})
    stalk.beam([[0,0,0],[.03,tall*.5,.02],[0,tall*.9,.02],[0,tall,.07]],[.038,.034,.028,.024],{sides:4,caps:[false,false]})
    for (const [t,turn] of [[.34,.4],[.5,3.3],[.68,1.9]]) {
      const at = spoke(turn), y = tall*t, both = true
      stalk.paint(turn > 3 ? '#8f8a4a' : '#a48f58',{vary:.08}).tri(at(.02,y),at(.17,y+.02,-.1),at(.2,y-.03),{both}).tri(at(.02,y),at(.2,y-.03),at(.17,y+.02,.1),{both})
        .tri(at(.17,y+.02,-.1),at(.34,y-.24),at(.2,y-.03),{both}).tri(at(.17,y+.02,.1),at(.2,y-.03),at(.34,y-.24),{both})
    }
    // The face looks out and down, on a neck that has bent under it.
    const face = shape().paint('#9a8a56').beam([[0,0,0],[0,.04,.09],[0,-.02,.16]],[.024,.024,.04],{sides:4,caps:[false,false]})
    const on = (r, a, d = 0) => [cos(a)*r,-.03+.97*sin(a)*r-.24*d,.19+.24*sin(a)*r+.97*d]
    for (let i = 0; i < 12; i++) {
      const a = i/12*2*PI, b = (i+1)/12*2*PI, m = (a+b)/2+between(-.1,.1), l = between(.31,.41)
      face.paint(i%3 ? '#ecb94c' : '#c99440',{vary:.1}).quad(on(.16,a-.04),on(l*.72,a-.02,.03),on(l,m,between(-.02,.12)),on(.16,b),{both:true})
      face.paint('#5a4130',{vary:.12}).tri(on(.172,a,.02),on(.172,b,.02),on(0,0,.07),{from:on(0,0,-.3)})
      face.paint('#8b8750').tri(on(.185,a,.01),on(.185,b,.01),on(0,0,-.07),{from:on(0,0,.3)})
    }
    const head = zoo.part(face.done())
    // From close by there is a second round of petals, and seeds in spirals that can be counted.
    const rich = facets(() => .5)
    for (let i = 0; i < 13; i++) {
      const m = (i+.5)/13*2*PI, l = .3+.05*sin(i*7.3)
      rich.paint(i%2 ? '#dba23c' : '#f0c45c').quad(on(.15,m-.1,.012),on(l*.7,m-.08,.045),on(l,m,.05+.03*sin(i*3.1)),on(l*.7,m+.08,.045),{both:true})
    }
    for (let i = 0; i < 46; i++) {
      const a = i*2.39996, r = .023*Math.sqrt(i+.4), d = .073-.05*r/.17, w = .0085+.003*r/.17
      rich.paint(i%8 < 3 ? '#3a271f' : i > 34 ? '#8a6238' : '#6d4c34')
      const top = on(r,a,d+.012)
      ;[0,1,2].forEach(k => { const p = n => { const t = n/3*2*PI+a, x = cos(a)*r+cos(t)*w, y = sin(a)*r+sin(t)*w; return on(Math.hypot(x,y),Math.atan2(y,x),d) }; rich.tri(p(k),p(k+1),top,{from:on(0,0,-.3)}) })
    }
    const whole = zoo.part(rich.done())
    whole.visible = false
    head.add(whole)
    head.position.set(0,tall,.07)
    group.position.set(p.x,p.y,p.z)
    group.rotation.set(0,spin,between(-.06,.06))
    group.add(zoo.part(stalk.done()),head)
    zoo.add(group)
    const flower = {at:new THREE.Vector3(), seeds:1, load:0, dip:0, sink:0, group, head, whole, tilt:group.rotation.z, luck:dice()*9,
      /* One seed. false when the head is empty for now. */
      peck() {
        if (flower.seeds < .04) return false
        flower.seeds -= .04
        flower.sink += .5
        return true
      }}
    return flower
  })

  /* ---- A pot and a can somebody meant to come back for ---- */
  const eight = (r, y) => Array.from({length:8},(_,k) => [cos(k*PI/4)*r,y,sin(k*PI/4)*r])
  const pot = shape().paint('#b9694a',{sway:-1,vary:.06}).turned([[.12,0],[.17,.25],[.205,.25],[.205,.32]],8,{caps:[true,false]})
    .paint('#7d4433').turned([[.17,.32],[.11,.05]],8,{caps:[false,true],both:true}).paint('#c07050').skin([eight(.205,.32),eight(.17,.321)],{caps:[false,false],both:true}).done()
  let p = inPlot(-2.8,.02)
  flora.add(pot,{x:p.x,z:p.z,y:p.y+.17,spin:.5,tilt:1.45,size:1.15})
  const can = shape().paint('#8f9c9f',{sway:-1,vary:.05}).turned([[.17,0],[.165,.27],[.12,.31]],9,{caps:[true,false]})
    .paint('#55605f').turned([[.12,.3],[.02,.29]],9,{caps:[false,true]})
    .paint('#a2aeb0').beam([[.14,.06,0],[.3,.24,0],[.42,.38,0]],[.04,.03,.024],{sides:4}).beam([[.4,.35,0],[.47,.42,0]],[.03,.065],{sides:6})
    .paint('#7f8b8d').beam([[-.1,.29,0],[-.12,.44,0],[0,.5,0],[.1,.42,0],[.11,.3,0]],[.018],{sides:3}).beam([[-.16,.24,0],[-.28,.2,0],[-.27,.08,0],[-.16,.04,0]],[.018],{sides:3}).done()
  p = inPlot(1.5,1.98)
  flora.add(can,{x:p.x,z:p.z,y:p.y+.03,spin:2.7,tilt:.16,size:1.15})

  const scarecrow = strawman(world,stand,dice,age)
  // His arms are out: no head comes nearer than their reach.
  scarecrow.obstacle = Object.assign(post(new THREE.Vector3(stand.x,stand.y,stand.z),.96),{berth:.1})
  obstacles.push(scarecrow.obstacle)

  /* ---- Keeping it all going ---- */
  // Fire is kept as a picture of the ground; look up one spot in it.
  const {scorch, clock} = burn.uniforms
  const burnt = at => {
    const {data, width} = scorch.value.image
    const i = 2*(Math.floor((at.z/90+.5)*width)*width+Math.floor((at.x/90+.5)*width))
    return data[i+1] ? charred(clock.value-data[i])*smooth(.12,.5,data[i+1]) : 0
  }
  const creak = force => {
    if (force < .35 || gate.quiet > 0) return
    gate.quiet = 3
    say?.creak?.(gate.at)
  }

  function swing(dt, near) {
    gate.quiet -= dt
    const squall = wind?.blowing ? wind.at(gate.at) : 0, air = squall*3.4+.16*smooth(.7,1,sin(clock.value*.21)+.3*sin(clock.value*.9))
    // It leans, so left alone it hangs open. The wind blows it to and past.
    const world = shut+gate.open, c = cos(world), s = -sin(world), was = gate.turning
    const torque = (.34*c+.94*s)*air
    gate.turning += (-1.5*sin(gate.open-1.05)+torque-.75*gate.turning)*dt
    // Rust holds it still until something means it.
    if (abs(gate.turning) < .02 && abs(torque-1.5*sin(gate.open-1.05)) < .12) gate.turning = 0
    if (near < 3) {
      const dx = robot.at.x-gate.at.x, dz = robot.at.z-gate.at.z, r = hypot(dx,dz)
      if (r < 1.9 && r > .3) {
        // How far round he is from the gate; it keeps to its own side of him.
        let off = Math.atan2(-dz,dx)-world
        off = Math.atan2(sin(off),cos(off))
        const room = Math.asin(min(1,.78/r))*(r > 1.3 ? 1-(r-1.3)/.6 : 1)
        if (abs(off) < room) {
          const push = (room-abs(off))*(off > 0 ? -1 : 1)
          gate.open += push*(1-exp(-14*dt))
          gate.turning += (push*7-gate.turning)*(1-exp(-10*dt))
        }
      }
    }
    gate.open += gate.turning*dt
    const stop = gate.open < -1.45 ? -1.45 : gate.open > 2.7 ? 2.7 : null
    if (stop !== null) {
      if (abs(gate.turning) > 1.2) life?.startle(gate.at,4,gate,.4)
      gate.open = stop
      gate.turning *= -.3
    }
    if (was*gate.turning <= 0 || abs(gate.turning-was) > .3) creak(max(abs(was),abs(gate.turning)))
    leafing.rotation.set(0,shut+gate.open,-.03+.015*sin(gate.open*2))
  }

  let among = false
  const heat = crops.map(() => 0), aloft = new THREE.Vector3(0,.12,.16)
  let slow = 1, black = 0, ready = false
  const tone = new THREE.Color(), pale = new THREE.Color('#ffffff')
  function think(dt) {
    crops.forEach((crop,i) => crop.grow(dt,heat[i] = burnt(crop.at)))
    scarecrow.burn(burnt(scarecrow.at))
    for (const one of pumpkins) { const now = burnt(one.at); if (now !== one.black) one.burn(one.black = now) }
    const hour = life?.now.hour ?? 13, singed = burnt(tepee)
    for (const flower of blossoms) {
      const open = smooth(5.4+flower.luck,7+flower.luck,hour)*(1-smooth(10.5+flower.luck,12.5+flower.luck,hour))*(1-burnt(flower.at))
      flower.open += (open-flower.open)*min(1,dt*.25)
      if (!ready) flower.open = open
      flower.node.scale.set(.32+.68*flower.open,1.1-.1*flower.open,.32+.68*flower.open)
    }
    // Burnt off, the beans start again from the ground, and climb while you watch.
    for (const vine of beans) {
      if (singed > .3) vine.up = min(vine.up,max(0,1-singed*2)*vine.reach)
      else vine.up = min(1,vine.up+dt*(vine.up < vine.reach ? .006 : .00006))
    }
    if (singed !== black) { black = singed; for (const {turns,end} of beans) for (const node of [end,...turns.map(turn => turn.node)]) node.tint(tone.copy(pale).lerp(soot,min(1,singed*1.3))) }
    for (const flower of seedheads) { flower.load = life?.near(flower.at,.35,['bird']) ? 1 : 0; flower.seeds = min(1,flower.seeds+dt/900) }
  }

  return {
    crops, scarecrow, perches, obstacles, rails, webSpan, gate, seedheads, blossoms, pumpkins,
    spade:grip, tepee:{at:tepee, top:new THREE.Vector3(tepee.x+peak[0],tepee.y+2,tepee.z+peak[2])},
    // The shape of one, for whoever carries it off.
    carrot:patch.carrot,
    update(dt, time) {
      if (among !== nearing.on) {
        among = nearing.on
        patch.closer(among)
        for (const {whole} of seedheads) whole.visible = among
        for (const {turns} of beans) for (const {node,kind} of turns) node.shape((among ? round : whorls)[kind])
      }
      slow += dt
      if (slow > .25) { think(slow); slow = 0 }
      const near = hypot(robot.at.x-plot.x,robot.at.z-plot.z)
      // Too far off to be seen.
      if (near > 24 && ready) {
        // Finish uprooting even when nobody is watching, so regrowth can start.
        for (const crop of crops) if (crop.pulling) crop.update(dt,time,0)
        return
      }
      swing(dt,hypot(robot.at.x-gate.at.x,robot.at.z-gate.at.z))
      if (near < 6) for (const foot of robot.feet) for (const crop of crops) {
        const dx = crop.at.x-foot.x, dz = crop.at.z-foot.z, d = hypot(dx,dz) || .01, reach = .3+.2*crop.size
        if (d < reach) crop.press(dx/d*(1-d/reach)*dt*9,dz/d*(1-d/reach)*dt*9)
      }
      const blowing = wind?.blowing
      for (const crop of crops) crop.update(dt,time,blowing ? wind.at(crop.at) : 0)
      const squall = blowing ? wind.at(tepee) : 0
      for (const {turns,end,up,luck} of beans) {
        for (const {node,t,size,turn} of turns) {
          const s = smooth(t-.05,t+.16,up+.1)*size
          node.visible = s > .03
          if (!node.visible) continue
          node.scale.setScalar(s)
          node.rotation.set(.05*sin(time*1.9+luck+t*9)+squall*.25*sin(time*13+t*20),turn,.04*sin(time*2.3+luck+t*7)-squall*.3)
        }
        const i = beans.findIndex(vine => vine.end === end), top = tip(min(1.03,up+.04),i)
        end.position.set(top[0],top[1],top[2])
        end.rotation.y = time*.11+luck
        end.visible = up > .02
      }
      for (const flower of seedheads) {
        const gust = blowing ? wind.at(flower.group.position) : 0
        flower.sink += ((flower.load*.3-flower.dip)*60-5*flower.sink)*dt
        flower.dip += flower.sink*dt
        flower.head.rotation.x = flower.dip+.04*sin(time*1.1+flower.luck)+gust*.3*sin(time*7)
        flower.group.rotation.z = flower.tilt-.012*sin(time*.9+flower.luck)-gust*(.2+.03*sin(time*9))
        flower.group.updateMatrixWorld(true)
        flower.head.localToWorld(flower.at.copy(aloft))
      }
      scarecrow.update(dt,time)
      ready = true
    }
  }
}
