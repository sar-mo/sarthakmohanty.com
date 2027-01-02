import * as THREE from 'three'
import { between } from '../sums.js'
import { height, sand, shoreline, waterline } from '../world/terrain.js'
import { crab, holds } from './crab.js'
import { ease, foothold, pick, skin, solid, tread, turned } from './shellwork.js'

const {clamp, smoothstep} = THREE.MathUtils
const up = new THREE.Vector3(0,1,0), normal = new THREE.Vector3()
const damp = '#c9a273', grain = new THREE.Color('#c59a68')
// Tall grass stands between the beach and whoever looks down on it, so there has to be none for a good
// step that way either, and none right behind.
const clear = (x, z) => sand(x+.25,z) >= .97 && [0,.4,.8,1.2].every(k => sand(x+.32*k,z+.95*k) >= .97)
const away = (a, x, z) => Math.hypot(a.x-x,a.z-z)

function shapes() {
  const lump = (x, y, z, r, turn) => {
    const at = i => { const a = turn+i/4*2*Math.PI; return [x+Math.cos(a)*r,y-r*.35,z+Math.sin(a)*r] }
    const top = [x+r*.12,y+r*.62,z]
    return Array.from({length:4}, (_, i) => [at(i),top,at((i+1)%4),0,i])
  }
  const mouth = skin([[1,.55],[.94,1],[.6,.9],[.5,.1]].map(([r,h]) => Array.from({length:9}, (_, i) => {
    const a = i/9*2*Math.PI, k = r*(1+.09*Math.sin(i*2.4))
    return [Math.cos(a)*k*.17,h*.028-.004,Math.sin(a)*k*.13]
  })),(i, j, m) => Math.hypot(m.x,m.z) < .105 ? '#4a3527' : i > 1 ? '#7a5a41' : damp)
  // A low spill of balled-up sand, all to one side of the hole.
  const heap = solid([[.02,.3,.085],[.13,.27,.07],[-.1,.28,.075],[.05,.4,.065],[-.06,.39,.06],[.17,.37,.05],[-.17,.34,.045],[0,.21,.05],[.11,.47,.035],[-.03,.49,.04]]
    .flatMap(([x,z,r],i) => lump(x,r*.3,z,r,i*1.3)),(i, j, m, n) => n.x < 0 ? damp : '#d4b081')
  const row = (from, to, seed) => solid(Array.from({length:4}, (_, i) => {
    const t = from+(to-from)*(i+.5)/4
    return lump(.035*Math.sin(i*2.7+seed),.004,t+.03*Math.sin(i*4.1+seed),.024+.007*Math.sin(i*3.3+seed),i+seed)
  }).flat(),'#cfaa7b')
  return {mouth,heap,near:row(.4,.82,1),far:row(.82,1.3,4)}
}

