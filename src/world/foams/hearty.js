/*
 * What the ones below have in common. HEARTY has the beach remember which bit of water each
 * bit of foam was on, so that it is carried along whole, and has more of the waves go white.
 */
export const hearty = `
  #define HEARTY
  // The place in the water that is here now, which goes up the sand and back with it.
  vec2 ride;
  // How much light the side of the wave here gets: little on the front of a breaker, and
  // plenty on top of it.
  float form = .8;
  // How near this is to the top of a steep front, whatever size the wave is.
  float brink = 0.;
  float tones(float v) { return v > .62 ? 1. : v > .34 ? .62 : .22; }
  // How much there really is, for where it is too far off to draw.
  float laid = 0.;
  // Out where the sea is deep a tall crest spills a little and leaves it lying behind, and
  // thin old rafts of it drift about.
  float spilt(vec2 p, float s, float amount, vec3 wave, float time) {
    float patchy = soft(vec2(p.y*.42,s*.1+time*.04));
    laid = amount = max(amount,brink*(.45+.75*patchy)*(1.-smoothstep(4.,8.,s)));
    // It comes down the front in tatters, with the dark of the wave between them.
    laid = amount *= 1.-.85*(1.-smoothstep(.42,.74,form))*smoothstep(.3,.6,soft(vec2(p.y*2.3,s*.8+time*.35))*.7+soft(vec2(p.y*6.1,s*1.6+time*.5))*.3);
    if (s < .8 || s > 14.) return amount;
    float spill = smoothstep(0.,.05,wave.y)*exp(-wave.y*1.25)*smoothstep(.42,.8,wave.z*.6+patchy*.55)*(1.-smoothstep(4.,9.,s))*smoothstep(.8,2.,s);
    // The top of a breaker goes white all along, here and there, before it goes over.
    spill = max(spill,smoothstep(.2,.33,wave.x+.3*(patchy-.5))*(1.-smoothstep(4.5,8.,s)));
    float raft = .4*smoothstep(.52,.8,soft(p*vec2(.42,.2)+vec2(time*.012,3.))*.62+soft(p*vec2(1.1,.5)+9.)*.38)*smoothstep(2.,5.,s)*(1.-smoothstep(10.,14.,s));
    return laid = max(amount,max(spill*.9,raft));
  }
  // Where to ask how much there is. Blocks each ask once, for the whole of themselves.
  #ifndef BLOCKY
  vec2 foamSpot(vec2 p) { return p; }
  #endif
  // The front of the wash is a row of round tongues. How far back from the furthest any of it
  // can be the edge is here, from 0 to 1.
  float tongues(float u) {
    float home = floor(u), back = 1.;
    for (float i = -1.; i < 2.; i++) {
      float d = (u-home-i-.5-.5*(dice(vec2(home+i,5.))-.5))/(.62+.3*dice(vec2(home+i,8.)));
      if (d*d < 1.) back = min(back,1.-sqrt(1.-d*d)*(.6+.4*dice(vec2(home+i,2.))));
    }
    return back;
  }
  // While the wash runs up, its front stands a little out of the sand: a side in the shade and
  // a bright top. x and y as ever, and z is one where the water has got ahead of its foam.
  vec3 lip(vec2 p, float s, float edge, float amount, float wide) {
    if (s > .7 || edge < .08) return vec3(0.);
    float up = smoothstep(.4,.75,amount)*min(1.,edge*1.6), back = s+edge-.12*tongues(p.y*1.5);
    if (back < 0.) return vec3(0.,0.,1.);
    return up < .1 || back > wide*up+.03 ? vec3(0.) : vec3(1.,back < .035*up+.01 ? .1 : 1.,0.);
  }
`
