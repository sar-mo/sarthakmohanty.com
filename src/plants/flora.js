import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { charred, regrow } from '../world/burn.js'
import { near, nearing } from './near.js'
import { inside } from '../drawing/inside.js'
import { rows } from '../drawing/rows.js'
import { greenMaterial } from './greens.js'

const side = 14
// How many stalks can move on their own account, and how many things can be
// pushing through the leaves at once.
const most = 40, pushers = 2
/*
 * Everything that grows and stays where it is. Plants are baked together, one
 * mesh to a square of ground, so a hundred kinds cost no more to draw than one.
 * They sway, lie down under feet, part around bodies, close at night, burn and
 * grow back, all in the shader.
 *
 * A plant's geometry has position, normal and color, stands on y = 0, and may
 * also have:
 *   sway  0 where it is stiff, 1 at a tip the wind can move, and below 0 for
 *         wood and earth, which fire blackens but does not eat
 *   shut  how far each point moves when the flower closes for the night
 *   thin  1 where low light shines through it, 0 where it is solid
 */
export function flora(scene, burn, sky, trail) {
  const squares = new Map(), closeups = new Map()
  const time = {value:0}, rest = {value:0}
  const leans = Array.from({length:most}, () => new THREE.Vector4())
  // Where something is shouldering through: x, z, how far around it, how hard.
  const push = Array.from({length:pushers}, () => new THREE.Vector4(0,0,1,0))
  const slots = {...burn.uniforms,...sky,...near,trailMap:{value:trail.map},wearMap:{value:trail.wear},time,rest,leans:{value:leans},push:{value:push}}
  // `fine` ones are drawn one by one, and only for whoever stands beside them. See closeup() below.
  const material = inside.wears(greenMaterial(slots,false,pushers)), closely = inside.wears(greenMaterial(slots,true,pushers),true)
  const spot = new THREE.Matrix4(), turn = new THREE.Matrix3(), quarter = new THREE.Quaternion(), angles = new THREE.Euler(0,0,0,'YXZ')
  const point = new THREE.Vector3(), scale = new THREE.Vector3(), tint = new THREE.Color()
  const stalks = []
  let counted = 0

  /*
   * A stalk that things can land on, brush past or sniff. It has the same calls
   * as the meadow's own flowers, so whoever likes those likes these.
   */
  function stalk(x, y, z, tip, flex, i) {
    let vx = 0, vz = 0, age = Infinity
    const lean = leans[i], length = tip.y-y
    return {
      x, y, z, length, health:1, load:0,
      top(target) {
        const a = lean.x*flex, b = lean.y*flex
        return target.set(tip.x+a*length,tip.y-Math.min(.6,(a*a+b*b)*.5)*length-(1-this.health)*length*.8,tip.z+b*length)
      },
      nudge(dx, dz) { vx += dx*.32; vz += dz*.32 },
      /* Something as heavy as this has settled on it, or 0 when it has left. */
      sit(load, dx = .7, dz = .3) {
        const change = load-this.load
        this.load = load
        vx += change*dx*5; vz += change*dz*5
      },
      burn(delay) { age = this.health < .5 ? .3 : -delay },
      update(dt, now, squall, wind) {
        if (age < regrow.end+1) { age += dt; this.health = 1-charred(age) } else this.health = 1
        const swell = .07+.06*Math.sin(now*.31+x*.3)+.05*Math.sin(now*1.9-x*1.2+z*.45)
        const gx = wind.x*(swell+squall*(.55+.12*Math.sin(now*14+x*2)))+this.load*.5, gz = wind.z*(swell+squall*.55)+this.load*.22
        // Heavier with someone on it, so it swings more slowly.
        const stiff = 62/(1+2.2*this.load)
        vx += ((gx-lean.x)*stiff-vx*3.1)*dt
        vz += ((gz-lean.y)*stiff-vz*3.1)*dt
        const l = Math.hypot(lean.x+vx*dt,lean.y+vz*dt), most = l > .95 ? .95/l : 1
        lean.x = (lean.x+vx*dt)*most
        lean.y = (lean.y+vz*dt)*most
      }
    }
  }

  /* All of one shape that are near enough for it to matter how they are made. */
  const crowd = 24
  function closeup(shape) {
    const geometry = new THREE.InstancedBufferGeometry()
    for (const name of ['position','normal','color','shut','thin']) geometry.setAttribute(name,shape.attributes[name])
    geometry.setAttribute('sway_',shape.attributes.sway)
    geometry.setIndex(shape.index)
    const place = new THREE.InstancedBufferAttribute(new Float32Array(crowd*16),16), toned = new THREE.InstancedBufferAttribute(new Float32Array(crowd*4),4)
    geometry.setAttribute('place',place)
    geometry.setAttribute('toned',toned)
    geometry.instanceCount = 0
    const mesh = new THREE.Mesh(geometry,closely), spots = []
    mesh.frustumCulled = mesh.matrixAutoUpdate = mesh.visible = false
    mesh.receiveShadow = true
    inside.brings(scene,mesh)
    return {spots, gather({x,z}) {
      let count = 0
      if (nearing.on) for (const spot of spots) if (count < crowd && Math.hypot(spot.x-x,spot.z-z) < 7) {
        spot.matrix.toArray(place.array,count*16)
        spot.color.toArray(toned.array,count*4)
        toned.array[count++*4+3] = spot.live
      }
      mesh.visible = count > 0
      if (count === geometry.instanceCount && !count) return
      geometry.instanceCount = count
      place.needsUpdate = toned.needsUpdate = true
    }}
  }
  const looked = new THREE.Vector2(1e9,0)

  const api = {
    material, stalks, push,
    /*
     * Stand a plant somewhere: {x, z, y?, size?, spin?, tilt?, tall?, color?}.
     * color multiplies its own. Nothing shows until settle(). With `tip`, a
     * point on the plant, it moves by itself and add() gives back its stalk.
     */
    add(geometry, {x, z, y = height(x,z), size = 1, tall = 1, spin = 0, tilt = 0, color, tip}) {
      const key = Math.floor(x/side)+','+Math.floor(z/side)
      let square = squares.get(key)
      if (!square) squares.set(key,square = {position:[],normal:[],color:[],root:[],shut:[],trait:[],index:[]})
      spot.compose(point.set(x,y,z),quarter.setFromEuler(angles.set(tilt,spin,0)),scale.set(size,size*tall,size))
      turn.getNormalMatrix(spot)
      if (color) tint.set(color); else tint.setRGB(1,1,1)
      const {position,normal,color:own,sway,shut,thin} = geometry.attributes, first = square.position.length/3
      let live = 0, made
      if (tip && stalks.length < most) {
        live = stalks.length+1
        stalks.push(made = stalk(x,y,z,new THREE.Vector3(...tip).applyMatrix4(spot),tip[3] ?? 1,live-1))
      }
      const m = spot.elements
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position,i).applyMatrix4(spot)
        square.position.push(point.x,point.y,point.z)
        point.fromBufferAttribute(normal,i).applyMatrix3(turn).normalize()
        square.normal.push(point.x,point.y,point.z)
        square.color.push((own ? own.getX(i) : 1)*tint.r,(own ? own.getY(i) : 1)*tint.g,(own ? own.getZ(i) : 1)*tint.b)
        square.root.push(x,y,z,sway ? sway.getX(i) : 0)
        const a = shut ? shut.getX(i) : 0, b = shut ? shut.getY(i) : 0, c = shut ? shut.getZ(i) : 0
        square.shut.push(m[0]*a+m[4]*b+m[8]*c,m[1]*a+m[5]*b+m[9]*c,m[2]*a+m[6]*b+m[10]*c)
        square.trait.push((thin ? thin.getX(i) : 0)+(geometry.userData.fine ? 2 : 0),live)
      }
      const {fine} = geometry.userData
      if (fine) {
        if (!closeups.has(geometry)) closeups.set(geometry,closeup(fine))
        closeups.get(geometry).spots.push({x,z,matrix:spot.clone(),color:tint.clone(),live})
      }
      counted += position.count
      if (geometry.index) for (const i of geometry.index.array) square.index.push(first+i)
      else for (let i = 0; i < position.count; i++) square.index.push(first+i)
      return made
    },
    /* Bake whatever has been added. Once, when all of it is there. */
    settle() {
      for (const [key,square] of squares) {
        const geometry = new THREE.BufferGeometry()
        for (const [name,wide] of [['position',3],['normal',3],['color',3],['root',4],['shut',3],['trait',2]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(square[name],wide))
        geometry.setIndex(square.index)
        squares.set(key,geometry)
      }
      rows(scene,squares,material,{room:.5})
      squares.clear()
    },
    update(now, dt = 0, world) {
      time.value = now
      if (!world) return
      const eye = near.lensAt.value
      if (!nearing.on) { if (looked.x < 1e8) { looked.x = 1e9; closeups.forEach(kind => kind.gather(eye)) } }
      else if (Math.hypot(eye.x-looked.x,eye.z-looked.y) > .25) { looked.set(eye.x,eye.z); closeups.forEach(kind => kind.gather(eye)) }
      // Flowers shut as it gets dark, and take their time about it.
      const dim = Math.min(1,sky.night.value*1.5+sky.dusk.value*.55+sky.dawn.value*.35)
      rest.value += THREE.MathUtils.clamp(dim-rest.value,-.12*dt,.12*dt)
      if (now < 8) rest.value = dim
      const {wind, robot} = world
      const way = wind?.direction ?? still
      for (const one of stalks) one.update(Math.min(dt,.033),now,wind?.at(one) ?? 0,way)
      if (!robot) return
      const {at} = robot, pace = robot.pace ?? 0
      const [body,wake] = push
      body.x = at.x; body.y = at.z; body.z = 1.55; body.w = .85
      // What it has just passed through goes on shaking for a while.
      const follow = 1-Math.exp(-1.8*dt)
      wake.x += (at.x-wake.x)*follow
      wake.y += (at.z-wake.y)*follow
      wake.z = 1.5
      wake.w += (Math.min(.3,pace*.12)-wake.w)*(1-Math.exp(-(pace*.12 > wake.w ? 6 : .8)*dt))
      for (const one of stalks) {
        const dx = one.x-at.x, dz = one.z-at.z, d = Math.hypot(dx,dz)
        if (d < 1.4) one.nudge(dx/(d || 1)*(1.4-d)*34*dt,dz/(d || 1)*(1.4-d)*34*dt)
      }
    },
    /* How far the flowers have closed: 0 by day, 1 at night. */
    get rest() { return rest.value },
    get vertices() { return counted }
  }
  return api
}
const still = {x:.94,z:-.34}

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
