/*
 * For trying out a first visit, with `?cold`. Browsers and graphics drivers keep the shaders they
 * have built, also in a private window, so whatever would hold up a newcomer goes unnoticed by us.
 * Here each shader gets a number of its own, far too small to be seen, and has to be built anew.
 */
const odd = `${(Math.random()*.9+.1).toFixed(7)}e-9`
const gl = WebGL2RenderingContext.prototype, give = gl.shaderSource
gl.shaderSource = function (shader, text) {
  const color = text.match(/\bout\s+(?:highp\s+|mediump\s+|lowp\s+)?vec4\s+(\w+)\s*;/)?.[1]
  let more = ''
  if (/gl_Position/.test(text)) more = `gl_Position.x += ${odd}*gl_Position.w;`
  else if (color) more = `${color}.r += ${odd};`
  const end = text.lastIndexOf('}')
  give.call(this,shader,text.slice(0,end)+more+text.slice(end))
}
if (window.GPUDevice) {
  const {createShaderModule} = GPUDevice.prototype
  self.worded = code => code.replace('return varyings;',`varyings.builtinClipSpace.x += ${odd}*varyings.builtinClipSpace.w;\n\treturn varyings;`)
    .replace(/output\.color = .*;/,`$&\n\toutput.color += output.color*${odd};`)
  GPUDevice.prototype.createShaderModule = function (what) { return createShaderModule.call(this,{...what,code:self.worded(what.code)}) }
}
