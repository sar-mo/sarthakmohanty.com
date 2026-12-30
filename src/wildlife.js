import { deal } from './random.js'
import { nearing } from './plants/near.js'
import { menagerie } from './animals/zoo.js'
import { gauze } from './animals/gauze.js'
import { flora } from './plants/flora.js'
import { banks } from './plants/banks.js'
import { plants } from './plants/plants.js'
import { garden } from './plants/garden.js'
import { hibiscus } from './plants/hibiscus.js'
import { fireweed } from './plants/fireweed.js'
import { songbirds } from './animals/songbirds.js'
import { ducks } from './animals/ducks.js'
import { seaside } from './animals/seaside.js'
import { rabbits } from './animals/rabbits.js'
import { spider } from './animals/spider.js'
import { crawlers } from './animals/crawlers.js'
import { dragonflies } from './animals/dragonfly.js'
import { snails } from './animals/snails.js'
import { hoppers } from './animals/hoppers.js'
import { passing } from './animals/passing.js'
import { motes } from './world/motes.js'

/*
 * Everything that lives here besides the robot. It is put together a piece at a
 * time behind the veil, so that the page still answers meanwhile, and the whole
 * world comes into view at once.
 */
// In the order they are made, with whichever of the others each one looks at. Any
// of them may be missing, if it could not be made, so they ask with a `?.`.
const makers = {
  banks:{make:banks},
  plants:{make:plants},
  garden:{make:garden},
  hibiscus:{make:hibiscus, uses:['fireweed']},
  fireweed:{make:fireweed, uses:['hibiscus']},
  songbirds:{make:songbirds, uses:['banks','garden']},
  ducks:{make:ducks},
  seaside:{make:seaside},
  rabbits:{make:rabbits, uses:['garden']},
  spider:{make:spider},
  crawlers:{make:crawlers},
  snails:{make:snails, uses:['garden']},
  dragonflies:{make:dragonflies, uses:['banks']},
  // For whoever looks out of his eyes, and nobody else.
  hoppers:{make:hoppers},
  passing:{make:passing},
  motes:{make:motes}
}
/* The world as one of them sees it. While developing, using another without
   saying so above is reported, or nobody would know that they are connected. */
function view(world, name, uses = []) {
  if (!import.meta.env.DEV) return world
  return new Proxy(world,{get(all, key) {
    if (key in makers && key !== name && !uses.includes(key)) {
      uses = [...uses,key]
      console.error(`${name} uses ${key} without saying so in wildlife.js`)
    }
    return all[key]
  }})
}
const breath = () => new Promise(done => setTimeout(done))

export async function wildlife(world) {
  const {scene, burn, sky, trail} = world
  deal(3)
  world.flora = flora(scene,burn,sky,trail)
  world.zoo = menagerie(scene,{late:true})
  world.gauze = gauze(scene)
  const kinds = {}
  // Each kind has dice of its own, whatever else is loading in between.
  let part = 4
  for (const [name,{make,uses}] of Object.entries(makers)) {
    await breath()
    deal(part++)
    world.loaded?.((part-4)/Object.keys(makers).length)
    try { world[name] = kinds[name] = make(view(world,name,uses)) } catch (error) { console.error(name,error) }
  }
  await breath()
  deal(part)
  world.flora.settle()
  const all = Object.entries(kinds)
  const cost = {}, failed = new Set()
  return {
    kinds, cost, world,
    /* `far` is from how far off the smallest of them have to be there, if it is further than usual. */
    update(dt, time, focus, reach, far) {
      const {life, light} = world
      life.now.far = far
      life.heat(dt,world.blaze)
      life.now.hour = light.hour
      life.now.night = light.night
      life.now.dawn = sky.dawn.value
      for (const [name,kind] of all) {
        const from = import.meta.env.DEV ? performance.now() : 0
        // Each is a guest here. One that fails stands still, and the rest live on.
        if (!failed.has(name)) try { kind.update?.(dt,time) } catch (error) { failed.add(name); console.error(name,error) }
        if (import.meta.env.DEV) cost[name] = (cost[name] ?? 0)*.98+.02*(performance.now()-from)
      }
      world.flora.update(time,dt,world)
      world.zoo.update(focus,reach,nearing.camera)
      world.gauze.update(focus,reach)
    }
  }
}
