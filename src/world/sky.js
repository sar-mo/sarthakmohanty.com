import * as THREE from 'three'
import { shadowLookup } from '../drawing/shadows.js'
import { shading } from '../drawing/rows.js'
import { hours } from './hours.js'

const mix = THREE.MathUtils.lerp
const smooth = THREE.MathUtils.smoothstep

// Four looks to blend between. `ambient` and `direct` light the grass, which
// has its own shader; the rest drive the ordinary lights.
const color = hex => new THREE.Color(hex)
const looks = {
  day:{sun:color('#fffaff'),power:3,above:color('#ebf2ff'),below:color('#8a7da9'),fill:1.75,
    ambient:new THREE.Color(.56,.59,.66),direct:new THREE.Color(.62,.56,.42),haze:color('#e6e3de'),zenith:color('#5b9bd6'),
    from:new THREE.Vector3(-6,8,3),shafts:.13,mist:.0},
  golden:{sun:color('#ffb277'),power:3.1,above:color('#cdb6df'),below:color('#80607c'),fill:1.35,
    ambient:new THREE.Color(.5,.42,.5),direct:new THREE.Color(1.02,.58,.22),haze:color('#f0c6a2'),zenith:color('#6673b4'),
    from:new THREE.Vector3(-9,4.6,1.2),shafts:.55,mist:.0},
  // The sun comes up over the hill, on the other side from where it goes down:
  // shell pink on whatever it reaches, and the cool of the night still in the shade.
  dawn:{sun:color('#ffc9b4'),power:2.5,above:color('#b9c9f0'),below:color('#8d86b0'),fill:1.5,
    ambient:new THREE.Color(.42,.48,.66),direct:new THREE.Color(1.06,.62,.5),haze:color('#e8d2dc'),zenith:color('#7d9bd8'),
    from:new THREE.Vector3(8.5,4.2,-2.8),shafts:.3,mist:.0},
  night:{sun:color('#a9c0ff'),power:.95,above:color('#5d7cc9'),below:color('#2d2a5c'),fill:.92,
    ambient:new THREE.Color(.13,.19,.34),direct:new THREE.Color(.17,.24,.38),haze:color('#1a2444'),zenith:color('#0b1130'),
    from:new THREE.Vector3(-5,7.5,-5.5),shafts:.11,mist:.006}
}

// Soft, tiling noise for cloud shadow and the gaps light falls through.
function clouds() {
  const size = 128
  const data = new Uint8Array(size*size*4)
  let seed = 9
  const random = () => (seed = seed*16807%2147483647)/2147483647
  const layers = [4,8,16,32].map(cells => ({cells,values:Array.from({length:cells*cells},random)}))
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let value = 0
    let weight = .5
    for (const {cells,values} of layers) {
      const u = x/size*cells, v = y/size*cells
      const i = Math.floor(u), j = Math.floor(v)
      const s = smooth(u-i,0,1), t = smooth(v-j,0,1)
      const at = (a,b) => values[(j+b)%cells*cells+(i+a)%cells]
      value += weight*mix(mix(at(0,0),at(1,0),s),mix(at(0,1),at(1,1),s),t)
      weight *= .5
    }
    data.fill(value/.9375*255,(y*size+x)*4,(y*size+x)*4+4)
  }
  const map = new THREE.DataTexture(data,size,size)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  return map
}

