import { Fn, Loop, add, distance, dot, exp, float, max, min, mix, mul, pow, sub } from 'three/tsl'

/* 
 * The air between him and whatever he looks at. From above there is as much of it over one thing as over
 * the next, so it is only worked out for whoever stands in it. `all` is what
   the last passes know: see passes.js.
 */
// What is further off is paler: cool by day, warm toward a low sun, and thickest low down.
export const aired = ({dusk, dawn, night, cover, toSun, zenith, haze, sunColor}) => Fn(([color,p,back,far]) => {
  const early = max(dusk,dawn).toVar(), sunward = max(0,dot(back,toSun).negate()).toVar()
  const low = exp(max(0,p.y.add(.6)).negate().mul(.3)).toVar()
  const thick = sub(1,exp(max(0,far.sub(3)).negate().mul(add(.0044,mul(.0054,early)).add(mul(.004,night)).add(mul(.006,cover))).mul(add(.55,mul(.75,low))))).toVar()
  const air = mix(haze,mix(zenith,haze,.45).mul(1.06),mul(.55,sub(1,early)).mul(sub(1,cover)).mul(sub(1,night))).toVar()
  air.addAssign(sunColor.mul(sub(1,night.mul(.6))).mul(sub(1,mul(.8,cover))).mul(pow(sunward,6).mul(add(.16,mul(.22,early))).add(mul(.03,early))))
  return mix(color,air,thick.mul(.86))
},{color:'vec3',p:'vec3',back:'vec3',far:'float',return:'vec3'})
// How much of the sun is in the air on the way there, with whatever stands in its light left out.
// It shows against the sun, and hardly at all with it.
export const beams = (steps, {toEye, eyeAt, shadowAt, cloudLight, toSun, dusk, dawn}) => Fn(([p,jitter]) => {
  const back = toEye(p).toVar()
  const far = min(distance(p,eyeAt.xyz),17).toVar(), sum = float(0).toVar()
  Loop(steps,({i}) => {
    const q = eyeAt.xyz.sub(back.mul(far).mul(float(i).add(jitter)).div(steps)).toVar()
    sum.addAssign(shadowAt(q).mul(mix(.25,1,cloudLight(q))))
  })
  return sum.div(steps).mul(sub(1,exp(far.negate().mul(.11)))).mul(add(.1,mul(1.9,pow(max(0,dot(back,toSun).negate()),4)))).mul(sub(1,mul(.55,max(dusk,dawn))))
},{p:'vec3',jitter:'float',return:'float'})
