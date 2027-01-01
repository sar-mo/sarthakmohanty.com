import * as THREE from 'three'
import { compile, kindOf } from './alone.js'

/* Some things never arrive and never fail either. Nothing here is worth waiting for forever. */
export const within = (wait, seconds) => Promise.race([wait,new Promise(done => setTimeout(done,seconds*1000))])

const pause = (ms = 0) => new Promise(done => setTimeout(done,ms))

/* When the graphics card is through with all that it has been given so far. */
export async function finished({backend, getContext}) {
  if (backend) return backend.device.queue.onSubmittedWorkDone()
  const gl = getContext(), done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  while (!gl.isContextLost() && gl.getSyncParameter(done,gl.SYNC_STATUS) !== gl.SIGNALED) await pause(4)
  gl.deleteSync(done)
}

/* Waits for programs that WebGL builds on the side, as long as it is worth it. What three wants to know
   of each it asks at once: later on the answer would have to wait behind everything drawn by then. */
export async function linked(programs, seconds) {
  await within((async () => {
    let from = performance.now()
    for (const program of programs) {
      while (!program.isReady()) { await pause(8); from = performance.now() }
      program.getUniforms()
      program.getAttributes()
      if (performance.now()-from > 12) { await pause(); from = performance.now() }
    }
  })(),seconds)
}

/*
 * Getting the graphics card ready before anybody sees anything, so that nothing
 * stops the show later on.
 */
/* `aside` works out what nobody sees as such, like what the sand remembers. */
export function readying({renderer, scene, camera, post, draw, aside}) {
  const flat = material => new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
  const passes = new THREE.Scene()
  for (const material of post.materials) passes.add(flat(material))
  const onPage = new THREE.Scene().add(flat(post.last))
  // Has the graphics card build whatever is in there and not kept back, one of each kind, without the
  // page waiting for it. Drawn straight away, each shader would hold everything up in turn.
  const kinds = new Set(), few = 6
  let waiting = 0
  async function build(...scenes) {
    const wanted = [], fresh = []
    for (const what of scenes) what.traverse(thing => {
      if (!thing.material || !thing.layers.mask || kinds.has(kindOf(thing))) return
      kinds.add(kindOf(thing))
      wanted.push([what,thing])
    })
    for (const [what,thing] of wanted) {
      // The last pass draws straight to the page, which takes a shader of its own.
      const more = compile({renderer,camera,scene:what.isScene && what !== scene ? null : scene},thing,what === onPage ? null : post.frame)
      fresh.push(...more)
      // Any question to the graphics card is only answered behind all it was given before, and in Safari
      // the page stands still until then. So it never has more than a few of them waiting.
      if ((waiting += more.length) < few) continue
      await pause()
      fresh.at(-1)?.isReady()
      waiting = 0
    }
    // Whatever it has not built by then gets built when it is first drawn.
    await linked(fresh,5)
  }
  // The card does the last of its work on something when it first draws it. All at once that would stop
  // everything for as long as a second, so here it is one kind after the other. And every few of them
  // it gets the time to do it, or the next question would have to wait for the lot.
  let drawn = 0
  async function each(things, told) {
    for (const [i,thing] of things.entries()) {
      // With its shadow, or there would be no map of them yet for the others to look at.
      if (draw.once(thing,true)) await (++drawn%few ? pause() : within(finished(renderer),2))
      told((i+1)/things.length)
    }
  }
  // Three throws all shadows with one material, which asks for another shader only when it notices
  // that it needs one, and that depends on what was drawn before. So here each kind has its own.
  const shades = {}
  const shade = ({material, isInstancedMesh, instanceColor}) => shades[[material.side,!!isInstancedMesh,!!instanceColor]] ??= new THREE.MeshDepthMaterial()
  function rehearse(time, focus, portrait) {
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
  const begun = []
  return {
    /* The shaders of what is known to be needed, while the rest of it is still being made: first of what
       is done to the picture, then of these `things`. */
    begin(...things) {
      if (!renderer.ahead) begun.push({things,built:things.length ? build(...things) : build(passes,onPage)})
    },
    /* Draws those. `told` hears how many it has done. */
    async begun(focus, told) {
      if (renderer.ahead) return
      await Promise.all(begun.map(({built}) => built))
      scene.visible = false
      post.render(0,focus)
      scene.visible = true
      await within(finished(renderer),2)
      await each(begun.flatMap(({things}) => things),told)
    },
    /* Whatever is in the picture now. */
    async build(focus, things, told) {
      if (renderer.ahead) {
        // To make these smaller, three has one shader built at once. Behind all the others the card would say
        // nothing for as long as they take, and the percent would stand still.
        for (const {material} of things) if (material.map) renderer.initTexture(material.map)
        pause().then(() => aside.built(renderer)).catch(() => {})
        return within(renderer.piecemeal(() => post.render(0,focus),told,new Set(things.map(kindOf)).size),10)
      }
      await build(scene)
      await each(things,told)
    },
    /* Draws everything once, to be painted over in the same frame. */
    rehearse,
    /* What is there for a photograph, and for whoever points at something. */
    async photograph(portrait) {
      if (renderer.ahead) return within(renderer.ahead(() => portrait.rehearse(camera)),8)
      await build(new THREE.Scene().add(...portrait.materials.map(flat)))
      portrait.rehearse(camera)
    },
    /* What the sand remembers. */
    async shore() {
      if (renderer.ahead) await within(aside.built(renderer),8)
      else await build(new THREE.Scene().add(flat(aside.material(renderer))))
      aside.render(renderer,0)
    }
  }
}
