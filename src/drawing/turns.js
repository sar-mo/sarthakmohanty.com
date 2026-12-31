import * as THREE from 'three'
import { compile, kindOf } from './alone.js'
import { linked, within } from './ready.js'

/*
 * Nobody waits for what is not in the picture. When the page opens that is a good part of the world: the
 * sea, the rain, the stars, his laser. All of it is there, but kept out of sight, and comes in one kind
 * after the other while somebody looks on already. What is in the picture is there from the start, and
 * nothing ever appears in it. Drawing the first of a kind can hold up the picture for a moment, so in
 * between there is always time for a few pictures that nothing holds up.
 */
const frames = async count => {
  let worst = 0
  for (let last = await new Promise(requestAnimationFrame); count > 0; count--) {
    const now = await new Promise(requestAnimationFrame)
    worst = Math.max(worst,now-last)
    last = now
  }
  return worst
}
/* `busy` says whether somebody is doing something just then, so that it had better go slowly. */
export function turns({renderer, scene, camera, post, draw, busy}) {
  // Whoever is needed sooner, and the rest. Each is a kind of thing, or something else to do.
  const soon = [], later = [], lines = [soon,later]
  let running = null

  // The shaders of the next few are built beside the picture meanwhile. That is WebGL's way of it.
  function prepare(kind) {
    if (kind.act || kind.built) return
    kind.built = linked(compile({renderer,camera,scene},kind.thing,post.frame),8)
  }
  const show = ({all}) => { for (const [thing,layers] of all) thing.layers.mask |= layers }
  async function bring(kind) {
    const {thing} = kind
    if (renderer.ahead) await within(renderer.ahead(() => draw(thing)),8)
    else {
      prepare(kind)
      await kind.built
      // The longer it took, the longer the rest.
      if (draw.once(thing)) await frames(Math.min(30,Math.round(await frames(3)/16*(busy() ? 4 : 1.5))))
    }
  }
  async function turn(next) {
    if (!renderer.ahead) prepare(lines.flat().slice(0,4).find(one => one.all && !one.built) ?? next)
    await (next.act ? next.act() : bring(next)).catch(error => console.error(error))
    if (next.all) { show(next); next.done() }
    for (const line of lines) if (line.includes(next)) line.splice(line.indexOf(next),1)
  }
  async function run() {
    for (;;) {
      await frames(1)
      const [next] = lines.flat()
      if (!next) return running = null
      await turn(next)
    }
  }
  /* What is in the picture right now, or could be in a moment, and what is not: `aside` is only out of
     the frame, the nearest first, `away` is not there at all, like rain on a dry day. */
  function sorted() {
    camera.updateMatrixWorld()
    const some = .8, frame = new THREE.Matrix4().makeScale(some,some,1).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
    const frustum = new THREE.Frustum().setFromProjectionMatrix(frame,camera.coordinateSystem), ball = new THREE.Sphere()
    const here = [], aside = [], away = []
    scene.updateMatrixWorld()
    const look = (thing, up) => {
      up &&= thing.visible
      if (thing.material && thing.geometry && thing.layers.mask) {
        if (!up || thing.count === 0) away.push(thing)
        else if (!thing.frustumCulled || thing.isSprite || frustum.intersectsObject(thing)) here.push(thing)
        else aside.push(thing)
      }
      for (const child of thing.children) look(child,up)
    }
    look(scene,true)
    const far = new Map(aside.map(thing => {
      ball.copy(thing.boundingSphere ?? thing.geometry.boundingSphere).applyMatrix4(thing.matrixWorld)
      const {x, y} = ball.center.applyMatrix4(camera.matrixWorldInverse)
      return [thing,Math.hypot(x,y)-ball.radius]
    }))
    aside.sort((a, b) => far.get(a)-far.get(b))
    return {here,aside,away}
  }
  return {
    /* Keeps something out of sight until its turn, and says when that was. */
    hold(thing, line = soon) {
      const key = kindOf(thing)
      let kind = lines.flat().find(one => one.key === key)
      if (!kind) {
        line.push(kind = {key,thing,all:[]})
        kind.over = new Promise(done => { kind.done = done })
      }
      kind.all.push([thing,thing.layers.mask])
      thing.layers.mask = 0
      return kind.over
    },
    get here() { return sorted().here },
    /* Everything that is not in the picture. */
    rest() {
      const {here, aside, away} = sorted(), needed = new Set(here.map(kindOf))
      for (const [things,line] of [[aside,soon],[away,later]]) for (const thing of things) if (!needed.has(kindOf(thing))) this.hold(thing,line)
    },
    /* Something else that takes a turn. */
    job(act) { soon.push({act}) },
    /* The first of them, before anybody looks on. */
    async first() { if (soon.length) await turn(soon[0]) },
    /* Until all of them have had theirs. */
    go() { return running ??= run() },
    get over() { return !running }
  }
}
