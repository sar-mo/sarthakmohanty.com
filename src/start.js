/*
 * The first thing to run, and small, so that it does so at once: it settles who draws, and sends for
 * that one while all the rest is still on its way. Nobody has to download the other.
 */
import './drawing/renderer.js'
if (new URLSearchParams(location.search).has('cold')) await import('./drawing/cold.js')
import('./main.js')
