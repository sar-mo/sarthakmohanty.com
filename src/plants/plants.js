import * as THREE from 'three'
import { burrows, cropped, within } from './plot.js'
import { height, level, run, sand, shoreline } from '../world/terrain.js'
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

/* Cow parsley: a stout ribbed stalk that forks, each fork ending in a full
   dome of blossom made of smaller ones, with nothing to be seen through it. */
function parsley(span, seeding = false) {
  const s = sprig(), stalk = seeding ? '#a08a58' : '#5d7f40', white = seeding ? '#a5825a' : '#faf4df', under = seeding ? '#6b4f34' : '#c3cf9a'
  function umbel([x,y,z], size) {
    // The spokes close up into a cup that carries the blossom.
    s.thin = 0
    s.turned([x,y-size*.5,z],[[0,.016],[size*.5,size*.62]],6,[stalk,'#a3b872'],{turn:x*9})
    s.thin = 1
    const n = size > .24 ? 12 : 8, r = size*(n > 8 ? .36 : .42)
    for (let i = 0; i < n; i++) {
      const [c,d] = round(i*2.4+.3,size*.84*Math.sqrt(i/n)), k = (c*c+d*d)/(size*size)
      s.puff([x+c,y+size*(.3-.36*k)+span(-.008,.008),z+d],r*span(.88,1.1),mix(white,under,.22*k),under,{turn:i,flat:.62})
    }
    return [x,y+size*.62,z]
  }
  const h = span(.98,1.14), fork = [span(-.04,.04),h*.5,0]
  s.stem([[0,0,0],fork],.062,'#4b6a38',stalk)
  const ends = [[span(-.04,.04),h,.02,.29],[.33,h*span(.74,.82),.12,.21],[-.32,h*span(.62,.72),.06,.2]]
  let tip
  ends.forEach(([x,y,z,size],i) => {
    s.stem([fork,[(fork[0]+x)*.5+x*.12,(fork[1]+y)*.5-.06,z*.5],[x,y-size*.4,z]],.042,stalk)
    const top = umbel([x,y,z],size)
    if (!i) tip = top
  })
  if (!seeding) for (let i = 0; i < 5; i++) fernlet(s,[0,.08+.07*i,0],i*2.4+.4,.5-.05*i,.2,'#3f6a2f','#7a9f4a',3,.46)
  return s.done(.7,tip)
}

/* Foxglove: a rosette of broad leaves and one tall spire, its bells all hung on
   the side the light comes from, biggest and oldest at the bottom. */
function foxglove(span) {
  const s = sprig(), h = span(1.25,1.5), lean = span(-.06,.06), at = y => [lean*y,y,.03*y]
  for (let i = 0; i < 7; i++) { const a = i*2.4, long = span(.3,.4); s.leaf([Math.cos(a)*.03,.04,Math.sin(a)*.03],[Math.cos(a)*long,.13,Math.sin(a)*long],.19,'#3d6635','#7fa351',{lift:.04}) }
  s.stem([at(0),at(h*.5),at(h)],.05,'#557a3d','#8aa356')
  const n = 13
  for (let i = 0; i < n; i++) {
    const t = i/(n-1), y = h*(.42+.55*t), size = .075*(1-.68*t), [x,,z] = at(y), a = 1.15+(i%3-1)*1.0+span(-.15,.15), c = Math.cos(a), d = Math.sin(a), out = size*1.5
    // Buds at the very top; below them the open bells, tipped downward.
    s.thin = .4
    if (t > .8) s.puff([x+c*.03,y,z+d*.03],size*1.15,'#c9b48e','#93a45e',{flat:1.1,turn:i,sides:4})
    else s.turned([x+c*out*1.25,y-size*1.35,z+d*out*1.25],[[0,size*1.02],[size*.5,size*.74],[size*1.4,size*.62],[size*2,0]],5,['#f3d3e0','#d98fb4','#c26f9d','#a85a88'],{turn:i,lean:[-c*.55,-d*.55]})
    s.thin = 1
  }
  return s.done(.6,at(h))
}

/* Water crowfoot: long green hair combed out by the current, and white flowers
   held up just clear of it. It lies along +x, the way the stream comes from. */
