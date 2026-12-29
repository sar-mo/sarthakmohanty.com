import * as THREE from 'three'

/* Now and then a gust crosses the field from one side to the other. */
export function wind(sky, first = 150+Math.random()*150) {
  const direction = new THREE.Vector3(.94,0,-.34).normalize()
  let wait = first
  let front = -99
  let end = 0
  let strength = 0
  let blowing = false
  return {
    direction,
    get blowing() { return blowing },
    get front() { return front },
    at(p) {
      if (!blowing) return 0
      const s = p.x*direction.x+p.z*direction.z-front
      return strength*(1-THREE.MathUtils.smoothstep(s,-1.2,1.8))*Math.exp(Math.min(s,0)*.17)
    },
    blow() { wait = 0 },
    calm() { front = end+1 },
    update(dt, focus) {
      wait -= dt
      if (!blowing && wait <= 0) {
        blowing = true
        const here = focus.x*direction.x+focus.z*direction.z
        front = here-19
        end = here+46
        strength = .8+Math.random()*.3
      }
      if (blowing) {
        front += 8.5*dt
        if (front > end) {
          blowing = false
          front = -99
          wait = 270+Math.random()*270
        }
      }
      sky.gust.value.set(direction.x,direction.z,front,blowing ? strength : 0)
    }
  }
}
