import { near, nearShader } from '../plants/near.js'
import { inside } from '../drawing/inside.js'

/*
 * The ground at his feet. From above a path is one soft colour, and that is enough. For whoever
 * stands on it there are small stones in it, straw, and fallen leaves one by one. It is painted on,
 * a flat colour and a lit edge each, and fades out a few metres off.
 */
export const underfootShader = `
  // One thing to a square, somewhere in it and turned some way. Gives back where p is on it, and its luck.
  vec3 piece(vec2 p, float many, float salt) {
    vec2 q = p*many, home = floor(q);
    float luck = hash(home+salt), turn = hash(home+salt+5.3)*6.283;
    vec2 off = fract(q)-.5-.36*(vec2(hash(home+salt+1.7),hash(home+salt+3.1))-.5);
    float c = cos(turn), s = sin(turn);
    return vec3(c*off.x+s*off.y,c*off.y-s*off.x,luck);
  }
  // How far in from the rim of a stone with a few straight sides. Above 0 is on it.
  float stoneAt(vec2 q, float r, float luck) {
    q *= vec2(1.,1.25+.5*luck);
    return r-max(max(abs(q.x)*.92+q.y*.38,abs(q.y)*.97-q.x*.24),dot(abs(q),vec2(.62,.72)));
  }
  vec3 stony(vec3 ground, vec2 p, float many, float salt, float often, float show, vec2 sunward, float wetted) {
    vec3 at = piece(p,many,salt);
    if (at.z > often) return ground;
    float r = .1+.2*fract(at.z*37.), rim = stoneAt(at.xy,r,fract(at.z*91.));
    // Where the light would have to come through it, there is a little shade.
    vec3 behind = piece(p+sunward*.055/many*4.,many,salt);
    float shade = behind.z == at.z ? smoothstep(-.03,.05,stoneAt(behind.xy,r,fract(at.z*91.))) : 0.;
    vec3 far = piece(p-sunward*.03/many*4.,many,salt);
    float bright = far.z == at.z ? 1.-smoothstep(-.02,.05,stoneAt(far.xy,r,fract(at.z*91.))) : 1.;
    vec3 tone = mix(vec3(.42,.36,.3),vec3(.62,.56,.48),fract(at.z*53.));
    tone = mix(tone,vec3(.4,.4,.45),step(.7,fract(at.z*17.)))*mix(1.,.66,wetted);
    ground *= 1.-.42*shade*show;
    return mix(ground,tone*(.86+.38*bright),smoothstep(0.,.03,rim)*show);
  }
  vec3 strawy(vec3 ground, vec2 p, float many, float salt, float often, float show) {
    vec3 at = piece(p,many,salt);
    float bend = at.x+.35*at.y*at.y;
    float on = step(at.z,often)*(1.-smoothstep(.018,.034,abs(bend)))*(1.-smoothstep(.34,.4,abs(at.y)));
    return mix(ground,mix(vec3(.62,.5,.27),vec3(.38,.27,.14),step(.5,fract(at.z*61.))),on*show*.85);
  }
  // Lobed like the ones up there, with a rib, each a shade of its own and dark along one side.
  vec3 leafy(vec3 ground, vec2 p, float many, float salt, float often, float show) {
    vec3 at = piece(p,many,salt);
    if (at.z > often) return ground;
    float t = at.y/.92+.5, wide = .21*sin(3.14*clamp(t,0.,1.))*(1.+.28*sin(t*25.));
    float on = step(0.,t)*step(t,1.)*(1.-smoothstep(wide-.02,wide+.012,abs(at.x))), luck = fract(at.z*43.);
    float under = step(0.,t)*step(t,1.)*(1.-smoothstep(wide,wide+.12,abs(at.x+.05)));
    vec3 tone = luck < .3 ? vec3(.34,.16,.07) : luck < .55 ? vec3(.55,.25,.07) : luck < .8 ? vec3(.68,.38,.1) : vec3(.42,.1,.05);
    tone *= (at.x > 0. ? 1.12 : .86)*(1.-.3*(1.-smoothstep(.008,.022,abs(at.x))))*(.8+.35*fract(at.z*19.));
    return mix(ground*(1.-.4*under*show),tone,on*show);
  }
`

/* Rock from close by: patches a shade apart, specks of whatever it is made of, and a hairline crack or two. */
export function grained(material) {
  inside.wears(material)
  const before = material.onBeforeCompile
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material,shader,renderer)
    Object.assign(shader.uniforms,near)
    shader.fragmentShader = `
      #ifdef INSIDE
      ${nearShader.slice(0,nearShader.indexOf('// How far something rooted'))}
      float rockDice(vec3 p) { p = fract(p*vec3(.1031,.103,.0973)); p += dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
      float rockGrain(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        vec2 e = vec2(0.,1.);
        return mix(mix(mix(rockDice(i),rockDice(i+e.yxx),f.x),mix(rockDice(i+e.xyx),rockDice(i+e.yyx),f.x),f.y),
          mix(mix(rockDice(i+e.xxy),rockDice(i+e.yxy),f.x),mix(rockDice(i+e.xyy),rockDice(i+e.yyy),f.x),f.y),f.z);
      }
      #endif
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      #ifdef INSIDE
      float closeRock = closeTo(dampAt,2.5,11.);
      if (closeRock > .01) {
        vec3 p = dampAt+20.;
        float rough_ = rockGrain(p*vec3(5.,8.,5.)), speck = rockGrain(p*41.), wander = rockGrain(p*7.);
        float crack = abs(rockGrain(p*vec3(1.5,1.1,1.5)+.3*wander)-.5);
        float marks = .13*(smoothstep(.44,.5,rough_)-.5)+.06*(smoothstep(.62,.66,rough_)-.3)+.2*smoothstep(.72,.78,speck)-.22*smoothstep(.27,.21,speck);
        marks -= .34*(1.-smoothstep(.003,.012,crack))*smoothstep(.5,.6,rockGrain(p*.9+4.));
        diffuseColor.rgb *= 1.+closeRock*marks;
      }
      #endif`)
  }
  const key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key+'grained'
}
