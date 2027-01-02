/*
 * What is to be seen where the site begins, and what a picture of it does not say: which thing it is at each
 * spot, which way it faces, and where there is water, sand or trail. Runs in the page, for the outline
 * (sketch.js) and for the painting (painting/).
 */
import * as THREE from 'three/webgpu'
import { attribute, clamp, float, floor, fract, instanceIndex, normalFlat, positionView, sin, varying, vec3 } from 'three/tsl'
import * as land from '/src/world/terrain.js'

export const kinds = {bare:1, he:2, hard:3, plant:4, leaf:5, wet:6, trail:7}
const {bare, he, hard, plant, leaf} = kinds

export function looking(w, h, fine) {
  const {scene, camera, renderer, him, walk} = window.robot, W = w*fine, H = h*fine, N = W*H
  const own = new Set(), all = []
  for (const part of [him,walk.limbs]) part.traverse(thing => own.add(thing))
  scene.traverse(thing => { if (thing.isMesh || thing.isPoints || thing.isSprite) all.push(thing) })
  // Grass, light and water are left out, which have materials of their own, and what has yet to come up out of the
  // ground. Pebbles and animals are in it: everybody begins with the same ones, see random.js.
  const kindOf = thing => {
    const {material, geometry, count, castShadow, isInstancedMesh, isBatchedMesh, customDepthMaterial} = thing
    if (isBatchedMesh) return own.has(thing) ? he : plant
    // The bush by the beach and its flowers, which grow in a way of their own.
    if (geometry.attributes.joint || geometry.attributes.holder) return plant
    if (!(material.isMeshStandardMaterial || material.isMeshStandardNodeMaterial) || material.transparent || customDepthMaterial || geometry.attributes.position.count < 20) return 0
    if (geometry.userData.rougher) return bare
    if (own.has(thing)) return he
    if (isInstancedMesh) return !castShadow ? plant : material.flatShading ? 0 : count > 1000 ? leaf : plant
    return material.flatShading ? hard : plant
  }
  const known = new Map(all.map(thing => [thing,kindOf(thing)])), target = new THREE.RenderTarget(W,H)

  /* How he looks at himself in the water: as if he stood upside down on the other side of it. */
  function upsideDown(act) {
    const level = window.robot.post.own.shown.ownLevel.value, {matrixWorld, matrixWorldInverse} = camera, was = [matrixWorld.clone(),matrixWorldInverse.clone()]
    const mirror = new THREE.Matrix4().makeTranslation(0,2*level,0).scale(new THREE.Vector3(1,-1,1))
    camera.matrixWorldAutoUpdate = false
    matrixWorldInverse.multiply(mirror)
    matrixWorld.copy(matrixWorldInverse).invert()
    act()
    matrixWorld.copy(was[0])
    matrixWorldInverse.copy(was[1])
    camera.matrixWorldAutoUpdate = true
  }

  /* A picture in which everything wears what `wear(kind, thing, number)` gives it. Its own colours go with it if that is `tinted`.
     Of no kind at all is the grass, which is only in it if `lawn` says so. Or it is only him, in the water: `twin`. */
  async function seen(wear, {lawn = false, twin = false} = {}) {
    const was = all.map(thing => [thing,thing.layers.mask,thing.material,thing.instanceColor]), {background, fog} = scene
    const rows = new Uint8Array(N*4), out = new Uint8Array(N*4)
    for (const [i,thing] of all.entries()) {
      const {material} = thing
      if (twin ? !own.has(thing) || !known.get(thing) : !known.get(thing) && !(lawn && thing.geometry.attributes.stem)) { thing.layers.mask = 0; continue }
      thing.material = Object.assign(wear(known.get(thing),thing,i),{positionNode:material.positionNode ?? null})
      if (!thing.material.tinted) thing.instanceColor = null
    }
    scene.background = scene.fog = null
    renderer.setClearColor(0,0)
    renderer.setRenderTarget(target)
    renderer.clear()
    const draw = () => renderer.render(scene,camera)
    if (twin) upsideDown(draw)
    else draw()
    await renderer.readRenderTargetPixelsAsync(target,0,0,W,H,rows)
    renderer.setRenderTarget(null)
    Object.assign(scene,{background,fog})
    for (const [thing,mask,material,instanceColor] of was) {
      thing.layers.mask = mask
      Object.assign(thing,{material,instanceColor})
    }
    for (let y = 0; y < H; y++) out.set(rows.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4)
    return out
  }
  const dress = colorNode => Object.assign(new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide}),{colorNode})

  /* What the land says at every `step` of the picture, whatever stands on it. */
  function ground(step, across, down, tell, from = 0) {
    const look = camera.getWorldDirection(new THREE.Vector3()), at = new THREE.Vector3(), said = []
    for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
      at.set((x+from)*step/w*2-1,1-(y+from)*step/h*2,-1).unproject(camera)
      let t = -at.y/look.y
      for (let i = 0; i < 9; i++) t += (land.height(at.x+look.x*t,at.z+look.z*t)-at.y-look.y*t)/look.y*.8
      said.push(tell(at.x+look.x*t,at.z+look.z*t))
    }
    return said
  }
  // Above nought where there is some.
  const water = (x, z) => land.depthAt(x,z)-.015, path = (x, z) => -land.verge(x,z)-.02*Math.sin(x*9)-.02*Math.sin(z*11)
  return {
    W, H, N, seen, ground, water, path,
    // Up to three numbers from 0 to 255 for each spot, by what is there.
    numbered:(tell, how) => seen((...thing) => dress(vec3(...[0,1,2].map(i => tell[i]?.(...thing) ?? 0)).div(255)),how),
    // The same things without any light on them.
    plain:({material:{color, map}, geometry}) => Object.assign(new THREE.MeshBasicNodeMaterial({color:color ?? 0xffffff, map:map ?? null, vertexColors:!!geometry.attributes.color, side:THREE.DoubleSide}),{tinted:true}),
    // For each blade of grass its tuft, which one of them it is, and how far up on it: nowhere is nought.
    blades() {
      const spot = attribute('spot','vec4'), stem = attribute('stem','vec4'), tuft = fract(sin(spot.x.mul(12.9898).add(spot.z.mul(78.233))).mul(437.585))
      const blade = vec3(floor(varying(tuft).mul(250)).add(2),floor(varying(stem.z).mul(250)).add(2),varying(stem.w).mul(253).add(1)).div(255), all = new Map()
      return seen((kind, {material}) => {
        if (kind) return dress(vec3(0))
        if (!all.has(material)) all.set(material,dress(blade))
        return all.get(material)
      },{lawn:true})
    },
    facing:how => seen(() => dress(normalFlat.mul(.5).add(.5)),how),
    // Which one it is, of many that are one thing to the graphics card.
    one:thing => thing.isInstancedMesh ? varying(float(instanceIndex.mod(255).add(1))).round() : 0,
    async depth(how) {
      const {near, far} = camera, deep = clamp(positionView.z.negate().sub(near).div(far-near),0,1).mul(255)
      const all = await seen(() => dress(vec3(floor(deep),floor(fract(deep).mul(255)),fract(deep.mul(255)).mul(255)).div(255)),how)
      return i => (all[i*4]+all[i*4+1]/255+all[i*4+2]/65025)/255*(far-near)
    }
  }
}
