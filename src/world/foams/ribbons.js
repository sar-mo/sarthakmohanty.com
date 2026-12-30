import { growRibbons } from '../../shading/foams/ribbons.js'
import { tide, tideShader } from './tide.js'

/*
 * Foam in strands. Every breaker lays them down one behind the other along its crest, and
 * from then on they go where the water goes: pushed together on the way up, drawn into
 * scallops on the way back. They part like brush strokes running dry.
 */
export const life = `
  // x: how much there is. y: its age. z: which strand it belongs to, for as long as it lasts.
  void main() {
    ask(at);
    vec2 from = at-flow*dt/span, p = vec2(s,z)/fine;
    vec4 here = texture(was,from);
    float much = here.x, age = here.y+worse(dt)*(covered ? 1. : 1.3)/sqrt(fine), strand = here.z;
    much *= exp(-dt*(covered ? .06 : .2)/sqrt(fine));
    much = max(0.,much-.035*worse(dt));
    float ragged = .7*soft(vec2(p.x*1.4,p.y*1.1)+now_*.5)+.3*soft(vec2(p.x*5.,p.y*3.)-now_*.7);
    float born = smoothstep(.02,.2,beaten-.1-.5*ragged);
    // What is already there keeps its strand, unless it is old and thin.
    float fresh = born*(1.-exp(-dt*14.))*smoothstep(.1,.6,age+(1.-much));
    // No strand is straight.
    float laid = grain()/fine+.5*soft(vec2(p.y*.7,floor(now_*.16)*swells))+.16*soft(vec2(p.y*2.6,floor(now_*.16)*swells+5.));
    strand = fresh > .02 ? mix(strand,laid,max(fresh,step(.3,abs(strand-laid)))) : strand;
    much = mix(much,1.,fresh);
    age *= 1.-fresh;
    now = vec4(much,min(age,60.),strand,covered ? 0. : 1.);
  }
`

export const ribbons = {
  shader:`
  #define FOAM_KEPT
  ${tideShader}
  // metre is one of them on the picture, sun a metre towards it, and fine how small it all is.
  vec3 strandAt(sampler2D map, vec2 q, vec2 metre, vec2 sun, vec2 p, float fine) {
    vec4 here = texture2D(map,q);
    if (here.x < .04) return vec3(0.);
    vec2 e = metre*.045*fine;
    vec2 slope = vec2(texture2D(map,q+vec2(e.x,0.)).z-texture2D(map,q-vec2(e.x,0.)).z,texture2D(map,q+vec2(0.,e.y)).z-texture2D(map,q-vec2(0.,e.y)).z)/(.09*fine);
    float steep = length(slope);
    float lane = here.z*1.8, line = floor(lane), off = (fract(lane)-.5)/1.8;
    // Across the seam of two waves they do not go on.
    float seam = steep*fine;
    float apart = 1./1.8/max(steep,.15), luck = dice(vec2(line,3.));
    // A stroke is thickest in the middle and runs out at both ends.
    float ink = soft(vec2(p.y/fine*.95+luck*31.,line*7.3))*.75+soft(vec2(p.y/fine*3.3,line*3.1))*.25;
    float left = here.x*1.5-ink-.03*here.y;
    float wide = min(apart*.62,fine*(.03+.15*luck*luck)*(.6+.8*soft(vec2(p.y/fine*2.1,line*5.7)))*smoothstep(0.,.4,left)+apart*.62*(1.-smoothstep(.25,1.7,here.y+ink-.5)));
    if (left < .02 || seam > 4.) return vec3(0.);
    float across = off/max(steep,.15);
    if (abs(across) > wide) return vec3(0.,0.,.28*step(abs(across-.05*fine*sign(dot(slope,sun))),wide));
    // The heavy ones have a side in the shade.
    float side = across*sign(dot(slope,sun))/wide;
    return vec3(1.,luck > .45 && wide > .03*fine && side < -.25-.5*soft(vec2(p.y/fine*1.7,line*2.9)) ? .5 : 1.,0.);
  }
  vec3 foamOnSea(vec2 p, float s, float edge, float amount, vec3 wave, float time, vec2 sunny) {
    vec2 q = onTide(s,p.y);
    if (q.x > .995) return vec3(0.);
    if (beaded(s,edge,p.y)) return vec3(1.,1.,0.);
    vec3 raft = strandAt(foamMap,q,tideMetre,vec2(-sunny.x,sunny.y),p,1.);
    raft.y = tumbling(raft.y,wave);
    return raft;
  }
  vec2 foamOnSand(vec2 p, float amount) { vec2 q = onTide(seaward(p),p.y); return bared(q)*strandAt(foamMap,q,tideMetre,vec2(-.6,.8),p,1.).xy*vec2(.8,1.); }
  vec3 foamOnBrook(vec2 way, float amount, float time, vec2 sunny) {
    return strandAt(brookFoam,onCourse(way),courseMetre,sunny,vec2(0.,way.x+time*.45),.5);
  }
  `,
  makes:world => tide(world,life,growRibbons)
}
