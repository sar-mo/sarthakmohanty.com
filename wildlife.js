import { menagerie } from './zoo.js'
import { flora } from './flora.js'
import { banks } from './banks.js'
import { plants } from './plants.js'
import { garden } from './garden.js'
import { hibiscus } from './hibiscus.js'
import { fireweed } from './fireweed.js'
import { songbirds } from './songbirds.js'
import { ducks } from './ducks.js'
import { seaside } from './seaside.js'
import { rabbits } from './rabbits.js'
import { spider } from './spider.js'
import { crawlers } from './crawlers.js'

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
  songbirds:{make:songbirds, uses:['banks','plants','garden']},
  ducks:{make:ducks},
  seaside:{make:seaside},
  rabbits:{make:rabbits, uses:['garden']},
  spider:{make:spider},
  crawlers:{make:crawlers}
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
  world.flora = flora(scene,burn,sky,trail)
  world.zoo = menagerie(scene)
  const kinds = {}
  for (const [name,{make,uses}] of Object.entries(makers)) {
    await breath()
    try { world[name] = kinds[name] = make(view(world,name,uses)) } catch (error) { console.error(name,error) }
  }
  await breath()
  world.flora.settle()
  const all = Object.entries(kinds)
  const cost = {}
  return {
    kinds, cost, world,
    update(dt, time, focus, reach) {
      const {life, light} = world
      life.update(dt)
      life.heat(dt,world.blaze)
      life.now.hour = light.hour
      life.now.night = light.night
      life.now.dawn = sky.dawn.value
      for (const [name,kind] of all) {
        const from = import.meta.env.DEV ? performance.now() : 0
        kind.update?.(dt,time)
        if (import.meta.env.DEV) cost[name] = (cost[name] ?? 0)*.98+.02*(performance.now()-from)
      }
      world.flora.update(time,dt,world)
      world.zoo.update(focus,reach)
    }
  }
}
