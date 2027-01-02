import { kindOf } from './alone.js'

/* Some things never arrive and never fail either. Nothing here is worth waiting for forever. This only stops
   the waiting: work that goes on by itself has to be told how long it has. */
export const within = (wait, seconds) => Promise.race([wait,new Promise(done => setTimeout(done,seconds*1000))])

/* An iPhone may need half a minute for its shaders, and drawing in between has the page stand still behind the
   rest. So it only goes on without them once none has come for ten seconds. `work` says whenever one has. */
export async function unlessStuck(work, told) {
  let heard = performance.now(), look
  const quiet = () => performance.now()-heard > 10000
  const hear = much => {
    heard = performance.now()
    told?.(much)
  }
  const stuck = new Promise(done => { look = setInterval(() => { if (quiet()) done() },200) })
  try { return await Promise.race([work(hear,quiet),stuck]) } finally { clearInterval(look) }
}

const pause = (ms = 0) => new Promise(done => setTimeout(done,ms))

/* When the graphics card is through with all that it has been given so far. */
export async function finished({backend:{device, gl}}) {
  if (device) return device.queue.onSubmittedWorkDone()
  const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  while (!gl.isContextLost() && gl.getSyncParameter(done,gl.SYNC_STATUS) !== gl.SIGNALED) await pause(4)
  gl.deleteSync(done)
}

/*
 * Getting the graphics card ready before anybody sees anything, so that nothing
 * stops the show later on.
 */
/* `aside` works out what nobody sees as such, like what the sand remembers. */
export function readying({renderer, scene, camera, post, aside}) {
  function rehearse(time, focus, portrait) {
    const was = []
    scene.traverse(thing => {
      if (thing.isLight) return
      was.push([thing,thing.visible,thing.frustumCulled])
      thing.visible = true
      thing.frustumCulled = false
    })
    // Also where they are only made every other time.
    renderer.shadowMap.needsUpdate = true
    const from = camera.position.clone()
    post.render(time,focus)
    portrait.rehearse(camera)
    camera.position.copy(from)
    camera.updateMatrixWorld()
    for (const [thing,visible,culled] of was) {
      thing.visible = visible
      thing.frustumCulled = culled
    }
  }
  return {
    /* Whatever is in the picture now. */
    async build(focus, things, told) {
      // To make these smaller, three has one shader built at once. Behind all the others the card would say
      // nothing for as long as they take, and the percent would stand still.
      for (const {material} of things) if (material.map) renderer.initTexture(material.map)
      pause().then(() => aside.built(renderer)).catch(() => {})
      const kinds = new Set(things.map(kindOf)).size
      await unlessStuck((hear, quiet) => renderer.piecemeal(() => post.render(0,focus),hear,kinds,quiet),told)
    },
    /* Draws everything once, to be painted over in the same frame. */
    rehearse,
    /* What is there for a photograph, and for whoever points at something. */
    photograph:portrait => within(renderer.ahead(() => portrait.rehearse(camera)),8),
    /* What the sand remembers. */
    async shore() {
      await within(aside.built(renderer),8)
      aside.render(renderer,0)
    }
  }
}
