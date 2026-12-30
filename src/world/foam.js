import { rafts } from './foams/rafts.js'
import { ribbons } from './foams/ribbons.js'
import { skin } from './foams/skin.js'

/*
 * White water, wherever it is: on the sea, on the sand, or down the steps of the stream.
 * There are several ways to draw it, to choose from in #debug. How each is drawn is in shading/froth.js.
 * They all answer the same four questions, and only the chosen one is ever built:
 *
 * - `foamOnSea`: p is the place and s how far out that is, edge how far up the sand the water
 *   has got, amount how thick the foam lies, and wave the breaker here (see shore.js).
 * - `foamOnBrook`: way is along the stream and across it.
 * - `foamOverStep`: where the stream drops. past is how far below the lip, and held how much
 *   water comes over it.
 * - `foamOnSand`: what the last wave left lying.
 *
 * x is whether there is any here, y how light it is, and z how much it shades the water.
 */

// `hearty` ones are carried along whole by the water, see shading/foams/hearty.js. The last three have
// a life of their own on it.
const hearty = {hearty:true}
export const foams = {current:{}, paper:hearty, net:hearty, blocks:hearty, strokes:hearty, woodcut:hearty, skin, ribbons, rafts}

// What the living ones keep, for whoever draws the sea, the sand and the stream.
const uniforms = {foamMap:{value:null}, brookFoam:{value:null}}
const worn = new Set()
const asked = new URLSearchParams(location.search).get('foam')
let chosen = Object.hasOwn(foams,asked) && !foams[asked].makes ? asked : 'current', world = null, living = null
export const foam = {
  names:Object.keys(foams),
  uniforms,
  get choice() { return chosen },
  /* What the beach has to know of it: is it `hearty`, or does it keep itself? */
  get kind() { return {hearty:!!foams[chosen].hearty, kept:!!foams[chosen].makes} },
  set choice(name) {
    if (name === chosen || !foams[name]) return
    // Not every graphics card can keep numbers in a picture.
    if (foams[name].makes && !(world && (world.renderer.isWebGPURenderer || ['float','half_float'].some(kind => world.renderer.extensions.has(`EXT_color_buffer_${kind}`))))) return
    living?.clear()
    chosen = name
    living = foams[name].makes?.(world) ?? null
    uniforms.foamMap.value = living?.map ?? null
    uniforms.brookFoam.value = living?.runs ?? null
    for (const material of worn) material.lather(name)
  },
  /* Everything a living foam may want to know about. */
  meet(all) {
    world = all
    if (Object.hasOwn(foams,asked)) foam.choice = asked
  },
  /* One moment more, along the stretch of the coast that is in view. */
  render(renderer, dt, focus, reach) {
    if (!living) return
    living.render(renderer,dt,focus,reach)
    uniforms.foamMap.value = living.map ?? null
  },
  /* The same for the stream. */
  brook(renderer, dt, focus, reach) {
    if (!living?.brook) return
    living.brook(renderer,dt,focus,reach)
    uniforms.brookFoam.value = living.runs ?? null
  },
  /* For a material that can `lather`: it is then made again with another foam. */
  wears(material) {
    worn.add(material)
    return material
  }
}
