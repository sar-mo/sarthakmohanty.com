import { growSkin } from '../../shading/foams/skin.js'
import { tide } from './tide.js'

/*
 * Foam as a skin that tears. It is there or not there, with a pull along its edges like
 * that of a real film. While it is fresh it closes over its holes. Then bubbles go, their
 * holes widen and run into each other until only threads are left, and those snap and
 * draw themselves up into drops. Its rim is a row of bubbles, with smaller ones let into it.
 */
export const skin = {makes:world => tide(world,growSkin)}
