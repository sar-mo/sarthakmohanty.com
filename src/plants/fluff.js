import * as THREE from 'three'
import { bank, breadth, surface } from '../world/terrain.js'
import { sprig } from './sprig.js'

/*
 * Down from ripe seed heads. A gust, or somebody brushing past, takes a few
 * flecks; they ride the wind, and those that come down on the stream go with it.
 */
export function fluff(world) {
  const {zoo, wind, coarse} = world
  const s = sprig()
  // Three small vanes, so it catches the light as it turns.
  for (let i = 0; i < 3; i++) {
    const a = i*2.094, c = Math.cos(a), d = Math.sin(a)
    const [p,q,r,t] = [[0,-.045,0],[c*.05,.02,d*.05],[0,.05,0],[-c*.012,.01,-d*.012]].map(v => s.put(v,'#efe3c8'))
    s.face(p,q,r); s.face(p,r,q); s.face(p,r,t)
  }
  const shape = s.done(0)
  const flecks = Array.from({length:coarse ? 12 : 26}, () => {
    const root = zoo.part(shape)
    root.visible = false
    zoo.add(root)
    return {root,at:root.position,vx:0,vy:0,vz:0,age:0,still:0,luck:Math.random()}
  })
  const way = wind?.direction ?? new THREE.Vector3(.94,0,-.34)
  let next = 0
  return {
    /* Let some go from here, thrown a little by whatever shook them loose. */
    loose(from, count = 1, vx = 0, vz = 0) {
      for (let i = 0; i < count; i++) {
        const fleck = flecks[next = (next+1)%flecks.length]
        if (fleck.root.visible) return
        fleck.root.visible = true
        fleck.at.copy(from)
        fleck.at.x += (Math.random()-.5)*.1
        fleck.at.y -= Math.random()*.2
        fleck.vx = vx+(Math.random()-.5)*.5
        fleck.vz = vz+(Math.random()-.5)*.5
        fleck.vy = .3+Math.random()*.5
        fleck.age = fleck.still = 0
        fleck.root.scale.setScalar(.01)
      }
    },
    update(dt, time) {
      for (const fleck of flecks) {
        const {root,at,luck} = fleck
        if (!root.visible) continue
        fleck.age += dt
        const size = (.7+.5*luck)*Math.min(1,fleck.age*5)
        if (!fleck.still) {
          const blow = .45+3.6*(wind?.at(at) ?? 0), t = time*1.7+luck*50, ease = 1-Math.exp(-1.6*dt)
          fleck.vx += (way.x*blow+.35*Math.sin(t+at.z)-fleck.vx)*ease
          fleck.vz += (way.z*blow+.35*Math.cos(t*.8+at.x)-fleck.vz)*ease
          fleck.vy += (-.16+.2*Math.sin(t*.9)+blow*.05-fleck.vy)*ease
          at.x += fleck.vx*dt; at.y += fleck.vy*dt; at.z += fleck.vz*dt
          root.rotation.set(t*.7,t*.9,luck*6)
          root.scale.setScalar(size)
          const floor = surface(at.x,at.z)+(bank(at.x,at.z) < 0 ? .015 : .3)
          if (at.y < floor) { at.y = floor; fleck.still = .001 }
          if (fleck.age > 30) root.visible = false
          continue
        }
        fleck.still += dt
        const afloat = bank(at.x,at.z) < -.05
        if (afloat) {
          // The narrower the stream, the quicker it runs.
          at.x -= .22/breadth(at.x)*dt
          at.y = surface(at.x,at.z)+.015
          root.rotation.y += .3*dt
        }
        const left = 1-(fleck.still-(afloat ? 9 : 2.5))/2
        root.scale.setScalar(size*Math.min(1,Math.max(.001,left)))
        if (left <= 0) root.visible = false
      }
    }
  }
}
