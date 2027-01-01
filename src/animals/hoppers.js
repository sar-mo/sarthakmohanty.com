import * as THREE from 'three'
import { between } from '../sums.js'
import { facets } from '../drawing/facets.js'
import { nearing } from '../plants/near.js'
import { bank, height, sand, shade, verge } from '../world/terrain.js'
import { within } from '../plants/plot.js'

/* Grasshoppers. Nobody sees them until his feet come through the grass, and then it is one long
   jump, a flash of wing, and gone again. From above they would be less than a pixel. */
export function hoppers({zoo, robot, sky}) {
  const greens = [['#7f9a3a','#a9b85a','#d8a05a'],['#8a7a48','#b39b62','#c9705a'],['#6d8f3c','#98ad55','#8fa8c9']]
  const pool = Array.from({length:5}, (_, i) => {
    const [back,side,flash] = greens[i%3], shape = facets(), wing = facets()
    shape.paint(back,{vary:.06}).skin([[-.05,.012,.012],[-.02,.03,.026],[.03,.026,.024],[.055,.02,.018]].map(([z,y,r]) => [[-r*.7,y-r*.5,z],[-r,y+r*.3,z],[0,y+r,z],[r,y+r*.3,z],[r*.7,y-r*.5,z]]))
    shape.paint(side,{vary:.05})
    for (const s of [-1,1]) {
      shape.beam([[s*.02,.018,.0],[s*.045,.062,-.045]],[.011,.006],{sides:3}).beam([[s*.045,.062,-.045],[s*.05,.0,-.085]],[.004,.003],{sides:3})
      shape.beam([[s*.01,.03,.052],[s*.03,.055,.1]],[.002,.001],{sides:3})
      wing.paint(flash).tri([0,0,0],[s*.095,.012,-.02],[s*.06,.008,-.085],{both:true})
    }
    const root = new THREE.Group(), body = zoo.part(shape.done()), wings = zoo.part(wing.done())
    wings.position.set(0,.045,.02)
    root.add(body,wings)
    root.scale.setScalar(1.15)
    root.visible = false
    zoo.add(root)
    return {root, wings, at:root.position, from:new THREE.Vector3(), to:new THREE.Vector3(), age:9, long:1, high:1}
  })
  let gone = 0, last = {x:robot.at.x, z:robot.at.z}
  const grassy = (x, z) => verge(x,z) > .2 && sand(x,z) < .1 && shade(x,z) < .3 && bank(x,z) > .5 && within(x,z) < 0
  function jump(one, dx, dz) {
    const ahead = between(1,1.9), aside = between(-.9,.9), x = robot.at.x+dx*ahead-dz*aside, z = robot.at.z+dz*ahead+dx*aside
    if (!grassy(x,z)) return
    // Away from him, and rather to one side.
    const turn = Math.atan2(dx,dz)-Math.sign(aside)*between(.25,1.1), far = between(1.3,2.6)
    const tx = x+Math.sin(turn)*far, tz = z+Math.cos(turn)*far
    if (!grassy(tx,tz)) return
    one.from.set(x,height(x,z)+.16,z)
    one.to.set(tx,height(tx,tz)+.08,tz)
    Object.assign(one,{age:0,long:.42+far*.13,high:between(.45,.8)})
    one.root.rotation.set(0,turn,0,'YXZ')
  }
  return {
    update(dt) {
      const mx = robot.at.x-last.x, mz = robot.at.z-last.z, moved = Math.hypot(mx,mz)
      last = {x:robot.at.x, z:robot.at.z}
      if (nearing.on && moved > .002 && moved < .5 && sky.night.value < .5 && sky.rain.value < .05) {
        gone -= moved
        if (gone < 0) {
          gone = between(3,11)
          const one = pool.find(({age,long}) => age > long+.1)
          if (one) jump(one,mx/moved,mz/moved)
        }
      }
      for (const one of pool) {
        const {root,wings,at,from,to,long,high} = one
        one.age += dt
        root.visible = one.age < long
        if (!root.visible) continue
        const t = one.age/long
        at.lerpVectors(from,to,t)
        at.y += high*4*t*(1-t)
        root.rotation.x = -(.9-1.7*t)
        // Open from the top of it on, whirring.
        const open = THREE.MathUtils.smoothstep(t,.12,.3)*(1-THREE.MathUtils.smoothstep(t,.86,1))
        wings.scale.set(.15+open*(.75+.25*Math.sin(one.age*160)),1,.4+.6*open)
      }
    }
  }
}
