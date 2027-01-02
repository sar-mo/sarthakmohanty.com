import * as THREE from 'three'
import { banks, base, lookUp } from './clouds.js'
import { chart } from './chart.js'
import { vaultMaterial } from './vault.js'

/*
 * What is overhead, for whoever looks up. From above nobody ever sees it, so it costs
 * nothing until somebody looks through his eyes. It is worked out from the direction alone.
 *
 * Fair-weather cloud stands in banks, one behind the other, each on a flat base of its own:
 * the further off, the lower and smaller. What is right overhead is seen from below. The
 * weather comes in from the sea, so it says how things are in the west and in the east.
 */
// How much cloud a hole takes: the lower, the more of them.
const torn = .715

function thrown(home, k, n) {
  let h = Math.imul(home,374761393)+Math.imul(k,668265263)+Math.imul(n,2246822519)
  h = Math.imul(h^h>>>13,1274126177)
  return ((h^h>>>16)&65535)/65535
}
const {smoothstep, lerp} = THREE.MathUtils

/*
 * How much cloud there is in front of a place in the sky, from 0 to 1. The same sum as in
 * the shader, without the paint: the meadow has to get dark when the sun goes in.
 */
export function cloudAt({x,y,z}, sky, sheets, time) {
  const {skies, cloudDrift, cloudMap, rays} = sky, drift = cloudDrift.value, flat = Math.hypot(x,z), rise = y/Math.max(flat,.02)
  if (y < .004) return 0
  const west = skies.value[0], east = skies.value[1], side = smoothstep(x/Math.max(flat,.4),-.8,.8)
  const heaped = lerp(west.x,east.x,side), heavy = lerp(west.y,east.y,side)
  const laden = smoothstep(heavy,.48,.85), angle = Math.atan2(z,x)
  let left = 1
  for (let k = 0; k < banks.length && left > .02 && laden < 1; k++) {
    const [low,times,,soon] = banks[k]
    if (rise < low*.7 || rise > low+5/times) continue
    const turn = (angle/6.2831853+k*.613+drift.x*(.5-.06*k))*times, home = Math.floor(turn), which = (home%times+times)%times
    const one = thrown(which,k,1), two = thrown(which,k,2), three = thrown(which,k,3), four = thrown(which,k,4)
    const half = Math.PI/times, off = (turn-home-.5)*2*half, wide = Math.tan(half)*2
    const grown = smoothstep(Math.max(heaped,heavy*.75)*.92+soon-.02-one+.1*Math.sin(time*.021+two*40)+.34*Math.cos((angle-off)*5+k*2.3),0,.3)
    if (grown < .02) continue
    const big = (.42+.58*two*(2-two))*(.2+.8*grown)
    let u = (Math.tan(off)/wide-(three-.5)*(1-big))/big
    const v = (rise/Math.cos(off)-low*(.74+.52*three))*(.72+.8*four*four+.09*k+.7*smoothstep(heavy,.3,.8))/wide/big+base
    if (Math.abs(u) > .5 || v < base || v > .98) continue
    if (two > .5) u = -u
    if (lookUp(sheets.heaps.image,(Math.floor(three*8)%4+u+.5)*.25,(Math.floor(three*2)%2+v)*.5) > .52) left *= 1-(1-laden)*(1-rays.value.x)
  }
  const gloomy = smoothstep(heavy,.05,.5), reach = Math.max(smoothstep(y,.4,.75),gloomy)
  const qx = x/(y+.1)*.24-drift.x*1.6, qz = z/(y+.1)*.24-drift.y*.8
  const luck = lookUp(cloudMap.value.image,qx*.25+.2,qz*.25+.2)
  const line = lerp(Math.max(.5,.5+(luck-.2-.36*heaped)*2.4),.74-.82*heavy-.5*smoothstep(heavy,.75,1)+(luck-.5)*1.5-.45*smoothstep(heavy,.5,.8)*smoothstep(y,.35,.7),gloomy)+rays.value.x*.9*(1-laden)+(1-reach)*.6
  const {x:sx,y:sy,z:sz} = sky.orb.value, far = (x/(y+.1)-sx/(Math.max(sy,.12)+.1))**2+(z/(y+.1)-sz/(Math.max(sy,.12)+.1))**2
  const thin = lookUp(cloudMap.value.image,qx*.8+.37,qz*.8+.37)+(lookUp(cloudMap.value.image,qx*2.6+drift.x*2.1+.11,qz*2.6-drift.y*1.7+.11)-.5)*.24+.17*Math.exp(-far*3)
  // Through thin cloud there is still half a sun.
  const open = Math.max(smoothstep(thin,torn,torn+.07),.55*smoothstep(thin,torn-.2,torn))
  const on = lerp(smoothstep(lookUp(sheets.bellies.image,qx,qz)-line,-.06*laden,.018+.04*laden),1,laden*.85)*(1-rays.value.x*laden*open)
  return 1-left*(1-on*lerp(1,smoothstep(y,.015,.07),gloomy))
}

/* One of the sheets of painted cloud. */
function sheet(name, w, h) {
  const map = chart(name,w,h)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  return map
}

export function heavens(scene, sky, sun) {
  const uniforms = {...sky, sunlight:{value:sun.color}, low:{value:scene.background}, clock:{value:0}, toFar:{value:new THREE.Matrix4()}}
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2,2),vaultMaterial(uniforms))
  const turned = new THREE.Matrix4()
  const sheets = {heaps:sheet('heaps',1024,512), bellies:sheet('bellies',256,256), billows:sheet('billows',256,256)}
  let hidden = 0
  sky.heapMap.value = sheets.heaps
  sky.bellyMap.value = sheets.bellies
  sky.billowMap.value = sheets.billows
  mesh.frustumCulled = false
  // After everything solid, so that nothing is painted that something stands in front of.
  mesh.renderOrder = 99
  mesh.visible = false
  scene.add(mesh)
  // Only which way whoever is looking is turned matters. Nobody gets any nearer to the sky.
  mesh.onBeforeRender = (_, __, camera) => {
    const {elements:e} = camera.projectionMatrix
    uniforms.toFar.value.set(1/e[0],0,0,e[8]/e[0], 0,1/e[5],0,e[9]/e[5], 0,0,0,-1, 0,0,0,1).premultiply(turned.extractRotation(camera.matrixWorld))
  }
  return {
    get shown() { return mesh.visible },
    set shown(on) { mesh.visible = on },
    update(dt, time) {
      uniforms.clock.value = time
      // It takes a moment to go behind something.
      hidden += (cloudAt(sky.orb.value,sky,sheets,time)-hidden)*(1-Math.exp(-dt*1.4))
      sky.rays.value.y = hidden
    }
  }
}
