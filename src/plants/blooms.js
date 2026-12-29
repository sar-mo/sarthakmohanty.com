import { parted, partedShader } from './parted.js'
import { near, nearShader } from './near.js'
import { skyShader } from '../world/sky.js'
import * as THREE from 'three'

/*
 * What the meadow's drifts are made of: field poppies, black-eyed Susans and wild tulips.
 * There are well over a thousand of them, so each is as few faces as still tells it apart
 * from the next. They are one unit across, open upward, and are tinted one by one; what is
 * painted here is only how much lighter or darker each part is.
 */
function petals(count, rows, shade, from = 0) {
  const position = [], color = [], index = []
  for (let k = 0; k < count; k++) {
    const a = (k+from)/count*2*Math.PI, first = position.length/3, own = 1-.1*(k%2)-.05*(k%3)
    rows.forEach(([out,up,half],i) => {
      for (const side of half ? [-1,1] : [0]) {
        position.push(Math.sin(a)*out+Math.cos(a)*half*side,up,Math.cos(a)*out-Math.sin(a)*half*side)
        color.push(...shade[i].map(v => v*own))
      }
    })
    // Every row but the last is a pair, and the last may be a point.
    for (let i = 0, at = first; i < rows.length-1; i++, at += 2) {
      index.push(at,at+1,at+2)
      if (rows[i+1][2]) index.push(at+1,at+3,at+2)
    }
  }
  return {position,color,index}
}
/* Petals from close by. `at(u, v, k)` is where a petal is from its foot (v = 0) to its rim, and from
   one edge (u = -1) to the other: how far out, how high, how far aside. `tone` is its colour there. */
function broad(count, across, along, at, tone, from = 0) {
  const position = [], color = [], index = []
  for (let k = 0; k < count; k++) {
    const a = (k+from)/count*2*Math.PI, first = position.length/3, s = Math.sin(a), c = Math.cos(a)
    for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) {
      const u = i/across*2-1, v = j/along, [out,up,side] = at(u,v,k)
      position.push(s*out+c*side,up,c*out-s*side)
      color.push(...tone(u,v,k))
      if (i && j) { const d = first+j*(across+1)+i; index.push(d-across-2,d-across-1,d-1,d-1,d-across-1,d) }
    }
  }
  return {position,color,index}
}
/* Small pegs standing in rings: stamens, or the pips of a cone. Each is [angle, foot, head], the
   ends given as how far out and how high, and has a head of its own colour. */
function pegs(list, thick, stem, head) {
  const position = [], color = [], index = []
  for (const [a,[r0,y0],[r1,y1]] of list) {
    const s = Math.sin(a), c = Math.cos(a), at = position.length/3
    for (const [r,y,w,paint] of [[r0,y0,thick*.4,stem],[r1,y1,thick*.4,stem],[r1,y1-thick,thick,head],[r1,y1+thick,thick*.8,head]]) for (const k of [-1,1]) {
      position.push(s*r+c*w*k,y,c*r-s*w*k); color.push(...paint)
    }
    for (const q of [0,4]) index.push(at+q,at+q+1,at+q+2,at+q+2,at+q+1,at+q+3)
  }
  return {position,color,index}
}
/* The middle of it: a cone with a flat paint of its own. */
function heart(sides, wide, low, high, paint) {
  const position = [0,high,0], color = [...paint.map(v => v*1.5)], index = []
  for (let k = 0; k < sides; k++) {
    const a = k/sides*2*Math.PI
    position.push(Math.sin(a)*wide,low,Math.cos(a)*wide)
    color.push(...paint)
    index.push(0,k+1,(k+1)%sides+1)
  }
  return {position,color,index}
}
// Named, so that whoever wants to sit on one can tell which it is.
function joined(name, ...parts) {
  const position = [], color = [], index = []
  for (const part of parts) {
    const from = position.length/3
    position.push(...part.position); color.push(...part.color); index.push(...part.index.map(i => i+from))
  }
  const shape = new THREE.BufferGeometry()
  shape.name = name
  shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  shape.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  // Whatever is not a petal has a colour of its own, and does not take the flower's.
  shape.setAttribute('plain',new THREE.Float32BufferAttribute(parts.flatMap(part => Array(part.position.length/3).fill(part.plain ? 1 : 0)),1))
  return shape.setIndex(index)
}
const plain = part => ({...part,plain:true}), turns = (n, make) => Array.from({length:n},(_,i) => make(i,i*2.4,Math.sqrt((i+.5)/n)))

/* `wide` is how big it grows, `nod` how far it hangs over, and `bud` how many in ten are
   not open yet, and how narrow and tall those are. */
