/* White water, wherever it is: on the sea, on the sand, or down the steps of the stream. */
export const foamShader = `
  float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
  float soft(vec2 p) {
    vec2 a = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(dice(a),dice(a+vec2(1.,0.)),f.x),mix(dice(a+vec2(0.,1.)),dice(a+1.),f.x),f.y);
  }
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
`
