/*
 * Lets a plain material get rained on. Stone goes dark and catches the light, bark and
 * wood only go dark. It is wet on top first and driest underneath, and it dries the
 * other way about: from the top, in patches.
 */
export function damp(material, sky, {dark = .7, gloss = .4} = {}) {
  const before = material.onBeforeCompile, key = before?.toString() ?? ''
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material,shader,renderer)
    Object.assign(shader.uniforms,{soaked:sky.soaked,rain:sky.rain})
    const names = ['soaked','rain'].filter(name => !new RegExp(`uniform float[^;]*\\b${name}\\b`).test(shader.fragmentShader))
    shader.vertexShader = 'varying vec3 dampAt;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      #ifdef USE_INSTANCING
        dampAt = (modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        dampAt = (modelMatrix*vec4(transformed,1.)).xyz;
      #endif`)
    shader.fragmentShader = `varying vec3 dampAt;\n${names.map(name => `uniform float ${name};`).join('\n')}
      float dampDice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      `+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      float wetHere = 0.;
      if (soaked > .001) {
        float up = (vec4(normal,0.)*viewMatrix).y;
        // Drops first, each its own dark dab, and then all of it.
        vec2 cell = floor(vec2(dampAt.x+dampAt.y*.6,dampAt.z+dampAt.y*.8)*9.);
        float slow = .5+.5*sin(dampAt.x*3.1+dampAt.y*4.3)*sin(dampAt.z*2.7-dampAt.y*2.1);
        float spots = mix(dampDice(cell),slow,max(smoothstep(.02,0.,rain),smoothstep(.45,.8,soaked)));
        wetHere = smoothstep(0.,.25,soaked*(1.2+.3*up)-spots*.9)*(.55+.45*smoothstep(-.4,.5,up));
        diffuseColor.rgb *= mix(1.,${dark.toFixed(2)},wetHere);
        roughnessFactor = mix(roughnessFactor,${gloss.toFixed(2)},wetHere);
      }`)
  }
  material.customProgramCacheKey = () => `${key}|damp ${dark} ${gloss}`
  return material
}
