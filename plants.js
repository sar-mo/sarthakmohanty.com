import * as THREE from 'three'
import { height, sand, shoreline } from './terrain.js'
import { post } from './meadow.js'
import { mix, planter, sprig } from './sprig.js'

const round = (a, r) => [Math.cos(a)*r,Math.sin(a)*r]
// Flowers look at the sky and a little toward the sun and whoever is watching.
const face = (span, tip = .3) => [span(-tip,tip),1,span(.25,.7)]

/* Oxeye daisy: a wiry stem, a few toothed leaves low down, and one wide flower
   whose white rays fold up at night. */
function daisy(span, stems = 1) {
  const s = sprig()
  let tip
  for (let i = 0; i < stems; i++) {
    const h = (i ? .5 : .68)+span(0,.14), x = span(-.06,.06)+i*.13, z = span(-.06,.06), p = [x,h,z], n = face(span)
    s.stem([[0,0,0],[x*.45,h*.55,z*.4],p],.026,'#3f6a30','#6f8f45')
    for (let k = 0; k < 2; k++) s.leaf([x*.2,.12+k*.13,z*.2],[k ? -.1 : .11,.08,.03],.05,'#456f33','#6b9443')
    s.bloom(p,.118,10,.66,'#fdf8ea','#e8dcb4',n,{turn:i,cup:-.08,shuts:true})
    s.thin = 0
    s.turned([x+n[0]*.012,h+.004,z+n[2]*.012],[[0,.044],[.024,.03],[.034,0]],6,['#d6901c','#f2b72c','#f7c640'])
    s.thin = 1
    if (!i) tip = [x,h+.03,z]
  }
  return s.done(.6,tip)
}

/* Cow parsley. A ribbed hollow stem that forks, each fork ending in a flat
   umbel of umbels, so that the whole plant is a cloud on spokes. */
function parsley(span, seeding = false) {
  const s = sprig(), stalk = seeding ? '#a08a58' : '#5d7f40', white = seeding ? '#7a5c3a' : '#f4f0dc'
  function umbel(p, size) {
    const n = 8
    for (let i = 0; i < n; i++) {
      const [c,d] = round(i*2.4+.3,size*Math.sqrt((i+.4)/n)), q = [p[0]+c,p[1]+size*.42-(c*c+d*d)*.9,p[2]+d]
      // The spokes, then a little ragged plate of blossom on each.
      s.strip([p,q],.014,stalk,'#8fa565')
      s.bloom(q,size*span(.2,.34),3,.62,white,seeding ? '#5e4630' : '#d3d9a4',[c*1.2,1,d*1.2+.25],{turn:i})
    }
    return [p[0],p[1]+size*.44,p[2]]
  }
  const h = span(1.02,1.2), fork = [span(-.04,.04),h*.55,0]
  s.stem([[0,0,0],fork],.045,'#4b6a38',stalk)
  const ends = [[span(-.05,.05),h,.02,.27],[.29,h*span(.78,.88),.1,.2],[-.3,h*span(.68,.8),.03,.19]]
  let tip
  ends.forEach(([x,y,z,size],i) => {
    s.stem([fork,[(fork[0]+x)*.5+x*.12,(fork[1]+y)*.5,z*.5],[x,y,z]],.028,stalk)
    const top = umbel([x,y,z],size)
    if (!i) tip = top
  })
  // Leaves like small ferns, cut three times over.
  if (!seeding) for (let i = 0; i < 4; i++) fernlet(s,[0,.12+.12*i,0],i*2.4+.4,.46-.06*i,.2,'#3f6a2f','#7a9f4a',4)
  return s.done(.7,tip)
}

/* One feathery leaf: a rib with toothed sides that narrow to the tip. */
function fernlet(s, p, turn, long, rise, from, to, teeth = 5, broad = .34) {
  const c = Math.cos(turn), d = Math.sin(turn)
  const at = t => [p[0]+c*long*t,p[1]+rise*(2.2*t-1.7*t*t),p[2]+d*long*t]
  let rib = s.put(at(0),from,[c*.2,1,d*.2+.2])
  for (let i = 1; i <= teeth; i++) {
    const t = i/teeth, mid = at(t-.5/teeth), w = long*broad*Math.sin(Math.PI*Math.min(1,.25+.75*(t-.5/teeth)))
    const next = s.put(at(t),mix(from,to,t),[c*.2,1,d*.2+.2])
    for (const side of [-1,1]) {
      const q = s.put([mid[0]-d*w*side+c*w*.35,mid[1]-w*.22,mid[2]+c*w*side+d*w*.35],mix(from,to,.35+.65*t),[-d*side*.35,1,c*side*.35+.2])
      s.face(rib,q,next)
    }
    rib = next
  }
}