function crowfoot(span) {
  const s = sprig()
  for (let i = 0; i < 6; i++) {
    const z = (i-2.5)*.1, long = span(.8,1.25)
    s.strip([[.45,.012,z*.4],[.1,.018,z+span(-.04,.04)],[-long*.5,.014,z*1.25+span(-.06,.06)],[-long,.008,z*1.1]],.1,'#3f6b3a','#7da04c',{end:.02,belly:.3,across:[0,0,1],n:[0,1,0]})
  }
  for (let i = 0; i < 9; i++) s.puff([span(-.75,.35),.055,span(-.24,.24)],.05,'#fdf9ea','#e9cf63',{flat:.55,turn:i})
  return s.done(0)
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
  for (let i = 0; i < 8; i++) {
    const a = i*2.4+span(-.15,.15), inner = i/8, long = span(.66,.8)*(1-.22*inner)
    fernlet(s,[Math.cos(a)*.04,.03,Math.sin(a)*.04],a,long,span(.4,.5)*(1+.35*inner),'#2c5630',mix('#5d9440','#93bb55',inner),6,.4)
  }
  s.strip([[.02,0,0],[.04,.34,0],[.06,.5,.02],[.12,.55,.03],[.16,.49,.03]],.045,'#6b7a3a','#a9b85c',{end:.05})
  return s.done(.4)
}

/*
 * A round shrub: solid lobes, each lit on top and dark beneath, with broad
 * leaves breaking their outline. Mostly shape, and only then leaves.
 */
function shrub(span, {from, to, old, flower, berry}) {
  const s = sprig(), lobes = []
  for (let i = 0; i < 8; i++) {
    const [x,z] = round(i*2.4+span(-.2,.2),i < 1 ? 0 : i < 4 ? .4 : .66)
    lobes.push([x,i < 1 ? .86 : i < 4 ? span(.62,.76) : span(.3,.4),z,i < 1 ? .44 : span(.38,.46)])
  }
  const dark = mix(from,'#18230f',.4)
  for (const [x,y,z,r] of lobes) {
    s.thin = 0
    s.turned([x,y-r*.8,z],[[0,r*.5],[r*.5,r*.96],[r*1.05,r*.86],[r*1.45,r*.5],[r*1.62,0]],7,[dark,from,mix(from,to,.34),mix(from,to,.55),mix(from,to,.62)],{turn:x*7})
    s.thin = .8
    for (let k = 0; k < 17; k++) {
      const up = 1-1.2*(k+.5)/17, flat = Math.sqrt(1-up*up), [c,d] = round(k*2.4+x*9,flat)
      // Nobody ever sees the back of the bottom.
      if (d < -.35 && up < .5) continue
      const p = [x+c*r*.86,y+up*r*.72,z+d*r*.86], light = Math.min(1,.42+.45*up+.2*y+span(-.08,.08))
      s.leaf(p,[c*.17,.13*up+.02,d*.17],.17,mix(from,to,light*.7),k === 6 ? old : mix(from,to,light+.1),{n:[c*.6,up*.7+.4,d*.6+.1]})
      if (flower && k%5 === 1 && d > -.3) s.puff([p[0]+c*.1,p[1]+.08,p[2]+d*.1],.085,flower,'#d99a86',{flat:.6,turn:k})
      if (berry && k%4 === 1 && d > -.4) for (const e of [-.05,.05]) s.puff([p[0]+c*.1+e,p[1]+.05-e*.5,p[2]+d*.1],.045,berry,'#c4641f',{flat:1.05,turn:k,sides:4})
    }
  }
  return s.done(.12)
}

/* Marram: long rolled blades, stiff at the foot, all combed over by the wind
   off the sea, the outer ones dead and pale; and last summer's ears. */
