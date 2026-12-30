import * as THREE from 'three'
import { ours, suit } from './depth.js'
import { twin } from './twin.js'
import { inside } from './inside.js'
import { patched } from './shadows.js'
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
  const real = !!renderer.backend?.isWebGPUBackend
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

  const own = twin(renderer,scene,coarse), close = coarse && patched(renderer,sun)
  const composed = {...shared,...own.shown,glow:{value:glows[0].texture},waves:{value:null},bow:{value:new THREE.Vector4()},bowWay:{value:new THREE.Vector3()},bowAt:{value:new THREE.Vector3()},bowEnds:{value:new THREE.Vector4()},glare:{value:new THREE.Vector3()}}
  const compose = inside.wears(eyes => pass(composing(eyes),composed))

  // Out of focus, every point of light becomes a disc the shape of the opening
  // it came through. Dull things only go soft; anything bright enough shows its
  // disc, and that is all there is to it.
  const lens = pass(lensing(coarse),{image:{value:finished.texture},texel:shared.texel,simple:shared.simple})

  // Enlarge with crisp pixels whose edges blend over one screen pixel, which
  // lets the picture slide by any fraction without a jump.
  const enlarge = pass(enlarging,{image:{value:focused.texture},size:{value:new THREE.Vector2()},screen:{value:new THREE.Vector2()},slide:{value:new THREE.Vector2()}})

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),gather)
  quad.frustumCulled = false
  const right = new THREE.Vector3()
  const up = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  // Whether the last picture had fresh shadows, and whether it was out of his eyes.
  let shaded = false, inwards = false
  function run(material, into) {
    quad.material = inside.now(material)
    renderer.setRenderTarget(into)
    renderer.render(quad,flat)
  }

  return {
    simplify(amount) { shared.simple.value = amount },
    // The pieces it is made of, for a picture of another size: see portrait.js.
    parts:{shared,gather,soften,compose,run},
    own, frame, materials:[gather,compose,lens,soften], last:enlarge,
    set waves(value) { compose.slots.waves.value = value },
    set bow({light, way, at, stands}) { Object.assign(compose.slots,{bow:light, bowWay:way, bowAt:at, bowEnds:stands}) },
    set glare(value) { compose.slots.glare.value = value },
    steady:true,
    /* The picture has a spare pixel on every side to slide into. */
    get size() { return `${frame.width}×${frame.height}` },
    resize(width, height, across, down) {
      width += 2
      height += 2
      frame.setSize(width,height)
      finished.setSize(width,height)
      focused.setSize(width,height)
      enlarge.slots.size.value.set(width,height)
      enlarge.slots.screen.value.set(across,down)
      shared.texel.value.set(1/width,1/height)
      own.resize(width,height)
      for (const glow of glows) glow.setSize(Math.ceil(width/2),Math.ceil(height/2))
    },
    /* Through somebody else's eyes, if there is a second camera. `dim` while what is only for those is not there yet. */
    render(time, focus, {eye, dim = false} = {}) {
      shared.clock.value = time
      shared.centre.value.copy(focus)
      const slide = enlarge.slots.slide.value.set(0,0)
      if (this.steady && !eye) {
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
      shared.eyeAt.value.setFromMatrixPosition(seen.matrixWorld).w = eye ? 1 : 0
      shared.range.value.set(seen.near,seen.far)
      suit(seen,renderer)
      ours(shared.toScreen.value.multiplyMatrices(seen.projectionMatrix,seen.matrixWorldInverse),seen)
      shared.toWorld.value.copy(shared.toScreen.value).invert()
      seen.matrixWorld.extractBasis(shared.sideways.value,shared.upward.value,shared.view.value)
      shared.focus.value = (camera.position.clone().sub(focus).dot(shared.view.value)-camera.near)/(camera.far-camera.near)
      const shadows = renderer.shadowMap.autoUpdate
      // Everything is where it is for all of these, so that is worked out once and not for each.
      scene.updateMatrixWorld()
      scene.matrixWorldAutoUpdate = false
      if (eye && !dim) own.within(eye,time)
      else if (!eye) own.from(camera,time)
      renderer.setRenderTarget(frame)
      // The shadows are a third of all there is to draw. On a phone they are made every other time.
      const trembles = !!eye && !!close?.whole?.(eye)
      shaded = !coarse || !shaded || inwards !== !!eye
      renderer.shadowMap.autoUpdate = shaded || trembles
      inwards = !!eye
      if (close) close.eye = eye
      renderer.render(scene,seen)
      scene.matrixWorldAutoUpdate = true
      renderer.shadowMap.autoUpdate = false
      run(gather,glows[0])
      const {along,image} = soften.slots
      for (const reach of [1,1.8]) {
        image.value = glows[0].texture
        along.value.set(reach/glows[0].width,0)
        run(soften,glows[1])
        image.value = glows[1].texture
        along.value.set(0,reach/glows[0].height)
        run(soften,glows[0])
      }
      run(compose,finished)
      if (!eye) run(lens,focused)
      enlarge.slots.image.value = (eye ? finished : focused).texture
      run(enlarge,null)
      renderer.shadowMap.autoUpdate = shadows
      shared.simple.value = simple
    }
  }
}
