import * as THREE from 'three'
import { bounds, surface } from './terrain.js'
import { either } from '../nodes/trial.js'
import { wallNodes } from '../nodes/barrier.js'

// The colour of what flies off it.
export const fleck = new THREE.Color(.55,.8,1.15)
// How far out it stands in each direction, just past where the robot stops.
export const wallAt = (x, z) => bounds(x,z,.95)
// How far along it a direction is, measured on the ground.
const turns = 720
const lengths = [0]
const point = i => { const a = i/turns*2*Math.PI, x = Math.cos(a), z = Math.sin(a), r = wallAt(x,z); return [x*r,z*r] }
for (let i = 1; i <= turns; i++) {
  const [ax,az] = point(i-1), [bx,bz] = point(i)
  lengths.push(lengths[i-1]+Math.hypot(bx-ax,bz-az))
}
const around = lengths[turns]
function along(x, z) {
  const at = (Math.atan2(z,x)/(2*Math.PI)+1)%1*turns, i = Math.min(turns-1,Math.floor(at))
  return lengths[i]+(lengths[i+1]-lengths[i])*(at-i)
}
const pitch = around/Math.round(around/.62)
const slots = 8

/*
 * The edge of the world. Nothing shows until something comes near; then the
 * cells closest to it wake, and any touch runs outward through the rest.
 */