function marram(span, ears = 1) {
  const s = sprig()
  for (let i = 0; i < 15; i++) {
    const a = i*2.4, inner = i/15, tall = span(.5,.7)+.32*inner, out = span(.3,.46)*(1.15-.5*inner)
    const lee = .3, dx = Math.cos(a)*out+lee*.94, dz = Math.sin(a)*out-lee*.2, dead = i < 3 || i%8 === 6
    s.blade(Math.cos(a)*.08,Math.sin(a)*.08,Math.atan2(dz,dx),tall,Math.hypot(dx,dz),.075,dead ? '#9c8a5c' : '#5a7a4c',dead ? '#d9c790' : mix('#93a96f','#b6bf82',span(0,1)),{joints:3,droop:span(.28,.5)-.2*inner})
  }
  for (let i = 0; i < ears; i++) {
    const x = .12-.2*i, h = span(1,1.12)
    s.stem([[0,0,0],[x*.5,h*.6,0],[x+.1,h,0]],.036,'#8f8a58','#cdb980')
    s.turned([x+.1,h-.05,0],[[0,.018],[.08,.05],[.2,.04],[.28,0]],5,['#c4a86c','#dcc68c','#e4d3a0'],{lean:[.25,0]})
  }
  return s.done(.75)
}

/* Something that creeps down onto the sand: runners with round thick leaves in
   pairs, and a few pink trumpets among them. */
function creeper(span) {
  const s = sprig()
  for (const [turn,long] of [[2.5,1.5],[3.15,1.15],[1.8,1.2],[3.9,.8]]) {
    const at = t => { const a = turn+.35*Math.sin(t*4+turn), r = long*t; return [Math.cos(a)*r,.03,Math.sin(a)*r*.9] }
    s.strip([at(0),at(.33),at(.66),at(1)],.045,'#7a6a3c','#9aa35a',{end:.03,across:[-Math.sin(turn),0,Math.cos(turn)]})
    for (let i = 1; i < 8; i++) {
      const p = at(i/7.2), side = i%2 ? 1 : -1, size = span(.17,.22)*(1-.35*i/8), a = turn+side*1.1
      s.leaf([p[0],p[1]+.02,p[2]],[Math.cos(a)*size,.05,Math.sin(a)*size],size*.95,'#4c7d43',mix('#6fa04f','#9dbd62',i/8),{at:.55})
      if (i === 3 && long > 1.1) s.bloom([p[0]-Math.cos(a)*.07,.12,p[2]-Math.sin(a)*.07],.105,5,.82,'#ee9fb4','#c2557d',[.1,1,.5],{cup:.35,turn:i,shuts:true})
    }
  }
  return s.done(.03)
}

