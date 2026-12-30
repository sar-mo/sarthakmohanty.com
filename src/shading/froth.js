import * as current from './foam.js'
import * as blocks from './foams/blocks.js'
import * as net from './foams/net.js'
import * as paper from './foams/paper.js'
import * as rafts from './foams/rafts.js'
import { ribbons } from './foams/ribbons.js'
import { skin } from './foams/skin.js'
import * as strokes from './foams/strokes.js'
import * as woodcut from './foams/woodcut.js'

/*
 * How each of the foams of world/foam.js is drawn. All have the four functions that are named there. A
 * `hearty` one gets `ride`, `form` and `brink` after the usual arguments and gives `laid` back as w, see
 * foams/hearty.js. `foamSpot` is where to ask how much there is: blocks each ask once, for all of
 * themselves. A foam with a life of its own is a function
 * of the slots it reads (foamMap, brookFoam) that gives the same four, and says `kept`.
 */
const foams = {current, blocks, net, paper, rafts, ribbons, skin, strokes, woodcut}

/* The one in use, for whoever draws foam. Asked again each time the material is made. */
export const froth = (name, slots) => {
  const foam = foams[name] ?? current
  return {foamSpot:p => p, ...typeof foam === 'function' ? foam(slots) : foam}
}
