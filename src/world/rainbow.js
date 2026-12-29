import * as THREE from 'three'
import { bank, coastShader, grove, height, hillShader, seaward } from './terrain.js'

const big = 10.5, broad = 2.1
// How far off it likes to stand.
const far = [7.8,10.5]

/* The colours, from the outside in: soft, and in steps, as everything here is. */
export const bowShader = `
  vec3 bowColor(float t) {
    float s = clamp(t,0.,.999)*6., i = floor(s), f = smoothstep(.72,1.,s-i);
    vec3 list[7] = vec3[](vec3(1.,.36,.4),vec3(1.,.6,.26),vec3(1.,.87,.32),vec3(.45,.86,.45),vec3(.33,.68,1.),vec3(.66,.47,.98),vec3(.66,.47,.98));
    return mix(list[int(i)],list[int(i)+1],f);
  }
`
/* What has come off on him: how high the ground is under him, how far down him the
   colours have run, from 0 to 1, and how strong they are. */
export const stripes = {value:new THREE.Vector3()}

/*
 * After about half of the showers by day there is a rainbow. As with any other, it is
 * only there from a distance. Walk up to where it ends and it thins out, and is gone
 * before you arrive; and then there it is again, exactly as far away as before. Whoever
 * does stand in the end of it is the only one who cannot see it.
 */