export function barrier(scene, sky) {
  const across = 288, tall = 14, rise = 7, wide = 4.6, deep = 12
  const position = [], place = [], index = []
  // A dome that bends in overhead, so some of it always faces the camera.
  const profile = [[0,-.15,-.15]]
  for (let j = 1; j <= tall; j++) {
    const [r,y,s] = profile[j-1], step = rise/tall
    const bend = 1.15*THREE.MathUtils.smoothstep(s+step/2,.9,5)
    profile.push([r-Math.sin(bend)*step,y+Math.cos(bend)*step,s+step])
  }
  for (let i = 0; i <= across; i++) {
    const angle = i/across*2*Math.PI, c = Math.cos(angle), n = Math.sin(angle), wall = wallAt(c,n)
    const far = i === across ? around : along(c,n)
    for (let j = 0; j <= tall; j++) {
      const [r,h,s] = profile[j]
      position.push(c*(wall+r),surface(c*wall,n*wall)+h,n*(wall+r))
      place.push(far,s,0)
      if (i < across && j < tall) {
        const a = i*(tall+1)+j, b = a+tall+1
        index.push(a,b,a+1,b,b+1,a+1)
      }
    }
  }
  // And the same cells running through the grass on both sides.
  const first = position.length/3
  for (let i = 0; i <= across; i++) {
    const angle = i/across*2*Math.PI, c = Math.cos(angle), n = Math.sin(angle), wall = wallAt(c,n)
    const far = i === across ? around : along(c,n)
    for (let j = 0; j <= deep; j++) {
      const s = (j/deep*2-1)*wide
      const x = c*(wall+s), z = n*(wall+s)
      position.push(x,surface(x,z)+.34,z)
      place.push(far,s,1)
      if (i < across && j < deep) {
        const a = first+i*(deep+1)+j, b = a+deep+1
        index.push(a,b,a+1,b,b+1,a+1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('place',new THREE.Float32BufferAttribute(place,3))
  geometry.setIndex(index)
  const uniforms = {
    clock:{value:0}, night:sky.night,
    // Where along the wall, how high, when, and how hard.
    hits:{value:Array.from({length:slots}, () => new THREE.Vector4(0,0,-99,0))},
    near:{value:new THREE.Vector3(0,1,0)}, shown:{value:0}
  }
  const mesh = new THREE.Mesh(geometry,either('barrier',new THREE.ShaderMaterial({
    uniforms, side:THREE.DoubleSide, transparent:true, depthWrite:false,
    // Leaves the alpha channel alone: puddles are marked there.
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor,
    vertexShader:`attribute vec3 place; varying vec3 at;
      void main() { at = place; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`
      uniform float clock, night, shown;
      uniform vec4 hits[${slots}];
      uniform vec3 near;
      varying vec3 at;
      const float around = ${around.toFixed(4)};
      float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      float from(vec2 p, vec2 q) {
        return length(vec2(mod(p.x-q.x+around*.5,around)-around*.5,p.y-q.y));
      }
      void main() {
        vec2 r = vec2(1.,1.7320508), h = r*.5;
        vec2 uv = at.xy/${pitch.toFixed(5)};
        vec2 a = mod(uv,r)-h, b = mod(uv-h,r)-h;
        vec2 g = dot(a,a) < dot(b,b) ? a : b;
        vec2 cell = (uv-g)*${pitch.toFixed(5)};
        vec2 q = abs(g);
        float edge = max(dot(q,vec2(.5,.8660254)),q.x)*2.;
        float luck = hash(floor(vec2(mod(cell.x,around-.01),cell.y)*7.+.5));

        // Awake where something is close by.
        // The ground is only ever lit from the foot of the wall.
        float d = from(cell,at.z > .5 ? vec2(near.x,0.) : near.xy);
        float lit = near.z*exp(-d*d*.28)*(.7+.3*sin(clock*2.1+luck*6.3));
        lit += shown*(.5+.08*sin(clock*1.3+luck*6.3));
        float spark = 0.;
        for (int i = 0; i < ${slots}; i++) {
          float age = clock-hits[i].z;
          if (age < 0. || age > 2.6) continue;
          float s = at.z > .5 ? length(vec2(from(cell,vec2(hits[i].x,0.)),.6)) : from(cell,hits[i].xy);
          // Each cell takes the push from its neighbour a little unevenly.
          float front = s-age*(7.5-age*1.2)+(luck-.5)*.7;
          float fade = hits[i].w*exp(-age*1.5)*exp(-s*.16);
          lit += fade*(1.25*exp(-front*front*1.9)+.5*exp(-s*1.05)*exp(-age*1.8));
          spark += hits[i].w*exp(-s*s*2.2)*exp(-age*7.);
        }
        if (lit+spark < .004) discard;
        // Lines swell and cells fill as the push goes through.
        float line = smoothstep(.93-.1*min(1.,lit),1.,edge);
        float inner = smoothstep(.2,1.,edge)*.34+.1*step(.72,luck);
        float strength = lit*(line*.95+inner*(.35+.65*min(1.,lit)))+spark*.55;
        // Fades out overhead, brightest where it meets the grass.
        strength *= at.z > .5
          ? .62*(1.-smoothstep(.6,${wide.toFixed(2)},abs(at.y)))
          : 1.25*(1.-smoothstep(2.4,6.4,at.y))*(1.+.9*exp(-max(0.,at.y)*4.5));
        vec3 cool = mix(vec3(.42,.72,1.),vec3(.7,.58,1.),.5+.5*sin(cell.x*.55+cell.y*.9+clock*.4));
        vec3 color = mix(cool,vec3(1.,.97,.95),min(1.,spark+lit*line*.55));
        strength = min(1.15,strength);
        // By day it has to cover a little as well as glow to be seen.
        gl_FragColor = vec4(color*strength*mix(.95,.8,night),strength*mix(.7,.18,night));
      }`
  }),old => wallNodes(old,{slots,around:+around.toFixed(4),pitch:+pitch.toFixed(5),wide})))
  mesh.renderOrder = 5
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)
  let slot = 0
  let last = -99
  return {
    /* Keeps all of it lit, for looking at. */
    get shown() { return uniforms.shown.value > 0 },
    set shown(on) { uniforms.shown.value = on ? 1 : 0 },
    /* Something struck it here. */
    hit(x, y, z, force = 1) {
      const r = wallAt(x,z)/Math.hypot(x,z)
      const ground = surface(x*r,z*r)
      uniforms.hits.value[slot++%slots].set(along(x,z),Math.max(.1,y-ground),uniforms.clock.value,force)
      last = uniforms.clock.value
    },
    update(dt, time, player, pressing) {
      uniforms.clock.value = time
      const near = uniforms.near.value
      near.x = along(player.x,player.z)
      // Nothing gives it away until somebody walks into it.
      const goal = .7*pressing
      near.z += (goal-near.z)*(1-Math.exp(-6*dt))
      mesh.visible = near.z > .004 || time-last < 2.7 || uniforms.shown.value > 0
    }
  }
}
