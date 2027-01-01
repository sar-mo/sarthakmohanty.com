import * as THREE from 'three'
import { between } from '../sums.js'

/*
 * What water does when something goes into it. No two are alike: it leaves in tongues,
 * more of them or fewer, thrown the way the foot was going. Shallow water goes out flat
 * and thin. Where it is deep a ring stands up, and then the hole closes and a jet
 * jumps out of the middle.
 */
const {lerp, smoothstep, clamp} = THREE.MathUtils

export function splashing(sparks, shade) {
  const jets = []
  return {
    /* `depth` in metres, `force` from 0 to 1, and which way and how fast it came. */
    at(x, y, z, {force, depth, dx, dz}) {
      const shallow = 1-smoothstep(depth,.04,.24), tongues = 2+Math.floor(Math.random()*5), turn = between(0,6.3), wild = between(.75,1.3)
      const count = Math.round((3+62*force*force)*lerp(1,.75,shallow)*wild)
      const pace = Math.hypot(dx,dz) || 1, lean = Math.min(1.6,pace*.28)*Math.min(1,force*1.5)
      for (let i = 0; i < count; i++) {
        const a = Math.random()*6.283, tongue = .5+.5*Math.cos(a*tongues+turn), k = Math.sqrt(Math.random())
        const out = lerp(.3+force,.4+2.2*force,shallow)*(.4+.6*k)*(.45+.75*tongue)*wild
        const up = lerp(.6+3.2*force,.4+1.5*force,shallow)*(.35+.65*k)*(.4+.75*tongue)*between(.85,1.2)
        const rim = .1+.09*force
        const size = lerp(.045+.075*Math.random()**2,.03+.045*Math.random()**2,shallow)*(.6+.75*force)*(1.15-.5*k)
        sparks.droplet(x+Math.cos(a)*rim,y,z+Math.sin(a)*rim,
          Math.cos(a)*out+dx/pace*lean*between(.3,1.1),up,Math.sin(a)*out+dz/pace*lean*between(.3,1.1),
          shade(between(.95,1.6)),1.3,size)
      }
      if (force > .55) for (let i = 0; i < 2; i++) sparks.steam(x+between(-.2,.2),y+between(.05,.25),z+between(-.2,.2),shade(1.15),between(.1,.2))
      if (depth > .13 && force > .5) jets.push({x:x+dx/pace*.08,y,z:z+dz/pace*.08,wait:between(.1,.17),force:force*wild})
    },
    /* A handful of it, up and out all round. */
    burst(x, y, z, amount, out, up) {
      for (let i = 0; i < amount; i++) {
        const a = Math.random()*Math.PI*2, pace = out*between(.35,1)
        sparks.droplet(x+Math.cos(a)*.1,y,z+Math.sin(a)*.1,Math.cos(a)*pace,up*between(.4,1),Math.sin(a)*pace,shade(between(.85,1.15)))
      }
    },
    /* A foot coming out again, and what runs off it. */
    drip(x, y, z, much) {
      for (let i = 0; i < much; i++) {
        sparks.droplet(x+between(-.12,.12),y+between(-.05,.1),z+between(-.12,.12),
          between(-.25,.25),between(-.1,.5),between(-.25,.25),
          shade(between(.9,1.3)),.8,between(.025,.045))
      }
    },
    update(dt, push) {
      for (let i = jets.length-1; i >= 0; i--) {
        const jet = jets[i]
        if ((jet.wait -= dt) > 0) continue
        jets.splice(i,1)
        push(jet.x,jet.z,.1,-1.6*jet.force)
        const count = 3+Math.round(7*jet.force)
        for (let n = 0; n < count; n++) {
          const k = n/count
          sparks.droplet(jet.x+between(-.03,.03),jet.y,jet.z+between(-.03,.03),
            between(-.22,.22),(1.4+2.3*jet.force)*(1-.6*k),between(-.22,.22),
            shade(between(1.1,1.6)),1.2,.04+.045*k)
        }
      }
    }
  }
}
// How hard a foot goes in at a walk, or at a run. In a film of water there is little to throw.
export const pressed = (pace, depth) => clamp(.08+pace*.12,0,1)*(.55+.45*smoothstep(depth,.02,.16))
