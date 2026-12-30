/*
 * For trying out a first visit, with `?cold`. Browsers and graphics drivers keep the shaders they
 * have built, also in a private window, so whatever would hold up a newcomer goes unnoticed by us.
 * Here each shader gets a number of its own, far too small to be seen, and has to be built anew.
 * Only with WebGL.
 */
const odd = `${(Math.random()*.9+.1).toFixed(7)}e-9`
const gl = WebGL2RenderingContext.prototype, give = gl.shaderSource
gl.shaderSource = function (shader, text) {
  const color = text.match(/\bout\s+(?:highp\s+|mediump\s+|lowp\s+)?vec4\s+(\w+)\s*;/)?.[1]
  const more = /gl_Position/.test(text) ? `gl_Position.x += ${odd}*gl_Position.w;` : color ? `${color}.r += ${odd};` : ''
  const end = text.lastIndexOf('}')
  give.call(this,shader,text.slice(0,end)+more+text.slice(end))
}
