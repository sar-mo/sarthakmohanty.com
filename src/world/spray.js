import { between, smooth } from '../sums.js'

/*
 * What a breaker throws. Where its lip goes over it frays, and flings a few heavy drops up and
 * ahead of it. A while after, some of the air it took down bursts out again behind it.
 * Each drop leaves a ring where it comes down, see `landed` in sea.js.
 */
const reach = 9
export function spraying(sparks, shade) {
  const bursts = []
  let due = 0
  return {
    /* `risen` is how high the water stands so far out, with the waves from a shot on top. */
    update(dt, along, {risen, place, push}) {
      for (due += dt*90; due > 1; due--) {
        const z = along+between(-reach,reach), s = between(.6,4.6), high = risen(s,z)
        // The same height at which the foam starts, see `falling` in strand.js.
        if (high < .17+.2*smooth(1.6,4.4,s)) continue
        const steep = high-risen(s-.35,z)
        if (steep < .1) continue
        const {x,y} = place(s,z), force = Math.min(1.6,high*2.2)
        for (let n = 1+Math.random()*2*force; n > 0; n--) {
          sparks.droplet(x+between(0,.15),y+high,z+between(-.15,.15),
            between(.7,2)*(.6+.5*force),between(.8,2.3)*(.5+.6*force),between(-.5,.5),
            shade(between(1.3,1.7)),1.3,between(.025,.055))
        }
        if (Math.random() < .2) bursts.push({s,z,wait:between(.5,1.5),force})
      }
      for (let i = bursts.length-1; i >= 0; i--) {
        const burst = bursts[i]
        if ((burst.wait -= dt) > 0) continue
        bursts.splice(i,1)
        const {s,z,force} = burst, {x,y} = place(s,z), high = risen(s,z)
        push(x,z,.2,-1.1*force)
        for (let n = 2+Math.random()*4*force; n > 0; n--) {
          sparks.droplet(x+between(-.08,.08),y+high+.03,z+between(-.08,.08),
            between(-.3,.7),between(1,2.2)*(.6+.4*force),between(-.45,.45),
            shade(between(1.3,1.7)),1.2,between(.022,.045))
        }
      }
    }
  }
}