/* Lady fern: a shuttlecock. Fronds rise from one crown, lean out and tip over,
   widest a third of the way along, with one still unrolling. */
function fern(span) {
  const s = sprig()
  for (let i = 0; i < 9; i++) {
    const a = i*2.4+span(-.2,.2), inner = i/9, long = span(.62,.82)*(1-.25*inner)
    fernlet(s,[Math.cos(a)*.04,.03,Math.sin(a)*.04],a,long,span(.4,.52)*(1+.35*inner),'#24482a',mix('#5f9440','#9cc257',inner),9,.27)
  }
  s.strip([[.02,0,0],[.04,.34,0],[.06,.5,.02],[.1,.54,.03],[.14,.5,.03],[.1,.47,.03]],.024,'#6b7a3a','#a9b85c',{end:.02})
  return s.done(.4)
}

/*
 * A round shrub: leaves in clumps, each clump lit on top and dark beneath, so
 * that it has lobes and hollows and not the outline of a ball.
 */
function shrub(span, {from, to, old, flower}) {
  const s = sprig(), lobes = []
  for (let i = 0; i < 10; i++) {
    const [x,z] = round(i*2.4+span(-.2,.2),i < 1 ? 0 : i < 4 ? .36 : .62)
    lobes.push([x,i < 1 ? .92 : i < 4 ? span(.7,.84) : span(.3,.44),z,span(.32,.4)])
  }
  for (const [x,y,z,r] of lobes) {
    // The mass of the lobe, dark enough underneath to part it from the next.
    s.thin = 0
    const shade = mix(from,'#18230f',.45)
    s.turned([x,y-r*.8,z],[[0,r*.4],[r*.55,r*.82],[r*1.1,r*.66],[r*1.4,0]],5,[shade,shade,from,mix(from,to,.3)],{turn:x*7})
    s.thin = .8
    for (let k = 0; k < 30; k++) {
      const up = 1-1.45*(k+.5)/30, flat = Math.sqrt(1-up*up), [c,d] = round(k*2.4+x*9,flat)
      // Nobody ever sees the back of the bottom.
      if (d < -.35 && up < .5) continue
      const p = [x+c*r*.9,y+up*r*.78,z+d*r*.9], light = Math.min(1,.3+.5*up+.3*y+span(-.2,.2))
      s.leaf(p,[c*.12+span(-.06,.06),.16*up-.1*(1-up),d*.12+span(-.06,.06)],.14,mix(from,to,light*.6),k%13 === 3 ? old : mix(from,to,light+.15),{n:[c*.6,up*.7+.4,d*.6+.1]})
      if (flower && up > .1 && k%10 === 1 && d > -.3) s.bloom([p[0]+c*.11,p[1]+.11,p[2]+d*.11],.08,5,.72,flower,'#e2b04a',[c*.6,.8,d*.6+.4],{turn:k,cup:.2,shuts:true})
    }
  }
  return s.done(.12)
}

/* Marram: long rolled blades, stiff at the foot, all combed over by the wind
   off the sea, the outer ones dead and pale; and last summer's ears. */
function marram(span, ears = 1) {
  const s = sprig()
  for (let i = 0; i < 24; i++) {
    const a = i*2.4, inner = i/24, tall = span(.5,.72)+.34*inner, out = span(.3,.46)*(1.15-.5*inner)
    const lee = .3, dx = Math.cos(a)*out+lee*.94, dz = Math.sin(a)*out-lee*.2, dead = i < 5 || i%8 === 6
    s.blade(Math.cos(a)*.07,Math.sin(a)*.07,Math.atan2(dz,dx),tall,Math.hypot(dx,dz),.046,dead ? '#9c8a5c' : '#4f6b45',dead ? '#d9c790' : mix('#93a673','#b9bd86',span(0,1)),{joints:3,droop:span(.28,.5)-.2*inner})
  }
  for (let i = 0; i < ears; i++) {
    const x = .12-.2*i, h = span(1.02,1.16)
    s.stem([[0,0,0],[x*.5,h*.6,0],[x+.1,h,0]],.026,'#8f8a58','#cdb980')
    s.turned([x+.1,h-.05,0],[[0,.012],[.08,.034],[.2,.026],[.27,0]],4,['#c4a86c','#dcc68c','#e4d3a0'],{lean:[.25,0]})
  }
  return s.done(.75)
}

