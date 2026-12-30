import * as THREE from 'three'
import { near } from '../plants/near.js'
import { depthAt, seaward, surface } from '../world/terrain.js'
import { ours, theirs } from './depth.js'
import { inside as only } from './inside.js'

// Which layers he is on, and what stands about near water.
const his = 1, others = 2, nobody = 8
// How far the water leans toward whoever looks into it, in radians.
const lean = .42

/*
 * What is upside down in the water. The last pass finds reflections in what is already in
 * the picture. That will do for grass, but he comes out in slices, and looking out of his
 * own eyes he is not there at all. So he is drawn once more, from under the surface,
 * whenever there is water for him to be in. From his eyes the rocks and trees are too,
 * for the most of them that is seen in a puddle is above the edge of the picture.
 */
export function twin(renderer, scene, coarse) {
  const target = (w, h) => new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:coarse && !renderer.backend?.isWebGPUBackend ? 2 : 4,resolveDepthBuffer:false,storeMultisampledDepthBuffer:false,storeMultisampledColorBuffer:false})
  const small = target(208,208), full = target(4,4), around = target(4,4)
  const inside = new THREE.PerspectiveCamera(), above = new THREE.OrthographicCamera(-1.9,1.9,1.9,-1.9,1,40)
  const ahead = new THREE.Vector3(), up = new THREE.Vector3(), to = new THREE.Vector3(), eyeAt = new THREE.Vector3()
  const right = new THREE.Vector3(), back = new THREE.Vector3(), normal = new THREE.Vector3(), foot = new THREE.Vector3()
  const basis = new THREE.Matrix4(), turn = new THREE.Quaternion(), was = new THREE.Quaternion(), seat = new THREE.Vector3()
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4()
  // `ownHere` says how much there is of the pictures taken through the same frame as the view,
  // and `ownPart` which piece of that frame is being drawn: a photograph is not all of it.
  const shown = {ownMap:{value:small.texture}, ownScreen:{value:new THREE.Matrix4()}, ownLevel:{value:-99}, ownHere:{value:0}, aroundMap:{value:around.texture}, aroundScreen:{value:new THREE.Matrix4()}, ownPart:{value:new THREE.Vector4(0,0,1,1)}}
  let him = null, face = null, neck = null, glow = null, things = null
  // The water he is in: how high it stands, and how much there is to see in it. `through` is who
  // looks, and `cold` until they have seen the first of it.
  let level = null, here = 0, then = 0, through = null, cold = true, round = 0, found = null, stale = true

  function draw(camera, into, layer) {
    const {background} = scene, alpha = renderer.getClearAlpha(), shadows = renderer.shadowMap.autoUpdate
    camera.layers.set(layer)
    camera.updateMatrixWorld()
    scene.background = null
    renderer.setClearAlpha(0)
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(into)
    renderer.render(scene,camera)
    renderer.shadowMap.autoUpdate = shadows
    renderer.setClearAlpha(alpha)
    scene.background = background
  }
  const flip = (v, n) => v.addScaledVector(n,-2*v.dot(n))
  /* The same view, from behind a mirror that lies through `at`. Left and right are swapped,
     or every surface would be inside out; the last pass swaps them back. Nothing on the
     near side of the mirror gets into it. */
  function mirrored(eye, n, at) {
    inside.near = eye.near
    inside.far = eye.far
    eye.matrixWorld.extractBasis(right,up,back)
    basis.makeBasis(flip(right,n).negate(),flip(up,n),flip(back,n))
    inside.quaternion.setFromRotationMatrix(basis)
    inside.position.copy(eyeAt).addScaledVector(n,-2*(to.copy(eyeAt).sub(at).dot(n)))
    inside.updateMatrixWorld()
    inside.coordinateSystem = eye.coordinateSystem
    ours(inside.projectionMatrix.copy(eye.projectionMatrix),eye)
    const e = inside.projectionMatrix.elements
    plane.setFromNormalAndCoplanarPoint(n,at).applyMatrix4(inside.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    corner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    clip.multiplyScalar(2/clip.dot(corner))
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z+1; e[14] = clip.w
    theirs(inside.projectionMatrix,eye)
    inside.projectionMatrixInverse.copy(inside.projectionMatrix).invert()
  }
  /* Puts a spot with whichever water it belongs to. A puddle and the stream beside it stand at
     two heights, and halfway between them there is nothing. */
  const waters = []
  function wet(high, share, much) {
    let water = waters.find(water => Math.abs(water.high-high) < .1)
    if (!water) waters.push(water = {high,share:0,much:0})
    water.share += share
    water.high += (high-water.high)*share/water.share
    water.much = Math.max(water.much,much)
  }
  // The one he is in now is kept until another is plainly nearer.
  function best() {
    let most = null, much = 0
    for (const water of waters) {
      const share = water.share*(level !== null && Math.abs(water.high-level) < .1 ? 1.6 : 1)
      if (share > much) { most = water; much = share }
    }
    waters.length = 0
    return most
  }
  /* From one water to the next he goes out of the one first, and then comes into the other. */
  function settle(time) {
    // Nobody was looking for a while, so there is nothing to go over from.
    if (time-then > .3) cold = true
    const dt = Math.max(0,time-then), near = found && level !== null && Math.abs(found.high-level) < .1
    then = time
    if (near) level += (found.high-level)*(1-Math.exp(-7*dt))
    else if (found && (cold || here < .02)) level = found.high
    const goal = found && Math.abs(found.high-level) < .1 ? found.much : 0
    here = cold ? goal : here+(goal-here)*(1-Math.exp(-(goal > here ? 6 : 11)*dt))
    cold = false
    if (here < .01 && !goal) level = null
    shown.ownLevel.value = level ?? -99
    shown.ownHere.value = level === null ? 0 : here
    return level !== null
  }
  function begin(who) {
    if (through !== who) { cold = true; level = null; here = round = 0 }
    through = who
    // The water does not go anywhere, so it need not be looked for every time.
    return round++%3 === 0
  }
  /* The water round a spot, and whether any of it is in the picture at all. */
  const rings = [[0,1],[.9,8],[2,12],[3.6,16],[5.6,20],[8,24]]
  function standing(x, z, view) {
    let seen = false
    for (const [far,count] of rings) for (let i = 0; i < count; i++) {
      const a = (i+far)/count*2*Math.PI, px = x+Math.sin(a)*far, pz = z+Math.cos(a)*far
      const deep = depthAt(px,pz)
      // The sea is too rough for this, and has its own way.
      if (deep <= 0 || seaward(px,pz) > 0) continue
      const share = Math.min(1,deep*20)/(count*(.2+far*far)), high = surface(px,pz)
      if (!seen) {
        corner.set(px,high,pz,1).applyMatrix4(view)
        seen = corner.w > -.5 && Math.abs(corner.x) < corner.w+1.5 && Math.abs(corner.y) < corner.w+1.5
      }
      wet(high,share,Math.min(1,2.5*Math.min(1,deep*20)*(1-far/9)))
    }
    const water = best()
    if (water) water.seen = seen
    return water
  }
  /* What is worth seeing twice: anything solid that is near enough. */
  function choose() {
    if (!things) {
      things = []
      scene.traverse(thing => {
        // He has a picture of his own.
        if (!thing.isMesh || thing.layers.isEnabled(his) || thing.isInstancedMesh || thing.material.transparent || thing.renderOrder < -9) return
        if (!thing.geometry.boundingSphere) thing.geometry.computeBoundingSphere()
        things.push(thing)
      })
      scene.traverse(thing => { if (thing.isInstancedMesh && !thing.material.transparent && !only.has(thing)) thing.layers.enable(others) })
    }
    for (const thing of things) {
      const {center,radius} = thing.geometry.boundingSphere
      if (!thing.frustumCulled || to.copy(center).applyMatrix4(thing.matrixWorld).distanceTo(eyeAt)-radius < 7) thing.layers.enable(others)
      else thing.layers.disable(others)
    }
  }

  return {
    shown,
    /* The one it is all about. Lights have to be on the same layer, or he would be dark. */
    of(robot, legs, head) {
      him = robot
      face = head
      for (const thing of [robot,...legs]) thing.traverse(part => part.layers.enable(his))
      scene.traverse(thing => { if (thing.isLight) { thing.layers.enable(his); thing.layers.enable(others) } })
    },
    /* All that may ever stand in the water, wherever it is now, in one go. */
    rehearse(eye) {
      const things = [], {mask} = eye.layers
      scene.traverse(thing => { if (thing.isMesh && !thing.material.transparent && thing.renderOrder >= -9) things.push([thing,thing.visible,thing.frustumCulled,thing.layers.mask]) })
      for (const [thing] of things) {
        thing.visible = true
        thing.frustumCulled = false
        thing.layers.enable(others)
      }
      draw(eye,around,others)
      renderer.setRenderTarget(null)
      eye.layers.mask = mask
      for (const [thing,visible,frustumCulled,layers] of things) {
        Object.assign(thing,{visible,frustumCulled})
        thing.layers.mask = layers
      }
    },
    resize(width, height) { full.setSize(width,height); around.setSize(Math.ceil(width/2),Math.ceil(height/2)) },
    /* For whoever looks down at him from over there. */
    from(eye, time) {
      shown.ownMap.value = small.texture
      if (!him) return
      eye.getWorldDirection(ahead)
      const {x,y,z} = him.position, l = Math.hypot(ahead.x,ahead.z)
      // What is reflected of him lies between him and them. It is looked for a little further out
      // than he reaches, so that he is there before there is anything to see him in.
      if (begin(above)) {
        for (let far = -.4; far < 4.2; far += .4) for (let side = -1.5; side < 1.6; side += .5) {
          const px = x+(-ahead.x*far-ahead.z*side)/l, pz = z+(-ahead.z*far+ahead.x*side)/l
          // How high it stands, the last pass knows for each spot.
          if (depthAt(px,pz) > .005) wet(0,1,1)
        }
        found = best()
      }
      if (!settle(time)) return
      to.set(x,y+.95,z)
      above.position.copy(to).addScaledVector(ahead.setY(-ahead.y),-20)
      above.up.set(0,1,0)
      above.lookAt(to)
      above.updateMatrixWorld()
      shown.ownScreen.value.multiplyMatrices(above.projectionMatrix,above.matrixWorldInverse)
      draw(above,small,his)
    },
    /* Out of his own eyes. */
    within(eye, time) {
      if (!him) return
      eyeAt.setFromMatrixPosition(eye.matrixWorld)
      eye.getWorldDirection(ahead)
      const l = Math.hypot(ahead.x,ahead.z) || .001, x = ahead.x/l, z = ahead.z/l
      const fresh = through !== inside, stood = level
      if (begin(inside)) found = standing(eyeAt.x+x*1.1,eyeAt.z+z*1.1,basis.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
      shown.ownMap.value = full.texture
      if (!settle(time) || found && !found.seen) { stale = true; return }
      foot.set(eyeAt.x,level,eyeAt.z)
      // All that stands about is as much to draw as the view itself. A phone does it every other
      // time, and finds it again by where he looked from then.
      stale ||= fresh || stood === null || Math.abs(level-stood) > .05
      if (!coarse || stale || round%2) {
        stale = false
        mirrored(eye,normal.set(0,1,0),foot)
        choose()
        // Upside down, in ripples and half as sharp, nobody can tell a blade from a finer one. The
        // plain ones do, all the way up to him.
        const close = near.lensTo.value.z
        near.lensTo.value.z = 0
        draw(inside,around,others)
        near.lensTo.value.z = close
        shown.aroundScreen.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
      }
      // Still water shows one's own face straight below, where nobody looks. For him alone it
      // leans toward him a little, hinged where his feet are, so that they stay together.
      const low = Math.atan2(-ahead.y,l)+eye.fov*Math.PI/360
      renderer.setRenderTarget(full)
      // Drawing nothing wipes it as well, and WebGPU can leave the depth alone then.
      if (low < 1.05-lean) return renderer.isWebGPURenderer ? draw(inside,full,nobody) : renderer.clear()
      normal.set(-x*Math.sin(lean),Math.cos(lean),-z*Math.sin(lean))
      // And whoever looks at his own eye finds it looking back, however he holds his head.
      // It is a little nearer his shoulders than it would be, or he would be all neck.
      up.setFromMatrixColumn(eye.matrixWorld,1).add(ahead).addScaledVector(normal,-up.dot(normal)).normalize()
      basis.makeBasis(right.crossVectors(up,normal).normalize(),up,normal)
      turn.setFromRotationMatrix(basis)
      seat.copy(face.position)
      was.copy(face.quaternion)
      if (!neck) {
        neck = him.children.find(part => part.geometry?.type === 'CylinderGeometry')
        neck.layers.enable(his)
        glow = face.children.find(part => part.isSprite)
      }
      face.parent.getWorldQuaternion(face.quaternion).invert().multiply(turn)
      face.position.copy(face.parent.worldToLocal(to.set(0,-.39,.9).applyQuaternion(turn).add(eyeAt))).lerp(seat,.3)
      const {opacity} = glow.material
      glow.material.opacity *= .6
      // He cranes his neck to get there.
      const {position,quaternion,scale} = neck, high = position.y, long = scale.y
      up.set(seat.x,high-long/2,seat.z)
      back.subVectors(face.position,up)
      position.copy(up).addScaledVector(back,.5)
      scale.y = back.length()
      quaternion.setFromUnitVectors(to.set(0,1,0),back.normalize())
      him.updateMatrixWorld()
      mirrored(eye,normal,foot)
      draw(inside,full,his)
      position.set(seat.x,high,seat.z)
      scale.y = long
      quaternion.identity()
      face.position.copy(seat)
      face.quaternion.copy(was)
      glow.material.opacity = opacity
      him.updateMatrixWorld()
    }
  }
}
