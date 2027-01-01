import { DepthTexture, LessEqualCompare, Matrix4, RenderTarget, Texture, Vector2, Vector3, Vector4 } from 'three/webgpu'
import { Fn, clamp, cos, dot, float, floor, fract, int, ivec2, mix, modelWorldMatrix, normalLocal, normalWorld, normalize, positionWorld, renderGroup, screenCoordinate, screenSize, select, sin, step, texture, textureSize, uniform, uniformArray, uniformTexture, varying, vec2, vec3, vec4 } from 'three/tsl'
import { byHand } from '../drawing/shadows.js'

/*
 * How everything in here gets at numbers and pictures. Both are read from
 * where the page keeps them, {value}, at the moment of drawing. So there is one of each, whoever uses it.
 */
const kinds = {float:Number, vec2:Vector2, vec3:Vector3, vec4:Vector4, mat4:Matrix4}
// WebGPU sends x, y and z, and a color has none of them.
const tied = (node, slot, empty) => {
  const plain = new Vector3()
  return Object.defineProperty(node,'value',{get() {
    const now = slot.value ?? empty
    return now?.isColor ? plain.set(now.r,now.g,now.b) : now
  },set() {}})
}
const once = make => {
  const made = new WeakMap()
  return (slot, ...more) => {
    if (!slot) return
    if (!made.has(slot)) made.set(slot,make(slot,...more))
    return made.get(slot)
  }
}
/* The same for everything in one picture: sent once for it, and not for every single thing. */
export const live = once((slot, type) => Object.assign(tied(uniform(new kinds[type](),type),slot,null).setGroup(renderGroup),{slot}))
/* For what an object changes in its own onBeforeRender, while others wear the same material. */
export const own = (slot, type) => Object.assign(tied(uniform(new kinds[type](),type),slot,null),{own:true})
// For whatever is not there yet when the shader is built.
const none = new Texture(), noShade = new DepthTexture(1,1)
noShade.compareFunction = byHand ? null : LessEqualCompare
// Or it is never sent, and nothing that asks for shade can be drawn before the first shadows are.
noShade.needsUpdate = true
// WebGPU would think it has as many samples as whatever is being drawn just then.
new RenderTarget(1,1,{depthTexture:noShade})
// Never merged: two that are both empty when the shader is built would stay one picture for good.
export const map = once(slot => Object.assign(tied(uniformTexture(none),slot,none),{slot}))
/* While the shadows themselves are drawn there is none to look at, and WebGPU will not have it. */
export const casting = {on:false}
export const shadeMap = once(slot => tied(texture(noShade),{get value() { return casting.on ? null : slot.value }},noShade))
export const many = once((slot, type) => uniformArray(slot.value,slot.value[0].isColor ? 'color' : type).setGroup(renderGroup))
/* What `make` gives back for these slots, made only once for the same ones. */
export const kept = (names, make) => {
  const all = []
  return Object.assign(slots => {
    let one = all.find(({from}) => names.every((name, i) => from[i] === slots[name]))
    if (!one) {
      one = {from:names.map(name => slots[name]),made:make(slots)}
      all.push(one)
    }
    return one.made
  },{needs:names})
}

// Our pictures are read the way they were drawn, so nothing is to be turned over.
// WebGPU keeps what is drawn with the top first, so there it is.
const drawn = map => map.isRenderTargetTexture || map.isDepthTexture
const upsideDown = once(base => live({get value() { return drawn(base.value) ? 1 : 0 }},'float'))
const asDrawn = node => {
  node.setupUV = function (builder, at) {
    if (builder.isFlipY()) return at
    const base = this.getBase(), top = this.sampler ? at.y.oneMinus() : int(textureSize(this,0).y).sub(int(at.y)).sub(1)
    // What is not there yet when the shader is built can turn out to be either.
    let y
    if (base.value !== none) y = drawn(base.value) ? top : at.y
    else if (this.sampler) y = mix(at.y,top,upsideDown(base))
    else y = select(upsideDown(base).greaterThan(.5),top,int(at.y))
    return this.sampler ? vec2(at.x,y) : ivec2(int(at.x),int(y))
  }
  return node
}
/* textureLod and texelFetch. */
export const see = (map, at, level = 0) => asDrawn(map.sample(at).level(level))
export const fetch = (map, at) => asDrawn(map.load(at))
/* The four nearest depths, blended, as in shadows.js. */
export const litIn = map => {
  // Most shaders are built before there is a shadow map, so its size cannot be a plain number.
  const size = new Vector2()
  const wide = live({get value() { const {width,height} = map.value.image; return size.set(width,height) }},'vec2')
  return s => {
    if (!byHand) return asDrawn(map.sample(s.xy).compare(s.z))
    const p = s.xy.mul(wide).sub(.5).toVar(), f = fract(p).toVar(), i = ivec2(floor(p)).toVar()
    const nearer = (x, y) => step(s.z,fetch(map,clamp(i.add(ivec2(x,y)),ivec2(0,0),ivec2(wide).sub(1))).r)
    return mix(mix(nearer(0,0),nearer(1,0),f.x),mix(nearer(0,1),nearer(1,1),f.x),f.y)
  }
}
/* gl_FragCoord.xy, which counts from the bottom. */
export const pixel = vec2(screenCoordinate.x,float(screenSize.y).sub(screenCoordinate.y))
/* Three keeps the shadow off a thing by its normal, but by the one a material makes up for itself if it
   has a normalNode. It has to be the real one, and this is a receivedShadowPositionNode that
   puts it right. `more` is how far to look for the shade from somewhere else, in metres. `place`
   is where it stands without its swaying, for what the wind moves: its shade stays behind. */
let sunShade = null
const lift = live({get value() { return sunShade?.normalBias ?? 0 }},'float')
export const upright = (more, place) => {
  const from = place ? modelWorldMatrix.mul(vec4(place,1)).xyz : positionWorld
  // What has no normals at all, and is only flat, is not moved either.
  const at = Fn(({geometry}) => geometry.hasAttribute('normal') ? from.add(normalize(modelWorldMatrix.mul(vec4(normalLocal,0)).xyz).mul(lift)) : from)()
  return varying(more ? at.add(more) : at).sub(normalWorld.mul(lift))
}
/* How three softens the sun's shadow where it draws by itself, turned the same way at every pixel. */
export function soften(shadow) {
  sunShade = shadow
  shadow.filterNode = ({depthTexture, shadowCoord}) => {
    const lit = litIn(texture(depthTexture))
    const at = vec2(shadowCoord.x,shadowCoord.y.oneMinus()).toVar()
    const z = shadowCoord.z.toVar()
    if (byHand) return lit(vec3(at,z))
    const turn = fract(fract(dot(pixel,vec2(.06711056,.00583715))).mul(52.9829189)).mul(Math.PI*2).toVar()
    const one = i => {
      const way = turn.add(i*2.399963229728653)
      return lit(vec3(at.add(vec2(cos(way),sin(way)).mul(Math.sqrt((i+.5)/5)*shadow.radius/shadow.mapSize.x)),z))
    }
    return one(0).add(one(1)).add(one(2)).add(one(3)).add(one(4)).mul(.2)
  }
}
