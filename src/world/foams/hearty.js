/*
 * What the ones below have in common. HEARTY has the beach remember which bit of water each
 * bit of foam was on, so that it is carried along whole, and has more of the waves go white.
 */
export const hearty = `
  #define HEARTY
  // The place in the water that is here now, which goes up the sand and back with it.
  vec2 ride;
  // Out where the sea is deep a tall crest spills a little and leaves it lying behind, and
  // thin old rafts of it drift about.
  float spilt(vec2 p, float s, float amount, vec3 wave, float time) {
    if (s < .8 || s > 14.) return amount;
    float patchy = soft(vec2(p.y*.42,s*.1+time*.04));
    float spill = smoothstep(0.,.05,wave.y)*exp(-wave.y*1.25)*smoothstep(.42,.8,wave.z*.6+patchy*.55)*(1.-smoothstep(4.,9.,s))*smoothstep(.8,2.,s);
    float raft = .4*smoothstep(.52,.8,soft(p*vec2(.42,.2)+vec2(time*.012,3.))*.62+soft(p*vec2(1.1,.5)+9.)*.38)*smoothstep(2.,5.,s)*(1.-smoothstep(10.,14.,s));
    return max(amount,max(spill*.9,raft));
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
`