export const poppy = {
  wide:.155, nod:.55, bud:[2,.42,1.5],
  shape:() => joined('poppy',
    petals(4,[[.08,-.18,.1],[.62,.0,.62],[.98,.42,.44]],[[.3,.16,.2],[.92,.82,.8],[1.12,1.1,1.1]]),
    heart(5,.24,-.05,.2,[.09,.07,.12])),
  // Four of silk, two over two, creased like something that was folded up small.
  fine:() => joined('poppy',
    broad(4,6,5,(u,v,k) => {
      const crease = .035*Math.sin(u*9+k*2)*v+.03*Math.sin(u*17+k)*v*v, half = .1+.68*Math.sin(Math.min(1,v*1.25)*1.35)*(1-.22*v*v)
      return [.06+(.95-.16*u*u+.05*Math.sin(u*8+k*3))*v,-.18+.12*v+.5*v*v*(.8+.2*(k%2))+crease+.14*u*u*v-(k%2 ? .05 : 0),u*half]
    },(u,v,k) => {
      const dark = v < .28, own = (1-.09*(k%2))*(1+.06*Math.cos(u*22))*(.86+.3*v)
      return dark ? [.2,.1,.13] : [own,own*(.86+.12*v),own*(.86+.16*v)]
    }),
    plain(heart(9,.15,-.1,.2,[.27,.36,.16])),
    plain(heart(9,.19,.2,.23,[.13,.17,.09])),
    plain(pegs(turns(34,(i,a,q) => [a,[.1,-.1],[.2+.2*q,.08+.12*(i%3)/2]]),.022,[.16,.08,.12],[.055,.04,.075]))
  )
}
export const susan = {
  wide:.17, nod:.42, bud:[1,.55,1.2],
  shape:() => joined('susan',
    petals(8,[[.2,.12,.12],[.68,.1,.2],[1,-.16,0]],[[.72,.5,.4],[1,.98,.95],[1.1,1.08,1]]),
    heart(6,.33,.04,.46,[.24,.13,.16])),
  fine:() => joined('susan',
    ...[0,.5].map(row => broad(row ? 6 : 8,4,4,(u,v,k) => {
      const luck = Math.sin(k*5.1+row*9), half = .06+.2*Math.sin(Math.min(1,v*1.18+.08)*2.55)
      return [.2+(.8+.08*luck-.07*Math.cos(u*6.28))*v-(row ? .02 : 0),.11+.08*v-(.3+.1*luck)*v*v-(row ? .035 : 0)+.022*Math.cos(u*6.28)*v,u*half]
    },(u,v,k) => { const own = (.95-.08*(k%2)-(row ? .1 : 0))*(1+.06*Math.cos(u*6.28)); return v < .2 ? [.72*own,.42*own,.32*own] : [own*(1+.08*v),own*(.92+.14*v),own*(.9+.1*v)] },row/2)),
    plain(heart(11,.31,.02,.4,[.1,.05,.045])),
    plain(pegs(turns(70,(i,a,q) => [a,[.3*q,.36-.36*q*q],[.33*q,.43-.36*q*q]]),.021,[.13,.06,.05],[.27,.13,.07])),
    plain(pegs(turns(22,(i,a) => [a,[.3,.06],[.345,.12+.03*(i%2)]]),.022,[.3,.16,.06],[.72,.44,.1])))
}
export const tulip = {
  wide:.13, nod:.3, bud:[3,.66,1.1],
  shape:() => joined('tulip',
    petals(3,[[.12,-.4,.26],[.72,.12,.6],[.86,1.12,0]],[[.86,.9,.62],[1,1,.96],[1.06,1.04,.98]]),
    petals(3,[[.12,-.4,.26],[.6,.2,.56],[.6,1.0,0]],[[.8,.84,.56],[.93,.92,.84],[.98,.95,.86]],.5),
    heart(3,.24,.1,.5,[.95,.68,.2])),
  // Three inside three, each with a rib and a tip that leans out.
  fine:() => joined('tulip',
    ...[0,.5].map(row => broad(3,6,6,(u,v,k) => {
      const half = (row ? .55 : .6)*Math.pow(Math.sin(Math.min(1,.12+v*.88)*2.75),.75)*(v > .97 ? .12 : 1), round = 1-.3*u*u*Math.sin(v*3.1)
      return [(.12+.56*Math.sin(Math.min(1,v*1.3)*1.57)+(row ? -.04 : .22*v*v*v))*round,-.4+(1.46+.06*Math.sin(k*4))*v-.03*Math.cos(u*3.14)*v,u*half]
    },(u,v,k) => { const rib = Math.abs(u) < .2 ? .92 : 1, own = (row ? .94 : 1)*rib*(1-.05*k); return [own*(.8+.26*v),own*(.86+.2*v),own*(.55+.45*Math.min(1,v*1.8))] },row)),
    plain(heart(6,.08,-.3,.38,[.5,.62,.24])),
    plain(pegs(turns(6,(i) => [i*1.047,[.08,-.3],[.24,.4]]),.045,[.75,.7,.35],[.62,.38,.1])))
}

