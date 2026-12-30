import * as THREE from 'three'
import { height, sand, seaward } from '../world/terrain.js'
import { burnShader, regrow } from '../world/burn.js'
import { bumblebees } from '../animals/bees.js'
import { solid } from '../drawing/stencil.js'
import { inside } from '../drawing/inside.js'
import { clearOf, near, nearShader } from './near.js'
import { shrubMaterials } from './shrub.js'

const spot = {x:-14.4, z:5.2}
const tall = 2.2, radius = 1.3
// How long a petal is, and how far the flower stands off its twig, in petals.
const petal = .31, stalk = .5
const {clamp, smoothstep:smooth, lerp} = THREE.MathUtils
const tau = 2*Math.PI
const between = (a, b) => a+Math.random()*(b-a)

// The same bush on every visit.
function dice(seed) {
  return () => { seed = seed+0x6d2b79f5|0; let t = Math.imul(seed^seed>>>15,1|seed); t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 }
}

/*
 * One flower, from bud to rag. Petals are given as (across, along, which) and
 * the graphics card rolls them up or lays them open; the rest are plain shapes.
 */
function bloom() {
  const position = [], normal = [], kind = [], color = [], index = []
  const tone = new THREE.Color(), random = dice(5)
  const vertex = (x, y, z, [nx,ny,nz], part, frill, tint) => {
    position.push(x,y,z); normal.push(nx,ny,nz); kind.push(part,frill); tone.set(tint); color.push(tone.r,tone.g,tone.b)
    return position.length/3-1
  }
  // Closer rows at the end, where the edge turns over and frills.
  const rows = [0,.24,.5,.77,1], columns = 7
  for (let k = 0; k < 5; k++) {
    const first = position.length/3
    rows.forEach((t,j) => { for (let i = 0; i < columns; i++) {
      const s = i/(columns-1)*2-1
      const frill = (i%2 ? 1 : -1)*(.55+.6*random())*smooth(t,.4,1)*(.25+.75*Math.max(Math.abs(s),smooth(t,.7,1)))
      vertex(s,t,k,[0,1,0],0,frill,'#fff')
      if (j && i) { const a = first+j*columns+i; index.push(a,a-1,a-columns-1,a,a-columns-1,a-columns) }
    } })
  }
  // The column: y is how far along it, x and z how far off its middle.
  const ring = (y, r, sides, part, tint) => Array.from({length:sides}, (_,i) => {
    const a = i/sides*tau
    return vertex(Math.cos(a)*r,y,Math.sin(a)*r,[Math.cos(a),0,Math.sin(a)],part,0,tint)
  })
  const skin = (a, b) => a.forEach((_,i) => { const j = (i+1)%a.length; index.push(a[i],b[i],b[j],a[i],b[j],a[j]) })
  const speck = (x, y, z, r, tint) => {
    const [a,b,c,d] = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(n => vertex(x+n[0]*r,y+n[1]*r,z+n[2]*r,n.map(v => v*.58),1,0,tint))
    index.push(a,b,c,a,d,b,a,c,d,b,d,c)
  }
  let last = null
  for (const [y,r,tint] of [[0,.055,'#a51f3c'],[.35,.036,'#d8566a'],[.7,.028,'#ee8f86'],[.98,.02,'#e5707a']]) {
    const next = ring(y,r,4,1,tint)
    if (last) skin(last,next)
    last = next
  }
  // Anthers all round its outer half, on short threads.
  for (let i = 0; i < 20; i++) {
    const a = i*2.4, out = .085+.025*random()
    speck(Math.cos(a)*out,.47+.45*i/19,Math.sin(a)*out,.024,i%3 ? '#ffd35c' : '#f3b53a')
  }
  for (let i = 0; i < 5; i++) {
    const a = i/5*tau+.3, x = Math.cos(a), z = Math.sin(a)
    index.push(vertex(0,.95,0,[x,0,z],1,0,'#e5707a'),vertex(x*.085,1.075,z*.085,[x,0,z],1,0,'#c23a50'),vertex(x*.075-z*.014,1.05,z*.075+x*.014,[x,0,z],1,0,'#c23a50'))
    speck(x*.09,1.09,z*.09,.027,'#8a1430')
  }
  // Calyx with five points, and the ring of narrow green tongues under it.
  const green = '#7ea64a', dark = '#4d7d38'
  const seat = ring(-.03,.05,10,2,dark), waist = ring(.1,.1,10,2,green)
  const points = Array.from({length:10}, (_,i) => { const a = i/10*tau, r = i%2 ? .12 : .145; return vertex(Math.cos(a)*r,i%2 ? .16 : .3,Math.sin(a)*r,[Math.cos(a),.2,Math.sin(a)],2,0,i%2 ? green : '#93b552') })
  skin(seat,waist); skin(waist,points)
  for (let i = 0; i < 6; i++) {
    const a = (i+.5)/6*tau, x = Math.cos(a), z = Math.sin(a), n = [x,-.3,z]
    index.push(vertex(x*.05-z*.025,0,z*.05+x*.025,n,2,0,dark),vertex(x*.05+z*.025,0,z*.05-x*.025,n,2,0,dark),vertex(x*.19,.11,z*.19,n,2,0,green))
  }
  skin(ring(-stalk-.35,.026,3,2,dark),ring(0,.034,3,2,dark))
  const geometry = new THREE.InstancedBufferGeometry()
  for (const [name,list,wide] of [['position',position,3],['normal',normal,3],['kind',kind,2],['color',color,3]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(list,wide))
  geometry.setIndex(index)
  return geometry
}

// How the bush gives. The same again in plain code, further down, for the bees.
const bending = `
  uniform float time;
  uniform vec3 foot, lean;
  uniform vec4 press;
  vec3 bent(vec3 p) {
    float h = max(0.,p.y-foot.y)/${tall.toFixed(1)}, b = h*sqrt(h), ph = p.x*2.1+p.y*1.3+p.z*1.7;
    vec2 d = lean.xy*b+b*.018*vec2(sin(time*1.7+ph),cos(time*1.3+ph));
    d += lean.z*b*vec2(sin(time*8.+ph*1.6),sin(time*9.5+ph*2.1));
    vec2 off = p.xz-press.xy;
    float l = length(off);
    d += off/max(l,.05)*press.z*(1.-smoothstep(.2,1.5,l))*(.35+.65*h);
    return vec3(d.x,-.22*dot(d,d),d.y);
  }
`
// Sunlight that comes out of the other side of something thin.
const through = amount => `
  #include <lights_fragment_end>
  {
    vec3 beam = directionalLights[0].direction;
    float behind = max(0.,-dot(normal,beam)), facing = pow(max(0.,dot(-normalize(vViewPosition),beam)),2.);
    reflectedLight.directDiffuse += directionalLights[0].color*RECIPROCAL_PI*(behind*(.6+facing))*sunny*${amount}*(1.-charring);
  }`

/* Leaves and stems. Each corner knows where its leaf is joined on. */
function shrub(sites, random, coarse) {
  const out = {position:[],normal:[],color:[],joint:[],leafy:[]}, index = [], ends = []
  const p = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), n = new THREE.Vector3(), dome = new THREE.Vector3(), crown = new THREE.Vector3()
  const tone = new THREE.Color(), other = new THREE.Color()
  const put = (point, facing, tint, joint, leafy) => {
    out.position.push(point.x,point.y,point.z); out.normal.push(facing.x,facing.y,facing.z)
    out.color.push(tint.r,tint.g,tint.b); out.joint.push(joint.x,joint.y,joint.z); out.leafy.push(leafy)
    return out.position.length/3-1
  }
  function limb(curve, from, to, sides, rings, tint) {
    let last = null
    for (let j = 0; j <= rings; j++) {
      const t = j/rings, at = curve.getPoint(t), along = curve.getTangent(t), r = lerp(from,to,t), ring = []
      side.set(along.y,-along.x,0).normalize(); up.crossVectors(along,side)
      for (let i = 0; i < sides; i++) {
        const a = i/sides*tau
        n.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a))
        ring.push(put(p.copy(at).addScaledVector(n,r),n,tone.set(tint).multiplyScalar(lerp(1,.55,smooth(at.y,.35,.9))),at,0))
      }
      if (last) ring.forEach((_,i) => { const k = (i+1)%sides; index.push(last[i],ring[i],ring[k],last[i],ring[k],last[k]) })
      last = ring
    }
  }
  function leaf(at, way, size, young) {
    // Folded along the middle, broad near the stalk, and drawn out to a point.
    side.set(way.z,0,-way.x).normalize()
    up.crossVectors(way,side).normalize()
    if (up.y < 0) { up.negate(); side.negate() }
    const roll = (random()-.5)*.9
    side.applyAxisAngle(way,roll); up.applyAxisAngle(way,roll)
    crown.set(at.x/radius,(at.y-1.05)/1.15,at.z/radius)
    // Dark inside and underneath: that is what makes it look full.
    const deep = smooth(crown.length(),.45,1.02)*(.5+.5*smooth(at.y,.3,1.5))
    tone.set('#123a22').lerp(other.set(random() < .5 ? '#2f7a34' : '#3d8a3a'),deep).lerp(other.set('#8dba4c'),young*.6*deep)
    // Here and there one that is on its way out.
    if (random() < .025) tone.lerp(other.set('#d9b445'),.8*deep)
    dome.copy(crown).normalize()
    const corner = (along, across, lift, shade) => {
      p.copy(at).addScaledVector(way,along*size).addScaledVector(side,across*size).addScaledVector(up,lift*size)
      n.copy(up).addScaledVector(side,-Math.sign(across)*.35).normalize().lerp(dome,.4).normalize()
      return put(p,n,other.copy(tone).multiplyScalar(shade),at,1)
    }
    const base = corner(0,0,0,.7), rib = corner(.55,0,0,.84), tip = corner(1.06,0,-.2,1)
    const left = [[.2,.2],[.42,.31],[.72,.2]].map(([t,w]) => corner(t,w,.07-.08*t,1.08))
    const right = [[.2,-.2],[.42,-.31],[.72,-.2]].map(([t,w]) => corner(t,w,.07-.08*t,.97))
    for (const [a,b,c] of [left,right]) index.push(base,rib,a,a,rib,b,b,rib,c,c,rib,tip)
  }
  // Six stems from the ground and one up the middle, each forking out to its
  // share of the crown.
  const stems = Array.from({length:7}, (_,i) => ({a:i*tau/6+.5*random(), top:i === 6, tips:[]}))
  const amount = 44
  for (let i = 0; i < amount; i++) {
    const v = lerp(-.62,.98,(i+.5)/amount), a = i*2.39996+random()*.3, flat = Math.sqrt(1-v*v)
    // Lumpy, as a bush that grew in the wind is.
    const lump = .85+.1*Math.sin(a*3+1)+.09*Math.sin(a*2+v*4)+.08*random()
    const stem = v > .8 ? stems[6] : stems.slice(0,6).reduce((best,s) => Math.cos(s.a-a) > Math.cos(best.a-a) ? s : best)
    stem.tips.push(new THREE.Vector3(Math.cos(a)*flat*radius*lump,1.12+v*1.03*lump,Math.sin(a)*flat*radius*lump))
  }
  // And a twig to every place a flower can be.
  for (const {at,axis} of sites) stems[at.y > 1.85 ? 6 : stems.slice(0,6).reduce((best,s,i) => Math.cos(s.a-Math.atan2(at.z,at.x)) > Math.cos(stems[best].a-Math.atan2(at.z,at.x)) ? i : best,0)].tips.push(at.clone().addScaledVector(axis,-.08))
  const way = new THREE.Vector3(), round = new THREE.Vector3()
  for (const {a,top,tips} of stems) {
    const far = tips.reduce((sum,t) => sum.add(t),new THREE.Vector3()).divideScalar(Math.max(1,tips.length)).multiplyScalar(.72)
    far.y = Math.max(far.y,1.05)
    const c = Math.cos(a), s = Math.sin(a)
    const trunk = new THREE.QuadraticBezierCurve3(new THREE.Vector3(c*(top ? .03 : .15),-.12,s*(top ? .03 : .15)),new THREE.Vector3(c*(top ? .05 : .34),.6,s*(top ? .05 : .34)),far)
    limb(trunk,.05,.024,4,4,'#8a7560')
    for (const tip of tips) {
      if (tip.y > 1.75) ends.push(tip)
      const from = trunk.getPoint(clamp(.35+tip.y*.28,.4,.95))
      const twig = new THREE.QuadraticBezierCurve3(from,from.clone().lerp(tip,.5).setY(lerp(from.y,tip.y,.35)),tip)
      limb(twig,.02,.009,3,2,'#6f6a45')
      const count = coarse ? 6 : 7, spin = random()*tau
      for (let i = 0; i < count; i++) {
        const t = 1-.6*(i/count), at = twig.getPoint(t), along = twig.getTangent(t), turn = spin+i*2.4
        round.set(Math.cos(turn),0,Math.sin(turn))
        round.addScaledVector(along,-round.dot(along)).normalize()
        way.copy(round).addScaledVector(along,i ? .55 : 1.6)
        way.y -= .22
        way.normalize()
        const size = (i ? .41 : .28)*(.82+.36*random())
        // Leaves part around a flower.
        p.copy(at).addScaledVector(way,size*.5)
        if (sites.some(s => p.distanceTo(s.disc) < .25)) continue
        leaf(at,way,size,i < 2 ? 1-i*.5 : 0)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  for (const [name,list] of Object.entries(out)) geometry.setAttribute(name,new THREE.Float32BufferAttribute(list,name === 'leafy' ? 1 : 3))
  geometry.setIndex(index)
  return {geometry,ends}
}

/* Where flowers can come: spread over the side that gets the light. */
function sited(random) {
  const sites = [], facing = new THREE.Vector3(.12,.3,.55)
  for (let i = 0; i < 22; i++) {
    const group = i < 8 ? 0 : i < 15 ? 1 : 2
    let best = null, most = -1
    for (let k = 0; k < 70; k++) {
      const a = 1.5+(random()-.5)*4.3, v = lerp(-.12,.88,random()), flat = Math.sqrt(1-v*v)
      const at = new THREE.Vector3(Math.cos(a)*flat*radius*.98,1.12+v*1.06,Math.sin(a)*flat*radius*.98)
      let room = 9
      for (const other of sites) room = Math.min(room,at.distanceTo(other.at)*(other.group === group ? 1 : 1.9))
      if (room > most) { most = room; best = at }
    }
    const axis = best.clone().setY(best.y-1).normalize().multiplyScalar(.95).addScaledVector(facing,.6+.8*random())
    axis.x += (random()-.5)*.4; axis.y += (random()-.5)*.3
    axis.normalize()
    sites.push({at:best, axis, group, disc:best.clone().addScaledVector(axis,.24), late:random(), tone:random(), worn:random(), size:.9+.2*random(), stay:-3+random()*12})
  }
  return sites
}

export function hibiscus(world) {
  const {scene, burn, life, sky, coarse, robot, sea, sparks, wind} = world
  // Asked of the light itself: nobody has told the animals the time yet.
  life.now.hour = world.light?.hour ?? life.now.hour
  const random = dice(20)
  const ground = height(spot.x,spot.z)
  const at = new THREE.Vector3(spot.x,ground,spot.z)
  const sites = sited(random)
  const {geometry:leaves,ends} = shrub(sites,random,coarse)
  leaves.translate(at.x,at.y,at.z)
  const {joint} = leaves.attributes
  for (let i = 0; i < joint.count; i++) joint.setXYZ(i,joint.getX(i)+at.x,joint.getY(i)+at.y,joint.getZ(i)+at.z)
  leaves.computeBoundingSphere()
  leaves.boundingSphere.radius += .4
  for (const site of sites) { site.at.add(at); site.disc.add(at) }

  const uniforms = {time:{value:0}, foot:{value:at}, lean:{value:new THREE.Vector3()}, press:{value:new THREE.Vector4(99,99,0,0)}, dew:{value:0}, toSun:sky.toSun}
  const lean = uniforms.lean.value, press = uniforms.press.value, dew = uniforms.dew
  const paint = (material, head, body) => {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,burn.uniforms,uniforms,near)
      shader.vertexShader = head+shader.vertexShader
      body(shader)
    }
    // Told apart by what goes in front, or three would share one program.
    material.customProgramCacheKey = () => material.type+head.length
    return material
  }
  const swap = (shader, stage, from, to) => { shader[stage] = shader[stage].replace(from,to) }
  // From within the bush: twigs give way, and nothing is drawn right at his eye.
  const parted = root => `#ifdef INSIDE\ntransformed += aside(${root}.xz,transformed,1.8)*.7;\n#endif`
  const unblotted = `#ifdef INSIDE\n${clearOf}\n#endif\n`
  const ash = 'diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.03,.024,.026),charring);'

  /* ---- Leaves and stems ---- */
  const foliage = `
    attribute vec3 joint;
    attribute float leafy;
    uniform vec3 toSun;
    varying float charring, sunny, leafiness;
    ${burnShader}
    ${bending}
    #ifdef INSIDE
    ${nearShader}
    #endif
    vec3 grown(vec3 p) {
      vec2 fire = burnAt(joint.xz);
      charring = charred(fire.x)*smoothstep(.12,.45,fire.y);
      leafiness = leafy;
      sunny = leafy*smoothstep(-.1,.6,dot(normalize(joint-foot-vec3(0.,1.1,0.)),toSun));
      vec3 q = mix(p,joint,charring*.93*leafy)+bent(joint);
      // Leaves turn a little on their stalks as well.
      q.y += leafy*distance(p,joint)*(.05*sin(time*2.3+joint.x*9.+joint.z*7.)+lean.z*1.6*sin(time*8.5+joint.x*31.+joint.y*23.));
      return q;
    }
  `
  const leafing = paint(inside.wears(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.4,...solid})),foliage,shader => {
    swap(shader,'vertexShader','#include <begin_vertex>',`vec3 transformed = grown(position);\n${parted('joint')}`)
    shader.fragmentShader = 'uniform float dew;\nvarying float charring, sunny, leafiness;\n'+shader.fragmentShader
    swap(shader,'fragmentShader','#include <color_fragment>',`#include <color_fragment>
      ${unblotted}
      diffuseColor.rgb = mix(diffuseColor.rgb,diffuseColor.rgb*.75+vec3(.05,.075,.07),dew*leafiness);
      ${ash}`)
    swap(shader,'fragmentShader','#include <roughnessmap_fragment>','float roughnessFactor = mix(1.,roughness,leafiness*(1.-charring));')
    // Lit from both sides alike; see flora.js.
    swap(shader,'fragmentShader','#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif (!gl_FrontFacing) normal = -normal;')
    swap(shader,'fragmentShader','#include <lights_fragment_end>',through('diffuseColor.rgb*vec3(1.5,1.3,.4)*.8'))
  })
  const bush = new THREE.Mesh(leaves,leafing)
  bush.customDepthMaterial = paint(new THREE.MeshDepthMaterial({side:THREE.DoubleSide}),foliage,shader => swap(shader,'vertexShader','#include <begin_vertex>','vec3 transformed = grown(position);'))
  bush.castShadow = bush.receiveShadow = true
  scene.add(bush)

  /* ---- Flowers ---- */
  const spare = 8, most = sites.length+spare
  const shape = bloom()
  const lists = ['holder','turned','looks','traits'].map(name => {
    const list = new THREE.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(THREE.DynamicDrawUsage)
    shape.setAttribute(name,list)
    return list
  })
  const [holder,turned,looks,traits] = lists
  const opening = `
    attribute vec2 kind;
    attribute vec4 holder;  // where it is joined on, and its size
    attribute vec4 turned;  // which way it faces
    attribute vec4 looks;   // open, wilted, how far the petals show, tone
    attribute vec4 traits;  // somebody inside, how ragged, only one petal, fallen
    uniform vec3 toSun;
    varying vec4 silk;
    varying vec2 worn;
    varying float charring, sunny;
    ${burnShader}
    ${bending}
    #ifdef INSIDE
    ${nearShader}
    #endif
    vec3 spun(vec3 v) { return v+2.*cross(turned.xyz,cross(turned.xyz,v)+turned.w*v); }
    vec3 petalAt(float s, float t, float k, float frill) {
      float open = looks.x, wilt = looks.y, show = looks.z, shut = 1.-open;
      // Corners round off, so the end is broad but not square.
      float edge = s*s, u = t*(1.-.2*edge*edge*t-.05*edge*t);
      // Something has been at the edge of one petal, on some of them.
      float luck = fract(traits.y*7.3+k*.37);
      u *= 1.-.2*step(.72,luck)*(1.-smoothstep(0.,.45,abs(s-luck*1.6+.9)))*t;
      float turn = k*1.2566+.12*t+shut*u*(1.2+2.1*wilt);
      // The middle line of a petal is part of a circle: a little inward and it
      // is a bud, outward and it is a funnel with its lip turned back.
      float a = mix(mix(.3,.17,wilt),.62,open), b = mix(mix(-.3,-.13,wilt),1.86+.3*fract(luck*5.)+1.2*wilt,open), c = b-a;
      if (abs(c) < .01) c = .01;
      float size = mix(mix(.2,.8,show),1.,open)*(1.-.06*wilt);
      float lean = a+c*u;
      float r = size*(cos(a)-cos(lean))/c+mix(mix(.05,.035,wilt),.02,open), y = size*(sin(lean)-sin(a))/c+.1*open;
      r *= 1.+1.3*traits.x*shut*smoothstep(.15,.6,t);
      float wide = .5*(.3+.7*pow(sin(1.5708*min(1.,u*1.22)),1.35))*(1.-.1*t*t);
      vec2 out1 = vec2(cos(turn),sin(turn)), over = vec2(-out1.y,out1.x);
      float x = s*wide;
      // Each lies over one neighbour and under the other, like a pinwheel.
      float rise = .2*x-.55*x*x*(1.-.7*t)+frill*.05;
      vec3 laid = vec3(out1*(r-cos(lean)*rise)+over*x,y+sin(lean)*rise).xzy;
      float around = turn+s*1.4;
      vec3 rolled = vec3(cos(around),0.,sin(around))*max(.004,r+.016*s*(.3+t)+.008*frill*(shut*wilt+open));
      rolled.y = y+.02*frill*wilt;
      return mix(rolled,laid,smoothstep(.12,.85,open));
    }
    void bloomed(out vec3 p, out vec3 n) {
      float open = looks.x, wilt = looks.y, show = looks.z;
      silk = vec4(0.); worn = vec2(wilt,looks.w);
      vec3 q = position;
      n = normal;
      if (kind.x < .5) {
        q = petalAt(position.x,position.y,position.z,kind.y);
        vec3 dx = petalAt(position.x+.08,position.y,position.z,kind.y)-petalAt(position.x-.08,position.y,position.z,kind.y);
        vec3 dy = petalAt(position.x,position.y+.05,position.z,kind.y)-petalAt(position.x,max(0.,position.y-.05),position.z,kind.y);
        n = normalize(cross(dy,dx)+vec3(0.,1e-5,0.));
        silk = vec4(position.xy,1.,position.z);
      } else if (kind.x < 1.5) {
        // Tucked in while the petals are shut.
        float h = position.y, l = mix(.55*show,1.08,smoothstep(0.,.7,open))*(1.-.1*wilt*(1.-open));
        q = vec3(position.xz*mix(.35,1.,open),h*l+.02).xzy;
        q.z += .17*h*h*l*open;
      } else {
        // A bud is mostly calyx, closed over the petals.
        q.xz *= mix(1.,mix(.35,.85,show),(1.-open)*smoothstep(.08,.28,q.y));
        q.xz *= mix(1.25,1.,smoothstep(0.,.5,show));
        // Pushed back behind them once they are out.
        float tip = smoothstep(.1,.3,q.y)*open;
        q.xz *= (1.+.9*tip)*(1.-.3*open*smoothstep(0.,.08,q.y)); q.y -= .13*tip;
        // The stalk comes up out of the leaves in a curve.
        if (q.y < -.1) q.z -= .7*q.y*q.y;
      }
      if (traits.z > .5) q = kind.x < .5 && position.z < .5 ? q-vec3(.45,.25,0.) : vec3(0.);
      else q.y = traits.w > .5 ? max(q.y,-.05)-.3 : q.y+${stalk.toFixed(2)};
      vec2 fire = burnAt(holder.xz);
      charring = charred(fire.x)*smoothstep(.12,.45,fire.y);
      sunny = mix(smoothstep(-.35,.35,dot(normalize(holder.xyz-foot-vec3(0.,1.1,0.)),toSun)),1.,traits.w);
      p = holder.xyz+spun(q)*holder.w*(1.-.85*charring)+bent(holder.xyz)*(1.-traits.w);
      n = spun(n);
    }
  `
  const flowering = paint(inside.wears(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.68,...solid})),opening,shader => {
    swap(shader,'vertexShader','#include <beginnormal_vertex>','vec3 formed, objectNormal;\nbloomed(formed,objectNormal);')
    swap(shader,'vertexShader','#include <begin_vertex>',`vec3 transformed = formed;\n${parted('holder')}`)
    shader.fragmentShader = `
      uniform float dew;
      varying vec4 silk;
      varying vec2 worn;
      varying float charring, sunny;
    `+shader.fragmentShader
    swap(shader,'fragmentShader','#include <color_fragment>',`#include <color_fragment>
      ${unblotted}
      float bead = 0.;
      if (silk.z > .5) {
        float s = silk.x, t = silk.y;
        vec3 coral = mix(vec3(.95,.235,.15),vec3(.97,.32,.22),worn.y);
        // Lighter where it thins toward the edge, crimson down in the throat.
        coral = mix(coral,vec3(1.,.5,.37),smoothstep(.4,1.,t)*.6+.25*s*s*t);
        float line = abs(fract(s*3.+.5)-.5)*2.;
        float vein = (1.-smoothstep(.1,.42,line))*(1.-smoothstep(.3,.85,t));
        float throat = 1.-smoothstep(.17,.56,t-.18*vein);
        vec3 c = mix(coral,vec3(.27,.008,.035),throat);
        c = mix(c,vec3(.5,.03,.06),vein*.45);
        // Yesterday's: darker, bluer, a little dry at the lip.
        c = mix(c,vec3(.36,.045,.1)*(1.-.3*t),worn.x*.8);
        // Dew stands on them in beads until the morning is well along.
        vec2 cell = vec2(s*3.5+silk.w*5.3,t*5.+worn.y*9.), mid = fract(cell)-.5;
        float pick = fract(sin(dot(floor(cell),vec2(12.99,78.23)))*43758.5);
        bead = dew*step(.72,pick)*(1.-smoothstep(.2,.34,length(mid-(pick-.86)*1.2)))*smoothstep(.3,.5,t);
        c = mix(c,c*.6+vec3(.2,.17,.18),bead*.8);
        diffuseColor.rgb = c;
      } else diffuseColor.rgb *= 1.-.3*worn.x;
      ${ash}`)
    swap(shader,'fragmentShader','#include <roughnessmap_fragment>','float roughnessFactor = mix(roughness,.12,bead);')
    swap(shader,'fragmentShader','#include <lights_fragment_end>',through('silk.z*diffuseColor.rgb*vec3(1.25,.95,.8)'))
  })
  const flowers = new THREE.Mesh(shape,flowering)
  flowers.customDepthMaterial = paint(new THREE.MeshDepthMaterial({side:THREE.DoubleSide}),opening,shader => swap(shader,'vertexShader','#include <begin_vertex>','vec3 transformed, unused;\nbloomed(transformed,unused);'))
  flowers.castShadow = flowers.receiveShadow = true
  flowers.frustumCulled = false
  scene.add(flowers)
  // Trial: the same made of nodes, with `?tsl`. `?tsl=ab` only makes them, to compare.
  const trial = new URLSearchParams(location.search).get('tsl')
  if (trial !== null) {
    const made = shrubMaterials({...sky,...near,...burn.uniforms,...uniforms},scene.children.find(light => light.isDirectionalLight),{tall,stalk})
    window.shrubs = [bush,flowers].map((mesh, i) => {
      const pair = [mesh.material,inside.wears(made[i])]
      if (!trial) mesh.material = pair[1]
      return pair
    })
  }

  /* ---- Time ---- */
  const today = new Date()
  let day = Math.floor((today-today.getTimezoneOffset()*6e4)/864e5), hour = life.now.hour, clock = day*24+hour
  // Sunrise and sunset move with the seasons; see sky.js.
  const season = Math.cos((today.getMonth()+today.getDate()/31+.35)/12*tau)
  const dawn = 6.4+.9*season, dusk = 18.2-1.2*season
  const side = new THREE.Vector3(), back = new THREE.Vector3(), point = new THREE.Vector3(), axis = new THREE.Vector3()
  const basis = new THREE.Matrix4(), q = new THREE.Quaternion(), level = new THREE.Vector3(0,1,0)
  // Faces along `axis`, with the column curving toward the sky.
  function face(axis, into) {
    back.copy(level).addScaledVector(axis,-axis.y)
    if (back.lengthSq() < .001) back.set(0,0,-1)
    back.normalize(); side.crossVectors(axis,back)
    return into.setFromRotationMatrix(basis.makeBasis(side,axis,back))
  }
  // Every twig flowers each third day. Until that flower drops it is the one to
  // draw, and after that the bud that comes next.
  function due(site) {
    let d = Math.floor(clock/24)-3
    while ((d%3+3)%3 !== site.group || clock > d*24+24+site.stay) d++
    return d
  }
  const want = {open:0,wilt:0,show:0,grow:0}
  function wanted(site) {
    const t = clock-site.day*24, {late} = site
    const shut = smooth(t,dusk-1.1+late*.8,dusk+.7+late*.8)
    want.open = smooth(t,dawn-.5+late*1.1,dawn+1.7+late*1.1)*(1-shut)
    // A little tired already by the afternoon.
    want.wilt = Math.max(.12*smooth(t,dawn+3,dusk-1),shut*(.62+.38*smooth(t,dusk+1,dusk+8)))
    want.show = smooth(t,-22,dawn)
    want.grow = .28+.72*smooth(t,-46,-4)
    return want
  }
  for (const site of sites) {
    Object.assign(site,{open:0,wilt:0,show:0,grow:1,health:1,lost:0,fall:0,wait:site.late*24,dip:0,dipping:0,guest:0,bee:null,
      turn:new THREE.Quaternion(),fresh:face(site.axis,new THREE.Quaternion())})
    site.limp = face(axis.copy(site.axis).setY(site.axis.y*.3-.75).normalize(),new THREE.Quaternion())
    site.day = due(site)
    // On the column, `h` of the way out from the throat.
    site.seat = (h, into) => into.set(0,stalk+.04+h*1.08,.18*h*h+.05+.09*smooth(h,.3,.6)).multiplyScalar(petal*site.size).applyQuaternion(site.turn).add(site.at).add(swayed(site.at,point))
    // For butterflies, which know a flower by these.
    site.flower = {x:site.at.x, z:site.at.z, get health() { return site.open > .7 && site.health >= 1 ? 1 : 0 }, top:into => site.seat(.95,into)}
  }

  /* ---- What has come off ---- */
  const loose = [], fallen = []
  function shed(site, {from, onePetal = false, wilt = site.wilt} = {}) {
    if (loose.length >= spare) return null
    // The ground is kept nearly clear: an old one goes when another comes.
    if (fallen.length > 4) fallen[0].going = true
    const rag = {at:site.seat(.3,new THREE.Vector3()), speed:new THREE.Vector3(), turn:site.turn.clone(), rest:new THREE.Quaternion(), state:'fall', petal:onePetal,
      open:onePetal ? .72 : site.open, wilt, show:site.show, tone:site.tone, worn:site.worn, size:site.size*petal, age:0, fade:0, born:clock, wait:between(8,30), soaked:0, spin:between(-4,4), yaw:between(0,tau),
      going:false, scorched:false, eat() { rag.going = rag.scorched = true }}
    // Out past the leaves, more often toward the sand.
    let best = -9, a = 0, r = 0
    for (let i = 0; i < 8; i++) {
      const b = Math.atan2(site.at.z-at.z,site.at.x-at.x)+between(-.9,.9), c = radius*between(.95,1.5), x = at.x+Math.cos(b)*c, z = at.z+Math.sin(b)*c
      let score = sand(x,z)+Math.random()*.6
      for (const other of loose) if (Math.hypot(other.at.x-x,other.at.z-z) < .45) score -= 3
      if (score > best) { best = score; a = b; r = c }
    }
    const down = Math.sqrt(Math.max(.1,rag.at.y-ground)/1.6)+.1
    rag.speed.set((at.x+Math.cos(a)*r-rag.at.x)/down,onePetal ? .3 : 0,(at.z+Math.sin(a)*r-rag.at.z)/down)
    if (from) rag.speed.addScaledVector(axis.set(rag.at.x-from.x,.8,rag.at.z-from.z).normalize(),2.2)
    settle(rag)
    loose.push(rag)
    return rag
  }
  // How it will lie: a flower on its side, a petal on its back.
  function settle(rag) {
    const a = between(0,tau)
    if (rag.petal) rag.rest.setFromAxisAngle(axis.set(Math.cos(a),0,Math.sin(a)),between(-.2,.2)).multiply(q.setFromAxisAngle(level,a))
    else face(axis.set(Math.cos(a),between(0,.3),Math.sin(a)).normalize(),rag.rest)
  }
  const shove = {x:0,z:0}
  function carry(rag, dt, time) {
    const {at:p, speed} = rag, gust = wind?.at(p) ?? 0
    rag.age += dt
    if (rag.state === 'fall') {
      const drag = rag.petal ? 3 : .8, sink = rag.petal ? -.75-.3*Math.sin(rag.age*5+rag.yaw) : -3.4
      speed.y += (sink-speed.y)*(1-Math.exp(-(rag.petal ? 3 : 1.5)*dt))
      if (rag.petal) { speed.x += .9*Math.sin(rag.age*3+rag.yaw)*dt; speed.z += .9*Math.cos(rag.age*2.4)*dt }
      if (gust > .05) { speed.x += (wind.direction.x*gust*6-speed.x)*(1-Math.exp(-drag*dt)); speed.z += (wind.direction.z*gust*6-speed.z)*(1-Math.exp(-drag*dt)) }
      p.addScaledVector(speed,dt)
      rag.turn.premultiply(q.setFromAxisAngle(axis.set(.25,1,.15).normalize(),rag.spin*dt))
      if (rag.petal) rag.turn.premultiply(q.setFromAxisAngle(axis.set(1,0,0),2.2*Math.sin(rag.age*4)*dt))
      const wet = sea?.water(p.x,p.z) ?? 0, floor = height(p.x,p.z)+Math.max(0,wet)+(rag.petal ? .03 : .055)
      if (p.y-floor < .35 && speed.y < 0) rag.turn.slerp(rag.rest,1-Math.exp(-9*dt))
      if (p.y > floor || speed.y > 0) return
      p.y = floor
      if (wet > .012) { rag.state = 'float'; sea.push(p.x,p.z,.12,.7) }
      // One small bounce, and it comes to rest.
      else if (speed.y < -1.6 && !rag.petal) { speed.y = .55; speed.x *= .35; speed.z *= .35 }
      else { rag.state = 'lie'; rag.wait = between(7,26) }
      return
    }
    rag.turn.slerp(rag.rest,1-Math.exp(-7*dt))
    const over = sea?.water(p.x,p.z) ?? 0, floor = height(p.x,p.z)
    if (rag.state === 'float' || over > .02) {
      // Afloat: it goes where the water goes; see flotsam.js.
      if (rag.state !== 'float') { rag.state = 'float'; speed.set(0,0,0) }
      if (over > .012) {
        speed.x += (sea.drag(p.x,p.z)*(seaward(p.x,p.z) < 1.8 ? 1 : .55)+.05*Math.sin(time*.3+rag.yaw)-speed.x)*(1-Math.exp(-5*dt))
        speed.z += (.1*Math.sin(time*.23+rag.yaw)+.12*speed.x*Math.sin(p.z*1.3)-speed.z)*(1-Math.exp(-2*dt))
        sea.flow(p.x,p.z,shove)
        speed.x += shove.x*dt*5; speed.z += shove.z*dt*2
        rag.rest.premultiply(q.setFromAxisAngle(level,(speed.x*.8+.1*Math.sin(rag.yaw))*dt))
        p.x += speed.x*dt; p.z += speed.z*dt
        p.y += (height(p.x,p.z)+over+.03-p.y)*(1-Math.exp(-14*dt))
      } else { speed.multiplyScalar(Math.exp(-9*dt)); p.y += (floor+.04-p.y)*(1-Math.exp(-10*dt)) }
      if ((rag.soaked += dt) > 110) rag.going = true
      return
    }
    // Light and dry, it rolls on a little way whenever the air stirs: down the
    // sand most days, and wherever a real gust is going.
    let go = false
    if (gust > .4 && Math.random() < dt*gust*1.5) { speed.set(wind.direction.x*gust*3.4,between(1,2),wind.direction.z*gust*3.4); go = true }
    else if ((rag.wait -= dt) < 0) {
      rag.wait = between(9,40)
      if (sand(p.x,p.z) > .3) { speed.set(between(-1,-.35),between(.45,.8),between(-.35,.35)); go = true }
    }
    if (robot.pace > .5) for (const foot of robot.feet) {
      const dx = p.x-foot.x, dz = p.z-foot.z, d = Math.hypot(dx,dz)
      if (d < .36 && foot.y-floor < .5) { speed.set(dx/(d+.01)*1.3,between(.8,1.4),dz/(d+.01)*1.3); go = true }
    }
    if (go) { rag.state = 'fall'; rag.spin = between(-5,5); settle(rag) }
  }

  /* ---- Bending ---- */
  let vx = 0, vz = 0
  function swayed(p, into) {
    const h = Math.max(0,p.y-at.y)/tall, b = h*Math.sqrt(h), ph = p.x*2.1+p.y*1.3+p.z*1.7, t = uniforms.time.value
    let dx = lean.x*b+b*.018*Math.sin(t*1.7+ph)+lean.z*b*Math.sin(t*8+ph*1.6)
    let dz = lean.y*b+b*.018*Math.cos(t*1.3+ph)+lean.z*b*Math.sin(t*9.5+ph*2.1)
    const ox = p.x-press.x, oz = p.z-press.y, l = Math.hypot(ox,oz), give = press.z*(1-smooth(l,.2,1.5))*(.35+.65*h)/Math.max(l,.05)
    dx += ox*give; dz += oz*give
    return into.set(dx,-.22*(dx*dx+dz*dz),dz)
  }
  const clear = new THREE.Color('#dbe9f2')
  let dry = 0
  // Whatever dew is on it comes off as drops.
  function drip(site) {
    site.seat(.8,axis)
    sparks?.droplet(axis.x+between(-.15,.15),axis.y-.1,axis.z+between(-.15,.15),between(-.3,.3),between(-.2,.3),between(-.3,.3),clear,.9,between(.03,.05))
  }
  /* Something brushed against it at `from`. Around 1 is the robot in a hurry. */
  function tremble(from, force = 1) {
    const dx = at.x-(from?.x ?? at.x-1), dz = at.z-(from?.z ?? at.z), d = Math.hypot(dx,dz) || 1
    vx += dx/d*force*1.5; vz += dz/d*force*1.5
    lean.z = Math.min(.045,lean.z+.03*force)
    if (dew.value > .15) {
      for (const site of sites) if (Math.random() < force*.8) drip(site)
      dry = Math.min(1,dry+force*.6)
    }
    // A good hard one brings a flower down, on the side where it is seen.
    if (force >= .9 && !sites.some(site => site.fall)) {
      const ripe = sites.filter(site => Math.max(site.open,site.wilt) > .7 && site.health >= 1 && !site.bee).sort((a,b) => b.at.z-a.at.z)
      if (ripe.length) ripe[Math.floor(Math.random()*Math.min(3,ripe.length))].fall = .3
    }
    // What has had its day may let go.
    for (const site of sites) if (site.wilt > .6 && site.health >= 1 && !site.guest && Math.random() < force*.12) site.fall ||= between(.1,.7)
  }

  /* ---- A shot nearby ---- */
  const beamed = p => {
    const b = burn.uniforms.blast.value, ax = b.z-b.x, az = b.w-b.y
    const s = clamp(((p.x-b.x)*ax+(p.z-b.y)*az)/Math.max(.001,ax*ax+az*az),0,1)
    return Math.hypot(p.x-b.x-ax*s,p.z-b.y-az*s)
  }
  life.add({kind:'bush',at,size:radius,startled(from, force, by) {
    if (by !== 'shot') { if (force > .6) tremble(from,.25*force); return }
    const near = beamed(at)
    tremble(from,clamp(2.4-near*.3,0,1.6))
    let some = near < 4 ? 2 : 0
    for (const site of sites) {
      if (beamed(site.at) < .62) { site.lost = 1.1; site.fall = 0 }
      else if (some && site.health >= 1 && Math.max(site.open,site.wilt) > .4 && Math.random() < .5) { some--; site.fall = between(.03,.4); site.blown = {x:from.x,z:from.z} }
    }
    for (const rag of loose) if (beamed(rag.at) < .7) rag.going = rag.scorched = true
  }})

  /* ---- Every frame ---- */
  let first = true
  const ease = (value, goal, step) => value+clamp(goal-value,-step,step)
  function tend(dt, time) {
    let moved = first
    for (let i = 0; i < sites.length; i++) {
      const site = sites[i], {open,wilt,show,grow,health,dip,guest} = site
      const next = due(site)
      if (first) site.day = next
      else if (next !== site.day && !site.fall && !site.bee?.asleep) {
        // Their time is up. They let go one by one, not all together.
        if (site.wait > 0) site.wait -= dt
        else site.fall = .01
      }
      if (site.fall && (site.fall -= dt) <= 0) {
        site.fall = 0
        site.wait = between(2,28)
        const early = site.day === next
        shed(site,{from:site.blown})
        // The next bud was already waiting behind it.
        Object.assign(site,{open:0,wilt:0,show:0,grow:.05,health:early ? 0 : .3,blown:null,day:next,worn:Math.random()})
      }
      if (site.lost && (site.lost -= dt) <= 0) Object.assign(site,{lost:0,open:0,wilt:0,show:0,grow:0,day:next,health:-(regrow.end+between(4,18))/75})
      if (site.health < 1) site.health = Math.min(1,site.health+dt/75)
      const w = wanted(site), well = clamp(site.health,0,1), ready = smooth(well,.75,1), pace = dt/(8+7*site.late)
      if (first) Object.assign(site,{open:w.open,wilt:w.wilt,show:w.show,grow:w.grow})
      site.open = ease(site.open,w.open*ready,pace)
      // Closing comes first; going dark and limp follows.
      site.wilt = ease(site.wilt,site.open > .5 ? Math.min(.12,w.wilt) : w.wilt*ready,pace*.6)
      site.show = ease(site.show,w.show*smooth(well,.2,.8),pace)
      site.grow = ease(site.grow,w.grow*(.05+.95*smooth(well,0,.7)),pace)
      // A bee is heavy for a flower: it dips when one lands and springs back.
      // Far away this runs once a second, and a spring stepped that coarsely
      // flies apart, so then it simply goes where it is heading.
      const droop = (site.bee?.weight ?? 0)*.13
      if (dt > .05) { site.dip = droop; site.dipping = 0 } else {
        site.dipping += (droop-site.dip)*90*dt-site.dipping*9*dt
        site.dip = clamp(site.dip+site.dipping*dt,-.08,.2)
      }
      site.guest = ease(site.guest,site.bee?.asleep ? 1 : 0,dt/3)
      if (!first && open === site.open && wilt === site.wilt && show === site.show && grow === site.grow && health === site.health && Math.abs(site.dip-dip) < 1e-5 && guest === site.guest) continue
      moved = true
      const o = site.open*site.open*(3-2*site.open)
      site.turn.slerpQuaternions(site.fresh,site.limp,smooth(site.wilt,.2,1)*.8+.35*site.wilt*site.open+site.dip)
      holder.setXYZW(i,site.at.x,site.at.y,site.at.z,site.health <= 0 ? 0 : petal*site.size*lerp(.35,1,site.grow))
      turned.setXYZW(i,site.turn.x,site.turn.y,site.turn.z,site.turn.w)
      looks.setXYZW(i,o,site.wilt,site.show,site.tone)
      traits.setXYZW(i,site.guest,site.worn,0,0)
    }
    for (let i = loose.length-1; i >= 0; i--) {
      const rag = loose[i]
      carry(rag,dt,time)
      // Curls up where it lies, and fades into the ground in a day or so.
      if (rag.state !== 'fall' && !rag.petal) { rag.open = Math.max(0,rag.open-dt/22); rag.wilt = Math.min(1,rag.wilt+dt/34) }
      const fade = rag.going || rag.petal && rag.age > 70 ? 1 : smooth(clock-rag.born,20,44)
      if (rag.fade < fade) rag.fade = Math.min(fade,rag.fade+dt/(rag.scorched ? 2.5 : 9))
      if (rag.fade >= 1) { loose.splice(i,1); moved = true }
    }
    fallen.length = 0
    for (let i = 0; i < loose.length; i++) {
      const rag = loose[i], k = sites.length+i
      if (rag.state === 'lie' && !rag.petal && !rag.going) fallen.push(rag)
      holder.setXYZW(k,rag.at.x,rag.at.y-rag.fade*.13,rag.at.z,rag.size*(1-.55*rag.fade))
      turned.setXYZW(k,rag.turn.x,rag.turn.y,rag.turn.z,rag.turn.w)
      looks.setXYZW(k,rag.open*rag.open*(3-2*rag.open),rag.wilt,rag.show,rag.tone)
      traits.setXYZW(k,0,rag.worn,rag.petal ? 1 : 0,1)
    }
    shape.instanceCount = sites.length+loose.length
    if (moved || loose.length) for (const list of lists) list.needsUpdate = true
    first = false
  }
  tend(0,0)
  // Yesterday's are already on the ground when you arrive.
  for (const site of sites) {
    const dropped = clock-(site.day-3)*24-24-site.stay
    if (dropped < 0 || dropped > 26 || loose.length > 3) continue
    const rag = shed(site,{wilt:1})
    rag.at.addScaledVector(rag.speed,Math.sqrt(Math.max(.1,rag.at.y-ground)/1.6)+.1)
    rag.at.y = height(rag.at.x,rag.at.z)+.055
    Object.assign(rag,{state:'lie',open:0,wilt:1,show:1,born:clock-dropped,fade:smooth(dropped,20,44),turn:rag.rest.clone()})
  }
  first = true
  tend(0,0)

  const bees = bumblebees(world,{at,radius,sites,dawn,dusk})
  // Twig ends that would bear a small bird: ask for `spot`, since they move.
  const perches = ends.map(end => { const p = end.clone().add(at); return {at:p,spot(into) { into.copy(p).add(swayed(p,point)); into.y += .04; return into }} })
  // A butterfly passing by finds one of these as good as any other flower.
  function invite() {
    const site = sites[Math.floor(Math.random()*sites.length)]
    const fly = site.flower.health && !site.bee && world.flock?.flock.find(fly => fly.state === 'fly' && !fly.fear && !fly.guide && !fly.seat && fly.position.distanceTo(site.at) < 9)
    if (fly) fly.flower = site.flower
  }
  let slow = 0, visit = between(10,40), drop = 6
  return {
    at, radius, fallen, tremble, perches, sites, bees, loose, shed,
    get open() { return sites.filter(site => site.open > .7) },
    update(dt, time) {
      uniforms.time.value = time
      if (Math.abs(life.now.hour-hour) > 1e-4) {
        // Earlier than it was means another day has begun.
        if (life.now.hour < hour-.02) day++
        hour = life.now.hour
        clock = day*24+hour
      }
      const d = Math.hypot(robot.at.x-at.x,robot.at.z-at.z)
      bush.visible = d < 60
      flowers.visible = d < 60
      // Wind leans the whole bush; whatever touches it sets it shivering.
      const gust = wind?.at(at) ?? 0, breeze = .035+.03*Math.sin(time*.37)*Math.sin(time*.23+1)
      vx += ((.94*(breeze+gust*.3*(1+.3*Math.sin(time*9)))-lean.x)*42-vx*3.4)*dt
      vz += ((-.34*(breeze+gust*.3)-lean.y)*42-vz*3.4)*dt
      lean.x += vx*dt; lean.y += vz*dt
      lean.z = Math.max(gust*.012,lean.z*Math.exp(-1.7*dt))
      if (lean.z < .0004) lean.z = 0
      // The robot pushes in among the leaves, and they push back.
      const touch = smooth(radius+1.05-d,0,.7)
      press.x = robot.at.x; press.y = robot.at.z
      press.z += (touch*.3-press.z)*(1-Math.exp(-8*dt))
      if (touch > .02 && robot.pace > .4) tremble(robot.at,Math.min(1,robot.pace/5)*touch*dt*5)
      // A gust takes a petal or two off the open ones.
      if (gust > .5 && Math.random() < dt*gust*.5) {
        const site = sites[Math.floor(Math.random()*sites.length)]
        if (site.open > .8) shed(site,{onePetal:true})
      }
      dry = Math.max(0,dry-dt/150)
      dew.value = Math.min(1,sky.dawn.value*1.2)*(1-dry)
      if (dew.value > .4 && (drop -= dt) < 0) { drop = between(3,11); drip(sites[Math.floor(Math.random()*sites.length)]) }
      // Far off, once a second is enough.
      slow += dt
      if (d < 24 || slow > 1) { tend(Math.min(slow,1),time); slow = 0 }
      if ((visit -= dt) < 0) { visit = between(25,70); invite() }
      bees.update(dt,time,hour,gust)
    }
  }
}