/* Everything else that grows here. */
export function plants(world) {
  const {flock, flowers} = world
  const {span, drift, set, clear, dry, kinds} = planter(world,9203)
  const many = (n, make) => Array.from({length:n}, make)
  const daisies = [daisy(span),daisy(span),daisy(span,2),daisy(span)]
  const parsleys = many(3,() => parsley(span)), gone = [parsley(span,true)]
  const ferns = many(2,() => fern(span)), marrams = [marram(span,1),marram(span,2),marram(span,0)]
  const hawthorn = shrub(span,{from:'#2f5228',to:'#93b254',old:'#cfa94e'}), rose = shrub(span,{from:'#33573a',to:'#94b46a',old:'#c08d52',flower:'#f3cdbf'})
  // Some of each drift move on their own, so they can be landed on and sniffed.
  const heads = [], perches = [], shelter = [], obstacles = []
  const live = (name, shapes, x, z, count, long, wide, how) => drift(name,shapes,x,z,count,long,wide,{...how,tip:true}).forEach(({stalk}) => stalk && heads.push(stalk))

  // Daisies: three drifts, and nothing between them.
  const meadow = {gap:.24,size:[.9,1.15]}
  live('daisy',daisies,3.7,1.4,2,.9,.4,meadow)
  drift('daisy',daisies,3.9,1.5,24,1.9,.75,{...meadow,turn:-.5})
  drift('daisy',daisies,-3.7,-4.4,20,1.6,.7,{...meadow,turn:.5})
  live('daisy',daisies,15.2,12,2,1.2,.4,meadow)
  drift('daisy',daisies,15.4,12,22,2,.7,{...meadow,turn:.15})

  // Cow parsley stands at the back: behind the boulder, along the stream, and
  // where a hedge would be if the garden still had one.
  const tall = {gap:.62,size:[.95,1.25],tall:[.82,1.18]}
  live('parsley',parsleys,-6.9,3.7,2,.6,.3,tall)
  drift('parsley',parsleys,-6.7,3.5,5,1.5,.8,{...tall,turn:.2})
  live('parsley',parsleys,11.3,14,2,.8,.3,tall)
  drift('parsley',parsleys,11.4,13.7,6,1.9,.8,{...tall,turn:-.1})
  drift('parsley',gone,12.2,14,2,1.6,.4,tall)
  live('parsley',parsleys,12.2,6.6,1,.4,.6,tall)
  drift('parsley',parsleys,12.1,7,4,.6,1.5,tall)

  // Ferns in the cool between the boulders and on their shaded side.
  const shaded = {gap:.62,spin:3,size:[1.55,2],fits:dry}
  drift('fern',ferns,5.7,-8.6,5,.8,.7,shaded)
  drift('fern',ferns,-4.6,-2.6,4,.45,.8,shaded)
  drift('fern',ferns,9.6,7.3,3,.4,.7,shaded)

  // Shrubs: a pair by the garden, one of them in flower, and one on its own to
  // the west. Solid enough to walk round.
  for (const [shape,x,z,size,squat] of [[hawthorn,12.1,4.3,1.12,1],[rose,11.2,5.5,.8,.92],[hawthorn,-10.6,-6.3,1.05,.85]]) {
    set('shrub',[shape],x,z,{size:[size,size],tall:[squat,squat],spin:0,tilt:0})
    const y = height(x,z)
    perches.push({kind:'shrub',at:new THREE.Vector3(x,y+1.2*size*squat,z),free:true,sit() {}})
    shelter.push({x,z:z+.2,reach:.6*size})
    obstacles.push(post(new THREE.Vector3(x,y,z),.75*size+.62))
  }

  // Marram where the meadow gives way to sand, in stands with gaps for a view.
  const dune = (x, z) => sand(x,z) > .2 && sand(x,z) < .97 && dry(x,z) && Math.hypot(x+14.4,z-5) > 2.5
  for (const [z,count,long] of [[-15.2,7,1.1],[-9.6,6,.9],[-4.6,8,1.2],[7.7,5,.7],[13.3,5,.6],[20.4,6,1]])
    drift('marram',marrams,shoreline(z)+5.4,z,count,.75,long,{gap:.42,spin:.35,size:[.9,1.25],fits:dune})

  flowers?.push(...heads)
  flock?.welcome(heads)
  return {
    kinds, heads, perches, shelter, obstacles,
    update() {}
  }
}
