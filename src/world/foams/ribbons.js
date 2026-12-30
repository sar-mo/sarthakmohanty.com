import { growRibbons } from '../../shading/foams/ribbons.js'
import { tide } from './tide.js'

/*
 * Foam in strands. Every breaker lays them down one behind the other along its crest, and
 * from then on they go where the water goes: pushed together on the way up, drawn into
 * scallops on the way back. They part like brush strokes running dry.
 */
export const ribbons = {makes:world => tide(world,growRibbons)}
