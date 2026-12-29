import * as THREE from 'three'
import { bank, height, pools, path, run, sand, verge, wet } from '../world/terrain.js'
import { rows } from '../plants/plot.js'
import { skin } from './finch.js'

/*
 * Earthworms. They come up where the soil is bare and damp, mostly at dawn and
 * dusk and in the wet, and go down again when the ground shakes. A slow patter
 * of feet brings them up instead: it sounds like rain.
 */
const links = 13
const long = .41
const thick = .033
const between = (a, b) => a+Math.random()*(b-a)
const clamp = THREE.MathUtils.clamp
const Z = new THREE.Vector3(0,0,1)

export function worms({zoo, life, robot, obstacles, coarse}) {
  const flesh = '#f8bcae', tail = '#e0a89c'
  // Two of its rings to a link, darker along the back and in the creases.
  const ring = skin([[-.56,0,.84,.84],[-.3,0,1,1],[-.02,0,.86,.86],[.24,0,1,1],[.56,0,.84,.84]],7,(x, y, z) => (y > .45 ? '#c9766c' : y < -.4 ? flesh : '#dc9084'))
  // The band every grown one wears, a third of the way down: smooth, pale and a little stout.
  const band = skin([[-.56,0,.98,.98],[-.3,0,1.16,1.16],[.3,0,1.16,1.16],[.56,0,.98,.98]],7,(x, y) => y > .45 ? '#f6cdb4' : '#ffe2cc')
  const end = back => skin([[-.56,0,.84,.84],[0,0,.8,.8],[.5,0,.52,.5],[.8,0,.16,.14],[.84,0,0,0]].map(([z,y,w,h]) => [back ? -z : z,y,w,h]).sort((a,b) => a[0]-b[0]),7,back ? tail : (x,y,z) => z > .5 ? '#b9625a' : '#cf7d72')
  const head = end(false), last = end(true)
  const steps = 64, gap = .03
  const list = Array.from({length:coarse ? 4 : 6}, () => {
    const root = new THREE.Group()
    const nodes = Array.from({length:links}, (_, i) => {
      const node = zoo.part(i === 0 ? head : i === links-1 ? last : i === 3 || i === 4 ? band : ring)
      root.add(node)
      return node
    })
    root.visible = false
    zoo.add(root)
    // The way it has come, as points a fixed distance apart; under the ground too.
    const worm = {kind:'worm', at:new THREE.Vector3(0,-9,-99), hole:new THREE.Vector3(), size:.05, pace:0, state:'under', doing:'under', who:null, free:false,
      root, nodes, way:new Float32Array(steps*3), made:0, head:0, heading:0, wait:between(1,14), age:0, wave:between(0,6), long, shrink:1, tip:new THREE.Vector3(), side:new THREE.Vector3(1,0,0), swing:0,
      get facing() { return worm.heading+Math.PI },
      // Under the ground it is parked a long way off, and at first only its nose is out.
      get shown() { return worm.state === 'out' && worm.age > 1.5 },
      /* For its picture it lies there at full length, in an easy curve. */
      posed() {
        if (worm.state !== 'out' && worm.state !== 'hide') return
        const was = nodes.map(({position,quaternion,scale,visible}) => ({position:position.clone(),quaternion:quaternion.clone(),scale:scale.clone(),visible}))
        const s = Math.sin(worm.heading), c = Math.cos(worm.heading), {x,z} = worm.at
        const at = (i, into) => {
          const back = i/links*long*.94, off = .05*Math.sin(back*13+.5)*Math.min(1,back*9)
          into.set(x-s*back+c*off,0,z-c*back-s*off)
          return into.setY(height(into.x,into.z)+.024)
        }
        const a = new THREE.Vector3(), b = new THREE.Vector3()
        nodes.forEach((node,i) => { lay(worm,i,at(i+1,b),at(i,a),thick*(1+.08*Math.sin(i*1.3))); node.visible = true })
        return () => nodes.forEach((node,i) => { const {position,quaternion,scale,visible} = was[i]; node.position.copy(position); node.quaternion.copy(quaternion); node.scale.copy(scale); node.visible = visible })
      }}
    life.add(worm)
    return worm
  })
  const spot = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3()

  // Bare and damp, with nothing standing on it.
  function good(x, z) {
    if (wet(x,z) < 1.03 || sand(x,z) > .2) return false
    for (const obstacle of obstacles) if (obstacle.gap(x,z)+.8 < .2) return false
    return !list.some(other => other.state !== 'under' && Math.hypot(other.hole.x-x,other.hole.z-z) < .7)
  }
  function find(out) {
    for (let i = 0; i < 12; i++) {
      const pick = Math.random()
      if (pick < .5) {
        const pool = pools[Math.floor(Math.random()*pools.length)], a = between(0,6.3), q = between(1.05,1.4)
        out.set(pool.x+Math.cos(a)*pool.rx*q,0,pool.z+Math.sin(a)*pool.rz*q)
        // Never in the long grass: nobody would see the tug.
        if (verge(out.x,out.z) > -.35) continue
      } else if (pick < .72) {
        const z = between(12.4,14.6)
        out.set(path(z)+between(-.8,.8),0,z)
      } else if (pick < .84) {
        const x = between(-9,14)
        out.set(x,0,run(x)-between(.72,.95))
        if (bank(out.x,out.z) > .09) continue
      } else {
        const row = rows[Math.floor(Math.random()*rows.length)], t = Math.random()
        out.set(row.from.x+(row.to.x-row.from.x)*t,0,row.from.z+(row.to.z-row.from.z)*t+between(-.2,.2))
      }
      if (good(out.x,out.z)) return true
    }
    return false
  }
  const mark = (worm, x, y, z) => {
    // Forget the oldest of the way once it is full.
    if (worm.made === steps) { worm.way.copyWithin(0,3); worm.made--; worm.head -= gap; worm.home -= gap }
    worm.way.set([x,y,z],worm.made++*3)
  }
  function along(worm, s, target) {
    const f = clamp(s/gap,0,worm.made-1.001), i = Math.floor(f), t = f-i, w = worm.way
    return target.set(w[i*3]+(w[i*3+3]-w[i*3])*t,w[i*3+1]+(w[i*3+4]-w[i*3+1])*t,w[i*3+2]+(w[i*3+5]-w[i*3+2])*t)
  }
  function surface(worm, x, z) {
    Object.assign(worm,{state:'out',doing:'crawling',age:0,made:0,heading:between(0,6.3),who:null,shrink:1,stay:between(14,45),long:long*between(.88,1.12),pause:0,dug:0,near:1})
    worm.hole.set(x,height(x,z),z)
    // Up through the soil, bending over as it comes out.
    const c = Math.sin(worm.heading)*gap, s = Math.cos(worm.heading)*gap
    for (let i = 9; i > 0; i--) mark(worm,x-c*.1*i,worm.hole.y-i*gap*.95-.01,z-s*.1*i)
    worm.head = (worm.made-1)*gap
    worm.home = worm.head
    worm.root.position.copy(worm.hole)
  }
  function bury(worm) {
    worm.state = 'under'
    worm.doing = 'under'
    worm.free = worm.root.visible = false
    worm.at.set(0,-9,-99)
    worm.who = null
    const {night, dawn, hour} = life.now
    const keen = Math.max(dawn,life.weather.wet.value,hour > 17 && hour < 21.5 || hour > 4.5 && hour < 9 ? .8 : 0,night*.35)
    worm.wait = between(6,20)+(1-keen)*between(20,110)
  }
  function lengthen(worm) {
    const last = (worm.made-1)*3, w = worm.way
    let x = w[last], y = w[last+1], z = w[last+2]
    if (worm.dug) {
      worm.dug++
      x += Math.sin(worm.heading)*gap*.3; z += Math.cos(worm.heading)*gap*.3; y -= gap*.95
    } else {
      worm.heading += between(-.42,.42)
      for (let i = 0; i < 5; i++) {
        const nx = x+Math.sin(worm.heading)*gap*3, nz = z+Math.cos(worm.heading)*gap*3
        if (wet(nx,nz) > 1.01 && obstacles.every(obstacle => obstacle.gap(nx,nz)+.8 > .1)) break
        worm.heading += 1.1
      }
      x += Math.sin(worm.heading)*gap; z += Math.cos(worm.heading)*gap
      y = height(x,z)+.016
    }
    mark(worm,x,y,z)
  }
  // One link of the body between two places.
  function lay(worm, i, a, b, fat) {
    const node = worm.nodes[i]
    spot.subVectors(b,a)
    const l = spot.length() || .001
    node.position.addVectors(a,b).multiplyScalar(.5).sub(worm.root.position)
    node.quaternion.setFromUnitVectors(Z,spot.divideScalar(l))
    node.scale.set(fat,fat,l)
  }
  let drum = 0, beat = 0, look = 0, wanted = 0
  const was = []

  const api = {
    list,
    /* The closest one that is up and nobody is after. */
    nearest(at, reach) {
      let best = null, far = reach
      for (const worm of list) {
        if (!worm.free || worm.who) continue
        const d = Math.hypot(worm.hole.x-at.x,worm.hole.z-at.z)
        if (d < far) { far = d; best = worm }
      }
      return best
    },
    /* Someone has it by one end and is pulling: `tip` is where that end is. */
    pull(worm, tip) {
      // Out of its hole, it grips the soil with its tail instead.
      worm.state = worm.doing = 'held'; worm.free = false; worm.tip.copy(tip)
    },
    /* It came out, and hangs from there now. */
    lift(worm) { worm.state = worm.doing = 'carried'; worm.swing = 1 },
    /* It slipped free and shoots back down. */
    slip(worm) {
      worm.state = 'recoil'; worm.age = 0
      worm.who = null
    },
    eat(worm) { worm.state = 'eaten'; worm.age = 0 },
    scare(worm) { if (worm.state === 'out') { worm.state = 'hide'; worm.free = false } },
    update(dt) {
      // Feet coming down again and again, not too close, sound like rain.
      robot.feet.forEach((foot, i) => {
        const up = foot.y-height(foot.x,foot.z) > .27
        if (was[i] && !up) beat += .34
        was[i] = up
      })
      beat *= Math.exp(-dt*.35)
      drum = beat > 1.6 ? drum+dt : Math.max(0,drum-dt*.5)
      look -= dt
      const think = look < 0
      if (think) {
        look = .25
        const {night, dawn, hour} = life.now, damp = life.weather.wet.value
        const edge = hour > 16.8 && hour < 21.5 || hour > 4.5 && hour < 9
        wanted = Math.max(damp,dawn,edge ? .9 : 0) > .5 ? list.length : night > .5 ? 3 : 2
        // One comes up where it has been stamping.
        if (drum > 3.5) {
          const worm = list.find(worm => worm.state === 'under')
          const a = between(0,6.3), r = between(2.1,3.4), x = robot.at.x+Math.sin(a)*r, z = robot.at.z+Math.cos(a)*r
          if (worm && verge(x,z) < -.3 && good(x,z)) { surface(worm,x,z); drum = .8 }
        }
      }
      for (const worm of list) {
        if (worm.state === 'under') {
          if (think && (worm.wait -= .25) < 0) {
            worm.wait = between(4,12)
            if (list.filter(worm => worm.state !== 'under').length < wanted && find(from) && Math.hypot(from.x-robot.at.x,from.z-robot.at.z) > 1.8) surface(worm,from.x,from.z)
          }
          continue
        }
        worm.age += dt
        worm.root.visible = true
        const {nodes} = worm
        if (worm.state === 'out' || worm.state === 'hide') {
          if (think && worm.state === 'out') {
            const d = Math.hypot(robot.at.x-worm.at.x,robot.at.z-worm.at.z)
            if (d < 1.25+robot.pace*.28 && robot.pace > .12 || worm.age > worm.stay) worm.state = 'hide'
          }
          const hide = worm.state === 'hide', out = worm.head-worm.home
          // The tail is still in the hole for as long as it can be: that is the
          // quick way home. Further off, it noses down where it is.
          const back = hide && out < worm.long*1.05
          if (hide && !back && !worm.dug) worm.dug = 1
          worm.doing = hide ? 'hiding' : 'crawling'
          worm.wave += dt*(hide ? 11 : 5.5)
          // It goes forward as the wave passes, and rests now and then.
          if (!hide) { worm.pause -= dt; if (worm.pause < -between(3,9)) worm.pause = between(.4,1.3) }
          const push = Math.max(0,Math.sin(worm.wave))
          if (back) worm.head -= dt*(worm.near > .5 ? .55 : .1)
          else if (hide) worm.head += dt*.17
          else if (worm.pause < 0 || out < worm.long*.5) worm.head += dt*(out < worm.long*.9 ? .2 : .075)*push
          while (!back && worm.head > (worm.made-2)*gap) lengthen(worm)
          if (back && worm.head < worm.home-.03 || worm.dug*gap > worm.long+.1) { bury(worm); continue }
          let s = worm.head+.012*push
          along(worm,s,from)
          worm.at.copy(from)
          // Once clear of the burrow, the bird must aim at the moving tail.
          if (!hide && out > worm.long) along(worm,worm.head-worm.long,worm.hole)
          worm.free = worm.state === 'out' && out > .05
          for (let i = 0; i < links; i++) {
            // Where it bunches up it is short and fat, where it reaches, thin.
            const bunch = Math.sin(worm.wave-i*.56), l = worm.long/links*(1-.36*bunch)
            along(worm,s -= l,to)
            lay(worm,i,to,from,thick*(1+.27*bunch))
            nodes[i].visible = from.y > worm.hole.y-.06 || worm.dug > 0
            from.copy(to)
          }
          continue
        }
        for (const node of nodes) node.visible = true
        if (worm.state === 'recoil') {
          // Back down its hole like a rubber band.
          worm.tip.lerp(spot.copy(worm.hole).setY(worm.hole.y-.12),1-Math.exp(-13*dt))
          if (worm.age > .6) { bury(worm); continue }
        }
        if (worm.state === 'held' || worm.state === 'recoil') {
          const reach = from.subVectors(worm.tip,worm.hole).length(), stretch = clamp(reach/worm.long,.25,3), fat = thick*clamp(1/Math.sqrt(stretch),.78,1.2)
          from.copy(worm.tip)
          for (let i = 0; i < links; i++) {
            const t = (i+1)/links
            to.lerpVectors(worm.tip,worm.hole,t)
            // Slack while it is short, a taut quivering line when it is not.
            to.y -= Math.max(0,1.05-stretch)*.05*Math.sin(t*Math.PI)
            to.x += Math.sin(worm.age*34+i)*.003*Math.max(0,stretch-1)
            lay(worm,i,to,from,fat)
            from.copy(to)
          }
          worm.at.copy(worm.tip)
          continue
        }
        // Hanging from a beak by its middle, or on its way down a throat.
        if (worm.state === 'eaten' && worm.age > .5) { bury(worm); worm.wait += 25; continue }
        const left = worm.state === 'eaten' ? 1-worm.age/.5 : 1
        worm.root.position.copy(worm.tip)
        worm.at.copy(worm.tip)
        worm.swing *= Math.exp(-dt*.5)
        const hang = t => {
          const u = (t-.42)*worm.long*left, wag = Math.sin(worm.age*9+t*5)*(.016+.034*worm.swing)*Math.abs(u)*5
          to.copy(worm.tip).addScaledVector(worm.side,Math.sign(u)*Math.min(.068,Math.abs(u))+wag)
          to.y -= Math.max(0,Math.abs(u)-.04)
          return to
        }
        from.copy(hang(0))
        for (let i = 0; i < links; i++) {
          hang((i+1)/links)
          lay(worm,i,to,from,thick*(.4+.6*left))
          from.copy(to)
        }
      }
    }
  }
  return api
}
