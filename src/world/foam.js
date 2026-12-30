import * as THREE from 'three'
import { blocks } from './foams/blocks.js'
import { net } from './foams/net.js'
import { paper } from './foams/paper.js'
import { rafts } from './foams/rafts.js'
import { ribbons } from './foams/ribbons.js'
import { skin } from './foams/skin.js'
import { strokes } from './foams/strokes.js'
import { woodcut } from './foams/woodcut.js'

/*
 * White water, wherever it is: on the sea, on the sand, or down the steps of the stream.
 * There are several ways to draw it, to choose from in #debug. Each is a piece of shader
 * that answers the same four questions, and only the chosen one is ever compiled:
 *
 * - `foamOnSea`: p is the place and s how far out that is, edge how far up the sand the water
 *   has got, amount how thick the foam lies, and wave the breaker here (see shore.js).
 * - `foamOnBrook`: way is along the stream and across it.
 * - `foamOverStep`: where the stream drops. past is how far below the lip, and held how much
 *   water comes over it.
 * - `foamOnSand`: what the last wave left lying.
 *
 * x is whether there is any here, y how light it is, and z how much it shades the water.
 */
const common = `
  float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
  float soft(vec2 p) {
    vec2 a = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(dice(a),dice(a+vec2(1.,0.)),f.x),mix(dice(a+vec2(0.,1.)),dice(a+1.),f.x),f.y);
  }
`

const current = `
  // Foam is a raft of clumps, each with an edge and a side in the light. Where it is thick
  // they lie close. As it thins, holes open in the middle of them until only lace is left,
  // and then that breaks. It is there or it is not: it never turns to mist.
  // x is whether there is any here, and y how light it is.
  vec2 suds(vec2 p, float amount, float run, vec2 sunny) {
    if (amount < .03) return vec2(0.);
    p += .3*vec2(sin(p.y*1.1),sin(p.x*.9+p.y*.4));
    // Rolled up along the crest, then drawn out down the beach.
    float worn = mix(soft(p*vec2(2.,1.1)),soft(p*vec2(.95,2.4)),run)*.6+soft(p*vec2(2.7,3.6)+7.)*.4;
    float left = amount*1.2-(worn-.12)*1.25;
    if (left < -.08) return vec2(0.);
    vec2 q = p*mix(vec2(1.75,1.35),vec2(1.5,1.8),run)+.3*vec2(soft(p*3.),soft(p*3.+31.)), home = floor(q), at = q-home, lean = vec2(0.);
    float near = 9., next = 9., own = 0.;
    for (int i = 0; i < 9; i++) {
      vec2 c = vec2(i%3-1,i/3-1), spot = home+c;
      float mark = dice(spot);
      vec2 d = at-c-.5-.95*(vec2(mark,dice(spot+17.))-.5);
      float far = dot(d,d);
      if (far < near) { next = near; near = far; own = mark; lean = d; }
      else next = min(next,far);
    }
    float seam = sqrt(next)-sqrt(near);
    float there = 1.-smoothstep(0.,.05,seam-.95*smoothstep(-.12,.5,left));
    float tone = .56+.3*own+.55*dot(lean,sunny)-.22*(1.-smoothstep(0.,.1,seam))*smoothstep(.2,.6,left);
    return vec2(there,floor(clamp(tone,0.,.99)*4.)/3.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec2 ride = p+vec2(.12*sin(p.y*1.7+time*.4),.1*sin(p.x*2.1-time*.3));
    ride.x -= edge*(1.-smoothstep(-.4,6.,s));
    vec2 raft = suds(ride,amount,1.-smoothstep(.2,2.6,s),sunny);
    // Where the water ends it holds itself up in a bead, thicker in places.
    if (s < .4 && edge > .12 && s+edge < .012+.075*soft(vec2(p.y*2.6,3.))) raft = vec2(1.,max(raft.y,.67));
    return vec3(raft,0.);
  }
  // It is a small stream, and so are its clumps.
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return vec3(suds(vec2(way.x+time*.4,way.y)*2.1,amount,.8,sunny),0.); }
`
// Each cord is a run of short strokes, going faster the further it has dropped.
const cords = `
  vec2 foamOverStep(vec2 way, float past, float held, float drop, float time) {
    float cord = floor(way.y/.075+drop*31.), luck = dice(vec2(cord,3.)), go = past*3.2+time*(1.5+.6*luck)+luck*7., bit = dice(vec2(cord,floor(go)));
    return held*(.55+drop) > .2+.5*bit*luck ? vec2(1.,.15+.85*bit) : vec2(0.);
  }
`
const onSand = `
  vec2 foamOnSand(vec2 p, float amount) { vec2 raft = suds(p,amount*.7,.35,vec2(.6,.8)); return vec2(raft.x*.6*smoothstep(.1,.4,amount),raft.y); }
`

export const foams = {
  current:{shader:current+cords+onSand}, paper, net, blocks, strokes, woodcut,
  // These have a life of their own on the water, and are carried by it.
  skin:{...skin,shader:skin.shader+cords},
  ribbons:{...ribbons,shader:ribbons.shader+cords},
  rafts:{...rafts,shader:rafts.shader+cords}
}

// What the living ones keep, for whoever draws the sea, the sand and the stream.
const uniforms = {foamMap:{value:null}, brookFoam:{value:null}}
const worn = new Set()
const asked = new URLSearchParams(location.search).get('foam')
let chosen = Object.hasOwn(foams,asked) && !foams[asked].makes ? asked : 'current', world = null, living = null
const lay = () => { THREE.ShaderChunk.foam = common+foams[chosen].shader }
lay()
export const foam = {
  names:Object.keys(foams),
  uniforms,
  get choice() { return chosen },
  set choice(name) {
    if (name === chosen || !foams[name]) return
    // Not every graphics card can keep numbers in a picture.
    if (foams[name].makes && !(world && (world.renderer.isWebGPURenderer || ['float','half_float'].some(kind => world.renderer.extensions.has(`EXT_color_buffer_${kind}`))))) return
    living?.clear()
    chosen = name
    living = foams[name].makes?.(world) ?? null
    uniforms.foamMap.value = living?.map ?? null
    uniforms.brookFoam.value = living?.runs ?? null
    lay()
    for (const material of worn) if (material.lather) material.lather(name); else { material.defines.FOAM = foam.names.indexOf(name); material.needsUpdate = true }
  },
  /* Everything a living foam may want to know about. */
  meet(all) {
    world = all
    if (Object.hasOwn(foams,asked)) foam.choice = asked
  },
  /* One moment more, along the stretch of the coast that is in view. */
  render(renderer, dt, focus, reach) {
    if (!living) return
    living.render(renderer,dt,focus,reach)
    uniforms.foamMap.value = living.map ?? null
  },
  /* The same for the stream. */
  brook(renderer, dt, focus, reach) {
    if (!living?.brook) return
    living.brook(renderer,dt,focus,reach)
    uniforms.brookFoam.value = living.runs ?? null
  },
  /* For a material with `#include <foam>` in it, so that it changes along with the choice.
     One made of nodes has a `lather` instead, which makes it again with the foams of shading/froth.js. */
  wears(material) {
    worn.add(material)
    if (material.lather) return material
    material.defines = {...material.defines,FOAM:foam.names.indexOf(chosen)}
    return material
  }
}
