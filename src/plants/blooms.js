import { parted, partedShader } from './parted.js'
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
  return shape.setIndex(index)
}

/* `wide` is how big it grows, `nod` how far it hangs over, and `bud` how many in ten are
   not open yet, and how narrow and tall those are. */
export const poppy = {
  wide:.155, nod:.55, bud:[2,.42,1.5],
  shape:() => joined('poppy',
    petals(4,[[.08,-.18,.1],[.62,.0,.62],[.98,.42,.44]],[[.3,.16,.2],[.92,.82,.8],[1.12,1.1,1.1]]),
    heart(5,.24,-.05,.2,[.09,.07,.12]))
}
export const susan = {
  wide:.17, nod:.42, bud:[1,.55,1.2],
  shape:() => joined('susan',
    petals(8,[[.2,.12,.12],[.68,.1,.2],[1,-.16,0]],[[.72,.5,.4],[1,.98,.95],[1.1,1.08,1]]),
    heart(6,.33,.04,.46,[.24,.13,.16]))
}
export const tulip = {
  wide:.13, nod:.3, bud:[3,.66,1.1],
  shape:() => joined('tulip',
    petals(3,[[.12,-.4,.26],[.72,.12,.6],[.86,1.12,0]],[[.86,.9,.62],[1,1,.96],[1.06,1.04,.98]]),
    petals(3,[[.12,-.4,.26],[.6,.2,.56],[.6,1.0,0]],[[.8,.84,.56],[.93,.92,.84],[.98,.95,.86]],.5),
    heart(3,.24,.1,.5,[.95,.68,.2]))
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

/* Whatever way they face they are lit as if open to the sky, like the grass, for the light
   goes through them. Otherwise they stand there like burnt sticks. `much` is how far. */
export const skyward = (shader, much) => {
  Object.assign(shader.uniforms,parted)
  shader.vertexShader = partedShader+'\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed *= partedAt(instanceMatrix[3].xz,partedWide.y);')
  shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>',
    `#include <normal_fragment_begin>\nnormal = normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,${much.toFixed(2)}));`)
}
