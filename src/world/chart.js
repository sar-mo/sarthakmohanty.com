import { DataTexture, LinearFilter } from 'three'
import { surveyed } from './surveyed.js'

/* A picture of something the survey finds out, for the shaders. It is there at once, and empty until then. */
export function chart(name, wide, high, ...kind) {
  const map = new DataTexture(null,wide,high,...kind)
  map.magFilter = map.minFilter = LinearFilter
  surveyed(name).then(found => {
    map.image.data = found
    map.needsUpdate = true
  })
  return map
}
