import { within } from './ready.js'

/*
 * Some browsers build shaders one after the other, on the same line that everything drawn has to wait
 * in. But each worker has a line of its own, and what one of them has built the whole browser knows. So
 * a few workers build every shader first (rehearser.js), several at a time, and the page then asks for
 * the same one and has it at once.
 */
const many = Math.min(4,navigator.hardwareConcurrency || 2), each = 2, patience = 20, rest = 8

export function beside(device) {
  const codes = new WeakMap(), entries = new WeakMap(), groups = new WeakMap()
  const {createShaderModule, createBindGroupLayout, createPipelineLayout, createRenderPipelineAsync} = device
  device.createShaderModule = what => {
    const made = createShaderModule.call(device,what)
    // With `?cold` each has a few more signs in it.
    codes.set(made,self.worded?.(what.code) ?? what.code)
    return made
  }
  device.createBindGroupLayout = what => {
    const made = createBindGroupLayout.call(device,what)
    entries.set(made,[...what.entries])
    return made
  }
  device.createPipelineLayout = what => {
    const made = createPipelineLayout.call(device,what)
    groups.set(made,what.bindGroupLayouts.map(layout => entries.get(layout)))
    return made
  }

  // Where the browser can build several at a time, each line is given more than one.
  const waiting = [], lines = []
  let tired = 0, count = 0
  function close(line) {
    line.worker.terminate()
    lines.splice(lines.indexOf(line),1)
    for (const done of line.busy.values()) done()
  }
  function open() {
    const line = {worker:new Worker(new URL('./rehearser.js',import.meta.url),{type:'module'}),busy:new Map()}
    line.worker.onmessage = ({data:{number, wrong}}) => {
      if (import.meta.env.DEV && wrong) console.warn(`beside.js: ${wrong}`)
      line.busy.get(number)?.()
      line.busy.delete(number)
      next()
    }
    line.worker.onerror = () => { close(line); next() }
    lines.push(line)
    return line
  }
  function next() {
    clearTimeout(tired)
    while (waiting.length) {
      let line = lines.reduce((a, b) => a && a.busy.size <= b.busy.size ? a : b,null)
      if ((!line || line.busy.size) && lines.length < many) line = open()
      if (line.busy.size >= each) break
      const {shader, done} = waiting.shift(), number = count++
      line.busy.set(number,done)
      line.worker.postMessage({features:[...device.features],shader,number})
    }
    // Each of them holds on to a part of the graphics card.
    if (!lines.some(({busy}) => busy.size)) tired = setTimeout(() => { for (const line of [...lines]) close(line) },rest*1000)
  }
  /* A stage of it with the text of its shader, for a worker, or with the shader itself. */
  const written = what => what && {entryPoint:what.entryPoint,code:codes.get(what.module),buffers:what.buffers,targets:what.targets}
  const real = ({code, ...more}, module) => ({...more,module})
  device.createRenderPipelineAsync = async what => {
    // Three uses the same one again for the next, with all that is in it. So this is a copy.
    const {label, layout, primitive, depthStencil, multisample} = what, modules = [what.vertex.module,what.fragment?.module]
    const shader = structuredClone({vertex:written(what.vertex),fragment:written(what.fragment),primitive,depthStencil,multisample})
    for (const part of [shader,shader.vertex,shader.fragment ?? {}]) for (const name in part) if (part[name] === undefined) delete part[name]
    const {vertex, fragment, ...rest} = shader
    await within(new Promise(done => { waiting.push({shader:{...shader,groups:groups.get(layout)},done}); next() }),patience)
    return createRenderPipelineAsync.call(device,{...rest,label,layout,vertex:real(vertex,modules[0]),...fragment && {fragment:real(fragment,modules[1])}})
  }
}
