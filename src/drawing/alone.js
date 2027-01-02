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

export function drawing({renderer, scene, camera, post}) {
  /* `shaded` draws the shadow it throws as well. Then all of the shadows have to be drawn again after it. */
  const draw = (thing, into = post.frame, shaded = false) => {
    const {visible, frustumCulled, count, geometry} = thing, {instanceCount} = geometry
    const {autoUpdate} = renderer.shadowMap, seen = camera.layers.mask
    const parents = [], lit = []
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
  return draw
}
