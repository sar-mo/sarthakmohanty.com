import * as THREE from 'three'

const {lerp, smoothstep, clamp} = THREE.MathUtils

/*
 * What the sky looks like at each height of the sun, for whoever stands under it. From above
 * a few looks are enough. In here the sun really goes down, and everything it does on the
 * way there has colors of its own: overhead, halfway down, low on the side the sun is, low
 * on the other side, and then the clouds, where they are lit, where they are not, and at
 * the bottom. The last is the sunlight itself.
 */
const kinds = ['zenith','middle','glow','counter','lit','shade','under','sun']
const look = (at, ...colors) => ({at,colors:colors.map(c => new THREE.Color(c))})
const night = look(-13,'#0a1030','#111a40','#1f2b52','#18213f','#3c4a7c','#1a2347','#141b3a','#a9c0ff')
const noon = look(26,'#3f86cf','#83b8e6','#e9ebe4','#d3e3ec','#ffffff','#a9bfdb','#8ba3c6','#fffaef')
const evening = [night,
  look(-8.5,'#14225a','#2b4389','#8a86b4','#33406f','#56689f','#28346a','#33396f','#8fa6e0'),
  look(-4,'#26367c','#6a609f','#f08a5c','#6c6397','#c9799a','#4b4478','#d9617c','#ff8a5c'),
  look(0,'#3c549f','#a585b0','#ff9a50','#b98cab','#ffb07a','#7d6596','#f2735c','#ff7d3e'),
  look(8,'#4a78bd','#a3b4d3','#ffd08c','#d4c0cb','#ffe5ba','#a998ba','#c98f98','#ffb468'),
  noon]
const morning = [night,
  look(-8.5,'#16275e','#32508f','#8f93bf','#3c4c7c','#5f74aa','#2c3a70','#343f75','#9fb2e6'),
  look(-4,'#345296','#8f95c8','#f9b3a0','#8783b4','#e09db0','#5f5f95','#e8899a','#ffab90'),
  look(0,'#5a85c9','#b3b5dc','#ffc39a','#d3b0cc','#ffd2ba','#918dbd','#f5a29a','#ffa984'),
  look(8,'#5b93d3','#a5c4e6','#ffe3c0','#dcd3df','#fff0de','#a7b0d2','#b9aac6','#ffd9b0'),
  noon]

export function hours() {
  const now = Object.fromEntries(kinds.map(kind => [kind,new THREE.Color()])), one = new THREE.Color()
  const orb = new THREE.Vector3(), moon = new THREE.Vector3(-5,7.5,-5.5).normalize(), light = new THREE.Vector3()
  return {
    now, orb, moon, light,
    /* How high the sun stands, in degrees. */
    height:0,
    /* How much of the light comes straight from the sun or the moon. In between neither does. */
    direct:1,
    at(hour, rise, set) {
      const through = (hour-rise)/(set-rise)
      const high = Math.max(-40,58*Math.sin(Math.PI*clamp(through,-.4,1.4)))
      this.height = high
      // Up in the east, round by the south and into the sea, and past noon it stands where
      // it does for whoever looks from above.
      const early = smoothstep(through,0,.56)
      const round_ = lerp(lerp(-18,150,early),176,smoothstep(through,.5,1))*Math.PI/180
      const up = high*Math.PI/180
      orb.set(Math.cos(round_)*Math.cos(up),Math.sin(up),Math.sin(round_)*Math.cos(up))
      const looks = through < .5 ? morning : evening
      let i = 0
      while (i < looks.length-2 && high > looks[i+1].at) i++
      const k = clamp((high-looks[i].at)/(looks[i+1].at-looks[i].at),0,1)
      kinds.forEach((kind,n) => now[kind].copy(looks[i].colors[n]).lerp(one.copy(looks[i+1].colors[n]),k))
      // Shadows never get longer than the meadow, however low the sun is.
      const sunny = high > -6
      light.copy(sunny ? orb : moon)
      if (sunny && light.y < .17) { light.y = .17; light.normalize() }
      this.direct = sunny ? smoothstep(high,-4.5,6) : smoothstep(-high,7,13)
    }
  }
}
