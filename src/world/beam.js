import { height } from './terrain.js'

/* A shot, for whoever it goes past. */
export function beam(origin, direction, length) {
  const from = origin.clone(), way = direction.clone()
  return {
    from, way, length,
    /* The spot below it so far along, and so far to the side. */
    at:(along, aside = 0) => ({x:from.x+way.x*along-way.z*aside, z:from.z+way.z*along+way.x*aside}),
    /* How far along it something is, and how far to the side. */
    past:({x, z}) => [(x-from.x)*way.x+(z-from.z)*way.z,(z-from.z)*way.x-(x-from.x)*way.z],
    /* The nearest it comes to something, so far along. */
    nearest(spot) { return Math.max(0,Math.min(length,this.past(spot)[0])) },
    /* How high it goes by there. */
    over(along) { const {x,z} = this.at(along); return from.y+way.y*along-height(x,z) }
  }
}
