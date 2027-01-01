import { BufferAttribute, BufferGeometry, CustomBlending, InterleavedBuffer, Object3D, REVISION } from 'three'
import { MaterialReferenceNode, ModelNode, Node, ReferenceNode, UniformNode } from 'three/webgpu'
import { modelNormalMatrix } from 'three/tsl'

/*
 * A short way through three's WebGPURenderer. For every single thing it draws, on every picture, it
 * asks some hundred questions: is this still the same material, the same light, the same shader? Most
 * are the same for the whole picture, or for all that wear one material, so here they are asked once
 * for those. What is left for one thing is where it stands, and its numbers. If any answer is new,
 * three draws it its own way, and we remember what it came to.
 *
 * This reaches into three, so it is tied to one version of it. With any other, three does it all.
 */
const made = '188'

// What of a material goes into its pipeline: as in WebGPUBackend.needsRenderUpdate, and what shadows take from it.
const looks = ['version','transparent','blending','premultipliedAlpha','blendSrc','blendDst','blendEquation','blendSrcAlpha','blendDstAlpha','blendEquationAlpha','colorWrite','depthWrite','depthTest','depthFunc','stencilWrite','stencilFunc','stencilFail','stencilZFail','stencilZPass','stencilFuncMask','stencilWriteMask','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','side','alphaToCoverage','wireframe','forceSinglePass','shadowSide','alphaTest','alphaMap','transmission','positionNode','colorNode','castShadowNode','castShadowPositionNode']

const plain = Object3D.prototype.onBeforeRender

