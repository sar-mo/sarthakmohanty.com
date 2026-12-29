import { tide, waterline } from '../terrain.js'
import { crests } from '../shore.js'

/* What a breaker throws: a few heavy drops along the stretch where it is going over. */
const between = (a,b) => a+Math.random()*(b-a)
export function spray({sparks, sky}) {
  return (dt, from, to, time) => {
    for (let n = (to-from)*dt*9; n > 0; n--) {
      if (Math.random() > n) break
      const z = between(from,to)
      crests(z,time,(s,strong) => {
        if (s > 2.9 || s < .7 || Math.random() > strong*1.3-.35) return
        const tone = sky.direct.value.clone().multiplyScalar(.5).add(sky.ambient.value).multiplyScalar(between(.8,1.1))
        for (let i = 0; i < 3; i++) sparks.droplet(waterline(z)-s+between(-.1,.15),tide+.3+.2*strong,z+between(-.2,.2),between(.3,1.7),between(.9,2.4)*(.5+.7*strong),between(-.5,.5),tone,.9,between(.022,.05))
      })
    }
  }
}
