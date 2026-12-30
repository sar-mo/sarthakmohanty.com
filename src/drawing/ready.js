import * as THREE from 'three'

/* Some things never arrive and never fail either. Nothing here is worth waiting for forever. */
export const within = (wait, seconds) => Promise.race([wait,new Promise(done => setTimeout(done,seconds*1000))])

/* When the graphics card is through with all that it has been given so far. */
export async function finished({backend, getContext}) {
  if (backend?.device) return backend.device.queue.onSubmittedWorkDone()
  const gl = backend?.gl ?? getContext(), done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  while (!gl.isContextLost() && gl.getSyncParameter(done,gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise(requestAnimationFrame)
  gl.deleteSync(done)
}

/*
 * Getting the graphics card ready before anybody sees anything, so that nothing
 * stops the show later on.
 */
/* `aside` works out what nobody sees as such, like what the sand remembers. */
export function readying({renderer, scene, camera, post, portrait, aside}) {
  const flat = material => new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  const passes = new THREE.Scene()
  for (const material of [...post.materials,...portrait.materials,...(renderer.isWebGPURenderer ? [] : [aside.material(renderer)])]) passes.add(flat(material))
  // The last pass draws straight to the page, which takes a shader of its own.
  const onPage = new THREE.Scene().add(flat(post.last))
  // Has the graphics card build whatever is in the scene, without the page waiting
  // for it. Drawn straight away, each shader would hold everything up in turn.
  async function build(...scenes) {
    renderer.setRenderTarget(post.frame)
    const built = scenes.map(what => renderer.compileAsync(what,camera,what === passes ? null : scene))
    renderer.setRenderTarget(null)
    // Whatever it has not built by then gets built when it is first drawn.
    await within(Promise.all(built),5).catch(() => {})
  }
  // Three throws all shadows with one material, which asks for another shader only when it notices
  // that it needs one, and that depends on what was drawn before. So here each kind has its own.
  const shades = {}
  const shade = ({material, isInstancedMesh, instanceColor}) => shades[[material.side,!!isInstancedMesh,!!instanceColor]] ??= new THREE.MeshDepthMaterial()
  function rehearse(time, focus) {
    const was = [], plain = []
    scene.traverse(thing => {
      if (thing.isLight) return
      was.push([thing,thing.visible,thing.frustumCulled])
      thing.visible = true
      thing.frustumCulled = false
      if (renderer.isWebGPURenderer || !thing.castShadow || !thing.material?.isMaterial || thing.customDepthMaterial) return
      plain.push(thing)
      thing.customDepthMaterial = shade(thing)
    })
    // Also where they are only made every other time.
    renderer.shadowMap.needsUpdate = true
    const from = camera.position.clone()
    post.render(time,focus)
    portrait.rehearse(camera)
    camera.position.copy(from)
    camera.updateMatrixWorld()
    for (const thing of plain) thing.customDepthMaterial = undefined
    for (const [thing,visible,culled] of was) {
      thing.visible = visible
      thing.frustumCulled = culled
    }
  }
  return {
    /* All that is in the scene by now. */
    build:focus => renderer.ahead ? within(renderer.ahead(() => { aside.render(renderer,0); rehearse(0,focus) }),10) : build(scene),
    /* Something that joins it while somebody looks on already. */
    more:build,
    /* All that is in the scene so far, and everything that is done to the picture. */
    async first(focus) {
      if (renderer.ahead) return this.build(focus)
      await Promise.all([build(scene,passes),within(renderer.compileAsync(onPage,camera),5)])
      // The finishing passes go first, over nothing. After the whole field they
      // would each have to wait until the graphics card is through with it.
      scene.visible = false
      post.render(0,focus)
      scene.visible = true
    },
    /* Draws everything once, hidden things too, to be painted over in the same
       frame. Whatever appears later has then been drawn before. */
    rehearse
  }
}
