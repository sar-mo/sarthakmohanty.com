import * as THREE from 'three'
import { height } from '../../world/terrain.js'
import { flat } from '../range.js'

/*
 * Too far from the oak, and it is raining on him. But there is that leaf. It fits, and
 * after that there is no living with him.
 */
export function hat({before_, blink, body, dab, drips, during, ease, either, free, head, intent, jolt, now, perk, player,
  random, rest, say, shake, travel, view, viewYaw, visible, weather, wind}) {
  const front = new THREE.Vector3(view.x,0,view.z).normalize(), crown = new THREE.Vector3()
  const top = () => head.localToWorld(crown.set(0,.93,-.15))
  const above = new THREE.Vector3()
  const closer = close => { intent.frame = {at:new THREE.Vector3(player.x,height(player.x,player.z)+1.75,player.z), close, share:1} }
  // Behind it, so that both of them can be seen.
  const behind = leaf => new THREE.Vector3(leaf.x-front.x*1.75,0,leaf.z-front.z*1.75)
  // Somewhere clear of the plant, to be looked at.
  function stage(leaf) {
    const spot = new THREE.Vector3()
    let best = null, least = Infinity
    for (let i = 0; i < 24; i++) for (const far of [1.8,2.3,2.9]) {
      const angle = i/24*2*Math.PI
      spot.set(player.x+Math.sin(angle)*far,0,player.z+Math.cos(angle)*far)
      const cost = far-1.4*(Math.sin(angle)*front.x+Math.cos(angle)*front.z)
      if (cost < least && flat(spot,leaf) > 1.7 && free(spot,.1) && visible(spot)) { least = cost; best = spot.clone() }
    }
    return best
  }
  // One heavy drop, now that nothing is in its way.
  function* plop(side) {
    yield* rest(drips.over(top(),2.4))
    drips.burst(top(),7)
    dab?.(player)
    jolt.x.velocity += .5*side
  }

  function* fetch(leaf) {
    // It is coming down on him. It is not coming down under there.
    intent.squint = true
    intent.height = -.2
    intent.pitch = -.15
    yield* rest(.35)
    intent.squint = false
    intent.gaze = leaf.at
    intent.eye = 1.6
    intent.neck = .1
    perk(1.6)
    yield* rest(.55)
    intent.neck = 0
    if (!(yield* travel(behind(leaf),4,.1)) || !leaf.ready) return false
    // Nose under the edge of it. A bit further.
    intent.face = viewYaw
    closer(1.35)
    intent.low = true
    intent.height = -.6
    intent.eye = 1.2
    yield* rest(.4)
    intent.gaze = null
    intent.yaw = viewYaw
    yield* ease(.4,k => { intent.shift = .5*k; intent.pitch = -.2+.15*k })
    for (const side of [.5,-.4]) { intent.roll = .14*side; leaf.stalk.nudge(1.6*side,-1); yield* rest(.16) }
    intent.roll = 0
    if (!leaf.toss()) return false
    // Up it goes.
    intent.low = false
    intent.height = .2
    intent.shift = .1
    body.height.velocity += 4.5
    intent.pitch = .5
    intent.eye = 1.7
    yield* rest(.6)
    intent.pitch = .05
    intent.height = 0
    intent.shift = 0
    for (let t = 0; t < .5 && !leaf.worn;) t += yield
    if (!leaf.worn) return false
    // And everything goes dark.
    dab?.(player)
    body.height.velocity -= 3
    intent.height = -.16
    intent.still = true
    yield* rest(.75)
    return true
  }

  // Out from under it, an inch at a time, to see who is there.
  function* peek(leaf) {
    const side = either(1)
    closer(1.65)
    intent.yaw = intent.face = viewYaw
    intent.height = -.12
    intent.lid = .8
    leaf.brim = 1
    yield* ease(.35,k => { leaf.brim = 1-.45*k; intent.pitch = .05+.17*k })
    intent.roll = .16*side
    yield* rest(.5)
    intent.roll = -.12*side
    blink()
    yield* rest(.45)
    intent.roll = 0
    yield* ease(.3,k => { leaf.brim = .55*(1-k); intent.pitch = .22 })
    intent.lid = 1
    intent.still = false
    intent.eye = 1.6
    // It is still raining. Just not here. He looks up at the edge of it, and one goes past his nose.
    above.copy(head.localToWorld(crown.set(0,.9,-1.6)))
    intent.pitch = .42
    yield* rest(.55)
    yield* ease(.35,k => { intent.pitch = .42-.5*k })
    yield* rest(.2)
    intent.pitch = .16
    intent.height = .06
    perk(2)
    say?.('happy')
    now.wiggle = .5
    yield* rest(.55)
  }

  // Nobody else has got one of these.
  function* strut(leaf) {
    const spot = stage(leaf), side = spot ? Math.sign((spot.x-player.x)*front.z-(spot.z-player.z)*front.x) || 1 : either(1)
    leaf.brim = 0
    intent.yaw = viewYaw
    intent.lid = .55
    intent.neck = .24
    closer(1.35)
    let step = 0
    if (spot) yield* during(travel(spot,1.7,.1,undefined,1),dt => {
      step += dt
      intent.height = .03+.09*Math.abs(Math.sin(step*7))
      intent.roll = .1*Math.sin(step*7)
      intent.pitch = .26
      intent.frame.at.set(player.x,height(player.x,player.z)+1.75,player.z)
    })
    intent.goal = null
    intent.face = viewYaw
    closer(1.5)
    // This side. And this side.
    for (const way of [side,-side]) {
      intent.yaw = viewYaw+.95*way
      intent.pitch = .3
      intent.height = .1
      intent.roll = -.1*way
      intent.lid = .4
      yield* rest(.42)
      perk(1.3)
      yield* rest(.5)
    }
    intent.roll = 0
    intent.yaw = viewYaw
    intent.pitch = .16
    intent.lid = .6
    intent.eye = 1.35
    say?.('happy')
    now.wiggle = .8
    yield* rest(.75)
  }

  // A bow, for the applause. There is a good deal of water up there.
  function* bow(leaf, deep) {
    intent.lid = .5
    intent.neck = .1
    yield* ease(.45,k => { intent.pitch = .16-(deep ? .7 : .55)*k; intent.height = -.22*k; intent.lean = .12*k })
    yield* rest(.45)
    if (deep) leaf.off(front.x*1.5,.5,front.z*1.5)
    yield* rest(deep ? .5 : .15)
    intent.lean = 0
  }

  // Everything he does while he has it on. It ends when he has not.
  function* swank(leaf) {
    yield* strut(leaf)
    yield* bow(leaf,false)
    // That was cold.
    intent.pitch = .1
    intent.height = 0
    intent.lid = 1
    intent.eye = 1.7
    perk(1.6)
    blink(true)
    yield* rest(.5)
    // A foot goes out from under it, to be sure. Yes. That is rain.
    const paw = before_(new THREE.Vector3(),either(1)), lands = drips.over(paw,2.2)
    if (weather.rain.value > .1) {
      intent.paw = intent.gaze = paw
      yield* rest(lands)
      drips.burst(paw,6)
      dab?.(paw)
      yield* rest(.3)
      intent.paw = intent.gaze = null
    }
    // He has it to himself, and all the time in the world.
    intent.yaw = viewYaw
    intent.pitch = .24
    intent.neck = .24
    intent.lid = .38
    say?.('happy')
    const windy = weather.rain.value > .3 && random() < .6
    if (windy) wind.blow()
    for (let t = 0; t < (windy ? 5 : 1.6);) { intent.roll = .11*Math.sin(t*4); intent.height = .06+.04*Math.sin(t*8); t += yield }
    intent.roll = 0
    yield* bow(leaf,true)
    while (leaf.worn) yield
  }

  function* without(leaf) {
    intent.paw = intent.goal = intent.gaze = null
    intent.still = false
    intent.lean = 0
    // He has not noticed.
    const bowed = intent.pitch < -.2
    if (!bowed) { intent.yaw = viewYaw; intent.pitch = .24; intent.lid = .38; yield* rest(.55) }
    if (weather.rain.value > .1) yield* plop(either(1))
    intent.lid = 1
    intent.neck = 0
    intent.roll = 0
    intent.height = -.12
    intent.eye = 1.9
    say?.('startled')
    blink()
    yield* rest(.25)
    // There it goes.
    intent.gaze = leaf.at
    intent.frame = null
    perk(1)
    for (let t = 0; t < 4.5 && leaf.state === 'loose';) t += yield
    yield* rest(.35)
    yield* ease(.4,k => { intent.height = -.12-.2*k; intent.lid = 1-.4*k; intent.eye = 1.9-.9*k })
    yield* rest(.45)
    // To whoever saw that:
    intent.gaze = null
    intent.yaw = intent.face = viewYaw
    intent.pitch = -.04
    yield* rest(.6)
    blink()
    yield* rest(.25)
    intent.lid = 1
    intent.pitch = .1
    intent.height = 0
    yield* shake()
  }

  return {
    *hat() {
      const plants = now.wild?.docks
      let leaf = plants?.hat
      if (!leaf) {
        leaf = plants?.near(player)
        if (!leaf || !(yield* fetch(leaf))) return
        yield* peek(leaf)
      }
      const run = swank(leaf)
      for (let step = run.next(); !step.done && leaf.worn; step = run.next(yield));
      run.return()
      leaf.brim = 0
      yield* without(leaf)
    }
  }
}