/* A stalk one unit tall, with two leaves low down on it. */
export function stalk() {
  const position = [], color = [], index = []
  for (let k = 0; k < 3; k++) {
    const a = k/3*2*Math.PI
    for (const [r,y] of [[.022,0],[.015,1]]) { position.push(Math.sin(a)*r,y-.5,Math.cos(a)*r); color.push(1,1,1) }
    const b = (k+1)%3
    index.push(k*2,b*2,k*2+1,b*2,b*2+1,k*2+1)
  }
  for (const [a,up,out,high] of [[.7,.1,.17,.42],[3.6,.24,.14,.58]]) {
    const at = position.length/3, s = Math.sin(a), c = Math.cos(a)
    for (const [r,y,half,tone] of [[0,up,0,.8],[out*.55,high,.035,1],[out*.55,high,-.035,.9],[out,high+.1,0,1.2]]) {
      position.push(s*r+c*half,y-.5,c*r-s*half)
      color.push(tone,tone,tone)
    }
    index.push(at,at+1,at+2,at+2,at+1,at+3)
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  shape.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  shape.setAttribute('normal',new THREE.Float32BufferAttribute(position.map((_,i) => i%3 === 1 ? 1 : 0),3))
  return shape.setIndex(index)
}

/* The same stalk from close by: round, with leaves that have a rib. */
export function fineStalk() {
  const part = {position:[],color:[],index:[]}, {position,color,index} = part, sides = 6, rows = 5
  for (let j = 0; j <= rows; j++) for (let k = 0; k < sides; k++) {
    const a = k/sides*2*Math.PI, r = .02-.007*j/rows, own = k%2 ? .86 : 1.08
    position.push(Math.sin(a)*r,j/rows-.5,Math.cos(a)*r); color.push(own,own,own)
    if (j) { const d = j*sides+k, e = j*sides+(k+1)%sides; index.push(d-sides,e-sides,d,e-sides,e,d) }
  }
  for (const [a,up,out,high] of [[.7,.06,.2,.36],[3.6,.2,.17,.34],[5.4,.02,.2,.24],[2.2,.36,.12,.26]]) {
    const at = position.length/3, s = Math.sin(a), c = Math.cos(a), n = 6
    for (let j = 0; j <= n; j++) for (const k of [-1,0,1]) {
      const t = j/n, half = .034*Math.sin(Math.PI*Math.min(1,.1+t*.9))*k*(j%2 ? 1.12 : .9), r = out*t, y = up+high*(1.5*t-.62*t*t)+Math.abs(k)*.012, own = k ? .82+.3*t+.1*k : 1.2
      position.push(s*r+c*half,y-.5,c*r-s*half); color.push(own,own,own*.9)
      if (j && k > -1) { const d = at+j*3+k+1; index.push(d-4,d-3,d-1,d-1,d-3,d) }
    }
  }
  const shape = joined('stalk',part)
  shape.setAttribute('normal',new THREE.Float32BufferAttribute(position.map((_,i) => i%3 === 1 ? 1 : 0),3))
  return shape
}

/* Whatever way they face they are lit as if open to the sky, like the grass, for the light
   goes through them. Otherwise they stand there like burnt sticks. `much` is how far.
   `fine` ones take over from the others a pixel at a time, close to his eye. */
export const skyward = (shader, much, sky, fine = false) => {
  Object.assign(shader.uniforms,sky,parted,near)
  shader.vertexShader = `varying float tier, lit;\n${fine ? 'attribute float plain;\n' : ''}${skyShader}\n${partedShader}\n${nearShader}\n`+shader.vertexShader
    .replace('#include <color_vertex>',fine ? '#include <color_vertex>\nvColor.rgb = mix(vColor.rgb,color,plain);' : '#include <color_vertex>')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed *= partedAt(instanceMatrix[3].xz,partedWide.y);')
    .replace('#include <project_vertex>',`
      vec4 mvPosition = instanceMatrix*vec4(transformed,1.);
      tier = 0.; lit = 0.;
      if (lensTo.z > .5) {
        vec3 root = instanceMatrix[3].xyz;
        tier = closeTo(root,4.,5.4);
        lit = against(root)*shadowAt(root+toSun*.2);
        mvPosition.xyz += aside(root.xz,mvPosition.xyz);
      }
      mvPosition = modelViewMatrix*mvPosition;
      gl_Position = projectionMatrix*mvPosition;`)
  shader.fragmentShader = `varying float tier, lit;\nuniform vec3 direct;\n`+shader.fragmentShader.replace('#include <normal_fragment_begin>',
    `#include <normal_fragment_begin>\nnormal = normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,${much.toFixed(2)}));`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      if (tier ${fine ? '<=' : '>'} fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard;`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb*direct*lit*.75;')
}
