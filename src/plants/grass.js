import * as THREE from 'three'
import { height, cairn, pools, bank, run, reclaimed, sand, verge, glade, shade } from '../world/terrain.js'
import { burnShader, regrow } from '../world/burn.js'
import { skyShader } from '../world/sky.js'
import { field } from '../drawing/stencil.js'
import { trailShader } from '../world/trail.js'
import { clearOf, near, nearShader } from './near.js'
import { inside } from '../drawing/inside.js'
import { burrows, beforeWeb, cropped, tilled, within } from './plot.js'
import { either, made } from '../nodes/trial.js'

const half = 48
const blades = 9
// Beds run away from the camera, which always looks the same way, so a narrow
// screen takes in few that it only shows a part of.
const facing = Math.atan2(3,9)
const across = {x:Math.cos(facing), z:-Math.sin(facing)}, away = {x:Math.sin(facing), z:Math.cos(facing)}
const wide = 2.8, long = 6.5

/*
 * One tuft, drawn many times. The field is cut into beds so that only the
 * ones on screen are drawn, which pays for the extra density.
 */
export function grass(scene, burn, sky, obstacles, trail, coarse) {
  let seed = 721
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  // `joints` are how far up a blade bends, `slim` how narrow it is, and `loose` how far apart they stand.
  function tuft(blades, joints, slim, random, loose = 1) {
    const shape = {position:[], stem:[], broad:[], index:[]}
    for (let i = 0; i < blades; i++) {
      const angle = (i+random()*.8)*2*Math.PI/blades
      const dx = Math.cos(angle), dz = Math.sin(angle)
      const out = (.04+.2*Math.sqrt(random()))*loose
      const x = dx*out, z = dz*out
      const tall = .62+random()*.62
      const wide = tall*(.075+random()*.05)*slim
      const lean = tall*(.16+random()*.5)
      const luck = random()
      const first = shape.position.length/3
      // Tapering joints give each blade a curved silhouette.
      for (const t of joints) for (const side of t < 1 ? [-1,1] : [0]) {
        const w = wide*(1-t*(slim < 1 ? t*.7 : .55))*side
        shape.position.push(dx*lean*t*t-dz*w,t*tall*(1-.12*t),dz*lean*t*t+dx*w)
        shape.stem.push(x,z,luck,t)
        shape.broad.push(-dz*w,dx*w,side)
      }
      for (let k = first; k < first+joints.length*2-4; k += 2) shape.index.push(k,k+1,k+2,k+2,k+1,k+3)
      const last = first+joints.length*2-4
      shape.index.push(last,last+1,last+2)
    }
    const geometry = new THREE.BufferGeometry()
    for (const [name,wide] of [['position',3],['stem',4],['broad',3]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(shape[name],wide))
    return geometry.setIndex(shape.index)
  }
  let again = seed
  const plain = tuft(blades,[0,.52,1],1,random)
  // The same blades for far off, where each is a pixel wide: straight, and a little broader for it.
  const straight = tuft(blades,[0,1],1.3,() => (again = (Math.imul(again,1664525)+1013904223) >>> 0)/4294967296)
  // For between those, right in front of him.
  let own = 88
  const slender = tuft(15,[0,.3,.58,.82,1],.42,() => (own = own*16807%2147483647)/2147483647)

  const uniforms = {
    ...burn.uniforms, ...sky, ...near,
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    density:{value:1}, sparse:{value:0}, time:{value:0}, trailMap:{value:trail.map}, wearMap:{value:trail.wear}
  }
  /* INSIDE is for looking out over it from among it: blades have two sides and a rib, light comes
     through them, and one sees the wind come. FINE is for the slender ones in between. */
  const bladed = defines => new THREE.ShaderMaterial({
    defines, uniforms, fog:true, side:THREE.DoubleSide, ...field,
    vertexShader:`
      #include <fog_pars_vertex>
      uniform float time, density, sparse;
      attribute float rank;
      attribute vec4 stem, spot, trait;
      #ifdef INSIDE
        attribute vec3 broad;
        varying vec3 blade;
      #endif
      centroid varying vec3 tint;
      ${burnShader}
      ${skyShader}
      ${trailShader}
      #ifdef INSIDE
        ${nearShader}
      #endif
      void main() {
        float c = cos(trait.x), s = sin(trait.x);
        mat2 turn = mat2(c,s,-s,c);
        vec2 off = turn*stem.xy;
        vec3 root = vec3(spot.x+off.x,spot.y+dot(trait.zw,off),spot.z+off.y);
        float t = stem.w;
        float luck = fract(stem.z+spot.x*3.7+spot.z*5.3);
        // A few stalks stand above the rest and carry seed.
        float seedling = step(.977,luck)*step(.3,trait.y);
        // Far off, over the ground, they stand in front of each other, and half would do.
        float most = sparse > 0. ? min(density,mix(1.,sparse,smoothstep(9.,34.,distance(root.xz,cameraPosition.xz)))) : density;
        // Tufts past the density limit shrink away rather than vanish.
        float size = spot.w*(.8+.4*luck)*(1.+.75*seedling)*(1.-smoothstep(most,most+.15,rank));
        // Every vertex of a blade shares its root and rank. Skip collapsed
        // blades before sampling the trail, wind, fire and shadows.
        #ifdef INSIDE
          float close = closeTo(root,2.,9.);
          #ifdef FINE
            if (close == 0.) { gl_Position = vec4(2.,2.,2.,1.); return; }
          #endif
        #endif
        if (size == 0.) { gl_Position = vec4(2.,2.,2.,1.); return; }
        // Short and sparse where animals keep passing.
        size *= 1.-smoothstep(.25,.95,wornAt(root.xz)+.3*(luck-.5))*.85;
        vec2 flat2 = position.xz;
        #ifdef INSIDE
          // Broad ones suit someone up in the air. Beside him they are slender.
          #ifdef FINE
            size *= (.8+.5*fract(luck*7.3))*close;
          #else
            flat2 -= broad.xy*.42*close;
          #endif
        #endif
        vec3 p = root+vec3(turn*flat2*size*(1.-.5*seedling),position.y*size).xzy;
        float weight = t*t*size*.8;

        // Burn to stubble, hold, then grow back blade by blade.
        vec2 fire = burnAt(root.xz);
        float caught = fire.y > 0. ? smoothstep(.12,.5,fire.y+(luck-.5)*.4) : 0.;
        float age = fire.x-luck*.25;
        float char = charred(age-max(0.,age-3.)*(luck-.5)*.35)*caught;
        p = mix(p,root,char*(.72+.14*luck));

        // Long swells crossing the field, with a quicker shiver on top.
        float swell = textureLod(cloudMap,root.xz*.05-vec2(time*.045,-time*.016),0.).r;
        float shiver = sin(root.x*3.1+root.z*2.3-time*3.4+luck*5.);
        float squall = gustAt(root.xz);
        vec2 breeze = vec2(.94,-.34)*(smoothstep(.35,.75,swell)*.5+.06*shiver+.05);
        #ifdef INSIDE
          // From in here one sees it coming, one long wave after another.
          float paw = textureLod(cloudMap,root.xz*vec2(.021,.03)-vec2(time*.052,-time*.026),0.).r;
          paw = smoothstep(.48,.72,paw)*(.8+.2*sin(time*5.+root.x*1.3+luck*3.));
          breeze += vec2(.94,-.34)*paw*.42;
        #endif
        breeze += gust.xy*squall*(1.25+.32*sin(time*17.+root.x*2.+luck*6.));
        p.xz += weight*breeze;
        p.y -= weight*squall*.42;
        // Pressed flat where a foot is or was, and lighter for showing its side.
        vec3 flat3 = trailAt(root.xz);
        float laid = flat3.z*(.8+.4*luck);
        p.xz += weight*flat3.xy*1.15;
        p.y -= weight*laid*.72;
        // Wet, it hangs lower, and shivers wherever a drop gets it.
        if (soaked > .01) {
          float beat = time*(1.9+luck)+luck*47., hit = step(fract(sin(floor(beat)*12.9+luck*91.)*4375.5),.5*rain)*exp(-fract(beat)*7.);
          p.y -= weight*(.2*soaked+.42*hit);
          p.xz += weight*hit*.3*vec2(sin(luck*50.),cos(luck*50.));
        }
        #ifdef INSIDE
          p += aside(root.xz,p,1.7)*t;
        #endif
        // The shot's pressure wave rolls outward and flattens the field.
        vec2 away;
        float beam = fromBeam(root.xz,away);
        // A fingertip sends out the same ring as a shot does, only smaller and slower.
        float blastWave = blastPush*exp(-abs(beam-blastAge*mix(4.5,10.,step(.9,blastPush)))*mix(2.2,.9,step(.9,blastPush)))*exp(-blastAge*2.6);
        p.xz += away*weight*blastWave*2.1;
        p.y -= weight*blastWave*.55;

        // Dark at the root, warmer toward the tip, drier in some patches.
        float dry = trait.y;
        vec3 tip = mix(vec3(.17,.36,.055),vec3(.62,.6,.13),clamp(dry*.75+(luck-.5)*.45,0.,1.));
        tip = mix(tip,vec3(.78,.6,.27),seedling*step(.4,t));
        vec3 color = mix(vec3(.035,.095,.04),tip,.16+.84*pow(t,.85));
        color *= .9+.2*luck;
        color *= 1.+.3*smoothstep(.5,.8,swell)*t+.45*squall*t+.16*laid*t;

        // Rain deepens it, and puts a cold shine along whatever lies over.
        color *= mix(vec3(1.),vec3(.78,.88,.84),soaked);
        color += vec3(.055,.075,.08)*soaked*smoothstep(.45,.9,t)*step(.55,luck);

        // Dew turns it silver, except where something has been through.
        float dewy = dawn > .02 ? dawn*(1.-shakenAt(root.xz)) : 0.;
        #ifdef INSIDE
          // Only the tips have it, and not every one.
          dewy *= .35+.4*step(.6,luck);
        #endif
        color = mix(color,vec3(.4,.52,.46)*(.5+.5*t)+.35*color,dewy*(.16+.36*t)*(.7+.6*luck));

        vec3 at = root+vec3(0.,.12+.2*t*size,0.);
        float lit = shadowAt(at)*mix(.3,1.,cloudLight(root));
        // Blades glow a little when the light is behind them.
        float through = 1.+.5*t*(1.-smoothstep(-.5,.35,toSun.z));
        tint = color*(ambient*(.72+.28*t)+direct*lit*(.55+.6*t)*through)*1.12;
        #ifdef INSIDE
          blade = vec3(broad.z,t,close);
          // Deep down between them it is dark, and toward the sun every tip is a small lamp.
          tint *= mix(1.,.62+.5*smoothstep(0.,.75,t),close*.8+.2);
          tint += color*vec3(1.12,1.,.55)*direct*lit*against(root)*t*(1.5+.7*paw)*(1.-.42*max(dusk,dawn));
          tint += (ambient*.1+direct*lit*.16)*paw*t*vec3(.9,1.,.75);
        #endif
        tint += color*vec3(1.,.62,.34)*lampLight(at)*3.4*(.3+.7*t);

        tint += (color*2.1+.015)*vec3(.75,.85,.2)*flyLight(at)*(.3+.7*t);

        // Firelight, warm on the tips and brighter in the dark.
        tint += (color+.02)*vec3(1.,.4,.1)*fireLight(at)*mix(1.5,2.9,night)*(.25+.75*t);

        tint = mix(tint,vec3(.03,.022,.024)*(ambient+direct*lit),min(1.,char*1.25));
        // New shoots come in paler before they match the rest.
        float fresh = caught*smoothstep(${(regrow.start-.4).toFixed(1)},${(regrow.start+1.5).toFixed(1)},age)*(1.-smoothstep(${(regrow.end-1.1).toFixed(1)},${(regrow.end+3).toFixed(1)},age));
        tint = mix(tint,vec3(.36,.6,.12)*(ambient+direct*lit)*(.4+.8*t),fresh*.6*(1.-char));
        tint += vec3(1.,.26,.03)*caught*step(0.,age)*exp(-age*1.9)*(.35+1.3*t)*(.7+.5*sin(clock*17.+luck*40.));
        // Here and there the end of a stalk goes on glowing.
        tint += vec3(1.5,.3,.04)*char*step(.74,luck)*smoothstep(.45,1.,t)*step(0.,age)*exp(-max(0.,age-luck*3.)*.75)*(.6+.4*sin(clock*(3.+4.*luck)+luck*90.));
        tint += (vec3(1.,.33,.08)*exp(-beam*1.15)+vec3(.8,.1,.16)*.4*exp(-beam*.5))*blastLight*(.2+.6*t);
        vec4 mvPosition = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      centroid varying vec3 tint;
      #ifdef INSIDE
        varying vec3 blade;
      #endif
      void main() {
        vec3 color = max(tint,0.);
        #ifdef INSIDE
          ${clearOf}
          // Folded along the middle: one half has the light, the other has not.
          float rib = 1.-smoothstep(.06,.16,abs(blade.x));
          color *= 1.+blade.z*(mix(-.15,.1,step(0.,blade.x))*smoothstep(0.,.1,blade.y)+.16*rib*(1.-blade.y));
        #endif
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })

  const material = either('grass',inside.wears(bladed({})),() => inside.wears(made.bladeMaterial(uniforms)))
  const fine = either('fine grass',inside.wears(bladed({FINE:''}),true),() => inside.wears(made.bladeMaterial(uniforms,true),true))

  // Sow a jittered grid, thinner on phones.
  const step = coarse ? .4 : .33
  const plots = new Map()
  const rocks = obstacles.filter(o => o.radius > 1.26).map(o =>
    ({x:o.center.x,z:o.center.z,r2:((o.radius-1.26)*.72)**2}))
  function onRock(x,z) {
    for (const rock of rocks) if ((rock.x-x)**2+(rock.z-z)**2 < rock.r2) return true
    return false
  }
  let tufts = 0
  for (let gx = -half; gx < half; gx += step) for (let gz = -half; gz < half; gz += step) {
    const x = Math.min(half-.01,gx+random()*step*1.1)
    const z = Math.min(half-.01,gz+random()*step*1.1)
    const a = random(), b = random()
    // Thick outside the trail, straggling at its edge, and in places creeping
    // right across it.
    const edge = verge(x,z)
    const taken = reclaimed(x,z)
    const cover = Math.max(THREE.MathUtils.smoothstep(edge,-.55,.4),taken*.75,.035)
    const short = glade(x,z)
    const under = shade(x,z)
    if (random() > cover*(1-.3*short)*(1-.8*under)) continue
    // It thins out into the sand, with a few tufts further down than the rest.
    const dry = sand(x,z)
    if (dry > .02 && (dry > .93 || b < dry*1.15)) continue
    const bare = Math.hypot(x-cairn.x,z-cairn.z)
    if (bare < .75 || random() > bare-.55) continue
    if (onRock(x,z)) continue
    if (bank(x,z) < .06) continue
    // Worn bare on the doorstep of a burrow.
    if (burrows.some(hole => Math.hypot((x-hole.x)/.42,(z-hole.z-.28)/.55) < 1)) continue
    if (pools.some(pool => ((x-pool.x)/pool.rx)**2+((z-pool.z)/pool.rz)**2 < 1.15**2)) continue
    const broad = .5+.28*Math.sin(x*.55+z*.31+1.2)+.22*Math.sin(z*.73-x*.4)
    const small = .5+.25*Math.sin(x*1.3+z)+.25*Math.cos(z*1.8-x)
    const lush = broad*.55+small*.45
    // Low beside the stream, and lowest on the near side, or it would hide it.
    const e = bank(x,z), lowly = z > run(x) ? 1-.66*(1-THREE.MathUtils.smoothstep(e,.3,3)) : 1-.4*(1-THREE.MathUtils.smoothstep(e,.1,1.2))
    const size = (.27+.36*lush+.15*b)*THREE.MathUtils.clamp(.5+edge*.6,.3+.14*taken,1)*(1-.45*short)*(1-.42*under)*(1-.35*dry)*(1-.42*THREE.MathUtils.smoothstep(within(x,z),-1.5,.2))*(1-.6*beforeWeb(x,z))*lowly*(1-.55*Math.exp(-(((x+6.6)/1.9)**2))*(z > run(x) ? 1-THREE.MathUtils.smoothstep(e,.8,2.4) : 0))*(1-.72*cropped(x,z))
    // The old garden keeps some of its earth clear, and is thin between the rows.
    const garden = within(x,z), dug = garden > 0 ? tilled(x,z) : 0
    if (garden > .15 && a*7.3%1 < Math.max(.3,dug*.93)) continue
    const y = height(x,z)
    const column = Math.floor((x*across.x+z*across.z)/wide), row = Math.floor((x*away.x+z*away.z)/long)
    const key = column+','+row
    let plot = plots.get(key)
    if (!plot) plots.set(key,plot = {spot:[],trait:[],low:99,high:-99,size:0,column,row})
    plot.spot.push(x,y,z,size)
    plot.trait.push(a*2*Math.PI,THREE.MathUtils.clamp(1.05-broad*1.05+(b-.5)*.35+.6*dry,0,1),(height(x+.1,z)-y)*10,(height(x,z+.1)-y)*10)
    plot.low = Math.min(plot.low,y)
    plot.high = Math.max(plot.high,y)
    plot.size = Math.max(plot.size,size)
    tufts++
  }
  const fields = []
  // How many of a bed's tufts are worth drawing at all.
  const count = (full, share) => Math.ceil(full*Math.min(1,Math.min(uniforms.density.value,share)+.15))
  // All of them lie in one buffer, bed after bed and column after column, so that beds that
  // follow each other can be drawn in one go.
  const all = new THREE.InstancedInterleavedBuffer(new Float32Array(tufts*9),9), of = (size, at, list = all) => new THREE.InterleavedBufferAttribute(list,size,at)
  let laid = 0
  plots.forEach(plot => {
    // Shuffled, so drawing only some of them thins the field evenly.
    for (let a = plot.spot.length/4-1; a > 0; a--) {
      const b = Math.floor(random()*(a+1))
      for (const list of [plot.spot,plot.trait]) for (let k = 0; k < 4; k++) {
        [list[a*4+k],list[b*4+k]] = [list[b*4+k],list[a*4+k]]
      }
    }
    const geometry = new THREE.InstancedBufferGeometry()
    for (const [name,list] of Object.entries(plain.attributes)) geometry.setAttribute(name,list)
    geometry.setIndex(plain.index)
    const amount = plot.spot.length/4
    plot.fill = () => {
      const from = plot.from = laid*9
      for (let i = 0; i < amount; i++) all.array.set([...plot.spot.slice(i*4,i*4+4),...plot.trait.slice(i*4,i*4+4),i/amount],from+i*9)
      for (const shape of [geometry,between,distant]) for (const [name,size,at] of [['spot',4,0],['trait',4,4],['rank',1,8]]) shape.setAttribute(name,of(size,from+at))
      laid += amount
    }
    geometry.instanceCount = amount
    const u = (plot.column+.5)*wide, v = (plot.row+.5)*long
    const center = new THREE.Vector3(u*across.x+v*away.x,(plot.low+plot.high)/2,u*across.z+v*away.z)
    const mesh = new THREE.Mesh(geometry,material)
    geometry.boundingSphere = new THREE.Sphere(center,Math.hypot(wide/2,long/2,(plot.high-plot.low)/2)+4)
    const between = new THREE.InstancedBufferGeometry()
    for (const [name,list] of Object.entries(slender.attributes)) between.setAttribute(name,list)
    between.setIndex(slender.index)
    between.instanceCount = amount
    between.boundingSphere = geometry.boundingSphere
    const thicket = new THREE.Mesh(between,fine)
    thicket.matrixAutoUpdate = thicket.visible = false
    inside.brings(scene,thicket)
    const distant = new THREE.InstancedBufferGeometry()
    for (const [name,list] of Object.entries(straight.attributes)) distant.setAttribute(name,list)
    distant.setIndex(straight.index)
    distant.instanceCount = amount
    distant.boundingSphere = geometry.boundingSphere
    fields.push({plot,mesh,thicket,geometry,distant,full:amount,center,rise:(plot.high-plot.low)/2,size:plot.size})
    // It never moves, so its place is not worked out again every frame.
    mesh.matrixAutoUpdate = false
    scene.add(mesh)
  })
  fields.sort((a,b) => a.plot.column-b.plot.column || a.plot.row-b.plot.row)
  for (const {plot} of fields) plot.fill()
  // Beds that follow each other, are drawn whole and have the same blades, go with the first.
  // In the water only those near him are, each by itself.
  function join(camera) {
    let first = null, plain = false
    for (const {mesh,distant,full} of fields) {
      const {geometry} = mesh, far = geometry === distant, amount = geometry.instanceCount
      if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
      if (first && far === plain) { first.instanceCount += amount; mesh.visible = false }
      else { first = geometry; plain = far }
      if (amount < full) first = null
    }
  }
  // Far off only some of each bed is drawn, so there they cannot go together as they lie. For whoever
  // looks out over the field they lie in a second list, three beds side by side at a time, and of
  // those three first what is drawn from furthest away. Made the first time somebody does.
  let clumps = null
  function clump() {
    const list = new THREE.InstancedInterleavedBuffer(new Float32Array(tufts*9),9), sets = new Map()
    for (const field of fields) {
      const {column,row} = field.plot, key = Math.floor(column/3)+','+row
      if (!sets.has(key)) sets.set(key,[])
      sets.get(key).push(field)
    }
    let end = 0
    return [...sets.values()].filter(beds => beds.length > 1).map(beds => {
      const geometry = new THREE.InstancedBufferGeometry(), first = end, bounds = geometry.boundingSphere = new THREE.Sphere()
      const order = beds.flatMap(({plot,full}) => Array.from({length:full},(_,i) => ({at:plot.from+i*9,rank:i/full}))).sort((a,b) => a.rank-b.rank)
      for (const {at} of order) { list.array.set(all.array.subarray(at,at+9),end); end += 9 }
      for (const [name,part] of Object.entries(straight.attributes)) geometry.setAttribute(name,part)
      geometry.setIndex(straight.index)
      for (const [name,size,at] of [['spot',4,0],['trait',4,4],['rank',1,8]]) geometry.setAttribute(name,of(size,first+at,list))
      for (const bed of beds) bounds.union(bed.geometry.boundingSphere)
      const mesh = new THREE.Mesh(geometry,material)
      mesh.matrixAutoUpdate = false
      scene.add(mesh)
      return {mesh,beds,full:order.length}
    })
  }
  // A bed is far longer than it is wide, so its round bounds would let in many
  // that are out of the picture. Compare its real shape with the frame instead.
  const right = new THREE.Vector3(), up = new THREE.Vector3(), ahead = new THREE.Vector3(), from = new THREE.Vector3()
  // All beds run the same way. Project their common footprint just once
  // on each axis, then allow for the height and lean of each bed.
  const horizontal = {axis:right}, vertical = {axis:up}
  function frame(edge, min, max, zoom, lean) {
    const {axis} = edge
    const w = Math.abs(axis.x*across.x+axis.z*across.z)
    const l = Math.abs(axis.x*away.x+axis.z*away.z)
    edge.room = (wide/2+.25)*w+(long/2+.25)*l
    edge.slope = Math.abs(axis.y)
    edge.below = lean*(w+l)-2.4*Math.min(0,axis.y)
    edge.above = lean*(w+l)+2.4*Math.max(0,axis.y)
    edge.low = min/zoom+from.dot(axis)
    edge.high = max/zoom+from.dot(axis)
  }
  function sees(edge, {center,rise,size}) {
    const at = center.dot(edge.axis), half = edge.room+rise*edge.slope
    return at+half+size*edge.above > edge.low && at-half-size*edge.below < edge.high
  }
  // The same for somebody who stands in it, whose picture gets wider with distance.
  const sides = new THREE.Frustum(), seen = new THREE.Matrix4(), rooms = [0,0,0,0], slopes = [0,0,0,0], leans = [0,0,0,0]
  function framed({center,rise,size}) {
    for (let i = 0; i < 4; i++) if (sides.planes[i].distanceToPoint(center)+rooms[i]+rise*slopes[i]+size*leans[i] < 0) return false
    return true
  }
  const before = scene.onBeforeRender
  scene.onBeforeRender = (renderer, _, camera) => {
    before(renderer,_,camera)
    // The pass for his reflection alone has no grass.
    if (!camera.layers.isEnabled(0) && !camera.layers.isEnabled(2)) return
    from.setFromMatrixPosition(camera.matrixWorld)
    // three looks at each of them once more by its round bounds. That has to be known before any
    // are joined, or the first of a row could take the others with it.
    sides.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    if (!camera.isPerspectiveCamera) {
      camera.matrixWorld.extractBasis(right,up,ahead)
      const {gust,blastAge} = uniforms
      const lean = 1.8+1.7*gust.value.w+2.2*Math.exp(-2.6*blastAge.value)
      frame(horizontal,camera.left,camera.right,camera.zoom,lean)
      frame(vertical,camera.bottom,camera.top,camera.zoom,lean)
      uniforms.sparse.value = 0
      for (const field of fields) {
        const {mesh,geometry,thicket,full} = field
        thicket.visible = false
        if (!(mesh.visible = !mesh.frustumCulled || sees(horizontal,field) && sees(vertical,field) && sides.intersectsSphere(geometry.boundingSphere))) continue
        mesh.geometry = geometry
        geometry.instanceCount = count(full,1)
      }
      if (clumps) for (const {mesh} of clumps) mesh.visible = false
      join(camera)
      return
    }
    const sparse = uniforms.sparse.value = .25
    // Only the four sides: nothing stands behind him that is between all of them, and a mirror
    // has bent the other two.
    for (let i = 0; i < 4; i++) {
      const {x,y,z} = sides.planes[i].normal
      const w = Math.abs(x*across.x+z*across.z), l = Math.abs(x*away.x+z*away.z)
      rooms[i] = (wide/2+.25)*w+(long/2+.25)*l
      slopes[i] = Math.abs(y)
      leans[i] = (1.8+1.7*uniforms.gust.value.w+2.2*Math.exp(-2.6*uniforms.blastAge.value))*(w+l)+2.4*Math.max(0,y)
    }
    // Fewer and fewer of them the further away.
    const share = off => THREE.MathUtils.lerp(1,sparse,THREE.MathUtils.smoothstep(off,9,34))
    const eye = near.lensAt.value, eyed = near.lensTo.value.z > .5
    for (const field of fields) {
      const {mesh,thicket,geometry,distant,full,center} = field
      const dx = center.x-from.x, dz = center.z-from.z
      const off = field.off = Math.sqrt(dx*dx+dz*dz)-long/2-wide/2
      thicket.visible = false
      if (!(mesh.visible = !mesh.frustumCulled || framed(field) && sides.intersectsSphere(geometry.boundingSphere))) continue
      mesh.geometry = off > 15 ? distant : geometry
      mesh.geometry.instanceCount = count(full,share(off))
      // Even in a reflection the fine blades fade by distance to his real eye.
      // The closest root can lie .24 m beyond the edge of this bed.
      if (!eyed || off >= 9) continue
      const x = center.x-eye.x, z = center.z-eye.z
      const u = Math.max(0,Math.abs(x*across.x+z*across.z)-wide/2)
      const v = Math.max(0,Math.abs(x*away.x+z*away.z)-long/2)
      thicket.visible = u*u+v*v < 9.25**2
    }
    for (const {mesh,beds,full} of clumps ??= clump()) {
      let many = 0, closest = Infinity
      for (const bed of beds) { if (bed.mesh.visible) many++; closest = Math.min(closest,bed.off) }
      if (!(mesh.visible = many > 1 && closest > 15)) continue
      for (const bed of beds) bed.mesh.visible = false
      mesh.geometry.instanceCount = Math.min(full,count(full,share(closest))+beds.length)
    }
    join(camera)
  }
  return {
    tufts, tuft, material, density:uniforms.density,
    thin(share) {
      if (share === uniforms.density.value) return
      uniforms.density.value = share
      for (const {geometry,thicket,full} of fields) geometry.instanceCount = thicket.geometry.instanceCount = count(full,1)
    },
    update(time) {
      uniforms.time.value = time
    }
  }
}
