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
 * Everything that lives here besides the robot. It arrives after the first
 * picture is up, so nobody on a slow connection waits for a duck, and it is put
 * together a piece at a time between frames, out of sight until the graphics card
 * is ready for it.
 */
const makers = {banks, plants, garden, hibiscus, fireweed, songbirds, ducks, seaside, rabbits, spider, crawlers}
const breath = () => new Promise(done => setTimeout(done,16))

export async function wildlife(world) {
  const {scene, burn, sky, trail, build} = world
  const here = new Set(scene.children)
  const waiting = []
  const hide = () => {
    for (const thing of scene.children) {
      if (here.has(thing)) continue
      here.add(thing)
      if (!thing.visible || thing.isLight) continue
      thing.visible = false
      waiting.push(thing)
    }
  }
  world.flora = flora(scene,burn,sky,trail)
  world.zoo = menagerie(scene)
  const kinds = {}
  for (const [name,make] of Object.entries(makers)) {
    await breath()
    try { world[name] = kinds[name] = make(world) } catch (error) { console.error(name,error) }
    hide()
  }
  await breath()
  world.flora.settle()
  hide()
  await build(scene)
  // A few at a time, since each one still has to be sent over.
  while (waiting.length) {
    await breath()
    for (const thing of waiting.splice(0,12)) thing.visible = true
  }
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
