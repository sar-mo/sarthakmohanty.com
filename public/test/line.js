/* Builds the shaders it is given, one after another, without drawing anything: in the page itself or in a worker. */
let device
const lean = text => {
  // Without the lamps: from the first light that is somewhere to where the shade in the corners begins.
  const from = text.search(/\tlet nodeConst\d+ = \( render\.\w+ - v_positionView \);/), to = text.indexOf('\tambientOcclusion = ')
  return from < 0 || to < from ? text : text.slice(0,from)+text.slice(to)
}
export async function build({texts, list}, odd, less) {
  const began = performance.now()
  device ??= await (await navigator.gpu.requestAdapter()).requestDevice()
  const ready = performance.now()-began, each = [], wrong = []
  const module = at => device.createShaderModule({code:(less ? lean(texts[at]) : texts[at]).replaceAll('ODD',odd)})
  for (const one of list) {
    const t = performance.now()
    try {
      await device.createRenderPipelineAsync({
        layout:'auto',
        vertex:{...one.vertex,module:module(one.v)},
        ...one.fragment && {fragment:{...one.fragment,module:module(one.f)}},
        primitive:one.primitive,
        ...one.depthStencil && {depthStencil:one.depthStencil},
        ...one.multisample && {multisample:one.multisample},
      })
    } catch (error) { wrong.push(`${one.name}: ${String(error.message).slice(0,160)}`) }
    each.push(Math.round(performance.now()-t))
  }
  return {ready:Math.round(ready),each,wrong}
}
if (typeof document === 'undefined') onmessage = async ({data}) => {
  try { postMessage(await build(...data)) } catch (error) { postMessage({wrong:[String(error)],each:[]}) }
}
