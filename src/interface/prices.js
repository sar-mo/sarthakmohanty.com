/*
 * What each part of the picture costs on this very machine. The same picture is drawn over and over,
 * with a part and without it, taking turns, and the difference is what that part costs. Parts hide
 * behind one another, so they need not add up. Only `#debug` asks for it.
 */
import { inside } from '../drawing/inside.js'
import { within } from '../drawing/ready.js'

const times = 8, turns = 11
const middle = list => list.sort((a,b) => a-b)[list.length >> 1]

export async function prices({renderer, scene, post, draw, told}) {
  const gl = renderer.getContext(), pixel = new Uint8Array(4)
  // Asking for a pixel waits until the graphics chip is really done.
  // WebGPU says so itself.
  const queue = renderer.backend?.device?.queue
  const done = () => {
    renderer.setRenderTarget(null)
    return queue ? queue.onSubmittedWorkDone() : gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  }
  // It draws shadows once a frame, so each picture has to count as one.
  const paint = () => { renderer.next?.(); draw() }
  const kinds = {}
  scene.traverse(thing => {
    if (!thing.material || thing.isSprite) return
    const {material} = thing
    const kind = material.transparent ? 'water, specks'
      : material.type === 'NodeMaterial' ? 'grass'
      : thing.receiveShadow && thing.renderOrder === 1 ? 'ground' : 'plants, animals'
    ;(kinds[kind] ??= []).push(thing)
  })
  const parts = {}
  for (const [name,list] of Object.entries(kinds)) {
    let masks
    parts[name] = off => {
      if (off) {
        masks = list.map(thing => thing.layers.mask)
        for (const thing of list) thing.layers.mask = 0
      } else list.forEach((thing,i) => { thing.layers.mask = masks[i] })
    }
  }
  const render = renderer.render, [gather,compose,lens,soften] = post.materials.map(inside.now)
  const without = skip => off => { renderer.render = off ? (what, eye) => { if (!skip(what,eye)) render.call(renderer,what,eye) } : render }
  parts.reflection = without((what, eye) => what === scene && !(eye.layers.mask&1))
  parts['glow, beams'] = without(what => what.material === gather || what.material === soften)
  parts['fog, puddles'] = without(what => what.material === compose)
  parts.blur = without(what => what.material === lens)
  const {shadowMap} = renderer, shade = shadowMap.render
  parts.shadows = off => { shadowMap.render = off ? () => {} : shade }
  const {frame} = post, {samples} = frame
  // For WebGPU that would take shaders of its own.
  if (!queue) parts['smooth edges'] = off => { frame.samples = off ? 0 : samples; frame.dispose() }

  const once = async () => {
    paint()
    paint()
    await done()
    const from = performance.now()
    for (let i = 0; i < times; i++) paint()
    const script = performance.now()-from
    await done()
    return [(performance.now()-from)/times,script/times]
  }
  const whole = [], script = [], saved = {}, names = Object.keys(parts)
  try {
    for (let turn = 0; turn < turns; turn++) for (const name of names) {
      told(Math.round(100*(turn+names.indexOf(name)/names.length)/turns))
      // Whichever comes first has the worse of it, so they take turns at that as well.
      const less = async () => {
        parts[name](true)
        try { return (await once())[0] } finally { parts[name](false) }
      }
      const early = turn%2 ? await less() : 0
      const [all,own] = await once()
      const late = turn%2 ? early : await less()
      whole.push(all)
      script.push(own)
      ;(saved[name] ??= []).push(all-late)
      await new Promise(next => setTimeout(next))
    }
  } finally { renderer.render = render }
  const adapter = await within(Promise.resolve(navigator.gpu?.requestAdapter()).catch(() => null),2)
  return {
    whole:middle(whole),
    script:middle(script),
    parts:names.map(name => [name,middle(saved[name])]).sort((a,b) => b[1]-a[1]),
    gpu:adapter ? [adapter.info?.vendor,adapter.info?.architecture].filter(Boolean).join(' ') || 'yes' : 'no'
  }
}
