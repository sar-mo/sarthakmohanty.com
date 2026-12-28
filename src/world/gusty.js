import { height } from './terrain.js'
import { petalTones } from '../robot/marks.js'

/* Whatever is loose goes with the wind, and flowers bow as the front passes. */
export function gusty({gusts, flowers, sparks, focus}) {
  let loose = 0
  return dt => {
    if (!gusts.blowing) return
    const {direction:way} = gusts
    for (const flower of flowers) {
      const force = gusts.at(flower)
      if (force > .1) flower.nudge(way.x*force*62*dt*(.6+Math.random()*.8),way.z*force*62*dt*(.6+Math.random()*.8))
    }
    for (loose += dt*120; loose > 1; loose--) {
      const at = {x:focus.x+Math.random()*24-12, z:focus.z+Math.random()*24-12}, force = gusts.at(at)
      if (force < .3) continue
      const speed = 5+Math.random()*4
      sparks.petal(at.x,height(at.x,at.z)+.3+Math.random()*1.4,at.z,way.x*speed,.5+Math.random(),way.z*speed,
        petalTones[Math.floor(Math.random()*4)])
    }
  }
}
