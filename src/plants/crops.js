import * as THREE from 'three'
import { facets } from '../drawing/facets.js'

const {sin, cos, PI, hypot, min, max, abs, exp} = Math
export const smooth = (a, b, x) => { x = max(0,min(1,(x-a)/(b-a))); return x*x*(3-2*x) }
// Out from the middle of a plant, up, and across, for one direction.
export const spoke = angle => { const c = cos(angle), s = sin(angle); return (r, y, w = 0) => [c*r-s*w,y,s*r+c*w] }
export const soot = new THREE.Color('#1c1719')
// Seconds an eaten plant sulks, and then takes to be whole again.
const sulk = 45, mend = 260

/*
 * The vegetables. Each is a few layers, from the seedling to the outermost
 * leaves, and every layer shows for its own share of the plant's life. Eating
 * takes them off from the outside, and they come back in the order they grew.
 */
export function vegetables({zoo, sparks, sky}, dice) {
  const between = (a, b) => a+(b-a)*dice()
  const shape = () => facets(dice)

  // What each is like from close by, by what it is like otherwise. Made when somebody first gets there.
  const finer = new Map(), nodes = []
  const mix = (a, b, t) => '#'+new THREE.Color(a).lerp(new THREE.Color(b),max(0,min(1,t))).getHexString()
  const curve = (points, t) => {
    const i = min(points.length-2,Math.floor(t)), u = t-i, [a,b,c,d] = [points[max(0,i-1)],points[i],points[i+1],points[min(points.length-1,i+2)]]
    return b.map((_,k) => b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k]))))
  }
  /* The same leaves with a round to them: a rib, veins that branch from it, blisters between them
     and a crumpled edge. `lines` run across each leaf, one behind the other from its foot. */
  const across = [0,.4,.85,1.3,1.68,1.9,2.1,2.32,2.7,3.15,3.6,4]
  const veined = (leaves, [rib,mid,edge], crumple) => {
    const made = facets(() => .5).paint('#ffffff')
    for (const lines of leaves) {
      const long = lines.length-1, steps = long*3, wide = lines[0].length-1
      const spot = (i, k) => {
        const u = across[k]/4*wide, t = i/3, out = abs(across[k]-2)/2, p = curve(lines.map(line => curve(line,u)),t)
        p[1] += sin(t*7.3+across[k]*4.1)*.009*(1-out)*min(1,t)+crumple*out**3*sin(t*8.7+across[k]*3.3)*min(1,t)-(k === 5 || k === 6 ? .008 : 0)
        return p
      }
      const tone = (i, k) => {
        const out = abs(across[k]-2)/2, t = i/steps
        if (out < .06) return mix(rib,mid,t*.55)
        // Every other row is where a vein runs out to the edge, a little ahead of the rib.
        const vein = (i+(out > .55 ? 1 : 0))%2 ? 0 : .42*(1-out*.7)
        return mix(mix(mid,edge,out**2*.8+t**3*.7),rib,vein)
      }
      const grid = Array.from({length:steps+1}, (_,i) => across.map((_,k) => spot(i,k)))
      for (let i = 0; i < steps; i++) for (let k = 0; k+1 < across.length; k++)
        made.quad(grid[i][k],grid[i+1][k],grid[i+1][k+1],grid[i][k+1],{both:true,colors:[tone(i,k),tone(i+1,k),tone(i+1,k+1),tone(i,k+1)]})
    }
    return made.done()
  }

  /* A leaf with a pale rib, hollowed like a hand; `both` if it lies open and
     the underside of its tip shows. Rows are [out, up, half width, how far the
     edges rise, how far they lean back in]. */
  const cupped = (made, angle, rows, [rib,mid,edge], both) => {
    const at = spoke(angle), wave = dice()*6
    const lines = rows.map(([r,y,w,lift,back = 0],i) => {
      const e = k => i && i < rows.length-1 ? .018*sin(wave+i*2.3+k*2) : 0
      return [at(r-back+e(0),y+lift+e(1),-w),at(r-back*.3,y+lift*.25,-w*.5),at(r,y,0),at(r-back*.3,y+lift*.25,w*.5),at(r-back+e(2),y+lift+e(3),w)]
    })
    const tone = (i,k) => k === 2 ? rib : k%4 ? i === rows.length-1 ? edge : mid : edge
    for (let i = 0; i+1 < lines.length; i++) for (let k = 0; k < 4; k++)
      made.quad(lines[i][k],lines[i+1][k],lines[i+1][k+1],lines[i][k+1],{both:both && i > 1,from:both ? i > 1 ? undefined : at(.2,-1) : at(-.1,.12),colors:[tone(i,k),tone(i+1,k),tone(i+1,k+1),tone(i,k+1)]})
    return lines
  }
  const blue = ['#d3dfbf','#84a98f','#a6c4a6'], cool = ['#d8e2ba','#92b88e','#b2cfa2']
  const skirt = first => {
    const made = shape().paint('#ffffff',{vary:.06}), leaves = []
    for (let i = 0; i < 3; i++) leaves.push(cupped(made,(first+i*2)/6*2*PI+between(-.14,.14),
      [[.05,.02,.045,.01],[.19,between(.05,.09),.19,.1,.03],[.33,between(.14,.19),.2,.09,.05],[.43,between(.11,.17),.1,-.01,.03]],blue,true))
    const plain = made.done()
    finer.set(plain,() => veined(leaves,blue,.022))
    return plain
  }
  const loose = shape().paint('#ffffff',{vary:.05}), wrapped = []
  for (let i = 0; i < 4; i++) wrapped.push(cupped(loose,i/4*2*PI+.5,[[.06,.03,.07,.01],[.19,.15,.18,.05,.05],[.215,.3,.13,.03,.05],[.275,.335,.05,0]],cool,true))
  const wrap = loose.done()
  finer.set(wrap,() => veined(wrapped,cool,.014))
  const heart = shape().paint('#bfd3a6',{vary:.07}).turned([[.09,.05],[.17,.15],[.155,.27],[.06,.35]],7,{wave:(k,i) => 1+.08*sin(k*2.4+i),caps:[false,true]}).done()

  const frill = (amount, reach, tall, [low,mid,edge]) => {
    const made = shape().paint('#ffffff',{vary:.08}), leaves = []
    for (let i = 0; i < amount; i++) {
      const at = spoke((i+between(-.15,.15))/amount*2*PI), w = reach*between(.5,.62), h = tall*between(.85,1.15), both = true
      const root = at(.02,.02), waist = [at(reach*.5,h*.6,-w*.72),at(reach*.58,h*.45),at(reach*.5,h*.6,w*.72)]
      const rim = [-1,-.62,-.25,.1,.45,.75,1].map((s,k) => at(reach*(1.02-.34*s*s),h*(k%2 ? 1.08 : .86)*(1-.12*s*s),w*s*1.12))
      made.tri(root,waist[0],waist[1],{both,colors:[low,mid,low]}).tri(root,waist[1],waist[2],{both,colors:[low,low,mid]})
      leaves.push([[-1,-.5,0,.5,1].map(s => at(.02,.02,.03*s)),[-1,-.5,0,.5,1].map(s => at(reach*(.55-.05*s*s),h*(.45+.15*s*s),w*.72*s)),[0,1,3,5,6].map(k => rim[k])])
      for (let k = 0; k < 6; k++) made.tri(waist[k < 2 ? 0 : k < 4 ? 1 : 2],rim[k],rim[k+1],{both,colors:[mid,edge,edge]})
      made.tri(waist[0],rim[2],waist[1],{both,colors:[mid,edge,low]}).tri(waist[1],rim[4],waist[2],{both,colors:[low,edge,mid]})
    }
    const plain = made.done()
    finer.set(plain,() => veined(leaves,[mix(low,'#ffffff',.25),mid,edge],reach*.16))
    return plain
  }

  // Carrot leaves are cut so fine that each is a feather.
  const feather = shape()
  for (let i = 0; i < 6; i++) {
    const at = spoke(i/6*2*PI+between(-.3,.3)), reach = between(.13,.26), tall = between(.36,.5)
    const spine = (t, w = 0, on = 0) => at(reach*t*t+on,tall*(t-.2*t*t)*1.2,w)
    feather.paint(['#5f8f3a','#76a544','#4f8138'][i%3],{vary:.12})
    for (const [t,w] of [[.34,.06],[.54,.1],[.76,.075]]) for (const side of [-1,1]) feather.tri(spine(t-.13),spine(t+.08),spine(t+.1,w*side,.03),{both:true})
    feather.tri(spine(.8,-.028),spine(.8,.028),spine(1.06),{both:true}).tri(at(0,0,-.012),at(0,0,.012),spine(.6),{both:true})
  }
  const root = shape().paint('#dc7c3c',{vary:.06}).turned([[.012,-.3],[.06,-.06],[.068,.035],[.025,.07]],6,{caps:[false,true]}).done()

  // Two seed leaves on a thread.
  const seedling = shape().paint('#a9cc6b',{vary:.05})
  for (const angle of [.4,3.4]) { const at = spoke(angle); seedling.tri(at(0,.05),at(.08,.1,-.045),at(.13,.09),{both:true}).tri(at(0,.05),at(.13,.09),at(.08,.1,.045),{both:true}) }
  seedling.paint('#c5d79a').tri([-.012,0,0],[.012,0,0],[0,.06,0],{both:true})
  const seed = [seedling.done(),0,.07,.26]

  // One left too long sends up a stalk of small yellow flowers.
  const stalk = shape().paint('#93a86a').beam([[0,.2,0],[.02,.6,.01],[-.02,1,.03]],[.024,.02,.01],{sides:3,caps:[false,false]})
  for (let i = 0; i < 9; i++) {
    const t = .5+.5*i/8, at = spoke(i*2.4), r = .17*(1.25-t), y = t+.06, m = at(r,y), s = .05
    stalk.paint('#93a86a').tri([0,t-.06,0],[.02,t-.04,.01],m,{both:true}).paint('#e9cb62',{vary:.1})
    const ring = [0,1,2,3].map(k => at(r+cos(k*PI/2)*s,y+.01,sin(k*PI/2)*s))
    ring.forEach((p,k) => stalk.tri(p,ring[(k+1)%4],at(r,y+.055),{from:m}).tri(p,ring[(k+1)%4],at(r,y-.03),{from:m}))
  }
  const flowering = [stalk.done(),.1,.4]

  // What the night leaves standing in the hollows of a cabbage.
  const drops = shape().paint('#ffffff')
  for (const [angle,r,y,s] of [[.2,.31,.2,.042],[1.35,.24,.15,.03],[2.3,.33,.2,.046],[3.6,.29,.18,.034],[4.4,.34,.2,.04],[5.5,.22,.33,.028]]) {
    const at = spoke(angle), ring = [0,1,2,3].map(k => at(r+cos(k*PI/2)*s,y,sin(k*PI/2)*s))
    ring.forEach((p,k) => drops.tri(p,ring[(k+1)%4],at(r,y+s),{from:at(r,y-.1)}))
  }
  const beads = drops.done()

  // [geometry, starts to show, whole, gone again], by how much plant is left.
  const kinds = {
    cabbage:[seed,[heart,.12,.3],[wrap,.22,.52],[skirt(1),.42,.76],[skirt(0),.68,1]],
    lettuce:[seed,[frill(4,.17,.27,['#e2e8b0','#c3d57c','#b3cc68']),.1,.55],[frill(5,.3,.15,['#d5dfa0','#a9c45f','#9dbd55']),.48,1]],
    carrot:[seed,[root,.05,.25],[feather.done(),.16,1]]
  }
  const water = new THREE.Color('#dceeff'), low = new THREE.Color('#ffd27a'), tone = new THREE.Color()

  return {
    closer(on) {
      for (const [plain,make] of finer) if (typeof make === 'function') finer.set(plain,make())
      for (const [node,plain] of nodes) if (finer.has(plain)) node.shape(on ? finer.get(plain) : plain)
    },
    carrot:{root, tops:kinds.carrot[2][0]},
    /* Plant one. `most` is as big as it will get this year. */
    sow(kind, at, {size = 1, tint = '#ffffff', left = 1, most = 1, bolted = false} = {}) {
      const group = new THREE.Group()
      group.position.copy(at)
      group.rotation.set(between(-.08,.08),dice()*2*PI,between(-.08,.08),'YXZ')
      group.scale.setScalar(size)
      const own = new THREE.Color(tint), parts = []
      for (const [geometry,from,to,out = 9] of bolted ? [...kinds[kind],flowering] : kinds[kind]) {
        const node = zoo.part(geometry,own)
        nodes.push([node,geometry])
        group.add(node)
        parts.push({node,from,to,out,full:geometry === flowering[0] ? .9 : 1})
      }
      const wet = kind === 'cabbage' && most > .8 ? zoo.part(beads) : null
      if (wet) { wet.visible = false; group.add(wet) }
      zoo.add(group)
      const tilt = group.rotation.clone(), turnC = cos(tilt.y), turnS = sin(tilt.y), luck = dice()*20
      let shown = -1, wait = 0, lean = 0, way = 0, speed = 0, lx = 0, lz = 0, black = 0, leaving = 0, glow = -1, dew = 0, wiped = false
      const shed = () => {
        if (dew > .25 && sparks) for (let i = 0; i < 5; i++) {
          const a = Math.random()*2*PI, r = .25*size
          sparks.droplet(at.x+cos(a)*r,at.y+.24*size,at.z+sin(a)*r,cos(a)*.7,.9+.5*Math.random(),sin(a)*.7,water,.6,.035)
        }
        dew = 0
        wiped = true
      }
      const crop = {
        at, kind, size, left:min(left,most),
        get dew() { return dew },
        /* Take a bite. Says how much there was to take. */
        nibble(amount = .1) {
          const got = min(amount,crop.left)
          crop.left -= got
          wait = sulk
          speed += 1.4
          way = Math.random()*2*PI
          shed()
          return got
        },
        /* Tug it right out of the ground. false if there is too little to hold. */
        get pulling() { return leaving > 0 },
        pull() {
          if (leaving || crop.left < .3) return false
          leaving = .001
          shed()
          return true
        },
        /* Something heavy pushes against it. */
        press(x, z) {
          lx += x; lz += z
          if (hypot(lx,lz) > .2) shed()
        },
        /* The slow things: a few times a second is plenty. */
        grow(dt, burnt) {
          if (wait > 0) wait -= dt
          else if (!leaving && crop.left < most) crop.left = min(most,crop.left+dt/mend)
          // Dew gathers once a morning.
          const dawn = sky.dawn.value
          if (dawn < .1) wiped = false
          if (wet) {
            dew += ((wiped || burnt ? 0 : dawn)-dew)*(dawn > .1 ? 1 : .2)
            wet.visible = dew > .2 && shown > .75
            wet.scale.setScalar(.6+.4*dew)
          }
          // The low sun shines through thin leaves, and through these the most.
          const through = sky.dusk.value*(kind === 'lettuce' ? 1 : .22), next = through+burnt*9+dew*.1
          if (abs(next-glow) < .004) return
          glow = next
          tone.copy(own).lerp(low,through*.3).multiplyScalar(1+.75*through)
          if (dew > .02) tone.lerp(water,.3*dew)
          tone.lerp(soot,min(1,burnt*1.3))
          for (const {node} of parts) node.tint(tone)
          black = burnt
        },
        update(dt, time, gust) {
          let rise = 0
          if (leaving) {
            // It holds, gives a little, then comes away all at once.
            leaving += dt
            rise = .05*smooth(.1,.4,leaving)+.3*smooth(.55,.75,leaving)
            lean = .15*sin(leaving*27)*(1-smooth(.4,.7,leaving))
            if (leaving > .85) { crop.left = shown = leaving = rise = lean = 0; wait = sulk; for (const {node} of parts) node.visible = false }
          }
          // Fire takes it down to a black stump, and it comes back the same way.
          const goal = crop.left*(1-.85*black)
          if (abs(goal-shown) > .002) {
            shown = shown < 0 ? goal : shown+(goal-shown)*(1-exp(-7*dt))
            for (const {node,from,to,out,full} of parts) {
              const s = smooth(from,to,shown)*(1-smooth(out-.1,out,shown))
              node.visible = s > .02
              if (node.visible) node.scale.setScalar(full*(.3+.7*s)*min(1,s*5))
            }
          }
          speed += (-90*lean-7*speed)*dt
          lean += speed*dt
          const breeze = (kind === 'carrot' ? .055 : .012)*(sin(time*2.1+luck)+.5*sin(time*3.7+luck*2))+gust*(.2+.05*sin(time*16+luck))
          // Leaning is worked out in the world, then told to the plant its own way round.
          const push = hypot(lx,lz), k = push > 1 ? .45/push : .45
          const wx = breeze*.94+lx*k+cos(way)*lean, wz = -breeze*.34+lz*k+sin(way)*lean
          group.rotation.x = tilt.x+wx*turnS+wz*turnC
          group.rotation.z = tilt.z-wx*turnC+wz*turnS
          group.scale.y = size*(1-.35*min(1,push))
          group.position.y = at.y+rise
          const ease = exp(-1.4*dt)
          lx *= ease; lz *= ease
        }
      }
      return crop
    }
  }
}
