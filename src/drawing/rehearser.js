/*
 * Builds one shader after the other beside the page, see beside.js, and draws something with each: some
 * browsers only do the last part of the work then. What is drawn is a triangle of no size, out of
 * nothing but zeros, on a sheet of four by four that nobody ever sees.
 */
const size = 4, room = 65536
const samples = {float:'rgba8unorm','unfilterable-float':'r32float',depth:'depth32float',sint:'r32sint',uint:'r32uint'}
let device = null, buffers = null
const sheets = new Map()

async function begin(features) {
  const adapter = await navigator.gpu.requestAdapter({featureLevel:'compatibility'})
  device = await adapter.requestDevice({requiredFeatures:features})
  const buffer = usage => device.createBuffer({size:room,usage})
  buffers = {uniform:buffer(GPUBufferUsage.UNIFORM),storage:buffer(GPUBufferUsage.STORAGE),vertex:buffer(GPUBufferUsage.VERTEX)}
}

function sheet(format, usage, sampleCount = 1, layers = 1, dimension = '2d', which = 0) {
  const name = [format,usage,sampleCount,layers,dimension,which].join()
  if (!sheets.has(name)) sheets.set(name,device.createTexture({format,usage,sampleCount,dimension,size:[size,size,layers]}))
  return sheets.get(name)
}

/* Something that fits, for whatever a shader wants to read. */
function filling({buffer, sampler, texture, storageTexture}) {
  if (buffer) return {buffer:buffer.type === 'storage' || buffer.type === 'read-only-storage' ? buffers.storage : buffers.uniform}
  if (sampler) return device.createSampler(sampler.type === 'comparison' ? {compare:'less'} : sampler.type === 'non-filtering' ? {} : {magFilter:'linear',minFilter:'linear'})
  const {viewDimension:dimension = '2d'} = texture ?? storageTexture, solid = dimension === '3d'
  const layers = dimension.startsWith('cube') ? 6 : 1
  const usage = storageTexture ? GPUTextureUsage.STORAGE_BINDING : GPUTextureUsage.TEXTURE_BINDING | (texture.multisampled ? GPUTextureUsage.RENDER_ATTACHMENT : 0)
  const format = storageTexture?.format ?? samples[texture.sampleType ?? 'float']
  return sheet(format,usage,texture?.multisampled ? 4 : 1,layers,solid ? '3d' : '2d').createView({dimension})
}

function draw(pipeline, {vertex, fragment, depthStencil, multisample}, layouts, groups) {
  const many = multisample?.count ?? 1, encoder = device.createCommandEncoder()
  const view = (format, which) => sheet(format,GPUTextureUsage.RENDER_ATTACHMENT,many,1,'2d',which).createView()
  const stencil = depthStencil?.format.includes('stencil')
  const pass = encoder.beginRenderPass({
    colorAttachments:(fragment?.targets ?? []).map((target, i) => target && {view:view(target.format,i),loadOp:'clear',storeOp:'discard'}),
    ...depthStencil && {depthStencilAttachment:{
      view:view(depthStencil.format),
      depthClearValue:1,
      depthLoadOp:'clear',
      depthStoreOp:'discard',
      ...stencil && {stencilLoadOp:'clear',stencilStoreOp:'discard'}
    }}
  })
  pass.setPipeline(pipeline)
  layouts.forEach((layout, i) => pass.setBindGroup(i,device.createBindGroup({layout,entries:groups[i].map(entry => ({binding:entry.binding,resource:filling(entry)}))})))
  vertex.buffers?.forEach((_, i) => pass.setVertexBuffer(i,buffers.vertex))
  pass.draw(3)
  pass.end()
  device.queue.submit([encoder.finish()])
}

async function rehearse({vertex, fragment, groups, ...rest}) {
  const layouts = groups.map(entries => device.createBindGroupLayout({entries}))
  const stage = ({code, ...more}) => ({...more,module:device.createShaderModule({code})})
  const pipeline = await device.createRenderPipelineAsync({
    ...rest,
    layout:device.createPipelineLayout({bindGroupLayouts:layouts}),
    vertex:stage(vertex),
    ...fragment && {fragment:stage(fragment)}
  })
  draw(pipeline,{vertex,fragment,...rest},layouts,groups)
  await device.queue.onSubmittedWorkDone()
}

let begun = null
onmessage = async ({data:{features, shader, number}}) => {
  let wrong = null
  try {
    await (begun ??= begin(features))
    device.pushErrorScope('validation')
    try { await rehearse(shader) } finally { wrong = (await device.popErrorScope())?.message }
  } catch (error) { wrong = String(error) }
  // What goes wrong here the page finds out for itself.
  postMessage({number,wrong})
}