/* Everything else that grows here. */
export function plants(world) {
  const {flock, flowers} = world
  const {span, drift, set, dry, kinds} = planter(world,9203)
  const many = (n, make) => Array.from({length:n}, make)
  const daisies = [daisy(span),daisy(span),daisy(span,2),daisy(span)]
  const parsleys = many(3,() => parsley(span)), gone = [parsley(span,true)]
  const ferns = many(2,() => fern(span)), marrams = [marram(span,1),marram(span,2),marram(span,0)]
  const hawthorn = shrub(span,{from:'#2f5228',to:'#93b254',old:'#cfa94e'}), rose = shrub(span,{from:'#33573a',to:'#94b46a',old:'#c08d52',flower:'#f6d3c6'}), buckthorn = shrub(span,{from:'#4a6650',to:'#a9ba80',old:'#c9b46a',berry:'#f0933a'})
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

  // The rabbits' lawn: whatever is left is short, or tastes bad.
  const lawnful = (x, z) => cropped(x,z) > .35 && within(x,z) < -.35 && burrows.every(b => Math.hypot(x-b.x,(z-b.z-.6)*.8) > .95)
  drift('daisy',daisies,21.9,3.75,15,2.5,1,{gap:.3,size:[.75,.9],tall:[.42,.55],fits:lawnful})

  // Foxgloves where the shade gives out, at the back, where they can be tall.
  const spires = [foxglove(span),foxglove(span),foxglove(span)], cool = {gap:.5,size:[.95,1.2]}
  live('foxglove',spires,11.6,-.7,1,.3,.3,cool)
  drift('foxglove',spires,11.7,-.6,5,1,.6,{...cool,turn:-.5})
  drift('foxglove',spires,-5.2,-1.7,3,.6,.4,cool)

  // It only grows where the water hurries, and it shows which way.
  const wisps = [crowfoot(span),crowfoot(span)]
  for (const [x,off] of [[-6.6,.2],[5.4,-.15],[9.3,.2],[15.4,-.1],[19,.15]]) {
    const turn = -Math.atan2(run(x+.4)-run(x-.4),.8)
    set('crowfoot',wisps,x,run(x)+off,{y:level(x)-.004,size:[.85,1.05],tall:[1,1],spin:0,tilt:0,facing:turn})
  }

  // Ferns in the cool between the boulders and on their shaded side.
  const shaded = {gap:.62,spin:3,size:[1.55,2],fits:dry}
  drift('fern',ferns,5.7,-8.6,5,.8,.7,shaded)
  drift('fern',ferns,-4.6,-2.6,4,.45,.8,shaded)
  drift('fern',ferns,9.6,7.3,3,.4,.7,shaded)

  drift('fern',ferns,17.7,2.2,3,.4,.5,{...shaded,size:[1.3,1.6]})
  drift('fern',ferns,25,1.2,2,.4,.4,{...shaded,size:[1.2,1.5]})

  // Shrubs: a pair by the garden, one of them in flower, and one on its own to
  // the west. Solid enough to walk round.
  function bush(shape, x, z, size, squat) {
    set('shrub',[shape],x,z,{size:[size,size],tall:[squat,squat],spin:0,tilt:0})
    const y = height(x,z)
    perches.push({kind:'shrub',at:new THREE.Vector3(x,y+1.2*size*squat,z),free:true,sit() {}})
    shelter.push({x,z:z+.2,reach:.6*size})
    obstacles.push(post(new THREE.Vector3(x,y,z),.75*size+.62))
  }
  for (const [shape,x,z,size,squat] of [[hawthorn,12.1,4.3,1.12,1],[rose,11.2,5.5,.8,.92],[hawthorn,-10.6,-6.3,1.05,.85],[rose,22.9,-.55,.95,.8],
    // The hibiscus is the showpiece of a thicket: buckthorn at its back keeps
    // the wind off it, as it does wherever a garden meets a beach.
    [buckthorn,-13.1,2.95,.86,.86],[buckthorn,-11.75,3.75,.62,.8]]) bush(shape,x,z,size,squat)

  // Out toward the edge, a few places worth the walk: bushes in a loose ring round
  // the eastern hollow, one alone on the north rise, a hedge's worth in the south.
  for (const [shape,x,z,size,squat] of [[rose,24.2,-10.4,.95,.85],[hawthorn,29,-9.4,1.15,.95],[hawthorn,19,-22.8,1.2,1],[rose,-6.4,-25.6,.85,.85],
    [hawthorn,29.4,14.6,1.1,.9],[hawthorn,10.8,29,1.15,1],[rose,13.2,29.8,.85,.85],[buckthorn,-13.4,21.8,.8,.85]]) bush(shape,x,z,size,squat)
  drift('parsley',parsleys,18,-20.6,6,1.8,.8,tall)
  drift('parsley',parsleys,29,17,6,1.8,.8,{...tall,turn:.4})
  drift('parsley',parsleys,-7.4,25.2,5,1.4,.7,tall)
  drift('foxglove',spires,30,-11.4,5,1,.6,cool)
  drift('foxglove',spires,-10.8,-23.2,4,.8,.6,cool)
  drift('daisy',daisies,24.4,-6.8,22,1.9,.7,{...meadow,turn:.3})
  drift('daisy',daisies,3.6,24,20,1.7,.7,{...meadow,turn:-.3})
  drift('daisy',daisies,-3.4,-21,18,1.6,.7,meadow)
  drift('fern',ferns,28,-11.7,4,.6,.6,shaded)
  drift('fern',ferns,20.4,23.4,3,.5,.6,shaded)

  // Its other side runs down onto the sand.
  set('creeper',[creeper(span)],-15,6.1,{size:[1,1],tall:[1,1],spin:0,tilt:0})
  drift('marram',marrams,-15.3,3.7,3,.45,.4,{gap:.4,spin:.35,size:[.85,1.05],fits:(x,z) => sand(x,z) < .97})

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
