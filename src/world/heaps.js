import * as THREE from 'three'
import { breadth, coastShader, falls, floodShader, heading, level, tide } from './terrain.js'
import { off } from './streambed.js'
import { oceanShader } from './ocean.js'
import { shoreShader } from './shore.js'
import { surgeShader } from './surge.js'
import { skyShader } from './sky.js'

/*
 * One way for foam to look (see foam.js): where it is thick it stands up in small heaps with
 * flat sides. They ride on the water with the foam they belong to, and sink into it as it
 * wears away.
 */

// Six corners below, three on top, and each side as flat as a cut stone's.
function heap() {
  const low = Array.from({length:6}, (_,i) => { const a = i/6*Math.PI*2+.2*Math.sin(i*2.3), r = 1-.16*(i%2); return [Math.cos(a)*r,-.35,Math.sin(a)*r] })
  const top = [1,3,5].map(i => { const [x,,z] = low[i]; return [x*.5+.08,.62-.09*i%.2,z*.5] })
  const sides = [[top[0],top[2],top[1]]]
  for (let i = 0; i < 3; i++) {
    const a = i*2+1, b = (a+1)%6, c = (a+2)%6, next = (i+1)%3
    sides.push([top[i],low[b],low[a]],[top[i],top[next],low[b]],[top[next],low[c],low[b]])
  }
  const position = [], normal = [], one = new THREE.Vector3(), two = new THREE.Vector3()
  for (const [a,b,c] of sides) {
    one.fromArray(b).sub(two.fromArray(a)).cross(two.fromArray(c).sub(new THREE.Vector3(...a))).normalize()
    for (const corner of [a,b,c]) { position.push(...corner); normal.push(...one) }
  }
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3))
  return geometry
}

const shared = `
  #include <fog_pars_vertex>
  varying vec3 at, side;
  varying float luck;
  void put(vec3 middle, float size, float turn) {
    mat2 round_ = mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    vec3 p = position*size;
    p.xz = round_*p.xz;
    side = normal;
    side.xz = round_*side.xz;
    at = middle+p;
    vec4 mvPosition = viewMatrix*vec4(at,1.);
    gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`
const fragmentShader = `
  #include <fog_pars_fragment>
  varying vec3 at, side;
  varying float luck;
  ${skyShader}
  void main() {
    float lit = shadowAt(at)*mix(.35,1.,cloudLight(at)), facing = dot(normalize(side),toSun);
    float tone = side.y > .85 ? 1. : facing > .3 ? .8 : .3;
    vec3 white = mix(vec3(.5,.69,.75),vec3(.93,.95,.9),tone);
    vec3 color = white*(ambient*.95+direct*lit*.76);
    color += (white*1.6+.03)*vec3(1.,.62,.34)*lampLight(at)*1.6+white*vec3(1.,.4,.12)*fireLight(at)+white*vec3(.75,.85,.2)*flyLight(at);
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
const made = (scene, geometry, uniforms, vertexShader) => {
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({fog:true,uniforms:{...uniforms,...THREE.UniformsUtils.clone(THREE.UniformsLib.fog)},vertexShader:shared+vertexShader,fragmentShader}))
  mesh.frustumCulled = false
  scene.add(mesh)
  return mesh
}

/* On the sea. `beach` is the shader that knows what lies on it. */
export function heaps(scene, uniforms, beach) {
  const step = .24, columns = 30, rows = 100
  const geometry = heap(), cell = new Float32Array(columns*rows*2)
  for (let i = 0; i < columns*rows; i++) { cell[i*2] = i%columns; cell[i*2+1] = Math.floor(i/columns)-rows/2 }
  geometry.setAttribute('cell',new THREE.InstancedBufferAttribute(cell,2))
  const middle = {value:0}
  const mesh = made(scene,geometry,{...uniforms,middle},`
    attribute vec2 cell;
    uniform float middle;
    ${coastShader}
    ${beach}
    ${shoreShader}
    ${surgeShader}
    ${oceanShader}
    void main() {
      vec2 home = vec2(cell.x,cell.y+middle);
      luck = dice(home);
      vec2 other = vec2(dice(home+7.),dice(home+19.));
      // Its place in the water, and then where that water is now.
      float z = (home.y+other.x)*${step}, still = -1.6+(home.x+other.y)*${step}, b = still;
      float x = shoreline(z);
      for (int i = 0; i < 3; i++) b = still-textureLod(printMap,onStrip(vec2(x-b,z)),0.).y;
      vec2 p = vec2(x-b,z);
      float size = (.12+.17*other.x*other.y)*smoothstep(luck*.45+.12,luck*.45+.45,textureLod(shoreMap,onStrip(p),0.).z);
      if (size < .012) { gl_Position = vec4(0.,0.,9.,1.); return; }
      float s = seaward(p), edge = washAt(z,seaTime)+surgeAt(p).y;
      size *= smoothstep(0.,.25,s+edge);
      vec3 wave = wavesAt(s,p,seaTime);
      float bed = ${tide}-.1*b+.016*max(0.,-b-3.)*max(0.,-b-3.);
      float y = max(${tide}+flood+wave.x+swellAt(p).x*chopAt(s)*.62,b < 0. ? bed+.03+.05*smoothstep(0.,1.2,s+edge) : -9.);
      float lean = max(0.,wave.x);
      p.x += lean*(.3+.75*lean*(1.-smoothstep(3.,7.,s))*smoothstep(1.2,3.,s))*smoothstep(0.,1.2,s);
      put(vec3(p.x,y,p.y),size,luck*40.);
    }`)
  return {
    show(on, z) {
      mesh.visible = on
      middle.value = Math.round(z/step)
    }
  }
}

/* Below the steps of the stream, where it boils up and drifts off. */
export function boils(scene, uniforms) {
  const place = [], much = 34
  for (const {x,drop} of falls) for (let i = 0; i < much; i++) {
    const from = x+.02-.3*Math.random()**2, at = off(from,(Math.random()*2-1)*breadth(x)*.86), turn = heading(from), l = Math.hypot(1,turn)
    place.push(at.x,level(x-.3),at.z,Math.random(),-1/l,-turn/l,.06+.11*drop*Math.random(),1.1+Math.random())
  }
  const geometry = heap(), all = new THREE.InstancedInterleavedBuffer(new Float32Array(place),8)
  geometry.setAttribute('place',new THREE.InterleavedBufferAttribute(all,4,0))
  geometry.setAttribute('goes',new THREE.InterleavedBufferAttribute(all,4,4))
  return made(scene,geometry,uniforms,`
    attribute vec4 place, goes;
    float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
    uniform float clock;
    void main() {
      float t = clock/goes.w+place.w, age = fract(t);
      luck = dice(vec2(floor(t),place.w*91.));
      put(place.xyz+vec3(goes.x*age*.5,.015+.03*sin(age*3.1),goes.y*age*.5),goes.z*(.6+.6*luck)*smoothstep(0.,.22,age)*(1.-smoothstep(.35,1.,age)),luck*40.);
    }`)
}
