import { Fn, all, bool, float, greaterThan, lessThan, vec2, vec3, vec4 } from 'three/tsl'
import * as runoff from '../world/runoff.js'
import { strip } from '../world/shore.js'
import { size } from '../world/trail.js'
import { offshore } from './land.js'
import { kept, map, see } from './read.js'

/* Whatever leaves a mark on the ground: the trail, the runoff, and the strip of beach that sea.js keeps. */
const onTrail = p => p.div(size).add(.5)
export const trails = kept(['trailMap'],slots => {
  const trailMap = map(slots.trailMap)
  const shakenAt = Fn(([p]) => {
    return see(trailMap,onTrail(p)).a
  },{p: 'vec2',return: 'float'})
  // xy: which way it lies, z: how flat.
  const trailAt = Fn(([p]) => {
    const t = see(trailMap,onTrail(p)).rgb.toVar()
    return vec3(t.xy.mul(2).sub(1).mul(t.z),t.z)
  },{p: 'vec2',return: 'vec3'})
  return {trailMap, shakenAt, trailAt}
})
export const worn = kept(['wearMap'],slots => {
  const wearMap = map(slots.wearMap)
  const wornAt = Fn(([p]) => {
    return see(wearMap,onTrail(p)).r
  },{p: 'vec2',return: 'float'})
  return {wearMap, wornAt}
})
export const running = kept(['runoffMap'],slots => {
  const runoffMap = map(slots.runoffMap)
  // x: how deep in a hollow, y: how much runs past, zw: which way.
  const runoffAt = Fn(([p]) => {
    const r = see(runoffMap,p.sub(vec2(runoff.west,runoff.north)).div(vec2(runoff.wide,runoff.long))).toVar()
    return vec4(r.xy,r.zw.mul(2).sub(1))
  },{p: 'vec2',return: 'vec4'})
  return {runoffMap, runoffAt}
})
export const onStrip = Fn(([p]) => {
  return vec2(offshore(p).sub(strip.from).div(strip.to-strip.from),p.y.div(strip.along*2).add(.5))
},{p: 'vec2',return: 'vec2'})
export const inStrip = Fn(([q]) => {
  return all(greaterThan(q,vec2(.002))).and(all(lessThan(q,vec2(.998))))
},{q: 'vec2',return: 'bool'})
