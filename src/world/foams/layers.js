import { life } from './threads.js'
import { tide, tideShader } from './tide.js'

/*
 * Foam in layers, like paper cut and laid on top of itself: water beaten pale at the bottom,
 * then foam, then the thick of it. Each layer is a bit smaller than the one below, so as it
 * melts the white goes first, in islands, and the pale stain it leaves in the water last.
 */
export const layers = {
  shader:`
  #define FOAM_KEPT
  ${tideShader}
  // How thick it lies here. The lumps in it are fixed to the water, wherever that has gone.
  float thickAt(sampler2D map, vec2 q, float z, float fine) {
    vec4 here = texture2D(map,q);
    if (here.x < .05) return -1.;
    vec2 lump = vec2(here.z*1.5,z/fine);
    float heaped = .62*soft(lump*vec2(1.9,1.5))+.38*soft(lump*vec2(4.7,4.1)+9.);
    return here.x*1.42-.075*here.y-heaped*(.62+.55*smoothstep(0.,1.8,here.y))-.06;
  }
  vec3 layerAt(sampler2D map, vec2 q, vec2 metre, vec2 sun, float z, float fine) {
    float thick = thickAt(map,q,z,fine);
    // What lies higher throws a narrow shade on the layer under it.
    float above = thickAt(map,q+metre*sun*.075*fine,z+sun.y*.075*fine,fine);
    if (thick < .04) return vec3(0.,0.,.24*step(.04,above));
    if (thick < .3) return vec3(1.,above > .3 ? 0. : .2,0.);
    if (thick < .62) return vec3(1.,above > .62 ? .42 : .74,0.);
    return vec3(1.,1.,0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec2 q = onTide(s,p.y);
    if (q.x > .995) return vec3(0.);
    if (beaded(s,edge,p.y)) return vec3(1.,1.,0.);
    vec3 raft = layerAt(foamMap,q,tideMetre,vec2(-sunny.x,sunny.y),p.y,1.);
    raft.y = tumbling(raft.y,wave);
    return raft;
  }
  vec2 foamOnSand(vec2 p, float amount) { vec2 q = onTide(seaward(p),p.y); return bared(q)*layerAt(foamMap,q,tideMetre,vec2(-.6,.8),p.y,1.).xy*vec2(.8,1.); }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) { return layerAt(brookFoam,onCourse(way),courseMetre,sunny,way.x+time*.45,.5); }
  `,
  makes:world => tide(world,life)
}
