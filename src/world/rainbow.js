import * as THREE from 'three'
import { bank, coastShader, grove, height, hillShader, seaward } from './terrain.js'

const big = 8.6, broad = 1.75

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
 * After about half of the showers by day, a rainbow stands in the meadow. It would
 * rather not be touched: whoever comes near its end, it moves a little further on. But
 * leave it alone and stand still for a moment, and it comes over by itself.
 */
export function rainbow(scene, sky, weather, obstacles, random = Math.random) {
  const between = (a, b) => a+random()*(b-a)
  const foot = {value:new THREE.Vector3(0,-50,0)}, strength = {value:0}, side = {value:1}, grown = {value:0}
  const shape = new THREE.PlaneGeometry(1,1,64,1)
  // Stands square to the viewer, one end here and the other a good way off.
  const mesh = new THREE.Mesh(shape,new THREE.ShaderMaterial({
    uniforms:{...sky, foot, strength, side, grown},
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
      uniform float strength, grown;
      uniform vec3 direct, ambient;
      varying vec3 at;
      varying vec2 on;
      ${coastShader}
      ${hillShader}
      ${bowShader}
      void main() {
        float up = at.y-hillAt(at.xz);
        // Strongest where it touches, and hardly there at the top.
        float a = strength*mix(.24,.6,exp(-max(0.,up)*.55));
        a *= smoothstep(-.1,.3,up)*smoothstep(0.,.16,on.y)*smoothstep(1.,.84,on.y);
        // It comes up out of the ground, and goes back into it.
        a *= smoothstep(0.,.5,grown*4.-on.x);
        if (a < .004) discard;
        gl_FragColor = vec4(bowColor(on.y)*(ambient*.8+direct*.42+.12),a);
        #include <colorspace_fragment>
      }`
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  mesh.visible = false
  scene.add(mesh)

  let phase = 'none', age = 0, seen = 0, due = 0, chance = false, slips = 0, still = 0, slide = 1, worn = 0
  const from = new THREE.Vector3(), to = new THREE.Vector3(), spot = new THREE.Vector3()
  const set = next => { phase = next; age = 0 }
  const fits = (x, z) => Math.hypot(x,z) < 12.5 && bank(x,z) > .5 && seaward(x,z) < -1 && obstacles.every(rock => rock.gap(x,z) > .9)
  // Not behind the oak or a boulder, or he would be all alone back there.
  const hidden = (x, z) => [{center:grove,radius:4.8,deep:11},...obstacles].some(({center,radius,deep = 4.5}) => {
    const dx = center.x-x, dz = center.z-z, along = dx*.316+dz*.949, across = dx*.949-dz*.316
    return along > -1 && along < deep && Math.abs(across) < radius+.3
  })
  // Somewhere open, `far` from him and as near as can be to straight on.
  function place(player, way, far, spread) {
    let least = Infinity
    for (let i = 0; i < 80; i++) {
      const a = way+between(-spread,spread), r = between(...far), x = player.x+Math.sin(a)*r, z = player.z+Math.cos(a)*r
      // It would rather not go off towards the viewer, where there is less to see of it.
      const cost = Math.abs(a-way)+.09*Math.hypot(x,z)+.12*Math.max(0,z-player.z)+(hidden(x,z) ? 4 : 0)
      if (cost < least && fits(x,z)) { least = cost; to.set(x,height(x,z),z) }
    }
    return least < Infinity
  }
  const bow = {
    foot:foot.value,
    /* 'none', 'standing', 'coming' to him, or 'worn'. */
    get phase() { return phase },
    get slips() { return slips },
    get sliding() { return slide < 1 },
    /* Worth going to see. */
    get ready() { return phase === 'standing' && age > 2.5 },
    begin(player) {
      if (phase !== 'none' && phase !== 'worn' || sky.night.value > .35) return false
      if (!place(player,between(-Math.PI,Math.PI),[5,8],Math.PI)) return false
      foot.value.copy(to)
      // Over him, so that both are in the picture.
      side.value = (player.x-to.x)*.949-(player.z-to.z)*.316 > 0 ? 1 : -1
      grown.value = strength.value = slips = still = 0
      slide = 1
      set('standing')
      return true
    },
    update(dt, player, pace, moved) {
      age += dt
      if (weather.count !== seen) { seen = weather.count; chance = random() < .5; due = between(5,8) }
      if (chance && weather.phase === 'clearing' && weather.age > due) { chance = false; this.begin(player) }
      const {value:at} = foot, near = Math.hypot(player.x-at.x,player.z-at.z)
      if (phase === 'standing') {
        grown.value = Math.min(1,grown.value+dt/3)
        strength.value = Math.min(1,strength.value+dt/3)
        if (slide < 1) {
          slide = Math.min(1,slide+dt/1.15)
          at.lerpVectors(from,to,slide*slide*(3-2*slide))
          at.y = height(at.x,at.z)
        } else if (near < 2.5 && age > 1.5) {
          const away = Math.atan2(at.x-player.x,at.z-player.z)
          from.copy(at)
          if (place(player,away,[4.6,6.4],.7) || place(player,away,[4.6,7],Math.PI)) { slide = 0; slips++; moved?.(at,slips) }
        }
        // Three times is enough for anybody.
        still = slips > 2 && slide === 1 && pace < .2 && near < 11 ? still+dt : 0
        if (still > 2.6) { from.copy(at); set('coming') }
        else if (age > 85 || sky.night.value > .5) set('fading')
      } else if (phase === 'coming') {
        const t = Math.min(1,age/1.7), eased = t*t*(3-2*t)
        at.lerpVectors(from,player,eased)
        at.y = height(at.x,at.z)
        if (t === 1) { worn = 0; moved?.(at,0); set('worn') }
      } else if (phase === 'worn') {
        // Down over him it comes, and there is less and less of it in the air.
        worn = Math.min(1,worn+dt/1.9)
        strength.value = Math.max(0,strength.value-dt/2.2)
        at.set(player.x,height(player.x,player.z),player.z)
        if (age > 40) { strength.value = 0; set('none') }
      } else if (phase === 'fading') {
        strength.value = Math.max(0,strength.value-dt/4)
        if (!strength.value) set('none')
      }
      const {value:on} = stripes
      on.x = height(player.x,player.z)
      on.y = worn
      on.z = phase === 'worn' ? 1-THREE.MathUtils.smoothstep(age,26,40) : Math.max(0,on.z-dt/3)
      mesh.visible = strength.value > .003
    }
  }
  return bow
}
