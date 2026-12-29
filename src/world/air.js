/*
 * The air between him and whatever he looks at. From above there is as much of it over one thing
 * as over the next, so it is only worked out for whoever stands in it.
 */
export const airShader = `
  // What is further off is paler: cool by day, warm toward a low sun, and thickest low down.
  vec3 airOver(vec3 color, vec3 p, vec3 back, float far) {
    float early = max(dusk,dawn), sunward = max(0.,-dot(back,toSun));
    float low = exp(-max(0.,p.y+.6)*.3);
    float thick = 1.-exp(-max(0.,far-3.)*(.0044+.0054*early+.004*night+.006*cover)*(.55+.75*low));
    vec3 air = mix(haze,mix(zenith,haze,.45)*1.06,.55*(1.-early)*(1.-cover)*(1.-night));
    air += sunColor*(1.-night*.6)*(1.-.8*cover)*(pow(sunward,6.)*(.16+.22*early)+.03*early);
    return mix(color,air,thick*.86);
  }
`
/* How much of the sun is in the air on the way there, with whatever stands in its light left out.
   It shows against the sun, and hardly at all with it. */
export const beamsShader = steps => `
  float beamsAt(vec3 p, float jitter) {
    vec3 back = toEye(p);
    float far = min(distance(p,eyeAt.xyz),17.), sum = 0.;
    for (int i = 0; i < ${steps}; i++) {
      vec3 q = eyeAt.xyz-back*far*(float(i)+jitter)/${steps}.;
      sum += shadowAt(q)*mix(.25,1.,cloudLight(q));
    }
    return sum/${steps}.*(1.-exp(-far*.11))*(.1+1.9*pow(max(0.,-dot(back,toSun)),4.))*(1.-.55*max(dusk,dawn));
  }
`
