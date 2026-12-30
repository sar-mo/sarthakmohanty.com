import * as THREE from 'three'
import { either } from '../nodes/trial.js'
import { lidNodes } from '../nodes/lids.js'

/*
 * His two lids, for whoever looks out from behind them. They go over the finished picture,
 * so nothing of the world is drawn differently for them.
 */
export function lids(renderer, post) {
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)

  // Two shutters with a bow in them, as his are, and a little light on their edges.
  const shut = {value:0}, glow = {value:1}
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(2,2),either('lids',new THREE.ShaderMaterial({
    uniforms:{shut, glow, size:post.last.uniforms.size}, depthTest:false, depthWrite:false, transparent:true,
    vertexShader:`
    varying vec2 at;
    void main() { at = position.xy; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader:`
    varying vec2 at;
    uniform float shut, glow;
    uniform vec2 size;
    void main() {
      vec2 p = (floor((at*.5+.5)*size)+.5)/size*2.-1.;
      // How far this spot is past the edge of the nearer lid. The upper one does most of it.
      float bow = .3*(1.-p.x*p.x)*(1.-shut*.86);
      float upper = p.y-mix(1.02,-.22,shut)-bow, lower = mix(-1.02,-.18,shut)-bow*.7-p.y;
      float past = max(upper,lower);
      float rim = smoothstep(.0,.012,past)*(1.-smoothstep(.02,.055,past));
      float shade = smoothstep(-.34,0.,past)*.4*shut;
      vec3 shell = mix(vec3(.011,.008,.017)+vec3(.04,.03,.06)*glow*exp(-max(0.,past)*7.),vec3(.2,.16,.28)*glow,rim);
      float solid = step(0.,past);
      gl_FragColor = vec4(mix(vec3(.03,.02,.05),shell,solid),max(shade,solid));
      #include <colorspace_fragment>
    }`
  }),lidNodes))
  lid.frustumCulled = false

  return {
    /* How far they are closed, from 0 to 1, and how light it is out there. */
    close(amount, light = 1) { shut.value = amount; glow.value = light },
    /* Over whatever is on the screen by now. */
    render() {
      if (shut.value < .004) return
      const {autoClear} = renderer, shadows = renderer.shadowMap.autoUpdate
      renderer.autoClear = renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(null)
      renderer.render(lid,flat)
      renderer.autoClear = autoClear
      renderer.shadowMap.autoUpdate = shadows
    }
  }
}
