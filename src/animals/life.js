/*
 * What the animals know about each other. Everything alive is on one list, and
 * anything sudden is told to whoever is close enough to notice.
 *
 * A living thing: {kind, at:{x,y,z}, size, pace?, startled?(from, force, by),
 * free?, visited?(near), reply?()}. reply() is asked by the robot when it wants to
 * play: the animal does its own thing back, and says how long that takes, or 0 if
 * it would rather not. `free` is whether it is worth walking over to: able to
 * answer, and not in the middle of something. Only the animal knows, so nobody else
 * should guess from what it is doing. visited() is told again and
 * again while the robot is on its way and there, and `near` once it is close: who
 * is only pottering about potters on where it is, and has a look at who is coming.
 */
export function living() {
  const all = []
  const holds = new Map()
  const singed = new Map()
  let fires = [], look = 0, clock = 0
  // No rain yet. Everything that would care already asks: `rain` is how hard it
  // is coming down and `wet` is how soaked the ground is, both from 0 to 1.
  const weather = {rain:{value:0}, wet:{value:0}}
  return {
    all, weather,
    /* Is something burning within reach of a spot? */
    hot(x, z, reach = 1.4) { return fires.some(flame => Math.hypot(flame.x-x,flame.z-z) < reach) },
    /* Nobody stays beside a fire. Each is told now and then, not every frame. */
    heat(dt, blaze) {
      clock += dt
      if ((look += dt) < .4) return
      look = 0
      fires = blaze.burning.filter(flame => flame.age > flame.wait)
      if (!fires.length) return
      for (const thing of [...all]) {
        if (!thing.startled || thing.hidden || clock-(singed.get(thing) ?? -9) < 2.5) continue
        const flame = fires.find(({x,y,z}) => Math.hypot(x-thing.at.x,z-thing.at.z) < 1.5 && Math.abs(thing.at.y-y) < 1.4)
        if (!flame) continue
        singed.set(thing,clock)
        thing.startled(flame,.7,'fire')
      }
    },
    /* The ground soaks in a couple of minutes and takes many more to dry. */
    update(dt) {
      const {rain,wet} = weather
      if (rain.value > 0) wet.value = Math.min(1,wet.value+rain.value*dt/120)
      else if (wet.value > 0) wet.value = Math.max(0,wet.value-dt/600)
    },
    // Hours since midnight, how dark it is from 0 to 1, and how dewy.
    now:{hour:13, night:0, dawn:0},
    add(thing) { all.push(thing); return thing },
    remove(thing) { const i = all.indexOf(thing); if (i >= 0) all.splice(i,1) },
    /* The closest thing of some kinds, or null. */
    near(at, reach, kinds, except, accepts) {
      let best = null, far = reach
      for (const thing of all) {
        if (thing === except || kinds && !kinds.includes(thing.kind)) continue
        const d = Math.hypot(thing.at.x-at.x,thing.at.z-at.z)
        if (d < far && (!accepts || accepts(thing))) { far = d; best = thing }
      }
      return best
    },
    /* Something sudden: a shot, a gallop, a thump, a flapping of wings. */
    startle(at, reach, by, force = 1) {
      for (const thing of [...all]) {
        if (thing === by || !thing.startled) continue
        const d = Math.hypot(thing.at.x-at.x,thing.at.z-at.z)
        if (d < reach) thing.startled(at,force*(1-d/reach),by)
      }
    },
    /* A shot is as sudden all the way along as where it starts. */
    shot(origin, direction, length) {
      const from = {x:0,y:0,z:0}
      for (const thing of [...all]) {
        if (!thing.startled) continue
        const s = Math.max(0,Math.min(length,(thing.at.x-origin.x)*direction.x+(thing.at.z-origin.z)*direction.z))
        from.x = origin.x+direction.x*s; from.y = origin.y; from.z = origin.z+direction.z*s
        const d = Math.hypot(thing.at.x-from.x,thing.at.z-from.z)
        if (d < 14) thing.startled(from,2*(1-d/14),'shot')
      }
    },
    /* Perches, puddles and the like hold only so many. claim() is false if it
       is taken; the same animal may ask again. */
    claim(place, who) {
      const has = holds.get(place)
      if (has && has !== who) return false
      holds.set(place,who)
      return true
    },
    leave(place, who) { if (holds.get(place) === who) holds.delete(place) },
    holder(place) { return holds.get(place) ?? null }
  }
}
