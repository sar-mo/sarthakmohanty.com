import * as THREE from 'three'
import { height } from './terrain.js'
import { burnShader } from './burn.js'
import { skyShader } from './sky.js'
import { trailShader } from './trail.js'
import { solid } from './stencil.js'

const side = 14
/*
 * Everything that grows and stays where it is. Plants are baked together, one
 * mesh to a square of ground, so a hundred kinds cost no more to draw than one.
 * They sway, lie down under feet, burn and grow back, all in the shader.
 *
 * A plant's geometry has position, normal and color, stands on y = 0, and may
 * have a `sway` attribute: 0 where it is stiff, 1 at a tip the wind can move, and
 * below 0 for wood and earth, which fire blackens but does not eat.
 */
export function flora(scene, burn, sky, trail) {
  const squares = new Map()
  const material = new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9,...solid})
  const time = {value:0}
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,burn.uniforms,sky,{trailMap:{value:trail.map},wearMap:{value:trail.wear},time})
    shader.vertexShader = `
      attribute vec4 root;
      uniform float time;
      varying float charring;
      ${burnShader}
      ${skyShader}
      ${trailShader}
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed = position;
      bool solid = root.w < 0.;
      vec2 fire = burnAt(solid ? position.xz : root.xz);
      charring = charred(fire.x)*smoothstep(.12,.5,fire.y);
      float sway = max(root.w,0.);
      if (solid) charring *= .72;
      else transformed = mix(transformed,root.xyz,charring*(.45+.5*sway));
      float swell = textureLod(cloudMap,root.xz*.05-vec2(time*.045,-time*.016),0.).r;
      float squall = gustAt(root.xz), tall = position.y-root.y;
      vec2 breeze = vec2(.94,-.34)*(smoothstep(.35,.75,swell)*.17+.035*sin(time*2.6+root.x*3.1+root.z*2.3+tall*2.));
      breeze += gust.xy*squall*(.5+.12*sin(time*15.+root.x*2.));
      vec3 laid = trailAt(root.xz);
      transformed.xz += (breeze+laid.xy*.6)*sway*tall;
      transformed.y -= laid.z*sway*tall*.5;
    `)
    shader.fragmentShader = `
      varying float charring;
    `+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb,vec3(.03,.024,.026),charring);')
      // Lit from both sides alike: leaves let the light through.
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif (!gl_FrontFacing) normal = -normal;')
  }
  const spot = new THREE.Matrix4(), turn = new THREE.Matrix3()
  const point = new THREE.Vector3(), tint = new THREE.Color()
  const api = {
    material,
    /*
     * Stand a plant somewhere: {x, z, y?, size?, spin?, tilt?, tall?, color?}.
     * color multiplies its own. Nothing shows until settle().
     */
    add(geometry, {x, z, y = height(x,z), size = 1, tall = 1, spin = 0, tilt = 0, color}) {
      const key = Math.floor(x/side)+','+Math.floor(z/side)
      let square = squares.get(key)
      if (!square) squares.set(key,square = {position:[],normal:[],color:[],root:[],index:[],mesh:null})
      square.stale = true
      spot.compose(point.set(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,spin,0,'YXZ')),new THREE.Vector3(size,size*tall,size))
      turn.getNormalMatrix(spot)
      if (color) tint.set(color); else tint.setRGB(1,1,1)
      const {position,normal,color:own,sway} = geometry.attributes, first = square.position.length/3
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position,i).applyMatrix4(spot)
        square.position.push(point.x,point.y,point.z)
        point.fromBufferAttribute(normal,i).applyMatrix3(turn).normalize()
        square.normal.push(point.x,point.y,point.z)
        square.color.push((own ? own.getX(i) : 1)*tint.r,(own ? own.getY(i) : 1)*tint.g,(own ? own.getZ(i) : 1)*tint.b)
        square.root.push(x,y,z,sway ? sway.getX(i) : 0)
      }
      if (geometry.index) for (const i of geometry.index.array) square.index.push(first+i)
      else for (let i = 0; i < position.count; i++) square.index.push(first+i)
    },
    /* Bake whatever has been added since last time. */
    settle(shadows = true) {
      for (const square of squares.values()) {
        if (!square.stale) continue
        square.stale = false
        const geometry = new THREE.BufferGeometry()
        for (const [name,wide] of [['position',3],['normal',3],['color',3],['root',4]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(square[name],wide))
        geometry.setIndex(square.index)
        geometry.computeBoundingSphere()
        if (square.mesh) { square.mesh.geometry.dispose(); square.mesh.geometry = geometry; continue }
        square.mesh = new THREE.Mesh(geometry,material)
        square.mesh.castShadow = shadows
        square.mesh.receiveShadow = true
        scene.add(square.mesh)
      }
    },
    update(now) { time.value = now },
    get squares() { return squares.size }
  }
  return api
}

/* Several shapes into one, each with its own colour and stiffness. */
export function gathered(parts) {
  const out = {position:[],normal:[],color:[],sway:[]}
  const tone = new THREE.Color()
  for (const {geometry, color = '#ffffff', sway = 0} of parts) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    if (!flat.attributes.normal) flat.computeVertexNormals()
    const {position,normal} = flat.attributes
    for (let i = 0; i < position.count; i++) {
      out.position.push(position.getX(i),position.getY(i),position.getZ(i))
      out.normal.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      // A colour, or a colour for each height.
      tone.set(typeof color === 'function' ? color(position.getX(i),position.getY(i),position.getZ(i)) : color)
      out.color.push(tone.r,tone.g,tone.b)
      out.sway.push(typeof sway === 'function' ? sway(position.getX(i),position.getY(i),position.getZ(i)) : sway)
    }
  }
  const whole = new THREE.BufferGeometry()
  for (const [name,list] of Object.entries(out)) whole.setAttribute(name,new THREE.Float32BufferAttribute(list,name === 'sway' ? 1 : 3))
  return whole
}
