/*
 * A foot going into a puddle. Water makes hardly any sound of its own: what is
 * heard is air, in hundreds of bubbles closing under the surface and drops
 * landing back on it. So this is built from those, each ringing at the pitch
 * its size gives it. The amounts were found by search, against recordings.
 */
const between = (a,b) => a+Math.random()*(b-a)
const around = () => Math.random()+Math.random()+Math.random()-1.5
// Few large ones, many small ones, or the other way about.
export const sized = (small, big, law) => {
  const e = 1-law
  return (small**e+Math.random()*(big**e-small**e))**(1/e)
}

/* Radius in metres. Small ones are high and gone at once. The pitch climbs a
   little as each nears the surface. */
export function bubble(data, rate, at, radius, level) {
  const pitch = 3/radius, fade = (.13/radius+.0072*radius**-1.5)/.75
  const from = Math.floor(at*rate), count = Math.min(data.length-from,Math.ceil(5/fade*rate))
  const soft = Math.max(1,.35/pitch*rate), hold = Math.exp(-fade/rate)
  // A pointer going round, and turning a hair faster each time. Working out
  // every sine instead would hold up a frame.
  const turn = 2*Math.PI*pitch/rate, faster = turn*.1*fade*Math.random()**2/rate
  const c = Math.cos(faster), s = Math.sin(faster)
  let x = level, y = 0, cos = Math.cos(turn)*hold, sin = Math.sin(turn)*hold
  for (let i=0;i<count;i++) {
    data[from+i] += i < soft ? y*i/soft : y
    const across = x*cos-y*sin
    y = x*sin+y*cos
    x = across
    const next = cos*c-sin*s
    sin = cos*s+sin*c
    cos = next
  }
}

/* One fleck of spray: a tick, too short to have a note. */
export function fleck(data, rate, at, level) {
  const long = .00113*between(.5,1.5)*rate, turn = 2*Math.PI*1000*5**Math.random()/rate
  const hold = Math.exp(-1/long), a = 2*hold*Math.cos(turn), b = hold*hold
  const from = Math.floor(at*rate), end = Math.min(data.length,from+Math.ceil(long*7))
  let before = 0, value = level*(Math.random()<.5 ? -1 : 1)*Math.sin(turn)
  for (let i=from;i<end;i++) {
    data[i] += value
    const next = a*value-b*before
    before = value
    value = next
  }
}

/* The sole itself, meeting the water. */
function slap(data, rate, at, low, high, rise, fall, level) {
  const a = 1-Math.exp(-2*Math.PI*high/rate), b = 1-Math.exp(-2*Math.PI*low/rate)
  const from = Math.floor(at*rate), count = Math.min(data.length-from,Math.ceil((rise+fall*7)*rate))
  const gain = level*2.6*Math.sqrt(2400/(high-low))
  let one = 0, two = 0, under = 0, below = 0
  for (let i=-300;i<count;i++) {
    one += a*(Math.random()*2-1-one)
    two += a*(one-two)
    under += b*(two-under)
    below += b*(two-under-below)
    if (i < 0) continue
    const t = i/rate
    data[from+i] += gain*(two-under-below)*(t < rise ? t/rise : Math.exp(-(t-rise)/fall))
  }
}

export function puddle(data, rate) {
  const k = between(.9,1.12)
  // Heel, then toe.
  slap(data,rate,0,240,2700,.0028,.0032,1.1)
  slap(data,rate,.0356*between(.7,1.3),240,2700,.0028,.0032,.72*between(.6,1.2))
  // Air driven under by them, and more of it as the thrown sheet comes down.
  const back = .165*between(.8,1.25)
  const air = at => {
    const radius = sized(.00113,.00253,.59)*k
    bubble(data,rate,at,radius,.514*(radius/.00253)**.625*Math.random()**2*(Math.random()<.5 ? -1 : 1))
  }
  for (let i=0;i<290;i++) air(.001-Math.log(1-Math.random()*.995)*.0173)
  for (let i=0;i<116;i++) air(Math.max(.02,back+.081*around()))
  // The hollow behind the foot closing: one low gulp, only just there.
  bubble(data,rate,.065*between(.8,1.2),.0095/k,.16)
  // The sheet, thrown and falling.
  for (let i=0;i<696;i++) fleck(data,rate,.002-Math.log(1-Math.random()*.998)*.156,.18*Math.random()**3)
  for (let i=0;i<418;i++) fleck(data,rate,Math.max(.02,back+.07*around()),.209*Math.random()**3)
  // The last drops, one or two at a time.
  for (let left=41*between(.7,1.3);left>0;) {
    const at = .055+.405*Math.random()**1.4, level = .5*(.25+.75*Math.random()**2)*(1.1-at/.6)
    for (let n=Math.random()<.5 ? 1 : 2;n>0;n--,left--) {
      const t = at+.012*Math.random()
      bubble(data,rate,t,sized(.00112,.00457,1.5),level*between(.3,1))
      slap(data,rate,t,2000,8000,.0003,.0012,level*.73*between(.2,1))
    }
  }
}
