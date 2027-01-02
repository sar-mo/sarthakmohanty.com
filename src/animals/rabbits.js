import * as THREE from 'three'
import { between, wrap } from '../sums.js'
import { nearing } from '../plants/near.js'
import { height, ledgeFoot } from '../world/terrain.js'
import { cobble } from '../plants/boulders.js'
import { roomAt, post } from '../world/solids.js'
import { burrows, inPlot, within } from '../plants/plot.js'
import { anatomy, warren, poses, I } from './rabbitshape.js'

const {sin, cos, hypot, PI} = Math
const {clamp, lerp, smoothstep} = THREE.MathUtils
const away = (a,b) => hypot(a.x-b.x,a.z-b.z)
const down = new THREE.Vector3(0,-1,0), axis = new THREE.Vector3(), slack = new THREE.Vector3(), upright = new THREE.Quaternion()

// One body between two points, the hips and the shoulders. Everything it does is
// where those two go and how fast, so a jump runs through it from end to end.
function model(zoo, i) {
  const shapes = anatomy(i), root = new THREE.Group(), trunk = new THREE.Group()
  root.add(trunk)
  const part = (name,parent = trunk) => {
    const node = zoo.part(shapes[name])
    parent.add(node)
    return node
  }
  const body = part('body'), neck = part('neck')
  const head = part('head'), tail = part('scut'), carrot = part('carrot',head)
  const sides = [-1,1].map(side => {
    const ear = part('earBase',head), tip = part(!i && side < 0 ? 'earTorn' : 'earTip',ear)
    ear.position.set(.034*side,.062,-.018)
    tip.position.y = .113
    return {side,ear,tip,arm:part('arm'),leg:part('haunch'),foot:part('foot',root)}
  })
  const scale = i ? 2.15 : 2.4
  root.scale.setScalar(scale)
  zoo.add(root)
  // Every number of a pose is on a spring, so it arrives with a little weight.
  const p = poses.rest.slice(), v = new Float32Array(p.length)
  let lag = 0, swing = 0, last = 0, rise = 0, squash = 0, press = 0, turned = 0, before = 0
  function show(b,dt,time) {
    const pose = poses[b.pose], w = b.air || b.pose === 'crouch' ? 24 : 13, turns = Math.ceil(dt/.017), h = dt/turns
    // Taking off and landing are felt a moment later in the ears and the belly.
    const speed = dt > 0 ? clamp((b.at.y-last)/dt,-4,4) : 0, jolt = speed-rise
    last = b.at.y; rise = speed
    swing -= jolt*2.4; press += jolt*.5
    for (let n = 0; n < turns; n++) {
      for (let j = 0; j < p.length; j++) { v[j] += ((pose[j]-p[j])*w*w-1.35*w*v[j])*h; p[j] += v[j]*h }
      swing += (-210*lag-13*swing)*h; lag += swing*h
      press += (-420*squash-21*press)*h; squash += press*h
    }
    lag = clamp(lag,-.7,.7); squash = clamp(squash,-.16,.16)
    const beat = time*3.6+i, breath = .003*sin(beat), yaw = b.yaw
    const x = sin(yaw)*.37, z = cos(yaw)*.37
    root.rotation.set(Math.atan2(height(b.at.x-x,b.at.z-z)-height(b.at.x+x,b.at.z+z),.74),yaw,0,'YXZ')
    const thump = b.doing === 'thump' ? smoothstep(b.age,.11,.32)*(1-smoothstep(b.age,.32,.41)) : 0
    /*
     * A jump: the shoulders lift first, the back legs push until they are
     * straight, the body stretches out level, the front paws come down, and the
     * hips swing through and over them.
     */
    const air = b.air, u = b.u, stride = (b.span ?? 0)/scale
    const gather = air ? 0 : 1-smoothstep(b.since,0,.19)
    const push = air ? smoothstep(u,0,.16)*(1-smoothstep(u,.2,.62)) : 0
    const reach = air ? smoothstep(u,.35,.8) : gather
    const long = air ? sin(Math.min(1,u*1.12)*PI) : 0
    const steep = clamp(.55+stride*.9,.6,1.05)
    trunk.rotation.set((-.42*push+.34*reach)*steep,0,p[I.tilt]+b.roll)
    // Landed on the front paws, the rest of it is still arriving.
    trunk.position.z = -.075*reach
    // On the spot it turns with little steps.
    const spun = Math.abs(wrap(yaw-before)); before = yaw
    turned += (Math.min(1,spun/(dt || 1)/6)-turned)*(1-Math.exp(-12*dt))
    trunk.position.y = .15*(1-cos(p[I.tilt]))+squash*.3+(air ? 0 : .016*turned*Math.abs(sin(time*19)))+.026*sin(gather*PI)
    const hy = p[I.hipY]+.02*long, hz = p[I.hipZ]-.026*long+.03*gather, cy = p[I.chestY]+breath+.012*long, cz = p[I.chestZ]+.034*long-.028*gather
    const dy = cy-hy, dz = cz-hz, far = hypot(dy,dz), stretch = clamp(far/.205,.72,1.3), girth = Math.sqrt(1/stretch)
    const lean = -Math.atan2(dy,dz)
    body.position.set(0,(hy+cy)/2,(hz+cz)/2)
    body.rotation.x = lean
    body.scale.set(girth*(1-squash*.7),girth*(1+squash)+breath,stretch)
    neck.position.set(0,cy+.028-.03*sin(lean),cz+.042*cos(lean))
    neck.rotation.x = p[I.neckP]
    head.position.set(0,neck.position.y+.034-.058*sin(p[I.neckP]),neck.position.z+.032+.034*cos(p[I.neckP]))
    // The head stays level while everything behind it rocks.
    const nibble = b.pose === 'graze' || b.pose === 'chew' || b.pose === 'hold'
    head.rotation.set(p[I.headP]-trunk.rotation.x*.8+(nibble ? .05*sin(time*20) : .019*sin(beat)),b.look,.04*sin(beat*.7)+b.look*.12,'YXZ')
    tail.position.set(0,hy+.012-.17*sin(-lean)*.6,hz-.108*cos(lean))
    tail.rotation.x = .45+p[I.tail]*.65+.1*sin(beat)+lag*.4
    carrot.visible = b.food > 0
    if (carrot.visible) {
      carrot.position.set(0,-.034,.122)
      carrot.rotation.set(.44,1.1,.05)
      carrot.scale.setScalar(1.3*Math.sqrt(b.food))
    }
    for (const {side,ear,tip,arm,leg,foot} of sides) {
      // One ear or the other turns to something, then both are still again.
      const turn = smoothstep(sin(time*.83+side*1.9+i),.55,.8)
      const wash = b.pose === 'wash' ? .5-.5*cos(b.age*6) : 0
      ear.rotation.set(-p[I.ear]*.9-head.rotation.x*.5-.12*turn+lag*.8+wash*1.3,-side*(.3+.75*turn),-side*(p[I.spread]+.05),'ZXY')
      tip.rotation.x = -.07+lag*1.1+.7*wash
      const front = p[I.fore], back = p[I.hind]
      // The paws: tucked up on the way over, then held out for the ground.
      const tuck = air ? sin(smoothstep(u,.02,.86)*PI) : 0, ahead = air ? smoothstep(u,.4,.82)*(1-smoothstep(u,.86,1)) : 0
      arm.position.set(side*.056,cy-.045,cz+.022)
      axis.set(side*lerp(.05,p[I.foreX],front),lerp(.014,p[I.foreY],front)+tuck*.075+wash*.052-trunk.position.y,lerp(.132,p[I.foreZ],front)-tuck*.045+ahead*.12+wash*.035-trunk.position.z)
      if (b.doing === 'dig') {
        const rake = b.age*19+side*PI/2
        axis.z += .055*sin(rake); axis.y += .042*Math.max(0,cos(rake))
      }
      aim(arm,.14)
      leg.position.set(side*.098,hy-.012,hz+.012)
      // The feet stay where they pushed off until the legs are straight.
      const stay = air ? Math.min(u,.24)*stride*(1-smoothstep(u,.34,.94)) : 0, kick = air ? smoothstep(u,.06,.3)*(1-smoothstep(u,.45,.9)) : 0
      const over = air ? sin(smoothstep(u,.16,.97)*PI) : 0
      foot.position.set(
        side*.088,
        lerp(.004,p[I.hindY],back)+over*.07+(side === 1 ? thump*.08 : 0),
        lerp(-.135,p[I.hindZ],back)-stay-kick*.14+(air ? 0 : .012*turned*sin(time*19+side))
      )
      foot.rotation.x = p[I.hindP]*back+kick*1.35+over*.25
      // The leg hangs from the body and the foot does not, so the ankle has to be
      // found from the body's side, and the foot never gets further than the leg.
      const up = sin(foot.rotation.x), level = cos(foot.rotation.x)
      axis.set(foot.position.x,foot.position.y+.012*level-.03*up,foot.position.z+.012*up+.03*level)
      axis.sub(trunk.position).applyQuaternion(upright.copy(trunk.quaternion).invert()).sub(leg.position)
      const reached = axis.length(), short = Math.max(0,1-.2/(reached || 1))
      foot.position.addScaledVector(slack.copy(axis).applyQuaternion(trunk.quaternion),-short)
      axis.multiplyScalar(1-short).add(leg.position)
      aim(leg,.155)
    }
  }
  function aim(node,length) {
    axis.sub(node.position)
    const d = axis.length()
    node.scale.y = clamp(d/length,.72,1.35)
    node.quaternion.setFromUnitVectors(down,axis.divideScalar(d || 1))
  }
  return {root,show,at:root.position}
}