/* Light for the visitor's own time of day, or whichever one they ask for. */
export function daylight(scene, coarse) {
  const uniforms = {
    night:{value:0}, dusk:{value:0}, dawn:{value:0}, ambient:{value:new THREE.Color()}, direct:{value:new THREE.Color()}, zenith:{value:new THREE.Color()},
    toSun:{value:new THREE.Vector3(0,1,0)}, shafts:{value:0}, mist:{value:0},
    cloudMap:{value:clouds()}, cloudDrift:{value:new THREE.Vector2()}, shadeDrift:{value:new THREE.Vector4()},
    // The weather's own: how hard it is raining, how damp the ground is, how much water
    // stands on it, and how much cloud there is. See weather.js.
    rain:{value:0}, soaked:{value:0}, brim:{value:0}, cover:{value:0},
    // And what only shows from down there. See heavens.js.
    dome:{value:[]}, orb:{value:new THREE.Vector4()}, luna:{value:new THREE.Vector4()}, rays:{value:new THREE.Vector2()},
    skies:{value:[new THREE.Vector4(.42,0,0,0),new THREE.Vector4(.42,0,0,0)]}, heapMap:{value:null}, bellyMap:{value:null}, billowMap:{value:null},
    shadowMap:{value:null}, shadowMatrix:{value:new THREE.Matrix4()}, shadowReady:{value:0},
    lampAt:{value:new THREE.Vector3()}, lampTo:{value:new THREE.Vector3(0,0,-1)}, lamp:{value:0},
    gust:{value:new THREE.Vector4(1,0,-99,0)},
    flies:{value:Array.from({length:8}, () => new THREE.Vector4())},
    fires:{value:Array.from({length:6}, () => new THREE.Vector4(0,-50,0,0))}
  }
  const sun = new THREE.DirectionalLight()
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048)
  sun.shadow.camera.near = 1
  shading(sun)
  const fill = new THREE.HemisphereLight()
  // The robot's eye, once it is dark enough to need it.
  const beam = new THREE.SpotLight(0xffa866,0,13,.52,.9,1.1)
  scene.add(sun,sun.target,fill,beam,beam.target)
  uniforms.shadowMatrix.value = sun.shadow.matrix
  scene.background = new THREE.Color()
  scene.fog = new THREE.Fog('#fff',38,82)

  const tinted = new THREE.Color()
  const stand = hours()
  uniforms.dome.value = ['zenith','middle','glow','counter','lit','shade','under'].map(kind => stand.now[kind])
  let forced = null
  let pinned = null
  let day = null
  let golden = 0
  let early = 0
  const from = new THREE.Vector3()
  const side = new THREE.Vector3()
  const rise = new THREE.Vector3()
  const middle = new THREE.Vector3()
  const corner = new THREE.Vector3(), ahead = new THREE.Vector3()
  // Half of what the shadow map covers, across and along, and how deep it is.
  const spread = {x:0, y:0, back:30, far:60}
  const asked = Number(new URLSearchParams(location.search).get('hour') ?? NaN)

  /* Lays the shadow map over what is in the picture, and no more: what is outside it has no
     shadow, and what is out of the picture is not worth one. It is turned the way the picture
     is, so that an upright phone does not waste most of it to either side. */
  function cover(focus, facing, camera) {
    const {shadow} = sun, size = shadow.mapSize.x
    let x = 26, y = 26, back = 50, far = 100
    if (facing === null) ahead.setFromMatrixColumn(camera.matrixWorld,2).negate()
    else ahead.set(-Math.sin(facing),0,-Math.cos(facing))
    shadow.camera.up.set(ahead.x,0,ahead.z).normalize()
    side.crossVectors(shadow.camera.up,from).normalize()
    rise.crossVectors(from,side)
    if (facing === null) {
      let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity, near = Infinity, deep = -Infinity
      // The ground in the four corners, in a dip and on a hill.
      for (let i = 0; i < 8; i++) {
        corner.set(i & 1 ? camera.right : camera.left,i & 2 ? camera.top : camera.bottom,0).divideScalar(camera.zoom)
        corner.z = 0
        corner.applyMatrix4(camera.matrixWorld)
        corner.addScaledVector(ahead,(focus.y+(i & 4 ? 2.2 : -2.4)-corner.y)/ahead.y)
        const a = corner.dot(side), b = corner.dot(rise), c = corner.dot(from)
        left = Math.min(left,a); right = Math.max(right,a)
        low = Math.min(low,b); high = Math.max(high,b)
        near = Math.min(near,c); deep = Math.max(deep,c)
      }
      middle.set((left+right)/2,(low+high)/2,(near+deep)/2)
      // Room for the steps it goes in.
      x = (right-left)/2*(1+32/size)
      y = (high-low)/2*(1+32/size)
      // Whatever stands between there and the sun, up to the top of the oak.
      back = Math.max(30,Math.ceil((deep-near)/2+Math.min(30,7/from.y)))
      far = Math.max(60,back+Math.ceil((deep-near)/2)+4)
    } else {
      corner.copy(focus).addScaledVector(ahead,15)
      middle.set(corner.dot(side),corner.dot(rise),corner.dot(from))
    }
    // It leans in and out all the time. The map only changes size when it has to.
    const fits = (now, need) => need <= now && need > now-3 ? now : Math.ceil(need)+1
    x = fits(spread.x,x)
    y = fits(spread.y,y)
    if (x !== spread.x || y !== spread.y || back !== spread.back || far !== spread.far) {
      Object.assign(spread,{x,y,back,far})
      Object.assign(shadow.camera,{left:-x,right:x,top:y,bottom:-y,far})
      // The same map over more ground: bigger pixels, which would show as stripes.
      shadow.normalBias = .035+.005*Math.max(0,Math.max(x,y)-16)
      shadow.camera.updateProjectionMatrix()
    }
    // Follow in whole shadow pixels, so edges don't crawl or jump.
    const across = 2*x/size*32, along = 2*y/size*32
    sun.target.position.copy(from).multiplyScalar(middle.z)
      .addScaledVector(side,Math.round(middle.x/across)*across)
      .addScaledVector(rise,Math.round(middle.y/along)*along)
    sun.position.copy(sun.target.position).addScaledVector(from,back)
  }

  function clockHour() {
    if (pinned !== null) return pinned
    if (forced) return forced === 'day' ? 13 : 0
    if (asked >= 0 && asked <= 24) return asked
    const now = new Date()
    return now.getHours()+now.getMinutes()/60
  }
  function weights() {
    const now = new Date(), hour = clockHour()
    // Shorter days in winter, longer in summer.
    const season = Math.cos((now.getMonth()+now.getDate()/31+.35)/12*2*Math.PI)
    const rise = 6.4+.9*season
    const set = 18.2-1.2*season
    return {
      hour, rise, set,
      day:smooth(hour,rise-.7,rise+.9)*(1-smooth(hour,set-.7,set+.9)),
      dawn:Math.exp(-(((hour-rise-.4)/.95)**2)),
      golden:Math.exp(-(((hour-set+.4)/.9)**2))
    }
  }

  const blend = (target,key) => target.copy(looks.night[key]).lerp(looks.day[key],day).lerp(looks.golden[key],golden).lerp(looks.dawn[key],early)
  const number = key => mix(mix(mix(looks.night[key],looks.day[key],day),looks.golden[key],golden),looks.dawn[key],early)

  // Standing under it, one sees where the sun is, so it has to be where the light comes from.
  function under(there) {
    const {now,orb,moon,light,height,direct} = stand, late = 1-smooth(height,4,26)
    uniforms.orb.value.set(orb.x,orb.y,orb.z,height < -5 ? 0 : .05+.028*late)
    uniforms.luna.value.set(moon.x,moon.y,moon.z,smooth(-height,2,10))
    if (!there) return
    from.copy(light)
    sun.color.copy(now.sun)
    // And when it goes behind a cloud, that is felt. Under a grey sky it makes no difference.
    const open = direct*(1-.62*uniforms.rays.value.y*(1-uniforms.cover.value))
    sun.intensity *= open
    uniforms.direct.value.multiplyScalar(open)
    // With neither of them up there is still the whole sky to see by.
    uniforms.ambient.value.lerp(tinted.copy(now.middle).multiplyScalar(.7),.35*late)
    scene.background.copy(now.glow).lerp(now.counter,.5)
    uniforms.zenith.value.copy(now.zenith)
  }

  return {
    uniforms, sun,
    get night() { return uniforms.night.value },
    /* The hour being shown. Setting one holds it there; null lets it go. */
    get hour() { return clockHour() },
    set hour(value) { pinned = value; if (value === null) forced = null },
    /* Whether it is being held, or is whatever hour it is. */
    get held() { return pinned !== null || forced !== null },
    /* Is it dark, or on its way there? */
    get dark() { return weights().day < .5 },
    toggle() {
      const wanted = this.dark ? 'day' : 'night'
      forced = pinned = null
      // Follow the clock again whenever it already agrees.
      if (this.dark !== (wanted === 'night')) forced = wanted
    },
    /* `facing` is which way somebody down there is looking, or null. */
    update(dt, time, focus, facing = null, camera) {
      const next = weights()
      const ease = day === null || pinned !== null ? 1 : 1-Math.exp(-1.6*dt)
      day = mix(day ?? 0,next.day,ease)
      golden = mix(golden,next.golden,ease)
      early = mix(early,next.dawn,ease)
      uniforms.dusk.value = golden
      uniforms.dawn.value = early
      uniforms.night.value = (1-day)*(1-Math.max(golden,early)*.75)
      blend(sun.color,'sun')
      blend(fill.color,'above')
      blend(fill.groundColor,'below')
      blend(uniforms.ambient.value,'ambient')
      blend(uniforms.direct.value,'direct')
      blend(scene.background,'haze')
      blend(uniforms.zenith.value,'zenith')
      scene.fog.color.copy(scene.background)
      sun.intensity = number('power')
      fill.intensity = number('fill')
      uniforms.shafts.value = number('shafts')
      uniforms.mist.value = number('mist')
      blend(from,'from').normalize()
      stand.at(next.hour,next.rise,next.set)
      under(facing !== null)
      // Cloud takes the sun away and gives some of it back from everywhere at once. It
      // cools whatever colors the hour has, and does not replace them.
      const veil = uniforms.cover.value
      if (veil > 0) {
        sun.intensity *= 1-.62*veil
        fill.intensity *= 1+.06*veil
        uniforms.direct.value.multiplyScalar(1-.6*veil)
        uniforms.ambient.value.multiply(tinted.setRGB(1-.12*veil,1-.03*veil,1+.07*veil))
        fill.color.multiply(tinted.setRGB(1-.12*veil,1-.03*veil,1))
        // From down there more of it is seen, and it is what the far hills go into.
        if (facing === null) scene.background.multiply(tinted.setRGB(1-.24*veil,1-.17*veil,1-.1*veil))
        else scene.background.multiply(tinted.setRGB(1-.4*veil,1-.32*veil,1-.24*veil))
        uniforms.zenith.value.lerp(scene.background,.7*veil)
        scene.fog.color.copy(scene.background)
        uniforms.shafts.value *= 1-.9*veil
      }
      // Falling water shows the light where it comes through.
      uniforms.shafts.value *= 1+1.6*Math.min(1,uniforms.rain.value*2)*(1-veil)
      uniforms.toSun.value.copy(from)
      uniforms.cloudDrift.value.set(time*.0035,time*.0016)
      // From above the shade only stirs. Whoever sees the clouds as well sees it go their way.
      if (facing === null) uniforms.shadeDrift.value.set(time*.0035,time*.0016,-time*.00595,-time*.00272)
      else uniforms.shadeDrift.value.set(-time*.033,-time*.015,-time*.0759,-time*.0345)
      cover(focus,facing,camera)
      uniforms.shadowMap.value = sun.shadow.map?.depthTexture ?? null
      uniforms.shadowReady.value = sun.shadow.map ? 1 : 0
    },
    /* Point the eye's light. Seen from `close` by, what is right in front of it must not go white. */
    shine(origin, direction, strength, close) {
      const {lampAt,lampTo,lamp} = uniforms
      lampAt.value.copy(origin)
      lampTo.value.copy(direction)
      lampTo.value.y -= .3
      lampTo.value.normalize()
      lamp.value = uniforms.night.value*strength
      beam.position.copy(origin)
      beam.target.position.copy(origin).add(lampTo.value)
      // From where he looks, all is lit by it alone, and so orange a light leaves no other color.
      beam.color.set(close ? 0xffcc9a : 0xffa866)
      beam.decay = close ? .35 : 1.1
      beam.intensity = (close ? 5 : 26)*lamp.value
    }
  }
}

