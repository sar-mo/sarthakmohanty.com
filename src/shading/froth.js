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
 * The foams of world/foam.js once more, made of nodes. Each has the same four functions as the GLSL.
 * What stood in a global there is asked for here instead: a `hearty` one gets `ride`, `form` and `brink`
 * after the usual arguments and gives `laid` back as w. A foam with a life of its own is a function
 * of the slots it reads (foamMap, brookFoam) that gives the same four, and says `kept`.
 */
const foams = {current, blocks, net, paper, rafts, ribbons, skin, strokes, woodcut}

/* The one in use, for whoever draws foam. Asked again each time the material is made. */
export const froth = (name, slots) => {
  const foam = foams[name] ?? current
  return {foamSpot:p => p, ...typeof foam === 'function' ? foam(slots) : foam}
}