export function rabbits(world) {
  const {zoo,life,robot,trail,garden,obstacles} = world
  // Their home: old rock showing through under the turf, and a door between each
  // pair of stones. The rock keeps heavy feet from going over the edge.
  const rock = cobble(5), colors = [], edge = rock.attributes.edge
  for (let i = 0; i < edge.count; i++) { const k = 1+.16*edge.getX(i); colors.push(k,k,k) }
  rock.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  rock.computeVertexNormals()
  const stone = (x, z, y, [w,h,d], spin, color, tilt = 0) => {
    const at = new THREE.Group(), node = zoo.part(rock,color)
    at.position.set(x,height(x,z)+y,z)
    node.scale.set(w,h,d); node.rotation.set(tilt,spin,tilt*.6)
    at.add(node)
    zoo.add(at)
  }
  const face = x => ledgeFoot(x)-.2
  for (const [x,w,h,d,spin,color] of [[18.25,.62,.55,.5,.4,'#87817b'],[20.38,.6,.66,.48,2.2,'#918b81'],[22.25,.58,.6,.46,.9,'#7d7982'],[24.15,.72,.58,.52,3.6,'#8c867c'],[17.45,.32,.28,.3,1.2,'#8c8790'],[24.95,.36,.3,.34,5,'#7f7a78']]) {
    const z = face(x), y = height(x,ledgeFoot(x))-height(x,z)
    stone(x,z,y+h*.45,[w,h,d],spin,color,.1)
    obstacles.push(post(new THREE.Vector3(x,height(x,z),z),w*.85-.18))
  }
  burrows.forEach((home,i) => {
    const earth = new THREE.Group(), size = [1,.95,.82][i]
    earth.position.copy(home)
    earth.add(zoo.part(warren(home,319+i*41,size)))
    zoo.add(earth)
    // A lintel, and turf hanging over it.
    stone(home.x+.04,home.z-.32,home.y-height(home.x+.04,home.z-.32)+.86*size,[.78*size,.19,.42],i*1.7+.1,['#989185','#8b8580','#958e82'][i],.05)
  })
  // How far it has to turn its head to look there.
  const aside = (b, {x, z}) => wrap(Math.atan2(x-b.at.x,z-b.at.z)-b.yaw)
  const pair = burrows.slice(0,2).map((home,i) => {
    const b = {
      ...model(zoo,i),
      i,home,kind:'rabbit',size:.32,yaw:i?-1.05:1.1,look:0,roll:0,pose:i?'sit':'rest',
      doing:'listen',age:0,left:1+i,food:0,since:9,span:0,air:false,u:0,
      hungry:.3+i*.5,trust:0,alarm:0,panic:false,listen:0,turn:0,rest:0,retry:0,guest:0,crop:null,
      from:new THREE.Vector3(),to:new THREE.Vector3(),goal:null,next:'',think:0,leap:false,
      // Seen from his own height they are further off than they look from above, and so is he for them.
      bears:pace => 1.48+(nearing.on ? 1.1 : 0)+.32*(1-i)+Math.min(pace,3)*.9-.5*b.trust,
      visited() { b.guest = 1 },
      // A jump for joy, sideways and twisted. It is the way they laugh.
      reply() {
        if (!b.free) return 0
        for (let i = 0; i < 12; i++) {
          const a = between(0,2*PI), x = b.at.x+sin(a)*.8, z = b.at.z+cos(a)*.6
          if (z < 2.5 || z > 4.4 || within(x,z) > -.3 || !clear(x,z) || hypot(x-robot.at.x,z-robot.at.z) < 2.3) continue
          b.leap = true; b.rest = 4
          go(b,{x,z},'answer')
          return 1.1
        }
        return 0
      },
      startled(from,force,by) {
        if (b.hidden || b.panic || by?.kind === 'rabbit') return
        if (by === 'shot' || force > .44) b.alarm = Math.max(b.alarm,.9)
        else if (force > .12) b.noticed(from)
        else b.turn = aside(b,from)
      },
      // One long leap to the side, and flat on the ground until it has gone by.
      dodge(way, room) {
        if (b.hidden || b.air || b.next === 'aside' && b.goal || ['dive','peek','under'].includes(b.doing)) return
        b.panic = true; b.alarm = 0; b.crop = null; b.leap = false
        const far = Math.max(room+.2,.9)
        go(b,{x:b.at.x+way.x*far,z:b.at.z+way.z*far},'aside')
        b.left = 0
      },
      noticed(from) {
        if (b.hidden || b.panic) return
        b.turn = aside(b,from)
        // Up on its haunches, ears to it, whatever it was doing.
        if (!b.air && !b.crop && !['listen','peek','dive'].includes(b.doing)) wait(b,'listen','stand',between(1.2,2))
      },
      get hidden() { return !b.root.visible },
      get free() { return !(b.hidden || b.panic || b.air || b.crop || b.food || ['dive','peek','bound'].includes(b.doing)) },
      // Halfway down its hole there is not much of it left to look at.
      get shown() { return !(b.hidden || ['dive','peek'].includes(b.doing) || b.doing === 'bolt' && burrows.some(hole => away(hole,b.at) < 1.3)) }
    }
    b.at.set(home.x,height(home.x,home.z+1.1),home.z+1.1)
    return life.add(b)
  })
  const opening = inPlot(2.25,-2.4), outside = inPlot(2.25,-3.14)
  const carrots = garden?.crops.filter(c => c.kind === 'carrot' && c.at.z < 6.25) ?? []
  const clear = (x,z) => roomAt(obstacles,x,z,.26)
  function wait(b,doing,pose,seconds) {
    b.doing = doing; b.pose = pose; b.left = seconds; b.age = 0
  }
  function go(b,goal,next) {
    b.goal = goal; b.next = next
    wait(b,b.panic ? 'bolt' : 'bound','crouch',b.panic ? .06 : .15)
    b.blocked = 0
    b.heading = Math.atan2(goal.x-b.at.x,goal.z-b.at.z)
  }
  function refugeFor(b) {
    const mate = pair[1-b.i]
    const safe = h => h !== b.home && away(h,robot.at) > 1.8 && !life.hot(h.x,h.z+.4)
    // Both can shelter underground through one entrance when the others are guarded.
    return burrows.find(h => h !== mate.home && safe(h)) || (mate.hidden && safe(mate.home) ? mate.home : null)
  }
  // Keep the launch velocity until landing, even if startled in midair.
  function launch(b) {
    const {at,goal,panic} = b, d = away(at,goal)
    if (d < .13) return arrive(b)
    if (b.next === 'hide' && (away(goal,robot.at) < 1.6 || life.hot(goal.x,goal.z+.4))) {
      const refuge = refugeFor(b)
      if (refuge) { b.home = refuge; return go(b,refuge,'hide') }
    }
    const angle = Math.atan2(goal.x-at.x,goal.z-at.z)
    const length = Math.min(d,panic ? 1.15 : b.leap ? 1.05 : between(.56,.89))
    const mate = pair[1-b.i]
    for (let i=0;i<9;i++) {
      const a = angle+(i%2 ? -1 : 1)*Math.ceil(i/2)*.34
      const dx = sin(a)*length, dz = cos(a)*length, x = at.x+dx, z = at.z+dz
      if (!clear(x,z) || !clear(at.x+dx*.5,at.z+dz*.5)) continue
      if (life.hot(x,z,.9) && !life.hot(at.x,at.z,.9)) continue
      if (!mate.hidden) {
        const other = mate.air ? mate.to : mate.at
        if (mate.air && hypot(x-mate.at.x,z-mate.at.z)<.68) continue
        if (hypot(x-other.x,z-other.z) < .68 || hypot(at.x+dx*.5-other.x,at.z+dz*.5-other.z) < .54) continue
      }
      if (hypot(goal.x-x,goal.z-z) >= d-.045 && i > 1) continue
      if (hypot(x-robot.at.x,z-robot.at.z) < Math.min(1.35,away(at,robot.at))) continue
      if (Math.abs(wrap(a-b.yaw)) > .6) { b.heading = a; b.left = .055; return }
      b.from.copy(at); b.to.set(x,height(x,z),z)
      b.heading = a; b.u = 0; b.air = true; b.span = length
      b.duration = b.leap ? .52 : panic ? .27 : .27+.1*length
      b.arc = b.leap ? .49 : panic ? .2 : .1+.13*length
      b.pose = panic ? 'run' : 'hop'
      return
    }
    b.left = .18
    if (++b.blocked < 4) return
    if (!panic && b.next === 'enter') {
      b.crop = null
      b.retry = between(8,14)
    }
    if (b.next === 'supper') return wait(b,'eat','hold',1.85)
    if (panic || b.crop || within(at.x,at.z) > 0) {
      // Hold still under cover if the opening is occupied.
      b.pose = 'flat'; b.left = .65
      if (b.next === 'hide') {
        const refuge = refugeFor(b)
        if (refuge) { b.home = refuge; go(b,refuge,'hide') }
      }
      return
    }
    b.goal = null
    wait(b,'listen','sit',.75)
  }
  function fly(b,dt) {
    const t = b.u = Math.min(1,b.u+dt/b.duration)
    // It leaves faster than it arrives.
    b.at.lerpVectors(b.from,b.to,t*(1.22-.22*t))
    b.at.y += b.arc*4*t*(1-t)
    b.roll = b.leap ? .47*sin(t*PI*2)*sin(t*PI) : 0
    if (t < 1) return
    b.air = false; b.since = 0; b.leap = false
    // Two or three together, and then a look round.
    b.left = b.panic ? .05 : Math.random() < .25 ? between(.45,.9) : between(.13,.2)
    trail.walk(b.at.x,b.at.z,.023)
    trail.stamp(b.at.x,b.at.z,.45,1,sin(b.yaw),cos(b.yaw))
    if (away(b.at,b.goal) < .13) arrive(b)
    else b.pose = b.left > .4 ? 'sit' : 'crouch'
  }
  function homeward(b) {
    // Go back through the missing rail rather than jumping through the wood.
    if (within(b.at.x,b.at.z) > .1) go(b,opening,'exit')
    else if (b.at.z > outside.z+.18) go(b,outside,'return')
    else go(b,b.home,'hide')
  }
  function arrive(b) {
    b.goal = null
    switch (b.next) {
      case 'enter': return go(b,opening,'raid')
      case 'raid': {
        if (!b.crop) return homeward(b)
        const {x,z} = b.crop.at
        return go(b,{x:x-.52,z:z+.05},'dig')
      }
      case 'dig':
        b.heading = Math.atan2(b.crop.at.x-b.at.x,b.crop.at.z-b.at.z)
        return wait(b,'dig','dig',.66)
      case 'exit': return go(b,outside,b.food && !b.panic ? 'carry' : 'return')
      case 'watch':
        b.heading = Math.atan2(outside.x-b.at.x,outside.z-b.at.z)
        return wait(b,'listen','stand',1.6)
      case 'aside': return wait(b,'thump','flat',.75)
      case 'answer':
        b.heading = Math.atan2(robot.at.x-b.at.x,robot.at.z-b.at.z)
        return wait(b,'listen','sit',2.4)
      case 'carry': {
        const patch = {x:20.9,z:3.5}
        if (away(robot.at,patch)>2 && away(pair[1-b.i].at,patch)>1) return go(b,patch,'supper')
      }
      // falls through
      case 'supper':
        // Turned to the viewer, so the carrot can be seen going down.
        b.heading = .85
        return wait(b,'eat','hold',1.85)
      case 'return': return go(b,b.home,'hide')
      case 'hide':
        b.heading = PI
        return wait(b,'dive','flat',.42)
      default: wait(b,'graze','graze',between(.75,1.55))
    }
  }
  function choose(b) {
    const mate = pair[1-b.i], night = life.now.night
    if (mate.crop && away(b.at,outside)<1.35) return go(b,{x:21.3,z:2.95},'watch')
    // With company it stays where it is, and keeps an ear on him.
    if (b.guest > 0) {
      if (b.doing !== 'listen') return wait(b,'listen','sit',between(.8,1.6))
      return Math.random() < .5 ? wait(b,'wash','wash',2.15) : wait(b,'graze','graze',1.25)
    }
    if (b.retry <= 0 && b.hungry > .64 && away(robot.at,outside) > 2.1 && !mate.crop && !mate.hidden && !mate.panic && carrots.length) {
      const crop = carrots.find(c => c.left > .75 && away(robot.at,c.at)>2.1)
      if (crop) { b.crop = crop; return go(b,outside,'enter') }
    }
    if (b.doing !== 'listen' && (mate.crop || Math.random() < .24)) return wait(b,'listen','stand',between(1,2))
    if (b.doing !== 'wash' && Math.random() < .2) return wait(b,'wash','wash',2.15)
    if (b.doing !== 'rest' && night < .4 && Math.random() < .16) return wait(b,'rest','flop',between(1.2,2.2))
    if (b.doing === 'rest') return wait(b,'stretch','stretch',.85)
    if (b.doing !== 'graze' && Math.random() < .35) return wait(b,'graze','graze',1.25)
    for (let i=0;i<8;i++) {
      const x = b.home.x+between(-2.6,1.85), z = between(2.55,4.28)
      if ((!mate.crop || hypot(x-outside.x,z-outside.z) > 1.35) && clear(x,z) &&
        hypot(x-mate.at.x,z-mate.at.z) > 1 && hypot(x-robot.at.x,z-robot.at.z)>1.8) {
        b.leap = !b.crop && b.rest <= 0 && Math.random() < .22 && hypot(x-b.at.x,z-b.at.z) > 1.2
        if (b.leap) b.rest = between(30,80)
        return go(b,{x,z},'graze')
      }
    }
    wait(b,'listen','sit',1)
  }
  function advance(b) {
    switch (b.doing) {
      case 'bound': case 'bolt': return launch(b)
      case 'graze':
        b.hungry = Math.max(0,b.hungry-.035)
        return wait(b,'chew','chew',between(.45,.93))
      case 'dig':
        if (b.crop?.pull()) {
          return wait(b,'tug','graze',.85)
        }
        b.crop = null
        return go(b,opening,'exit')
      case 'tug':
        b.food = 1; b.hungry = .15
        return go(b,opening,'exit')
      case 'eat':
        b.food = 0; b.hungry = 0; b.crop = null
        return wait(b,'chew','chew',.65)
      case 'thump': {
        const mate = pair[1-b.i]
        trail.stamp(b.at.x,b.at.z,.47,1)
        life.startle(b.at,3.4,b,.35)
        if (!mate.hidden && !mate.panic) mate.alarm = .8
        return homeward(b)
      }
      case 'dive':
        b.root.visible = false; b.food = 0
        return wait(b,'under','flat',between(4,10))
      case 'under': {
        const mate = pair[1-b.i]
        if (!mate.hidden && (away(b.home,mate.at)<1 || (mate.air && away(b.home,mate.to)<1))) {
          b.left = .5
          return
        }
        if (away(b.home,robot.at) < 2.65 || life.hot(b.home.x,b.home.z+.6,2) || life.weather.rain.value > .45) {
          b.left = 1
          return
        }
        b.heading = b.yaw = 0
        b.root.visible = true; b.panic = false
        return wait(b,'peek','flat',.74)
      }
      case 'peek': return go(b,{x:b.home.x,z:b.home.z+.93},'graze')
      default: choose(b)
    }
  }
  function sense(b) {
    const d = away(b.at,robot.at)
    if (d < 5 && robot.pace < .2) b.trust = Math.min(1,b.trust+.001)
    if (b.hidden || b.panic || b.doing === 'dive') return
    const danger = b.bears(robot.pace)
    if (d < danger || life.weather.rain.value > .45) b.alarm = 1
    // Up on its haunches first, to see who that is.
    if (nearing.on && d < danger+3 && robot.pace > .35 &&
      !b.crop && !b.food && b.guest <= 0 && !b.air && ['graze','wash','rest','stretch'].includes(b.doing)) {
      b.heading = Math.atan2(robot.at.x-b.at.x,robot.at.z-b.at.z)
      wait(b,'listen',Math.random() < .5 ? 'stand' : 'sit',between(1.4,2.6))
    }
    if (d < (nearing.on ? 8.3 : 5) && robot.pace > .35) b.turn = aside(b,robot.at)
    else if (b.listen < 0) { b.listen = between(.3,1.1); b.turn = between(-.52,.52) }
  }
  function live(b,dt,time) {
    b.age += dt; b.left -= dt; b.rest -= dt; b.retry -= dt; b.listen -= dt; b.guest -= dt
    b.hungry = Math.min(1,b.hungry+dt/105)
    b.since += dt
    if ((b.think -= dt) <= 0) { b.think = .12; sense(b) }
    if (b.doing === 'tug' && b.left < .29) b.pose = 'reach'
    if (b.doing === 'eat') b.food = clamp(b.left/1.85,0,1)
    if (b.air) fly(b,dt)
    else if (b.alarm && !b.hidden && !b.panic) {
      b.panic = true; b.alarm = 0; b.crop = b.goal = null; b.leap = false
      if (!pair[1-b.i].panic && away(b.at,robot.at) > 1.1) wait(b,'thump','sit',.42)
      else homeward(b)
    } else if (b.left <= 0) advance(b)
    if (b.hidden) return
    if (b.doing === 'dig' || b.doing === 'tug') b.crop.press(.06*sin(b.age*24),.02)
    const turn = b.panic ? 18 : 10
    if (b.heading !== undefined) b.yaw += clamp(wrap(b.heading-b.yaw),-turn*dt,turn*dt)
    b.look += ((b.doing === 'listen' ? clamp(b.turn,-.93,.93) : 0)-b.look)*(1-Math.exp(-11*dt))
    if (b.doing === 'dive' || b.doing === 'peek') {
      const t = b.doing === 'dive' ? smoothstep(b.age,0,.42) : 1-smoothstep(b.age,0,.74)
      b.at.y = b.home.y-t*.12
      b.at.z = b.home.z-1.05*t
    }
    if (away(b.at,robot.at) > 16) return
    if (!b.air) trail.stamp(b.at.x,b.at.z,.64,1)
    b.show(b,dt,time)
  }
  let elapsed = 0
  return {pair,update(dt,time) {
    elapsed += dt
    if (robot.at.x < 3 && elapsed < .1) return
    for (const b of pair) live(b,elapsed,time)
    elapsed = 0
  }}
}
