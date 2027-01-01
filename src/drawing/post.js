import * as THREE from 'three'
import { ours, suit } from './depth.js'
import { twin } from './twin.js'
import { inside } from './inside.js'
import { trembling } from './shadows.js'
import { crossing } from './crossing.js'
import { composing, enlarging, gathering, lensing, softening } from './passes.js'

/*
 * The finishing pass: light shafts, bloom, puddle reflections, and a lens that
 * is sharp where the robot is and goes soft toward the edges. The scene is drawn at half size
 * and the shafts at a quarter, so all of it stays cheap.
 *
 * The camera only ever sits on whole pixels of that half-size picture, so the
 * grass lands on the same pixels while it scrolls instead of flickering. The
 * leftover fraction is made up by sliding the finished picture.
 */
export function finish(renderer, scene, camera, sky, sun, coarse) {
  const target = (depth) => new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:depth,stencilBuffer:depth})
  const frame = target(true)
  frame.texture.magFilter = frame.texture.minFilter = THREE.LinearFilter
  frame.depthTexture = new THREE.DepthTexture(4,4,THREE.UnsignedInt248Type)
  frame.depthTexture.format = THREE.DepthStencilFormat
  // WebGPU has four or none.
  const real = !!renderer.real
  frame.samples = coarse && !real ? 2 : 4
  // Only the finished depth is read. A phone would otherwise write all of its samples to memory for nothing.
  // But WebGPU has no finished depth, and reads the samples themselves.
  frame.storeMultisampledDepthBuffer = real
  frame.storeMultisampledColorBuffer = frame.storeMultisampledStencilBuffer = false
  const finished = target(false), focused = target(false)
  const glows = [target(false),target(false)]

  const shared = {
    ...sky,
    image:{value:frame.texture}, depth:{value:frame.depthTexture},
    toWorld:{value:new THREE.Matrix4()}, toScreen:{value:new THREE.Matrix4()},
    view:{value:new THREE.Vector3()}, sideways:{value:new THREE.Vector3()}, upward:{value:new THREE.Vector3()}, texel:{value:new THREE.Vector2()},
    sunColor:{value:sun.color}, haze:{value:scene.background}, clock:{value:0}, centre:{value:new THREE.Vector3()}, focus:{value:.4}, simple:{value:0},
    // Where it is seen from, if that is a place and not just a direction, and how far it reaches.
    eyeAt:{value:new THREE.Vector4()}, range:{value:new THREE.Vector2()}
  }
  // `slots` are the numbers it draws by.
  const pass = (make, slots) => Object.assign(make(slots),{slots})

  const gather = inside.wears(eyes => pass(gathering(coarse,eyes),shared))
  const soften = pass(softening,{image:{value:null},along:{value:new THREE.Vector2()}})

  const own = twin(renderer,scene,coarse,frame.samples)
  const trembles = coarse && trembling(sun)
  const composed = {
    ...shared, ...own.shown,
    glow:{value:glows[0].texture}, waves:{value:null}, glare:{value:new THREE.Vector3()},
    bow:{value:new THREE.Vector4()}, bowWay:{value:new THREE.Vector3()}, bowAt:{value:new THREE.Vector3()}, bowEnds:{value:new THREE.Vector4()}
  }
  const compose = inside.wears(eyes => pass(composing(eyes),composed))

  // Out of focus, every point of light becomes a disc the shape of the opening
  // it came through. Dull things only go soft; anything bright enough shows its
  // disc, and that is all there is to it.
  const lens = pass(lensing(coarse),{image:{value:finished.texture},texel:shared.texel,simple:shared.simple})

  // Enlarge with crisp pixels whose edges blend over one screen pixel, which
  // lets the picture slide by any fraction without a jump.
  const enlarge = pass(enlarging,{image:{value:focused.texture},size:{value:new THREE.Vector2()},screen:{value:new THREE.Vector2()},slide:{value:new THREE.Vector2()}})

  // Only until the painting that the page begins with has become all of this.
  let cross = document.querySelector('#sight').ask ? crossing({shared,frame,focused,enlarge:enlarge.slots,target}) : null

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),gather)
  quad.frustumCulled = false
  const right = new THREE.Vector3()
  const up = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  // Whether the last picture had fresh shadows, and whether it was out of his eyes.
  let shaded = false, inwards = false
  const run = (material, into) => plainly(inside.now(material),into)
  /* With just this one, whoever looks. */
  function plainly(material, into) {
    quad.material = material
    renderer.setRenderTarget(into)
    renderer.render(quad,flat)
  }
  /* Everything that goes by where one looks from. */
  function through(camera) {
    suit(camera,renderer)
    ours(shared.toScreen.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera)
    shared.toWorld.value.copy(shared.toScreen.value).invert()
  }
  /* What is bright, spread a little further each time. */
  function bloom(glows, reaches) {
    const {along, image} = soften.slots, {width, height} = glows[0]
    run(gather,glows[0])
    for (const reach of reaches) for (const [from,to,x,y] of [[0,1,reach/width,0],[1,0,0,reach/height]]) {
      image.value = glows[from].texture
      along.value.set(x,y)
      run(soften,glows[to])
    }
  }

  return {
    simplify(amount) { shared.simple.value = amount },
    // The pieces it is made of, for a picture of another size: see portrait.js.
    parts:{shared,compose,through,bloom,run,plainly},
    own, frame, materials:[gather,compose,lens,soften], last:enlarge,
    get cross() { return cross },
    set waves(value) { compose.slots.waves.value = value },
    set bow({light, way, at, stands}) { Object.assign(compose.slots,{bow:light, bowWay:way, bowAt:at, bowEnds:stands}) },
    set glare(value) { compose.slots.glare.value = value },
    /* The picture has a spare pixel on every side to slide into. */
    get size() { return `${frame.width}×${frame.height}` },
    resize(width, height, across, down) {
      width += 2
      height += 2
      frame.setSize(width,height)
      // Three does this one only when it draws. Whoever asks what is in front of what before that would have
      // WebGL make it in the old size, and then nothing is drawn at all until the size changes again.
      if (!real) Object.assign(frame.depthTexture.image,{width,height})
      finished.setSize(width,height)
      focused.setSize(width,height)
      enlarge.slots.size.value.set(width,height)
      enlarge.slots.screen.value.set(across,down)
      shared.texel.value.set(1/width,1/height)
      own.resize(width,height)
      cross?.resize(width,height)
      for (const glow of glows) glow.setSize(Math.ceil(width/2),Math.ceil(height/2))
    },
    /* Through somebody else's eyes, if there is a second camera. */
    render(time, focus, {eye} = {}) {
      shared.clock.value = time
      shared.centre.value.copy(focus)
      const slide = enlarge.slots.slide.value.set(0,0)
      if (!eye) {
        const pixel = (camera.top-camera.bottom)/camera.zoom/frame.height
        camera.updateMatrixWorld()
        camera.matrixWorld.extractBasis(right,up,ahead)
        for (const [axis,name] of [[right,'x'],[up,'y']]) {
          const exact = camera.position.dot(axis)/pixel
          slide[name] = exact-Math.round(exact)
          camera.position.addScaledVector(axis,-slide[name]*pixel)
        }
        camera.updateMatrixWorld()
      }
      const seen = eye ?? camera, simple = shared.simple.value
      // Shafts and blur are worked out for looking down from afar.
      if (eye) shared.simple.value = 1
      shared.eyeAt.value.setFromMatrixPosition(seen.matrixWorld)
      shared.eyeAt.value.w = eye ? 1 : 0
      shared.range.value.set(seen.near,seen.far)
      through(seen)
      seen.matrixWorld.extractBasis(shared.sideways.value,shared.upward.value,shared.view.value)
      shared.focus.value = (camera.position.clone().sub(focus).dot(shared.view.value)-camera.near)/(camera.far-camera.near)
      const shadows = renderer.shadowMap.autoUpdate
      // Everything is where it is for all of these, so that is worked out once and not for each.
      scene.updateMatrixWorld()
      scene.matrixWorldAutoUpdate = false
      if (eye) own.within(eye,time)
      else own.from(camera,time)
      renderer.setRenderTarget(frame)
      // The shadows are a third of all there is to draw. On a phone they are made every other time.
      const anew = eye && trembles && trembles(eye)
      shaded = !coarse || !shaded || inwards !== !!eye
      renderer.shadowMap.autoUpdate = shaded || anew
      inwards = !!eye
      renderer.render(scene,seen)
      scene.matrixWorldAutoUpdate = true
      renderer.shadowMap.autoUpdate = false
      bloom(glows,[1,1.8])
      run(compose,finished)
      if (!eye) run(lens,focused)
      enlarge.slots.image.value = (eye ? finished : focused).texture
      if (cross && !cross.on) cross = null
      if (cross && !eye) cross.draw(run)
      if (!cross?.shown || eye) run(enlarge,null)
      renderer.shadowMap.autoUpdate = shadows
      shared.simple.value = simple
    }
  }
}