export function crabs(world, beach) {
  const {zoo, life, sea, sparks, robot, coarse} = world
  const made = shapes(), list = [], {free, things} = beach
  const water = (x, z) => sea.water(x,z)
  // Whoever chooses a place for a crab asks this: bare sand, where it can be seen, nothing lying on it, and nobody else's hole.
  const fits = (me, x, z, room = 0) => clear(x,z) && free(x,z,room) && list.every(c => c === me || c.den.open < .1 || away(c.den,x,z) > .25+room)
  // The meadow reaches further down the beach in some places than in others. This is as far up as one can go.
  const bare = (me, x, z) => { while (!fits(me,x,z) && x > shoreline(z)+1) x -= .1; return x }

  /* Where a crab lives: a hole, what it threw out, and the sand it has been
     through for food, in rows of little balls. The sea smooths it all away. */
  function den() {
    const root = new THREE.Group(), hole = zoo.part(made.mouth), heap = zoo.part(made.heap)
    root.add(hole,heap)
    const rows = Array.from({length:5}, (_, i) => {
      const turn = 1.15+i/4*(2*Math.PI-2.3)+between(-.12,.12), parts = [zoo.part(made.near),zoo.part(made.far)]
      for (const part of parts) { part.rotation.y = turn; root.add(part) }
      return {turn, parts, long:0}
    })
    zoo.add(root)
    return {
      root, rows, x:0, z:0, turn:0, open:1, heap:1,
      put(x, z, turn) {
        this.x = x; this.z = z; this.turn = turn
        root.position.set(x,height(x,z)+.012,z)
        normal.set(height(x-.7,z)-height(x+.7,z),1.4,height(x,z-.7)-height(x,z+.7)).normalize()
        root.quaternion.setFromUnitVectors(up,normal)
        root.rotateY(turn)
        this.show()
      },
      show() {
        hole.visible = this.open > .02
        hole.scale.set(.3+.7*this.open,this.open,.3+.7*this.open)
        heap.visible = this.heap > .02
        heap.scale.set(.6+.4*this.heap,this.heap,.6+.4*this.heap)
        for (const {parts,long} of rows) for (let i = 0; i < 2; i++) {
          const much = clamp(long*2-i,0,1)
          parts[i].visible = much > .02
          parts[i].scale.y = much
        }
      },
      clear() { this.open = this.heap = 0; for (const row of rows) row.long = 0; this.show() },
      wear(dt) {
        const k = water(this.x,this.z) > .005 ? 1.1 : life.weather.rain.value*.03
        if (!k || this.open+this.heap < .01) return
        this.heap *= Math.exp(-k*dt); this.open *= Math.exp(-k*.55*dt)
        for (const row of rows) row.long *= Math.exp(-k*1.5*dt)
        this.show()
      }
    }
  }

  // Dry enough to dig in, damp enough to hold: above most of the waves. Few spots on the beach will do, so it looks for long.
  function site(z, reach) {
    for (let i = 0; i < 400; i++) {
      const at = clamp(z+between(-reach,reach),-13,13), x = shoreline(at)+between(3.1,4.4)
      if (clear(x+.3,at) && fits(null,x,at,.7) && list.every(c => away(c.den,x,at) > 1.9)) return {x,z:at}
    }
  }

  function live() {
    const born = site(0,9)
    if (!born) return
    const size = between(.98,1.18), bold = between(.75,1.3)
    const strong = Math.random() < .5 ? 0 : 1, weak = 1-strong
    const figure = crab(zoo,size,strong), {root,body,legs,claws} = figure
    const at = root.position, home = den()
    const feet = legs.map(leg => Object.assign(foothold(leg.group),{leg,y:0}))
    const gait = {span:.1,last:-1}
    const me = {
      kind:'crab', at, size:.3, pace:0, doing:'under', den:home, might:bold*size, out:false, foe:null,
      hunger:between(.2,.8), sore:0, tired:0, fear:0, calm:0,
      /* Down its hole there is nobody to visit. */
      get shown() { return sunk < .1 },
      /* A gull is after it. */
      hunted(gull) { chaser = gull; if (me.out && !scared()) start(flee()) },
      startled(from, force, by) {
        me.fear = Math.min(2,me.fear+force*(by === 'shot' ? 1.5 : .8)/bold)
        if (me.fear < .55) return
        if (!me.out) { if (sunk < .8) start(under(between(4,10))) } else if (!scared()) start(flee())
      },
      // Down its hole if that is right there, or else along the sand as fast as it goes.
      dodge(way, room) {
        me.fear = Math.min(2,Math.max(me.fear,.9))
        if (!me.out) { if (sunk < .8 && me.doing !== 'under') start(under(between(4,10))) }
        else if (me.doing !== 'dodge') start(dodge(at.x+way.x*(room+.25),at.z+way.z*(room+.25)))
      },
      meet(match, side) { start(duel(match,side)); me.foe = side ? match.a : match.b },
      /* Somebody is on the doorstep. */
      roused() {
        if (!me.out && !danger(1)) { sunk = Math.min(sunk,.9); at.x = home.x; at.z = home.z; start(climb()) }
      },
      // Nobody can see one dance in the grass. And only on dry sand and right out of its hole: in the wash it has to hold on.
      get game() { return me.doing === 'out' && last !== 'home' && !me.foe && !depth && sunk < .1 && water(at.x,at.z) < .005 && clear(at.x,at.z) },
      // A crab with a gull over it is about to be somewhere else.
      get free() { return me.game && !life.near(at,4.5,['gull']) },
      // On its own the robot comes more gently than when it is being driven.
      bears:(pace, more = 1) => (1.15+(robot.driven ? 1.25 : .5)*Math.min(2.2,pace))*more/bold*(1-.55*me.calm)+.5,
      visited(near) {
        guest = 1
        if (near && !watching && (me.game || me.doing === 'dig' && !depth && sunk < .1)) start(attend())
      },
      reply() {
        if (!me.game) return 0
        start(wave())
        return 1.6
      },
      update
    }
    const scared = () => me.doing === 'flee' || me.doing === 'dodge' || me.doing === 'defend'
    let yaw = between(0,6), vx = 0, vz = 0, dt = 0, clock = between(0,50), think = 0
    let goal = null, face = null, chaser = null, last = '', shown = false
    // How far down its hole it is and is going, which side first, and how it is held.
    let sunk = 1, depth = 1, rate = 1, lead = 1, low = 0, lift = 0, eyes = 0, stalk = 0, quick = 9, crouch = 0, soaked = 0
    let guest = 0, watching = false
    const pose = [holds.tuck,holds.tuck]
    let plan = under(between(1,9))

    const start = next => { plan = next; watching = false; me.foe = goal = face = null; lift = crouch = 0; quick = 9 }
    const both = hold => { pose[0] = pose[1] = hold }
    function* wait(s) { for (let t = 0; t < s; t += dt) yield }
    function* to(x, z, pace, near = .05, limit = 6) {
      x = bare(me,x,z)
      if (!fits(me,x,z)) return
      goal = {x,z,pace}
      for (let t = 0; t < limit && away(at,x,z) > near; t += dt) yield
      goal = null
    }

    /* ---- At home ---- */
    function* under(long) {
      me.doing = 'under'
      me.out = false
      both(holds.tuck)
      depth = 1; rate = 5
      yield* wait(long)
      // At high water the hole is plugged, and it sits below until the ebb.
      while (home.x < waterline(home.z)+1.9 || life.weather.rain.value > .35 || danger(1.25) || beach.out() >= beach.most) yield* wait(between(1.5,5))
      yield* peek()
    }
    function* peek() {
      me.doing = 'peek'
      at.x = home.x; at.z = home.z
      yaw = face = home.turn+between(-.6,.6)
      depth = .5; rate = .35
      eyes = 1
      yield* wait(between(1.6,3))
      // Has a good look round, and thinks better of it now and then.
      for (let n = between(1,3.5); n > 0; n--) {
        face = yaw+between(-.9,.9)
        depth = between(.38,.52)
        yield* wait(between(.7,1.8))
        if (danger(1.25)) return start(under(between(4,12)))
      }
      if (Math.random() < .22/bold || beach.out() >= beach.most) return start(under(between(5,14)))
      yield* climb()
    }
    function* climb() {
      me.doing = 'climb'
      me.out = true
      lead = -1
      depth = 0; rate = 1.5
      const side = home.turn+between(2.2,4)
      yield* to(home.x+Math.sin(side)*.32,home.z+Math.cos(side)*.32,.5)
      yield* wait(between(.3,1.2))
    }
    // Whether it got there: whatever is done at home is done nowhere else.
    function* homeward() {
      yield* stroll(home.x,home.z)
      return away(at,home.x,home.z) < .5
    }
    function* down() {
      lead = Math.sin(Math.atan2(vx,vz)-yaw) > 0 ? 1 : -1
      depth = 1; rate = 3.4; eyes = 0
      while (sunk < .97) yield
    }
    function* dodge(x, z) {
      me.doing = 'dodge'
      both(holds.tuck)
      if (away(at,home.x,home.z) < .35) { yield* down(); return start(under(between(5,12))) }
      yield* to(x,z,3.2,.06,.7)
      crouch = 1
      yield* wait(.9)
      start(flee())
    }
    function* flee() {
      me.doing = 'flee'
      both(holds.tuck)
      const threat = chaser?.at ?? robot.at
      if (away(home,threat.x,threat.z) < .75 && away(at,home.x,home.z) > .5 || away(at,home.x,home.z) > 5) {
        // Something stands between it and home. Along the beach, then, and flat.
        for (let n = 0; n < 3 && away(at,threat.x,threat.z) < 2.6; n++) {
          const z = at.z+(Math.sign(at.z-threat.z) || 1)*between(1.2,2), x = clamp(at.x+between(-.3,.5),shoreline(z)+1,shoreline(z)+4.5)
          if (!fits(me,x,z,.3)) break
          yield* to(x,z,1.5,.1,1.6)
        }
        crouch = 1
        for (let t = 0; t < 8 && (danger(1) || t < 1.5); t += dt) yield
        crouch = 0
      }
      yield* to(home.x,home.z,1.5,.07,5)
      if (away(at,home.x,home.z) > .3) return
      yield* down()
      chaser = null
      start(under(between(6,16)/bold))
    }
    function* rest() {
      yield* homeward()
      yield* to(home.x+Math.sin(home.turn+2.6)*.3,home.z+Math.cos(home.turn+2.6)*.3,.7)
      for (let i = between(1,4); i > 0; i--) {
        face = yaw+between(-.7,.7)
        yield* wait(between(1.2,3.4))
        if (Math.random() < .35) yield* groom()
      }
    }
    /* Both arms up, side to side: come on, then. */
    function* wave() {
      me.doing = 'wave'
      face = Math.atan2(robot.at.x-at.x,robot.at.z-at.z)
      quick = 16
      for (let i = 0; i < 4; i++) {
        pose[i%2] = holds.high; pose[1-i%2] = holds.low
        yield* to(at.x+Math.cos(yaw)*(i%2 ? .16 : -.16),at.z-Math.sin(yaw)*(i%2 ? .16 : -.16),.8,.03,.36)
      }
      both(holds.rest)
      yield* wait(.4)
    }
    /* Somebody big has sat down over there. Side on to him, eyes right up. */
    function* attend() {
      me.doing = 'out'
      last = 'rest'
      watching = true
      eyes = 1
      both(holds.rest)
      face = Math.atan2(robot.at.x-at.x,robot.at.z-at.z)
      yield* wait(between(.8,1.6))
      while (guest > 0) {
        if (Math.random() < .3) yield* groom()
        face = Math.atan2(robot.at.x-at.x,robot.at.z-at.z)+between(-.3,.3)
        yield* wait(between(.7,1.5))
      }
      watching = false
    }
    // Wipes an eye.
    function* groom() {
      const i = Math.random() < .5 ? 0 : 1
      pose[i] = holds.mouth
      eyes = .55
      yield* wait(between(.5,.9))
      eyes = 1
      pose[i] = holds.rest
      yield* wait(.3)
    }

    /* ---- Food ---- */
    // One claw scoops while the other is at its mouth.
    function* scoop(times) {
      quick = 15
      for (let i = 0; i < times; i++) {
        pose[i%2] = holds.reach; pose[1-i%2] = holds.mouth
        yield* wait(between(.17,.27))
        me.hunger = Math.max(0,me.hunger-.012)
      }
      both(holds.rest)
      quick = 9
    }
    /* Goes through the sand on a straight line out from its door, and leaves
       what it is done with behind in little balls. */
    function* sift() {
      const row = home.rows.reduce((a, b) => b.long < a.long ? b : a)
      const a = home.turn+row.turn, s = Math.sin(a), c = Math.cos(a)
      if (row.long > .75 || !(yield* homeward())) return
      for (let r = .36+row.long*.9; r < 1.35 && me.hunger > .08; r += .115) {
        const x = home.x+s*r, z = home.z+c*r
        if (!fits(me,x,z,.2) || water(x,z) > .005) break
        yield* to(x-c*.1,z+s*.1,.55,.04,1.5)
        yield* scoop(Math.ceil(between(2,6)))
        row.long = Math.max(row.long,(r-.3)/1.02)
        home.show()
        if (Math.random() < .3) yield* wait(between(.4,1.4))
      }
      yield* to(home.x+s*.34,home.z+c*.34,1.1,.06,2)
    }
    /* Down to the wet sand, where there is more to eat and the waves come. */
    function* forage() {
      const middle = home.z+between(-1.6,1.6)
      for (let n = between(3,6); n > 0 && me.hunger > .06; n--) {
        const z = at.z+(middle-at.z)*.5+between(-.5,.5), x = Math.max(waterline(z)+between(.5,2.1),at.x-1.5)
        if (!fits(me,x,z,.25) || x > shoreline(z)+4.6) break
        yield* to(x,z,between(.9,1.3),.06,3)
        yield* wait(between(.15,.7))
        yield* scoop(Math.ceil(between(3,8)))
        yield* wait(between(.2,1.2))
      }
      yield* stroll(home.x,home.z)
    }
    // In rushes, with a stop to look about between them.
    function* stroll(x, z) {
      for (let n = 0; n < 9; n++) {
        const d = away(at,x,z), some = Math.min(d,between(.5,1.2))
        if (d < .36) break
        yield* to(at.x+(x-at.x)/d*some,at.z+(z-at.z)/d*some,between(1,1.4),.05,2)
        yield* wait(between(.15,.9))
      }
    }
    /* A mussel, once the gull that broke it has gone. */
    function* scavenge(shell) {
      yield* stroll(shell.x,shell.z)
      if (away(at,shell.x,shell.z) > .5) return
      face = Math.atan2(shell.x-at.x,shell.z-at.z)
      yield* wait(.4)
      while (shell.meat > 0 && shell.on && !shell.by) {
        yield* scoop(4)
        shell.meat -= .16
        yield* wait(between(.1,.6))
      }
      me.hunger *= .5
    }

    /* ---- The hole ---- */
    // Brings up sand by the armful and throws it on the heap.
    function* dig(loads) {
      me.doing = 'dig'
      const a = home.turn
      for (let n = 0; n < loads; n++) {
        yield* to(home.x,home.z,.7,.05,2)
        lead = 1; depth = .8; rate = 2.2
        yield* wait(between(.7,1.5))
        home.open = Math.min(1,home.open+1/loads+.05)
        both(holds.mouth)
        depth = 0; rate = 1.8
        yield* to(home.x+Math.sin(a+.25)*.2,home.z+Math.cos(a+.25)*.2,.55,.04,1.5)
        yield* wait(.12)
        quick = 24
        both(holds.reach)
        for (let i = 0; i < 4; i++) sparks.droplet(at.x+Math.sin(a)*.12,at.y+.1,at.z+Math.cos(a)*.12,Math.sin(a+between(-.5,.5))*.7,between(.5,1),Math.cos(a+between(-.5,.5))*.7,beach.lit(grain),.5,between(.03,.05))
        home.heap = Math.min(1,home.heap+.2)
        home.show()
        yield* wait(between(.25,.6))
        quick = 9
        both(holds.rest)
        if (Math.random() < .3) yield* wait(between(.5,1.5))
      }
    }
    // The sea has filled the old one in, or somebody bigger has it.
    function* settle() {
      const place = site(home.z,3)
      if (!place) return
      yield* stroll(place.x,place.z)
      if (away(at,place.x,place.z) > .5) return
      home.clear()
      home.put(place.x,place.z,between(0,6.28))
      yield* dig(6)
    }
    // Wants the hole next door, and has to have it out with whoever is in it.
    function* covet() {
      let other = null, far = 5
      for (const c of list) if (c !== me && c.den.open > .6 && !c.foe && away(c.den,at.x,at.z) < far) {
        other = c
        far = away(c.den,at.x,at.z)
      }
      if (!other) return yield* settle()
      yield* stroll(other.den.x+.5,other.den.z+.35)
      if (!other.out) other.roused()
      for (let t = 0; t < 4 && !other.out; t += dt) yield
      if (other.out && away(other.at,at.x,at.z) < 1.8 && !other.foe) challenge(other,other.den)
    }

    /* ---- Two of them ---- */
    function challenge(other, prize = null) {
      const lean = me.might+between(-.3,.3) > other.might ? 1 : -1
      const match = {a:me,b:other,x:(at.x+other.at.x)/2,z:(at.z+other.at.z)/2,turn:Math.atan2(other.at.x-at.x,other.at.z-at.z),
        show:between(1.6,3.4),shove:prize || Math.random() < .5 ? between(2.5,5) : 0,lean,prize,over:false}
      me.meet(match,0); other.meet(match,1)
    }
    function* duel(match, side) {
      me.doing = 'duel'
      const other = me.foe
      const stand = (gap, pace) => {
        const a = match.turn+(side ? 0 : Math.PI)
        goal ??= {x:0,z:0,pace}
        goal.z = match.z+Math.cos(a)*gap/2; goal.x = bare(me,match.x+Math.sin(a)*gap/2,goal.z); goal.pace = pace
        face = a+Math.PI
      }
      // Each shows the other what it has got, by turns.
      for (let t = 0; t < match.show && other.foe === me; t += dt) {
        const raised = (t+side*.75)%1.5 < .55
        stand(.95-.12*Math.sin(t*1.3),.8)
        pose[strong] = raised ? holds.high : holds.low
        pose[weak] = holds.low
        lift = raised ? .5 : .2
        yield
      }
      // Then they push.
      for (let t = 0; t < match.shove && !match.over && other.foe === me; t += dt) {
        both(holds.threat)
        lift = .55+.25*Math.sin(clock*7+side*2)
        stand(.62+.03*Math.sin(clock*9),.9)
        if (!side) {
          const push = match.lean*(.13+.2*Math.max(0,Math.sin(t*2.3))-.16*Math.max(0,Math.sin(t*1.6+1)))
          match.turn += dt*.35*Math.sin(t*.9)
          match.x += Math.sin(match.turn)*push*dt; match.z += Math.cos(match.turn)*push*dt
        }
        yield
      }
      goal = me.foe = null
      lift = 0
      // A gull or a sudden footstep can end the contest without a winner.
      if (!match.over && other.foe !== me) { both(holds.rest); return }
      match.over = true
      // Enough of that for a while.
      me.sore = between(35,70)
      if (side ? match.lean < 0 : match.lean > 0) {
        pose[weak] = holds.rest
        for (let i = 0; i < 2; i++) {
          pose[strong] = holds.high
          lift = .4
          yield* wait(.4)
          pose[strong] = holds.low
          lift = 0
          yield* wait(.35)
        }
        if (match.prize && match.prize !== home) take(match.prize)
        return
      }
      both(holds.low)
      const a = Math.atan2(at.x-match.x,at.z-match.z)
      yield* to(at.x+Math.sin(a)*1.1,at.z+Math.cos(a)*1.1,1.5,.1,1.2)
      both(holds.rest)
      yield* wait(between(.6,1.6))
      if (match.prize === home || home.open < .2) yield* settle()
    }
    function take(prize) {
      home.open = prize.open; home.heap = prize.heap
      home.rows.forEach((row,i) => {
        row.long = prize.rows[i].long
        row.turn = prize.rows[i].turn
        for (const part of row.parts) part.rotation.y = row.turn
      })
      home.put(prize.x,prize.z,prize.turn)
      prize.clear()
    }
    /* Cornered. It stands up with both claws out, and may get hold of a bill. */
    function* defend(gull) {
      me.doing = 'defend'
      lift = .8
      both(holds.threat)
      face = Math.atan2(gull.at.x-at.x,gull.at.z-at.z)
      yield* wait(between(.35,.7))
      quick = 26
      both(holds.reach)
      gull.pinched?.(me)
      yield* wait(.35)
      quick = 9
      both(holds.threat)
      yield* wait(.5)
      lift = 0
      yield* flee()
    }

    /* ---- What it is afraid of, and what it wants ---- */
    function danger(more) {
      const here = me.out ? at : home
      if (away(robot.at,here.x,here.z) < me.bears(robot.pace,more)) return true
      for (const gull of beach.gulls) {
        if (!gull.here) continue
        const d = away(gull.at,here.x,here.z)
        if (gull.flying ? d < 1.7*more && gull.at.y-at.y < 3 : d < 1.5*more) return true
      }
      return !!life.near(here,1.2*more,['rabbit','duck'])
    }
    const acts = {
      rest, sift, forage, settle, covet, scavenge:() => scavenge(beach.shell),
      *dig() { if (yield* homeward()) yield* dig(Math.ceil(between(1,3))) },
      *home() {
        if (!(yield* homeward())) return
        yield* to(home.x,home.z,.8,.05,3)
        yield* down()
        start(under(between(8,30)))
      },
      *visit() {
        const other = list.find(c => c !== me && c.out && away(c.at,at.x,at.z) < 9)
        yield* stroll(other ? other.at.x : home.x+between(-.4,.6),other ? other.at.z : home.z+between(-1.3,1.3))
        // It came to pick a quarrel, and the other may have wandered on a little.
        for (let i = 0; i < 2 && other?.out && !other.foe && away(other.at,at.x,at.z) > 1.1; i++) yield* stroll(other.at.x,other.at.z)
        if (other?.out && !other.foe && me.sore <= 0 && other.doing === 'out' && away(other.at,at.x,at.z) < 1.3) challenge(other)
      }
    }
    function* next() {
      me.doing = 'out'
      eyes = 1
      both(holds.rest)
      if (guest > 0) return yield* attend()
      const {shell} = beach, wet = home.x-waterline(home.z)
      if (me.tired > 1 || life.weather.rain.value > .3) last = 'home'
      else if (home.open < .25) last = Math.random() < .4 ? 'covet' : 'settle'
      else if (shell.on && shell.meat > 0 && !shell.by && away(at,shell.x,shell.z) < 5) last = 'scavenge'
      else last = pick({
        rest:.5+me.tired, sift:wet > 2.6 ? .5+2*me.hunger : 0, forage:.35+1.3*me.hunger+.3*life.now.night,
        dig:home.heap < .5 ? 1.6 : .25, visit:me.sore > 0 ? 0 : 1.1*bold, home:.2+me.tired
      },last)
      yield* acts[last]()
    }
    function mind(dt) {
      const pace = robot.pace
      // It gets used to something big that keeps still.
      if (away(at,robot.at.x,robot.at.z) < 6) me.calm = clamp(me.calm+dt*(pace < .25 ? 1/22 : -pace/5),0,1)
      me.hunger = Math.min(1,me.hunger+dt*.01)
      me.sore -= dt
      me.tired = clamp(me.tired+dt*(me.out ? 1/75 : -1/22),0,2)
      if (!me.out || scared()) return
      if (chaser && !chaser.chasing) chaser = null
      if (danger(1)) start(flee())
      else if (!me.foe && me.sore <= 0 && guest <= 0 && me.doing === 'out' && Math.random() < .35) {
        const other = list.find(c => c !== me && c.out && !c.foe && c.doing === 'out' && away(c.at,at.x,at.z) < .95)
        if (other) challenge(other)
      }
    }

    /* ---- Every frame ---- */
    const place = (foot, out) => {
      const {x,z} = foot.leg, c = Math.cos(yaw), s = Math.sin(yaw), wide = size*(1+.16*low)
      out.x = at.x+(x*c+z*s)*wide; out.z = at.z+(z*c-x*s)*wide
    }
    function update(step, seen) {
      dt = step; clock += dt
      me.fear = Math.max(0,me.fear-dt*.25)
      guest -= dt
      if ((think += dt) > .2) { mind(think); think = 0 }
      if (me.doing === 'flee' && chaser?.chasing && sunk < .25 && away(at,chaser.at.x,chaser.at.z) < .62) start(defend(chaser))
      // A wave goes over it: down flat, and hold on.
      let braced = me.out && sunk < .2 && me.doing !== 'flee' && water(at.x,at.z) > .012
      // But that is the sea, not a wave, if it has not gone by after a while.
      soaked = braced ? soaked+dt : 0
      if (soaked > 4) { braced = false; soaked = 0; start(flee()) }
      const was = plan
      if (!braced && was.next().done && plan === was) plan = next()
      low += (Math.max(braced ? 1 : 0,crouch,me.fear > .3 ? .7 : 0)-low)*ease(braced ? 14 : 6,dt)
      const dx = goal && !braced ? goal.x-at.x : 0, dz = goal && !braced ? goal.z-at.z : 0, d = Math.hypot(dx,dz)
      const pace = d > .015 ? Math.min(goal.pace,d*7+.05)/d : 0, k = ease(13,dt)
      vx += (dx*pace-vx)*k; vz += (dz*pace-vz)*k
      // Side on to where it is going, whichever side is nearer.
      let want = face
      if (goal && me.doing !== 'duel' && d > .08) {
        const a = Math.atan2(dx,dz)-Math.PI/2
        want = Math.abs(turned(a-yaw)) < Math.PI/2 ? a : a+Math.PI
      }
      if (want !== null && !braced) yaw += clamp(turned(want-yaw),-7*dt,7*dt)
      at.x += vx*dt; at.z += vz*dt
      // What lies between here and there it goes round.
      for (const thing of things) { const gap = thing.gap(at.x,at.z,normal)-.12; if (gap < 0) at.addScaledVector(normal,-gap) }
      me.pace = Math.hypot(vx,vz)
      sunk += clamp(depth-sunk,-rate*dt,rate*dt)
      // Going in or out it clears the way.
      if (sunk > .1 && sunk < .95 && home.open < .9 && away(at,home.x,home.z) < .4) {
        home.open = Math.min(.9,home.open+dt*1.6)
        home.show()
      }
      home.wear(dt)
      root.visible = sunk < .96
      if (!root.visible || !seen) { shown = false; at.y = height(at.x,at.z); return }
      if (!shown) {
        shown = true
        at.y = height(at.x,at.z)
        for (const foot of feet) { place(foot,foot); foot.t = 1; foot.up = 0; foot.y = height(foot.x,foot.z) }
      }
      at.y += (height(at.x,at.z)-at.y)*ease(25,dt)
      root.rotation.y = yaw
      tread(gait,feet,place,vx,vz,dt,.085*size,.13,.05)
      body.position.y += (.1-.05*low+.012*lift-.37*sunk-body.position.y)*(sunk > .02 ? 1 : ease(18,dt))
      body.rotation.z = (me.doing === 'peek' ? 0 : -lead*.75*Math.sin(Math.PI*Math.min(1,sunk*1.05)))+.05*Math.sin(clock*23)*Math.min(1,me.pace)
      body.rotation.x += (-.3*lift-body.rotation.x)*ease(10,dt)
      // In the hole its legs are drawn up beside it.
      const c = Math.cos(yaw), s = Math.sin(yaw), tuck = smoothstep(sunk,.12,.7)
      for (let i = 0; i < 8; i++) {
        const foot = feet[i], {leg} = foot, dx = foot.x-at.x, dz = foot.z-at.z
        if (foot.landed) foot.y = height(foot.x,foot.z)
        const x = (dx*c-dz*s)/size, z = (dx*s+dz*c)/size, y = (foot.y+foot.up-at.y)/size
        figure.step(i,x+(leg.x*.42-x)*tuck,y+(body.position.y+.03-y)*tuck,z+(leg.z*.5-z)*tuck)
      }
      for (let i = 0; i < 2; i++) figure.hold(claws[i],braced ? holds.tuck : pose[i],ease(quick,dt))
      stalk += ((braced ? 0 : eyes)-stalk)*ease(braced ? 20 : 7,dt)
      figure.look(stalk,.08*Math.sin(clock*1.7))
    }

    home.heap = between(.2,1)
    for (const row of home.rows) row.long = Math.random() < .4 ? between(.2,.9) : 0
    home.put(born.x,born.z,between(0,6.28))
    at.set(home.x,height(home.x,home.z),home.z)
    list.push(life.add(me))
  }
  for (let i = 0; i < (coarse ? 3 : 4); i++) live()
  return list
}
