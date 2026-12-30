/*
 * The first thing to run, and small, so that it does so at once: it settles who draws, and sends for
 * that one while all the rest is still on its way. Nobody has to download the others.
 */
import './drawing/renderer.js'
import { asked } from './nodes/trial.js'
if (asked.has('cold')) await import('./drawing/cold.js')
import('./main.js')
