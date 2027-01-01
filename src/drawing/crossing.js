import * as THREE from 'three'
import { Fn, clamp, float, length, mix, sRGBTransferOETF, smoothstep, uv, vec2, vec4 } from 'three/tsl'
import { live, map, see } from '../shading/read.js'
import { pass } from './passes.js'

/*
 * From the painting to the meadow. The painting is finished by then, down to the blades of grass, and shows what the
 * meadow looks like while it holds still. So there is nothing left to add: the page takes the sheet over, he wakes up,
 * and from him outwards the grass starts to move, and with the paint the grain of the paper goes. It has to be quick:
 * what moves does not stay where it was painted.
 */
const lasts = .55, seconds = 1.9
const at = uv()

export function crossing({shared, focused, enlarge, target}) {
  const shape = target(false)
  const slots = {
    real:{value:focused.texture}, painting:{value:null}, size:enlarge.size, slide:enlarge.slide, screen:enlarge.screen,
    // Where he is on the page, and how many meters fit on it from top to bottom.
    him:{value:new THREE.Vector2()}, span:{value:23}, age:{value:0}
  }
  const living = pass(() => {
    const [size,slide,screen,him] = [slots.size,slots.slide,slots.screen,slots.him].map(slot => live(slot,'vec2')), [age,span] = [slots.age,slots.span].map(slot => live(slot,'float'))
    const real = map(slots.real), painting = map(slots.painting)
    return Fn(() => {
      // As in `enlarging`: crisp pixels.
      const grid = size.sub(2).toVar(), p = at.mul(grid).add(1).add(slide).toVar(), whole = p.add(.5).floor().toVar()
      p.assign(whole.add(clamp(p.sub(whole).mul(screen).div(grid),-.5,.5)))
      const truth = sRGBTransferOETF(clamp(see(real,p.div(size)).rgb,0,1)).toVar()
      const far = length(at.sub(him).mul(vec2(screen.x.div(screen.y),1))).mul(span).toVar()
      const begins = mix(.05,far.mul(.07).add(.25),smoothstep(1.2,1.7,far)).toVar()
      return vec4(mix(see(painting,vec2(at.x,at.y.oneMinus())).rgb,truth,smoothstep(0,lasts,float(age).sub(begins))),1)
    })()
  })
  let state = 'waiting', turned = false
  return {
    materials:[], last:living,
    get on() { return state !== 'over' },
    /* From here on it is drawn along, unseen, so that the card gets to know it. Before the page opens that would only hold it up. */
    prepare() { state = 'loading' },
    /* Whether there is something of the painting to be seen. */
    get shown() { return state === 'begun' },
    resize(width, height) {
      // A phone that is turned shows more than was painted.
      if (state === 'begun' && Math.abs(shape.width/shape.height-width/height) > .03) turned = true
      else shape.setSize(width,height)
    },
    /* The painting, and his head. */
    begin(image, head) {
      // Turned since.
      if (Math.abs(image.width/image.height-shape.width/shape.height) > .03) return this.drop()
      slots.painting.value = Object.assign(new THREE.Texture(image),{flipY:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,colorSpace:THREE.NoColorSpace,needsUpdate:true})
      const {x, y} = head.getWorldPosition(new THREE.Vector3()).applyMatrix4(shared.toScreen.value)
      slots.him.value.set(x/2+.5,y/2+.5)
      slots.span.value = 2/Math.hypot(...[1,5,9].map(i => shared.toScreen.value.elements[i]))
      slots.age.value = 0
      state = 'begun'
    },
    /* Says so when it is over. */
    update(dt, hurry) {
      if (state !== 'begun') return
      if (!turned && (slots.age.value += dt*(hurry ? 3 : 1)) < seconds) return
      this.drop()
      return true
    },
    drop() {
      state = 'over'
      slots.painting.value?.dispose()
      slots.painting.value?.image.close?.()
      shape.dispose()
    },
    /* Draws it on the page. */
    draw(run) { if (state !== 'waiting') run(living,null) }
  }
}
