/* Small sums that turn up everywhere. */

/* Somewhere between two numbers, as the dice will have it. */
export const between = (a, b) => a+Math.random()*(b-a)
/* From 0 at a to 1 at b, gently at both ends. */
export const smooth = (a, b, v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t) }
/* An angle the short way round. */
export const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))
/* How far apart two are over the ground, however high either is. */
export const flat = (a, b) => Math.hypot(a.x-b.x,a.z-b.z)