export function rainbow(scene, camera, sky, weather, obstacles, random = Math.random) {
  const between = (a, b) => a+random()*(b-a)
  const foot = {value:new THREE.Vector3(0,-50,0)}, strength = {value:0}, side = {value:1}
  const shape = new THREE.PlaneGeometry(1,1,64,1)
  // Stands square to the viewer, one end here and the other a good way off.
  const mesh = new THREE.Mesh(shape,new THREE.ShaderMaterial({
    uniforms:{...sky, foot, strength, side},
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`
      uniform vec3 foot;
      uniform float side;
      varying vec3 at;
      varying vec2 on;
      void main() {
        // A little of it goes into the ground, wherever the ground happens to be.
        float a = mix(-.16,3.3,uv.x), r = ${big.toFixed(2)}+(uv.y-.5)*${broad.toFixed(2)};
        vec2 p = vec2(${big.toFixed(2)}-cos(a)*r,sin(a)*r);
        at = foot+vec3(.949,0.,-.316)*side*p.x+vec3(0.,p.y,0.);
        on = vec2(a,1.-uv.y);
        gl_Position = projectionMatrix*viewMatrix*vec4(at,1.);
      }`,
    fragmentShader:`
      uniform float strength;
      uniform vec3 direct, ambient;
      varying vec3 at;
      varying vec2 on;
      ${coastShader}
      ${hillShader}
      ${bowShader}
      void main() {
        float up = at.y-hillAt(at.xz);
        // Strongest where it touches, and hardly there at the top.
        float a = strength*mix(.24,.52,exp(-max(0.,up)*.4));
        a *= smoothstep(-.1,.3,up)*smoothstep(0.,.16,on.y)*(1.-smoothstep(.84,1.,on.y));
        if (a < .004) discard;
        gl_FragColor = vec4(bowColor(on.y)*(ambient*.8+direct*.42+.12),a);
        #include <colorspace_fragment>
      }`
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  mesh.visible = false
  scene.add(mesh)

  let phase = 'none', age = 0, seen = 0, due = 0, chance = false, slips = 0, still = 0, lost = 0, worn = 0, landed = false
  const to = new THREE.Vector3()
  const set = next => { phase = next; age = 0 }
  const fits = (x, z) => Math.hypot(x,z) < 15 && bank(x,z) > .5 && seaward(x,z) < -1 && obstacles.every(rock => rock.gap(x,z) > .9)
  // Not behind the oak or a boulder, or he would be all alone back there.
  const hidden = (x, z) => [{center:grove,radius:4.8,deep:11},...obstacles].some(({center,radius,deep = 4.5}) => {
    const dx = center.x-x, dz = center.z-z, along = dx*.316+dz*.949, across = dx*.949-dz*.316
    return along > -1 && along < deep && Math.abs(across) < radius+.3
  })
  // Somewhere open, a good way off from him, and still in the picture.
  function place(player, except) {
    const wide = Math.min(8,camera.right*.75)
    let least = Infinity
    for (let i = 0; i < 160; i++) {
      const a = between(-Math.PI,Math.PI), r = between(...far), dx = Math.sin(a)*r, dz = Math.cos(a)*r, x = player.x+dx, z = player.z+dz
      const across = Math.abs(dx*.949-dz*.316), down = dx*.316+dz*.949
      const cost = Math.max(0,across-wide)+Math.max(0,down-3.5)+.05*Math.hypot(x,z)+(hidden(x,z) ? 40 : 0)+(except && Math.hypot(x-except.x,z-except.z) < 4 ? 3 : 0)+random()
      if (cost < least && fits(x,z)) { least = cost; to.set(x,height(x,z),z) }
    }
    if (least === Infinity) return false
    foot.value.copy(to)
    // Arching over him, so that both are in the picture.
    side.value = (player.x-to.x)*.949-(player.z-to.z)*.316 > 0 ? 1 : -1
    return true
  }
  return {
    foot:foot.value, hidden,
    /* 'none', 'standing' off somewhere, 'ending' on him, or 'worn' by him. */
    get phase() { return phase },
    /* How often it has gone from under somebody's nose. */
    get slips() { return slips },
    /* How much of it there is to see from here. */
    get strength() { return strength.value },
    /* Worth going to see. */
    get ready() { return phase === 'standing' && age > 2.5 && strength.value > .5 },
    begin(player) {
      if (phase !== 'none' && phase !== 'worn' || sky.night.value > .35 || !place(player)) return false
      strength.value = slips = still = lost = 0
      set('standing')
      return true
    },
    end() { if (phase !== 'none') set('fading') },
    update(dt, player, pace, moved) {
      age += dt
      if (weather.count !== seen) { seen = weather.count; chance = random() < (weather.kind === 'sunshower' ? .85 : .4); due = between(5,8) }
      if (chance && weather.phase === 'clearing' && weather.age > due) { chance = false; this.begin(player) }
      const {value:at} = foot
      const ease = (goal, seconds) => { strength.value += THREE.MathUtils.clamp(goal-strength.value,-dt/seconds,dt/seconds) }
      if (phase === 'standing') {
        const near = Math.hypot(player.x-at.x,player.z-at.z)
        if (lost > 0) {
          ease(0,.8)
          // After the third time it waits to see whether he is coming.
          if ((lost -= dt) <= 0 && (still > 0 || !place(player,at))) lost = .1
        } else {
          ease(THREE.MathUtils.smoothstep(near,3.4,7.6),1.6)
          if (near < 3.5 && age > 1.5) { slips++; lost = 1.9; moved?.(at,'shimmer') }
        }
        // Three times is enough for anybody.
        still = slips > 2 && pace < .2 ? still+dt : 0
        if (still > 2.4) { landed = false; set('ending') }
        else if (age > 90 || sky.night.value > .5) set('fading')
      } else if (phase === 'ending') {
        // First it goes from wherever it was, if it was anywhere.
        if (!landed && strength.value > .01) ease(0,.7)
        else {
          if (!landed) { landed = true; side.value = player.x > 0 ? -1 : 1; moved?.(player,'settle') }
          at.set(player.x,height(player.x,player.z),player.z)
          ease(1,1.5)
          if (strength.value === 1) { worn = 0; set('worn') }
        }
      } else if (phase === 'worn') {
        worn = Math.min(1,worn+dt/1.9)
        at.set(player.x,height(player.x,player.z),player.z)
        // Off he goes, and it is only the paint that comes along.
        if (age > 4.5 || pace > .8) ease(0,1.6)
        if (age > 40) { strength.value = 0; set('none') }
      } else if (phase === 'fading') {
        ease(0,4)
        if (!strength.value) set('none')
      }
      const {value:on} = stripes
      on.x = height(player.x,player.z)
      on.y = worn
      on.z = phase === 'worn' ? 1-THREE.MathUtils.smoothstep(age,28,40) : Math.max(0,on.z-dt/3)
      mesh.visible = strength.value > .003
    }
  }
}