export function quicken(renderer, begins) {
  if (REVISION !== made) return console.error(`quick.js knows three 0.${made}, not 0.${REVISION}, so drawing is slower than it has to be.`)
  const {_nodes:nodes, _bindings:bindings, _geometries:geometries, _pipelines:pipelines, _objects:objects, _attributes:attributes, backend} = renderer
  const frame = nodes.nodeFrame, slow = renderer._renderObjectDirect

  // The same words get the same number, so something that changes and changes back is known again.
  const numbers = new Map()
  const number = words => {
    if (!numbers.has(words)) numbers.set(words,numbers.size)
    return numbers.get(words)
  }

  /* Shapes hardly ever change, so they are not asked. They tell: this goes up when one gets another list of
     numbers, or when a list is changed that never was before. Whatever changes often is asked after all. */
  let shapes = 0
  const moving = new WeakSet()
  for (const {prototype} of [BufferAttribute,InterleavedBuffer]) {
    const {set} = Object.getOwnPropertyDescriptor(prototype,'needsUpdate')
    Object.defineProperty(prototype,'needsUpdate',{configurable:true,set(value) {
      set.call(this,value)
      if (!moving.has(this)) { moving.add(this); shapes++ }
    }})
  }
  for (const name of ['setIndex','setAttribute','deleteAttribute']) {
    const change = BufferGeometry.prototype[name]
    BufferGeometry.prototype[name] = function (...all) { shapes++; return change.apply(this,all) }
  }

  /* How a material looks, asked once for each picture. */
  const materials = new WeakMap(), ids = new WeakMap()
  let count = 0
  const word = value => {
    if (value === null || typeof value !== 'object') return value
    if (!ids.has(value)) ids.set(value,`#${++count}`)
    return ids.get(value)
  }
  function lookOf(material) {
    let look = materials.get(material)
    if (!look) {
      look = {at:-1,values:[],turn:-1}
      materials.set(material,look)
    }
    return look
  }
  function ask(look, material) {
    const {values} = look
    let same = values.length > 0
    for (let i = 0; i < looks.length; i++) {
      const value = material[looks[i]]
      if (values[i] !== value) { values[i] = value; same = false }
    }
    if (!same) look.turn = number('look '+values.map(word))
  }

  /* What a shader wants to be told: once for a picture, once for each material, or for each thing. */
  const plans = new WeakMap(), ran = new WeakMap()
  const ranOf = node => { if (!ran.has(node)) ran.set(node,{node,at:-1}); return ran.get(node) }
  function planOf(state) {
    let plan = plans.get(state)
    if (plan) return plan
    const read = new Set(), once = [], worn = [], each = [], stands = [], placed = new Set()
    for (const {bindings} of state.bindings) for (const {uniforms} of bindings) for (const {nodeUniform} of uniforms ?? []) read.add(nodeUniform.node)
    for (const node of state.updateNodes) {
      const own = node.getUpdateType() === 'object'
      if (own && node.isUniformGroup) continue
      // Three keeps numbers up to date that this shader never reads.
      if (own && node.constructor === UniformNode && !read.has(node)) continue
      const matrix = node instanceof ModelNode && node.scope === ModelNode.WORLD_MATRIX
      // These two only change when it moves.
      if (matrix || node === modelNormalMatrix) { stands.push(node); placed.add(matrix ? node.uniformNode : node) }
      else if (node instanceof MaterialReferenceNode) worn.push(node)
      else if (own ? node instanceof ReferenceNode && node.object : node.updateReference === Node.prototype.updateReference) once.push(ranOf(node))
      else each.push(node)
    }
    const early = state.updateBeforeNodes
    plans.set(state,plan = {at:-1,early,once,worn,each,stands,placed,odd:state.updateAfterNodes.length > 0 || early.some(node => node.getUpdateBeforeType() === 'object')})
    return plan
  }

  /* Numbers that go to the card together, in one go, and only if one of them is new. As in UniformsGroup. */
  const kinds = ['isNumberUniform','isVector2Uniform','isVector3Uniform','isVector4Uniform','isColorUniform','isMatrix3Uniform','isMatrix4Uniform']
  const listOf = binding => !binding.isNodeUniformsGroup ? {binding,sent:null} : ({
    binding, last:binding.values,
    all:binding.uniforms.map(uniform => ({node:uniform.nodeUniform.node,at:uniform.offset,kind:kinds.findIndex(kind => uniform[kind]),into:binding._getBufferForType(uniform.getType())}))
  })
  function send(list, moved, placed) {
    const {binding, last, all} = list
    if (!all) {
      // A whole row of them, which three sends whether it is new or not.
      const {buffer} = binding, {sent} = list
      let i = sent?.length === buffer.length ? 0 : -1
      while (i >= 0 && i < sent.length && sent[i] === buffer[i]) i++
      if (i === sent?.length) return
      list.sent = buffer.slice()
      backend.updateBinding(binding)
      return binding.clearUpdateRanges()
    }
    let fresh = false
    const put = (into, at, value) => { if (last[at] !== value) { into[at] = last[at] = value; fresh = true } }
    for (const {node, at, kind, into} of all) {
      if (moved === false && placed.has(node)) continue
      const {value} = node
      if (kind === 0) put(into,at,value)
      else if (kind === 6) { const {elements} = value; for (let i = 0; i < 16; i++) put(into,at+i,elements[i]) }
      else if (kind === 5) { const {elements} = value; for (let i = 0; i < 9; i++) put(into,at+i+Math.floor(i/3),elements[i]) }
      else if (kind === 4) { put(into,at,value.r); put(into,at+1,value.g); put(into,at+2,value.b) }
      else {
        put(into,at,value.x)
        put(into,at+1,value.y)
        if (kind > 1) put(into,at+2,value.z)
        if (kind > 2) put(into,at+3,value.w)
      }
    }
    if (fresh) backend.updateBinding(binding)
  }

  // Sent once for a picture. What is written by the card itself is three's to look after, every time.
  const together = new WeakMap()
  function sharedOf(group) {
    if (!together.has(group)) {
      const often = !group.bindings.every(({groupNode}) => groupNode.shared)
      const numbers = group.bindings.every(({isUniformBuffer}) => isUniformBuffer)
      together.set(group,{group,at:-1,often,lists:numbers && group.bindings.map(listOf)})
    }
    return together.get(group)
  }

  /* What is the same for all that is drawn into one picture. */
  const shelves = new WeakMap(), pass = {id:-1,context:null,lights:null,turn:-1,shelf:null,card:null,drawn:0}
  function begin(context, scene, lights) {
    const {utils} = backend, {contextNode} = renderer
    const again = pass.id === frame.renderId && pass.context === context
    Object.assign(pass,{id:frame.renderId,context,lights,card:backend.get(context),drawn:again ? pass.drawn : 0})
    const formats = [utils.getSampleCountRenderContext(context),utils.getCurrentColorSpace(context),utils.getCurrentColorFormats(context),utils.getCurrentDepthStencilFormat(context)]
    pass.turn = number(['pass',nodes.getCacheKey(scene,lights),contextNode.id,contextNode.version,renderer.shadowMap.type,...formats].join())
    pass.shelf = shelves.get(context)
    if (!pass.shelf) {
      pass.shelf = {things:new WeakMap(),row:[]}
      shelves.set(context,pass.shelf)
    }
  }

  const is = (known, object, material, source, group, side) => known.object === object && known.material === material && known.source === source && known.group === group && known.passed === side
  function find(things, object, ...more) {
    for (const known of things.get(object) ?? []) if (is(known,object,...more)) return known
  }
  function forget(known) {
    known.object = null
    known.all.splice(known.all.indexOf(known),1)
  }

  const watched = new WeakSet()
  function learn(object, material, source, lights, group, side, thing) {
    const {things} = pass.shelf
    if (thing.camera.isArrayCamera || !pipelines.isReady(thing)) return
    const state = thing.getNodeBuilderState(), plan = planOf(state), {geometry} = thing
    if (plan.odd) return
    const known = {
      object, material, source, group, passed:side, all:things.get(object) ?? [], thing, plan, lights, geometry, look:lookOf(source ?? material), turn:0, version:thing.version, pass:pass.turn,
      side:material.side, receives:object.receiveShadow, clipping:thing.clippingContextCacheKey, flipped:object.isMesh && object.matrixWorld.determinantAffine() < 0,
      stood:new Array(16).fill(NaN), index:thing.getIndex(), names:[], named:[], asked:[], buffers:[], moving:[], seen:-1, gone:attributes.disposeVersion,
      groups:thing.getBindings(), shared:[], own:[]
    }
    ask(known.look,source ?? material)
    known.turn = known.look.turn
    for (const {name,node} of state.nodeAttributes) {
      if (node?.attribute) known.asked.push([node,node.getObjectAttribute(object)])
      else { known.names.push(name); known.named.push(geometry.attributes[name]) }
    }
    known.buffers = thing.getVertexBuffers().concat(known.index ?? [])
    for (const group of known.groups) {
      const own = group.bindings.every(({groupNode, isStorageBuffer, texture}) => groupNode.updateType === 'object' && !isStorageBuffer && !texture?.isStorageTexture)
      if (own) known.own.push({group,lists:group.bindings.filter(binding => binding.isUniformBuffer).map(listOf),pictures:group.bindings.filter(binding => !binding.isUniformBuffer)})
      else known.shared.push(sharedOf(group))
    }
    // What the card is told to draw it. Whatever is out of the ordinary three tells it.
    known.usual = !object.isBatchedMesh && !object.occlusionTest && material.blending !== CustomBlending && !geometry.indirect
    known.pipe = backend.get(thing.pipeline)
    known.sets = known.groups.map(group => backend.get(group))
    known.shapes = thing.getVertexBuffers()
    known.holds = known.shapes.map(shape => backend.get(shape))
    known.points = known.index && backend.get(known.index)
    known.wide = known.index?.array instanceof Uint16Array ? 'uint16' : 'uint32'
    known.begin = begins(thing)
    // Three throws it away with its material or its shape.
    if (!watched.has(thing)) {
      const {onDispose} = thing, {all} = known
      watched.add(thing)
      thing.onDispose = () => { for (const one of [...all]) if (one.thing === thing) forget(one); onDispose() }
    }
    known.all.push(known)
    things.set(object,known.all)
  }

  function same(known, object, material, lights, clipping, hooked) {
    if (known.lights !== lights || known.pass !== pass.turn || known.side !== material.side || known.version !== material.version) return false
    const {look, geometry, source} = known
    // Something that changes its material just before it is drawn is asked every time.
    if (hooked || look.at !== frame.renderId) { ask(look,source ?? material); look.at = hooked ? -1 : frame.renderId }
    if (look.turn !== known.turn || object.geometry !== geometry || object.receiveShadow !== known.receives || geometry.index !== known.index || attributes.disposeVersion !== known.gone) return false
    if (clipping !== null && clipping.cacheKey !== known.clipping) return false
    if (known.seen === shapes) return true
    const {names, named, asked, buffers} = known
    for (let i = 0; i < names.length; i++) if (geometry.attributes[names[i]] !== named[i]) return false
    for (let i = 0; i < asked.length; i++) if (asked[i][0].getObjectAttribute(object) !== asked[i][1]) return false
    known.moving = buffers.filter(buffer => moving.has(buffer)).map(buffer => ({buffer,version:-1}))
    known.seen = shapes
    return true
  }

  function move({object, stood}) {
    const {elements} = object.matrixWorld
    for (let i = 0; i < 16; i++) if (stood[i] !== elements[i]) {
      for (; i < 16; i++) stood[i] = elements[i]
      return true
    }
    return false
  }
  const anew = ({texture, version, textureNode}) => texture !== textureNode.value || version !== texture.version
  const repainted = ({pictures}) => pictures.some(anew), often = one => one.often

  // Whose numbers the nodes of materials hold now. All shaders share those.
  let wearing = null, wearer = null
  function issue(known, camera, hooked, moved) {
    const {thing, plan, shared, own} = known, id = frame.renderId
    thing.camera = camera
    thing.drawRange = thing.geometry.drawRange
    thing.group = known.group
    frame.renderer = renderer
    frame.scene = thing.scene
    frame.camera = camera
    frame.object = thing.object
    frame.material = known.material
    if (plan.at !== id) {
      plan.at = id
      for (const node of plan.early) frame.updateBeforeNode(node)
      // Which may have drawn the shadows.
      if (plan.early.length) { begin(renderer._currentRenderContext,thing.scene,known.lights); nodes.getNodeFrameForRender(thing) }
      for (const one of plan.once) if (one.at !== id) { one.at = id; frame.updateNode(one.node) }
      wearing = null
    }
    if (hooked || known.source || wearing !== known.material || wearer !== plan) {
      for (const node of plan.worn) frame.updateNode(node)
      wearing = hooked || known.source ? null : known.material
      wearer = plan
    }
    for (const node of plan.each) frame.updateNode(node)
    // What three sends itself, it sends whole, and so it has to know where this one stands.
    if (moved || shared.some(often) || own.some(repainted)) for (const node of plan.stands) node.update(frame)
    let reshaped = false
    for (const one of known.moving) if (one.version !== one.buffer.version) { one.version = one.buffer.version; reshaped = true }
    if (reshaped) geometries.updateForRender(thing)
    for (const one of shared) if (one.often || one.at !== id) {
      one.at = id
      if (one.lists) for (const list of one.lists) send(list)
      else bindings._update(one.group,known.groups)
    }
    for (const {group, lists, pictures} of own) {
      if (pictures.some(anew)) bindings._update(group,known.groups)
      else for (const list of lists) send(list,moved,plan.placed)
    }
    if (known.usual) tell(known)
    else backend.draw(thing,renderer.info)
  }

  /* As WebGPUBackend._draw does it: only what is not already set. */
  function tell({thing, material, pipe, sets, shapes, holds, index, points, wide, begin}) {
    const {currentPass, currentSets} = pass.card, {pipeline} = pipe, much = thing.getDrawParameters()
    if (!much || pipe.error) return
    if (currentSets.pipeline !== pipeline) currentPass.setPipeline(currentSets.pipeline = pipeline)
    for (let i = 0; i < sets.length; i++) {
      const {group} = sets[i]
      if (currentSets.bindingGroups[i] !== group) currentPass.setBindGroup(i,currentSets.bindingGroups[i] = group)
    }
    for (let i = 0; i < shapes.length; i++) if (currentSets.attributes[i] !== shapes[i]) {
      currentSets.attributes[i] = shapes[i]
      currentPass.setVertexBuffer(i,holds[i].buffer)
    }
    if (material.stencilWrite && pass.context.stencil && pass.card.currentStencilRef !== material.stencilRef) currentPass.setStencilReference(pass.card.currentStencilRef = material.stencilRef)
    const {vertexCount, instanceCount, firstVertex} = much
    if (index) {
      if (currentSets.index !== index) { currentSets.index = index; currentPass.setIndexBuffer(points.buffer,wide) }
      currentPass.drawIndexed(vertexCount,instanceCount,firstVertex,begin[0],begin[1])
    } else currentPass.draw(vertexCount,instanceCount,firstVertex,0)
    renderer.info.update(thing.object,vertexCount,instanceCount)
  }

  renderer._renderObjectDirect = function (object, material, scene, camera, lights, group, clipping, side) {
    const context = this._currentRenderContext, source = this._currentSourceMaterial
    if (pass.id !== frame.renderId || pass.context !== context || pass.lights !== lights) begin(context,scene,lights)
    const {row} = pass.shelf, place = pass.drawn++, hooked = object.onBeforeRender !== plain
    // Mostly they come in the order of the last picture, and then nobody has to be looked up.
    let known = row[place]
    if (!known || !is(known,object,material,source,group,side)) known = row[place] = find(pass.shelf.things,object,material,source,group,side)
    if (known && same(known,object,material,lights,clipping,hooked)) {
      const moved = move(known)
      // Turned inside out, it needs another pipeline.
      if (!moved || !object.isMesh || (object.matrixWorld.determinantAffine() < 0) === known.flipped) return issue(known,camera,hooked,moved)
    }
    wearing = null
    if (known) forget(known)
    slow.call(this,object,material,scene,camera,lights,group,clipping,side)
    if (this._currentRenderBundle) return
    // Drawing the shadows can come in between.
    begin(context,scene,lights)
    learn(object,material,source,lights,group,side,objects.get(object,material,scene,camera,lights,context,clipping,side))
  }
}
