import * as THREE from 'three'
import { near } from '../plants/near.js'
import { depthAt, seaward, surface } from '../world/terrain.js'
import { inside as only } from './inside.js'

// Which layers he is on, and what stands about near water.
const his = 1, theirs = 2
// How far the water leans toward whoever looks into it, in radians.
const lean = .42

/*
 * What is upside down in the water. The last pass finds reflections in what is already in
 * the picture. That will do for grass, but he comes out in slices, and looking out of his
 * own eyes he is not there at all. So he is drawn once more, from under the surface,
 * whenever there is water for him to be in. From his eyes the rocks and trees are too,
 * for the most of them that is seen in a puddle is above the edge of the picture.
 */
export function twin(renderer, scene) {
  const target = (w, h) => new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4})
  const small = target(320,320), full = target(4,4), around = target(4,4)
  const inside = new THREE.PerspectiveCamera(), above = new THREE.OrthographicCamera(-1.9,1.9,1.9,-1.9,1,40)
  const ahead = new THREE.Vector3(), up = new THREE.Vector3(), to = new THREE.Vector3(), eyeAt = new THREE.Vector3()
  const right = new THREE.Vector3(), back = new THREE.Vector3(), normal = new THREE.Vector3(), foot = new THREE.Vector3()
  const basis = new THREE.Matrix4(), turn = new THREE.Quaternion(), was = new THREE.Quaternion(), seat = new THREE.Vector3()
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4()
  // `ownHere` says how much there is of the pictures taken through the same frame as the view,
  // and `ownPart` which piece of that frame is being drawn: a photograph is not all of it.
  const shown = {ownMap:{value:small.texture}, ownScreen:{value:new THREE.Matrix4()}, ownLevel:{value:-99}, ownHere:{value:0}, aroundMap:{value:around.texture}, ownPart:{value:new THREE.Vector4(0,0,1,1)}}
  let him = null, face = null, neck = null, glow = null, level = null, things = null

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
    inside.projectionMatrix.copy(eye.projectionMatrix)
    const e = inside.projectionMatrix.elements
    plane.setFromNormalAndCoplanarPoint(n,at).applyMatrix4(inside.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    corner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    clip.multiplyScalar(2/clip.dot(corner))
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z+1; e[14] = clip.w
    inside.projectionMatrixInverse.copy(inside.projectionMatrix).invert()
  }
  /* How high the water stands that is nearest to a spot, how much there is to see in it, and
     whether it is in the picture at all. Both go over from one water to the next bit by bit. */
  const rings = [[0,1],[.9,8],[2,12],[3.6,16],[5.6,20],[8,24]]
  function standing(x, z, view) {
    let sum = 0, all = 0, near = 0, seen = false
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
      sum += high*share
      all += share
      near = Math.max(near,Math.min(1,share*count*(.2+far*far))*(1-far/9))
    }
    return all ? {high:sum/all,much:Math.min(1,near*2.5),seen} : null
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
      scene.traverse(thing => { if (thing.isInstancedMesh && !thing.material.transparent && !only.has(thing)) thing.layers.enable(theirs) })
    }
    for (const thing of things) {
      const {center,radius} = thing.geometry.boundingSphere
      if (!thing.frustumCulled || to.copy(center).applyMatrix4(thing.matrixWorld).distanceTo(eyeAt)-radius < 7) thing.layers.enable(theirs)
      else thing.layers.disable(theirs)
    }
  }

  return {
    shown,
    /* The one it is all about. Lights have to be on the same layer, or he would be dark. */
    of(robot, legs, head) {
      him = robot
      face = head
      for (const thing of [robot,...legs]) thing.traverse(part => part.layers.enable(his))
      scene.traverse(thing => { if (thing.isLight) { thing.layers.enable(his); thing.layers.enable(theirs) } })
    },
    resize(width, height) { full.setSize(width,height); around.setSize(Math.ceil(width/2),Math.ceil(height/2)) },
    /* For whoever looks down at him from over there. */
    from(eye) {
      shown.ownLevel.value = -99
      shown.ownHere.value = 0
      shown.ownMap.value = small.texture
      level = null
      if (!him) return
      eye.getWorldDirection(ahead)
      const {x,y,z} = him.position, l = Math.hypot(ahead.x,ahead.z)
      // What is reflected of him lies between him and them.
      for (let far = 0; far < 3.3; far += .4) for (const side of [0,.7,-.7]) {
        const px = x+(-ahead.x*far-ahead.z*side)/l, pz = z+(-ahead.z*far+ahead.x*side)/l
        if (depthAt(px,pz) < .01) continue
        shown.ownLevel.value = surface(px,pz)
        to.set(x,y+.95,z)
        above.position.copy(to).addScaledVector(ahead.setY(-ahead.y),-20)
        above.up.set(0,1,0)
        above.lookAt(to)
        above.updateMatrixWorld()
        shown.ownScreen.value.multiplyMatrices(above.projectionMatrix,above.matrixWorldInverse)
        return draw(above,small,his)
      }
    },
    /* Out of his own eyes. */
    within(eye) {
      shown.ownLevel.value = -99
      if (!him) return
      eyeAt.setFromMatrixPosition(eye.matrixWorld)
      eye.getWorldDirection(ahead)
      const l = Math.hypot(ahead.x,ahead.z) || .001, x = ahead.x/l, z = ahead.z/l
      const found = standing(eyeAt.x+x*1.1,eyeAt.z+z*1.1,basis.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
      if (!found) { level = null; return }
      // From one water to the next, the picture must not jump.
      level = level === null ? found.high : level+(found.high-level)*.12
      if (!found.seen) return
      shown.ownLevel.value = level
      shown.ownHere.value = found.much
      shown.ownMap.value = full.texture
      foot.set(eyeAt.x,level,eyeAt.z)
      mirrored(eye,normal.set(0,1,0),foot)
      choose()
      // Upside down, in ripples and half as sharp, nobody can tell a blade from a finer one. The
      // plain ones do, all the way up to him.
      const close = near.lensTo.value.z
      near.lensTo.value.z = 0
      draw(inside,around,theirs)
      near.lensTo.value.z = close
      // Still water shows one's own face straight below, where nobody looks. For him alone it
      // leans toward him a little, hinged where his feet are, so that they stay together.
      const low = Math.atan2(-ahead.y,l)+eye.fov*Math.PI/360
      renderer.setRenderTarget(full)
      if (low < 1.05-lean) return renderer.clear()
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
      mirrored(eye,normal,foot)
      draw(inside,full,his)
      position.set(seat.x,high,seat.z)
      scale.y = long
      quaternion.identity()
      face.position.copy(seat)
      face.quaternion.copy(was)
      glow.material.opacity = opacity
    }
  }
}
