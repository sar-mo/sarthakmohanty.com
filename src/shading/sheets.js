import { Fn, If, Loop, all, array, float, greaterThan, length, lessThan, mul, vec2, vec3 } from 'three/tsl'
import { columns, rows, waters } from '../world/water.js'
import { kept, map, see } from './read.js'

/* The same as at the end of water.js, in the language that WebGPU can read too. Change both. */
export const rippled = kept(['waves'],slots => {
  const waves = map(slots.waves)
  const levelAt = Fn(([p]) => {
    const sheets = array(waters.map(({x,z,cell}) => vec3(...[x,z,cell].map(v => +v.toFixed(3)))))
    Loop(waters.length,({i}) => {
      const sheet = sheets.element(i).toVar()
      const g = p.sub(sheet.xy).div(vec2(columns,rows).mul(sheet.z)).add(.5).toVar()
      If(all(greaterThan(g,vec2(.01))).and(all(lessThan(g,vec2(.99)))),() => {
        return see(waves,vec2(g.x,g.y.add(float(i)).div(waters.length))).r
      })
    })
    return float(0)
  },{p:'vec2',return:'float'})
  const slopeAt = Fn(([p]) => {
    const slope = vec2(levelAt(p.add(vec2(.045,0))).sub(levelAt(p.sub(vec2(.045,0)))),levelAt(p.add(vec2(0,.045))).sub(levelAt(p.sub(vec2(0,.045))))).div(.09).toVar()
    return slope.div(mul(1.4,length(slope)).add(1))
  },{p:'vec2',return:'vec2'})
  return {levelAt, slopeAt}
})
