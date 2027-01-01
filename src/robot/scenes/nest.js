import * as THREE from 'three'
import { wrap } from '../../sums.js'

/*
 * The nest is just over his head. There is an egg in it, and it is never the same twice
 * after that. The little one runs its own life: all he does is turn up.
 */
export function nest({atop, beneath, blink, body, ease, free, intent, look, now, perk, place, player, rest, say, since,
  sky, towards, travel, tree, until, viewYaw}) {
  const top = target => atop(target,.02,.925,.06)
  // How often he has been to see the chick.
  let visits = 0
  const birds = () => now.wild?.songbirds
  // Beside it and a little nearer the viewer, so that the two of them are face to face.
  const ways = Array.from({length:13},(_,i) => -2.5+i*.1)
  const stand = () => place(birds().nest.at,ways,[1.6,1.75,1.9,2.1],(_,turn,far) => Math.abs(turn+2.051)+1.5*Math.abs(far-1.75),spot => free(spot,.04))
  // Nothing to see at night. How keen he is on it is up to `much`.
  function visiting(ready, much = () => 1) {
    const {young, nest} = birds() ?? {}, spot = young && ready(young) && stand()
    return spot && {at:nest.at, with:young, spot, want:sky.night.value < .5 ? much() : 0}
  }
  // Over there, then up on tiptoe with his nose at the rim.
  function* peer(spot) {
    const {at} = birds().nest
    intent.gaze = at
    intent.eye = 1.3
    if (!(yield* travel(spot,2.8,.08))) return false
    birds().part(30)
    // His nose only comes up to the rim.
    intent.crane = .45
    // Halfway between his face and the nest.
    intent.frame = {at:new THREE.Vector3(at.x,at.y-.2,at.z), close:2.3, share:.72}
    yield* rest(.35,{face:towards(at), height:-.14})
    yield* ease(.6,k => { intent.height = -.14+.38*k; intent.neck = .3*k; intent.shift = .12*k })
    return true
  }

  return {
    // An egg. It moved. It moved again.
    hatch:{
      first:70, every:40, keen:1.5, far:12, hold:5, dry:true,
      after:{rainbow:0},
      // Once, when he has been about for a while. After that he keeps coming back.
      find:() => visiting(young => young.phase === 'egg'),
      lure:beneath,
      *act({with:young, spot}) {
        if (!(yield* peer(spot))) return
        yield* rest(.7,{roll:.16})
        blink()
        yield* rest(.6,{roll:-.12})
        intent.roll = 0
        young.hatch()
        yield* rest(.12)
        // Did it...?
        perk(1.6)
        yield* rest(.75,{eye:1.7, shift:-.2, height:.1})
        yield* ease(.45,k => { intent.shift = -.2+.36*k; intent.height = .1+.14*k })
        yield* until(() => young.phase !== 'stirring',3)
        // Right up to it, eye narrowed, not breathing.
        intent.still = true
        intent.eye = 1.35
        intent.roll = .1
        yield* until(() => young.phase !== 'cracking',3)
        intent.shift = 0
        intent.eye = 1.75
        intent.roll = 0
        // Is anybody else seeing this?
        yield* rest(.35)
        intent.gaze = null
        intent.yaw = viewYaw-.25
        intent.pitch = .1
        yield* until(() => young.phase !== 'pushing',.75)
        intent.gaze = young.eye
        yield* until(() => young.phase !== 'pushing',3)
        // Down he goes, and comes up again by inches.
        body.height.velocity -= 2.4
        say('startled')
        yield* rest(.5,{height:-.34, neck:0, shift:-.24, squint:true})
        intent.squint = false
        intent.still = false
        yield* ease(.7,k => { intent.height = -.34+.5*k; intent.neck = .2*k; intent.shift = -.24+.3*k })
        yield* rest(.55,{eye:1.5})
        birds().fetch()
        // One tilts its head. So does the other.
        yield* rest(.35,{roll:.3})
        young.play('tilt',1)
        yield* rest(.95)
        yield* rest(.3,{roll:-.3})
        young.play('tilt',-1)
        yield* rest(.8)
        intent.roll = 0
        young.play('peep')
        yield* rest(.45)
        say('happy')
        perk(2.4)
        now.wiggle = .8
        yield* rest(.8)
        // Wings. Somebody has been told. He gives them room.
        yield* rest(.5,{gaze:tree.crown, eye:1.4})
        const back = new THREE.Vector3(player.x-Math.cos(viewYaw)*.55+Math.sin(viewYaw)*-.25,0,player.z+Math.sin(viewYaw)*.55-Math.cos(viewYaw)*.25)
        if (free(back,.02)) yield* travel(back,1.4,.06,undefined,1)
        intent.gaze = young.eye
        intent.height = 0
        intent.neck = .15
        const mother = birds().pair[1]
        yield* until(() => mother.place?.key === 'rim' && !mother.flying,2.6)
        if (mother.place?.key === 'rim') { intent.roll = -.14; yield* rest(1.6) }
        // He saw it first.
        yield* rest(.3,{gaze:null, roll:0, neck:0, yaw:viewYaw, face:viewYaw, pitch:.14})
        say('happy')
        now.wiggle = 1
        perk(2.2)
        yield* rest(1)
      }
    },

    // It remembers him.
    chick:{
      first:0, every:190, keen:1.2, far:9, hold:5, dry:true,
      find:() => visiting(young => young.idle,() => THREE.MathUtils.smoothstep(since('hatch'),50,90)),
      lure:beneath,
      *act({with:young, spot}) {
        if (!(yield* peer(spot))) return
        visits++
        intent.gaze = young.eye
        young.play('peep')
        yield* rest(.5)
        say('happy')
        perk(1.6)
        yield* rest(.55)
        yield* visits%2 ? mimic(young) : landing(young)
      }
    }
  }

  // Whatever he does, it does, until it does it too well.
  function* mimic(young) {
    for (const way of [1,-1]) {
      yield* rest(.38,{roll:.32*way})
      young.play('tilt',way)
      yield* rest(.72)
    }
    yield* rest(.2,{roll:0})
    for (const force of [2.6,3.6]) {
      yield* rest(.18,{height:-.12})
      body.height.velocity += force
      yield* rest(.34,{height:.2})
      young.play('bounce')
      yield* rest(.6)
    }
    yield* rest(.26,{height:-.2})
    body.height.velocity += 4.6
    yield* rest(.4,{height:.26})
    young.play('tumble')
    yield* rest(.6)
    // Oh no.
    intent.eye = 1.8
    intent.gaze = birds().nest.at
    say('startled')
    yield* ease(.4,k => { intent.neck = .3; intent.shift = .2*k; intent.height = .1+.16*k })
    yield* until(() => young.up,1.8)
    // There it is.
    perk(2.4)
    blink(true)
    yield* rest(.7,{gaze:young.eye, shift:-.24, height:-.05})
    say('happy')
    now.wiggle = .9
    perk(2)
    yield* rest(.8,{shift:.06})
    // Did you see that? It can do that already.
    yield* rest(.45,{gaze:null, neck:0, shift:0, yaw:viewYaw, face:viewYaw, pitch:.1, eye:1.4})
    young.play('bounce')
    now.wiggle = .8
    perk(2.2)
    yield* rest(.9)
  }

  // Off the edge and down onto his head. Neither of them dares to move.
  function* landing(young) {
    yield* rest(.35,{roll:.14})
    intent.roll = 0
    intent.height = -.1
    intent.neck = 0
    intent.shift = 0
    // Facing the viewer, with a flat top to come down on.
    intent.gaze = null
    intent.nod = 0
    const turned = viewYaw+wrap(look.yaw.value-viewYaw)*.45
    young.play('launch',top)
    yield* rest(1.2,{yaw:turned, face:turned})
    intent.eye = 1.6
    yield* until(() => young.aboard,2.4)
    if (!young.aboard) return
    // Closer: there is not much of it.
    intent.frame.close = 2.7
    body.height.velocity -= .8
    yield* rest(.9,{still:true, height:-.2, eye:1.9})
    // Up there. On him. He looks at the viewer without moving anything else.
    yield* rest(1.5,{yaw:viewYaw, slow:true})
    yield* rest(1.1,{eye:1.2, lid:.6})
    // Somebody has noticed.
    birds().scold()
    yield* rest(1.1)
    yield* rest(.4,{lid:1, eye:1.5})
    if (young.aboard) young.play('back')
    // And up, so that it is not so far.
    yield* ease(.45,k => { intent.height = -.2+.44*k })
    intent.slow = false
    yield* until(() => !young.aboard && young.phase === 'out',2.4)
    yield* rest(.6,{gaze:young.eye, still:false})
    // He can breathe again.
    yield* rest(.5,{height:-.22, squint:true})
    say('happy')
    now.wiggle = 1
    perk(2.4)
    yield* rest(1,{squint:false, height:0})
  }
}