export const skyShader = `
  uniform float night, dusk, dawn, shafts, mist, shadowReady, lamp, rain, soaked, brim, cover;
  uniform vec3 ambient, direct, toSun, lampAt, lampTo;
  uniform sampler2D cloudMap;
  uniform vec2 cloudDrift;
  uniform vec4 shadeDrift;
  ${shadowLookup}
  uniform mat4 shadowMatrix;
  uniform vec4 gust;
  uniform vec4 flies[8];
  uniform vec4 fires[6];
  // How much light gets through overhead, followed down the sun's slant.
  float skyGap(vec3 p) {
    vec2 q = (p.xz-toSun.xz/toSun.y*p.y)*.043;
    return textureLod(cloudMap,q+shadeDrift.xy,0.).r*.62+textureLod(cloudMap,q*2.3+shadeDrift.zw,0.).r*.38;
  }
  float cloudLight(vec3 p) { return smoothstep(.34+.24*cover,.6+.26*cover,skyGap(p)); }
  float shadowAt(vec3 p) {
    if (shadowReady < .5) return 1.;
    vec3 s = (shadowMatrix*vec4(p,1.)).xyz;
    if (any(lessThan(s,vec3(0.))) || any(greaterThan(s,vec3(1.)))) return 1.;
    return litBy(vec3(s.xy,s.z-.0015));
  }
  float lampLight(vec3 p) {
    vec3 v = p-lampAt;
    float d = length(v);
    return lamp*smoothstep(.8,.98,dot(v/max(d,.01),lampTo))/(1.+d*d*.045);
  }
  float flyLight(vec3 p) {
    if (night < .05) return 0.;
    float sum = 0.;
    for (int i = 0; i < 8; i++) {
      vec3 v = p-flies[i].xyz;
      sum += flies[i].w*exp(-dot(v,v)*1.1);
    }
    return sum;
  }
  float fireLight(vec3 p) {
    float sum = 0.;
    for (int i = 0; i < 6; i++) {
      if (fires[i].w < .01) continue;
      vec3 v = p-fires[i].xyz;
      sum += fires[i].w/(1.+dot(v,v)*2.6);
    }
    return max(0.,sum-.07);
  }
  float gustAt(vec2 p) {
    float s = dot(p,gust.xy)-gust.z;
    return gust.w*(1.-smoothstep(-1.2,1.8,s))*exp(min(s,0.)*.17);
  }
`
