import { BackSide, DoubleSide, FrontSide, MeshDepthMaterial } from 'three'

/*
 * Drawing one thing by itself, where nobody sees it. A graphics card takes a moment the first time it
 * draws something, however well it was prepared. So that is done here, when it does not matter.
 */
// A layer that nothing else is on, see twin.js.
const own = 9

/* What the card has to be set up for anew: things that agree in all of this need it only once. To
   WebGPU a list of numbers of another kind counts as well. */
const layout = ({attributes}) => Object.entries(attributes).map(([name,{itemSize,array,normalized,data}]) => [name,itemSize,array?.constructor.name,normalized,data?.stride])
export const kindOf = ({material, type, instanceColor, receiveShadow, geometry}) => [material.uuid,type,!!instanceColor,receiveShadow,...layout(geometry)].join()

/* The thing without whatever hangs on it. */
const single = (thing, material = thing.material) => Object.create(thing,{children:{value:[]},material:{value:material}})

/* What throws its shadow. Three has one material for nearly all of that, and only finds out while it
   draws what shaders it needs for it. One just like it, asked for ahead of time, gives it the same ones. */
const sides = {[FrontSide]:BackSide,[BackSide]:FrontSide,[DoubleSide]:DoubleSide}, shades = {}
const shade = ({customDepthMaterial, material}) => {
  const side = material.shadowSide ?? sides[material.side]
  return customDepthMaterial ?? (shades[side] ??= new MeshDepthMaterial({side}))
}
// In there three knows of no fog.
const clear = new WeakMap()
const cleared = scene => clear.get(scene) ?? clear.set(scene,Object.create(scene,{fog:{value:null},environment:{value:null}})).get(scene)

/* The first time three makes sure that there is a map of the shadows, by drawing all of them. An empty one
   will do: they come one by one later on, and all at once the page would stand still for most of a second. */
let mapped = false
function empty({renderer, camera, scene}, thing) {
  const seen = camera.layers.mask, lit = []
  scene.traverse(one => { if (one.isLight) lit.push(one) })
  for (const light of lit) light.layers.enable(own)
  camera.layers.set(own)
  renderer.compile(single(thing),camera,scene)
  camera.layers.mask = seen
  for (const light of lit) light.layers.disable(own)
  mapped = true
}

/* Has WebGL build the shader of one thing. Gives back what is new. */
export function compile({renderer, camera, scene}, thing, into) {
  const {programs} = renderer.info, before = programs.length, {shadowMap} = renderer, {autoUpdate, needsUpdate} = shadowMap
  renderer.setRenderTarget(into)
  if (!mapped && scene) empty({renderer,camera,scene},thing)
  if (mapped) shadowMap.autoUpdate = shadowMap.needsUpdate = false
  renderer.compile(single(thing),camera,scene)
  if (scene && thing.castShadow && thing.material.isMaterial) renderer.compile(single(thing,shade(thing)),camera,cleared(scene))
  renderer.setRenderTarget(null)
  Object.assign(shadowMap,{autoUpdate,needsUpdate})
  return programs.slice(before)
}

export function drawing({renderer, scene, camera, post}) {
  const known = new Set()
  /* `shaded` draws the shadow it throws as well. Then all of the shadows have to be drawn again after it. */
  const draw = (thing, into = post.frame, shaded = false) => {
    const {visible, frustumCulled, count, geometry} = thing, {instanceCount} = geometry, {autoUpdate} = renderer.shadowMap, seen = camera.layers.mask, parents = [], lit = []
    scene.traverse(one => { if (one.isLight) lit.push(one) })
    for (let up = thing.parent; up; up = up.parent) { parents.push([up,up.visible]); up.visible = true }
    for (const one of [thing,...lit]) one.layers.enable(own)
    camera.layers.set(own)
    thing.visible = true
    // There may be none of them just now.
    if (count === 0) thing.count = 1
    if (instanceCount === 0) geometry.instanceCount = 1
    thing.frustumCulled = false
    renderer.shadowMap.autoUpdate = shaded
    renderer.setRenderTarget(into)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate = autoUpdate
    if (shaded) renderer.shadowMap.needsUpdate = true
    for (const one of [thing,...lit]) one.layers.disable(own)
    camera.layers.mask = seen
    for (const [up,was] of parents) up.visible = was
    Object.assign(thing,{visible,frustumCulled})
    if (count === 0) thing.count = 0
    if (instanceCount === 0) geometry.instanceCount = 0
  }
  /* Draws it unless another one just like it was drawn before. That is how it is with WebGL, where many
     kinds of things share a shader. */
  draw.once = (thing, shaded = thing.castShadow) => {
    const {currentProgram, program = currentProgram} = renderer.properties.get([thing.material].flat()[0])
    const like = [program?.id,thing.castShadow,[thing.material].flat()[0].blending,...layout(thing.geometry)].join()
    if (known.has(like)) return false
    known.add(like)
    draw(thing,post.frame,shaded)
    return true
  }
  return draw
}
