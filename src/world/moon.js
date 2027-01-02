/*
 * Where the moon and sun stand, and what that does to the sea. Good to a degree
 * or so, which is a few minutes of tide. Nobody is asked where they are: the
 * clock's own time zone says roughly how far round the world it is.
 */
const turn = degrees => ((degrees%360)+360)%360
const rad = Math.PI/180
const sin = degrees => Math.sin(degrees*rad), cos = degrees => Math.cos(degrees*rad)

function sky(date) {
  const d = date/864e5-10957.5
  const g = 357.529+.98560028*d, sun = 280.459+.98564736*d+1.915*sin(g)+.02*sin(2*g)
  const m = 134.963+13.064993*d, far = 93.272+13.22935*d, apart = 297.85+12.190749*d
  const moon = 218.316+13.176396*d+6.289*sin(m)+1.274*sin(2*apart-m)+.658*sin(2*apart)+.214*sin(2*m)-.186*sin(g)-.114*sin(2*far)
  return {d, sun, moon, high:5.128*sin(far)+.281*sin(m+far)}
}

/* How far through its month the moon is: 0 is new, .5 is full. */
function phase(date) {
  const {sun,moon} = sky(date)
  return turn(moon-sun)/360
}
const names = ['new moon','waxing crescent','first quarter','waxing gibbous','full moon','waning gibbous','last quarter','waning crescent']
const phaseName = date => names[Math.round(phase(date)*8)%8]

// Degrees east. Summer time is a fiction of the clock, so it is left out.
function longitude(date) {
  const at = month => new Date(date.getFullYear(),month,1).getTimezoneOffset()
  return -Math.max(at(0),at(6))/4
}

// Degrees since something last stood due south, and how far north it is.
function stands(east, d, long, lat = 0) {
  const tilt = 23.439
  const ascension = Math.atan2(sin(long)*cos(tilt)-Math.tan(lat*rad)*sin(tilt),cos(long))/rad
  const north = Math.asin(sin(lat)*cos(tilt)+cos(lat)*sin(tilt)*sin(long))/rad
  return {hour:turn(280.4606+360.9856474*d+east-ascension), north}
}

/*
 * How far the sea stands above or below its usual level. The moon raises two
 * tides a day and the sun two smaller ones. They pull together at new and full
 * moon and against each other in between. When the moon is far north or south,
 * one of the day's two highs is higher.
 */
function tideAt(date) {
  const {d,sun,moon,high} = sky(date), east = longitude(date)
  const m = stands(east,d,moon,high), s = stands(east,d,sun)
  return .17*cos(2*m.hour)+.06*cos(2*s.hour)+.05*sin(m.north)*cos(m.hour)
}

/* Keeps the sea where the moon has it at the hour being shown. */
export function tides(flood, light) {
  let held = null, due = 0, goal = 0
  const shown = (later = 0) => {
    const date = new Date(), hour = light.hour
    // Only a changed clock needs setting: the real one has seconds as well.
    if (Math.abs(hour-date.getHours()-date.getMinutes()/60) > .01) date.setHours(0,Math.round(hour*60),0,0)
    return new Date(+date+later)
  }
  flood.value = goal = tideAt(shown())
  return {
    /* How high the sea is. Setting it holds it there; null lets it go. */
    get level() { return flood.value },
    set level(value) { held = value; due = 0 },
    get held() { return held !== null },
    get rising() { return tideAt(shown(6e5)) > tideAt(shown()) },
    get moon() { return phaseName(shown()) },
    update(dt) {
      due -= dt
      if (due <= 0) {
        due = .25
        goal = held ?? tideAt(shown())
      }
      // It creeps. When the hour jumps it takes a moment to catch up.
      flood.value += (goal-flood.value)*(1-Math.exp(-1.5*dt))
    }
  }
}
