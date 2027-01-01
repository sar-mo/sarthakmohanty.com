/*
 * What the animals know about each other. Everything alive is on one list, and
 * anything sudden is told to whoever is close enough to notice.
 *
 * A living thing: {kind, at:{x,y,z}, size, startled?(from, force, by),
 * dodge?(way, room, beam), noticed?(from), shown?, free?, bears?(pace), visited?(near), reply?(), mind?}. reply() is asked by the robot when it wants to
 * play: the animal does its own thing back, and says how long that takes, or 0 if
 * it would rather not. `free` is whether it is worth walking over to: able to
 * answer, and not in the middle of something. Only the animal knows, so nobody else
 * should guess from what it is doing. bears() is how near it lets him come at that pace,
 * before it minds, and there too only it can say: a bold one lets him nearer than a shy
 * one, and an old friend nearer than a stranger. visited() is told again and
 * again while the robot is on its way and there, and `near` once it is close: who
 * is only pottering about potters on where it is, and has a look at who is coming.
 * `shown` is false while there is nothing of it to be seen: down a hole, or still out at sea.
 * noticed() is told when there is something to look up at, and nothing to fear.
 * dodge() is told while he takes aim at it, and again for as long as it is in the way: `way` is
 * off to the nearer side, `room` how far it still has to go. Who has none is startled from there.
 * Several may be of one `mind`, like a family of ducks, and are told things as one.
 */
export function living(weather) {
  const all = []
  const holds = new Map()
  const singed = new Map()
  let fires = [], look = 0, clock = 0
  /* Every mind hears it once, wherever it is worst placed, and nobody is startled by themselves.
     `reach` gives how hard it is for somebody there, if it is anything at all, and where from. */
  function tell(by, reach, how = 'startled') {
    const own = by?.mind ?? by, heard = new Map()
    for (const thing of all) {
      const mind = thing.mind ?? thing
      if (!thing[how] || mind === own) continue
      const felt = reach(thing.at)
      if (felt && !(heard.get(mind)?.force >= felt.force)) heard.set(mind,{thing,...felt})
    }
    for (const {thing,from,force} of heard.values()) thing[how](from,force,by)
  }
  const from = (at, reach, force) => spot => {
    const d = Math.hypot(spot.x-at.x,spot.z-at.z)
    return d < reach && {from:at,force:force*(1-d/reach)}
  }
  return {
    // Its `rain` is how hard it is coming down and `wet` how soaked the ground is, from 0 to 1.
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
        if (!thing.startled || thing.shown === false || clock-(singed.get(thing) ?? -9) < 2.5) continue
        const flame = fires.find(({x,y,z}) => Math.hypot(x-thing.at.x,z-thing.at.z) < 1.5 && Math.abs(thing.at.y-y) < 1.4)
        if (!flame) continue
        singed.set(thing,clock)
        thing.startled(flame,.7,'fire')
      }
    },
    // Hours since midnight, how dark it is from 0 to 1, and how dewy.
    now:{hour:13, night:0, dawn:0},
    add(thing) { all.push(thing); return thing },
    /* The closest thing of some kinds that is there to be seen, or null. */
    near(at, reach, kinds, except, accepts) {
      let best = null, far = reach
      for (const thing of all) {
        if (thing === except || thing.shown === false || kinds && !kinds.includes(thing.kind)) continue
        const d = Math.hypot(thing.at.x-at.x,thing.at.z-at.z)
        if (d < far && (!accepts || accepts(thing))) { far = d; best = thing }
      }
      return best
    },
    /* Something sudden: a shot, a gallop, a thump, a flapping of wings. */
    startle(at, reach, by, force = 1) { tell(by,from(at,reach,force)) },
    /* Something worth a look: he says hello, or there is a rainbow. */
    greet(at, reach) { tell(null,from(at,reach,1),'noticed') },
    /* He is taking aim along there, for so many seconds now. Everyone sees the glow, the nearest
       first, and nobody waits for what comes after it. */
    aimed(beam, since) {
      for (const thing of all) {
        if (!(thing.dodge || thing.startled) || thing.rooted || thing.shown === false) continue
        const [along,aside] = beam.past(thing.at), high = beam.from.y+beam.way.y*along-thing.at.y
        const room = 1+thing.size*.5-Math.abs(aside)
        if (room < 0 || along < 0 || along > beam.length+.8 || high > 3.2 || high < -1.2 || since < .05+along*.004) continue
        const side = Math.sign(aside) || 1, flat = Math.hypot(beam.way.x,beam.way.z) || 1
        const way = {x:-beam.way.z*side/flat, z:beam.way.x*side/flat}
        if (thing.dodge) thing.dodge(way,room,beam)
        else thing.startled({x:thing.at.x-way.x*.5,y:thing.at.y,z:thing.at.z-way.z*.5},.9,'aim')
      }
    },
    /* A shot is as sudden all the way along as where it starts. */
    shot(beam) {
      tell('shot',at => {
        const from = {...beam.at(beam.nearest(at)),y:beam.from.y}, d = Math.hypot(at.x-from.x,at.z-from.z)
        return d < 14 && {from,force:2*(1-d/14)}
      })
    },
    /* Perches, puddles and the like hold only so many. claim() is false if it
       is taken; the same animal may ask again. */
    claim(place, who) {
      if (!this.open(place,who)) return false
      holds.set(place,who)
      return true
    },
    leave(place, who) { if (holds.get(place) === who) holds.delete(place) },
    holder(place) { return holds.get(place) ?? null },
    /* Whether nobody else has it. */
    open(place, who) { const has = holds.get(place); return !has || has === who }
  }
}
