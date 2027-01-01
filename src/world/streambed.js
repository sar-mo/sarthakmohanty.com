import * as THREE from 'three'
import { diceOf } from '../random.js'
import { along, bank, breadth, falls, heading, height, level, run, surface } from './terrain.js'

/*
 * What lies in the stream: pebbles on the bottom, thick where it runs quick and thin
 * where it is slow, a few stones that stand clear of it, and the rocks it drops over.
 */
const tones = ['#b0a798','#938f8c','#7d7b82','#b9a888','#8a7f73']

/* A spot by how far along the stream it is, and how far off to the side of its middle. */
export function off(x, side) {
  const h = heading(x), l = Math.hypot(1,h)
  return {x:x-h/l*side,z:run(x)+side/l}
}

export function streambed() {
  const dice = diceOf(7219)
  const small = [], rocks = []
  const lay = (x, side, r, sunk = .2, flat = .62) => {
    const at = off(x,side)
    small.push({...at,r,flat,y:height(at.x,at.z)+r*flat*(1-sunk*2),color:tones[Math.floor(dice()*tones.length)]})
  }
  // Pebbles gather in bars, first against one bank and then the other.
  for (let x = -18.6; x < 33.5; x += .075) {
    const bar = .5+.5*Math.sin(x*1.35+.9*Math.sin(x*.47)), pool = Math.exp(-(((x+11)/2.6)**2))
    if (dice() > (.16+.62*bar*bar)*(1-.8*pool) || Math.abs(x) < 2.1 && dice() < .7) continue
    const lean = .55*Math.sin(x*.9+1.3), side = Math.max(-1,Math.min(1,lean+(dice()+dice()-1)*.95))
    lay(x,side*(breadth(x)-.05),.035+.085*dice()**2.2)
  }
  // Upstream of where the ducks swim, some are big enough to part the water.
  for (let x = 3.4; x < 33; x += .5+dice()*1.15) lay(x,(dice()*2-1)*breadth(x)*.72,.11+.1*dice(),.05,.8)
  // Where it runs out over the sand it leaves the heavier ones behind.
  for (let i = 0; i < 26; i++) {
    const x = -15.4-3.6*dice()
    lay(x,(dice() < .5 ? -1 : 1)*breadth(x)*(.45+.75*dice()),.045+.11*dice()**2,.25,.6)
  }

  // Each step is a sill of flat rock, held at either end by a bigger one.
  const rock = (x, side, r, y, flat, tone) => {
    const at = off(x,side)
    rocks.push({...at,r,flat,y:y ?? height(at.x,at.z)+r*flat*.3,color:tones[tone]})
  }
  for (const {x,drop} of falls) {
    const wide = breadth(x), top = level(x+.4)
    for (let i = 0; i < 6; i++) {
      const side = ((i+.5)/6*2-1)*(wide+.1)
      const r = .22+.05*dice()+drop*.08, flat = .7
      // Just under the water, so that it bends over the edge of them.
      rock(x+.36+.05*Math.sin(i*2.3+x),side,r,top-r*flat-.035-.02*dice(),flat,i%2 ? 2 : 1)
    }
    // One of them stands up through the lip and splits the fall.
    rock(x+.3,wide*(drop > .5 ? .3 : -.38),.2,top-.02,.8,0)
    // By the pond the far bank is left clear, for those who have to walk round.
    for (const end of x < 0 ? [1] : [-1,1]) {
      let least = .46
      if (x < 0) least = .26
      else if (end > 0) least = .3
      rock(x+.1,end*(wide+.42),least+.12*dice()+(end > 0 ? .04 : .16)*drop,top-.06-drop*.12,.95,end < 0 ? 1 : 0)
      rock(x-.42-.2*dice(),end*(wide+.36),.24+.1*dice(),undefined,.7,2)
      rock(x+.72+.2*dice(),end*(wide+.4),.2+.1*dice(),undefined,.7,1)
    }
    for (let i = 0; i < 4; i++) rock(x-.32-.3*dice(),(i/3*2-1)*wide*.7,.1+.07*dice(),undefined,.7,i%3)
  }
  return {small,rocks}
}

/* How the water breaks round whatever stands in it, along the stream one way and across
   it the other. */
export const wake = {from:-18, long:52, wide:1.7}
export function wakes(stones) {
  const cell = .0625, columns = Math.round(wake.long/cell), rows = Math.round(wake.wide*2/cell), data = new Uint8Array(columns*rows)
  for (const {x,z,r,top} of stones) {
    if (bank(x,z) > r || top < surface(x,z)+.005) continue
    const h = heading(x), way = along(x,z), side = (z-run(way))*Math.hypot(1,h)/(1+h*h)
    const i0 = (way-wake.from)/cell, j0 = (side+wake.wide)/cell, reach = Math.ceil((r+.5)/cell)
    const left = Math.max(0,Math.floor(i0-reach)), right = Math.min(columns-1,i0+reach)
    const first = Math.max(0,Math.floor(j0-reach)), last = Math.min(rows-1,j0+reach)
    for (let j = first; j <= last; j++) for (let i = left; i <= right; i++) {
      // Longer behind it than in front.
      const dx = (i+.5-i0)*cell*Math.hypot(1,h), dz = (j+.5-j0)*cell, lee = THREE.MathUtils.smoothstep(-dx,-.25,r+.25)
      const near = 1-THREE.MathUtils.smoothstep(Math.hypot(dx,dz)-r,0,.09+.24*lee)
      const k = j*columns+i
      data[k] = Math.max(data[k],255*near*(.35+.65*lee))
    }
  }
  const map = new THREE.DataTexture(data,columns,rows,THREE.RedFormat)
  map.minFilter = map.magFilter = THREE.LinearFilter
  map.needsUpdate = true
  return map
}
