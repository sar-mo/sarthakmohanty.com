/*
 * Some sums are there twice: in plain JavaScript for what he and the animals meet with, and in the shaders
 * for what is seen. Here both work them out at a few hundred places, and whatever does not come to the same
 * is told. It runs in the page, for life.test.js.
 */
import { DataTexture, FloatType, Mesh, OrthographicCamera, PlaneGeometry, RGBAFormat, RenderTarget, Scene } from 'three'
import { NodeMaterial } from 'three/webgpu'
import { Fn, bool, ivec2, positionGeometry, smoothstep, vec3, vec4 } from 'three/tsl'
import { webgpu } from '../src/drawing/webgpu.js'
import { tilled } from '../src/plants/plot.js'
import { diceOf } from '../src/random.js'
import { burning } from '../src/shading/burn.js'
import { heavens as above } from '../src/shading/heavens.js'
import { bankAt, breadthAt, offshore, reclaimedAt, runAt, sandAt, shadeOf, streamTurn, tilledAt, vergeAt } from '../src/shading/land.js'
import { fetch, live, map, pixel } from '../src/shading/read.js'
import { skyLight } from '../src/shading/sky.js'
import { waves } from '../src/shading/waves.js'
import { burnField } from '../src/world/burn.js'
import { combers } from '../src/world/combers.js'
import { cloudAt, heavens } from '../src/world/heavens.js'
import { breaker, wash } from '../src/world/shore.js'
import { daylight } from '../src/world/sky.js'
import { surge } from '../src/world/surge.js'
import { surveyed } from '../src/world/surveyed.js'
import * as land from '../src/world/terrain.js'
import { wind } from '../src/world/wind.js'

const many = 400, dice = diceOf(5)
// Three moments: the time, how high the tide is, how hard a gust blows, and how far off it still is.
const moments = [[43,0,.5,20],[331.7,.045,1,3],[618.2,-.04,.8,35]]

export async function differences() {
  const renderer = await webgpu(true), scene = new Scene(), {uniforms:sky, sun} = daylight(scene), burn = burnField(), gusts = wind(sky), clock = {value:0}
  heavens(scene,sky,sun)
  // The last of the painted clouds.
  await surveyed('billows')
  const {washAt, wavesAt} = waves(surge.uniforms), {gustAt} = skyLight(sky), {burnAt, charred} = burning(burn.uniforms), {hiddenAt} = above(sky)
  const now = live(clock,'float'), meadow = [[-40,40],[-40,40]], stream = [[-25,45],[9.5,18]], round = [-Math.PI,Math.PI]
  // The sun stands there, and fair-weather cloud is thicker in the east.
  const under = (turn, y, heavy, rays) => {
    const flat = Math.sqrt(1-y*y)
    sky.orb.value.set(Math.cos(turn)*flat,y,Math.sin(turn)*flat,.05)
    sky.skies.value.forEach((side, i) => side.set(.3+.5*i,heavy,0,0))
    sky.rays.value.x = rays
  }
  const cloud = () => cloudAt(sky.orb.value,sky,{heaps:sky.heapMap.value,bellies:sky.bellyMap.value},clock.value)
  const hidden = () => hiddenAt(live(sky.orb,'vec4').xyz,vec3(0),now,bool(true)).x
  // What it is, how far off it may be, between what numbers to look, and the two of them. The waves reach the
  // shaders as a picture, which is a little coarser. The page only asks whether the sun is behind a cloud, and
  // not how thin that is at its edge, so there the two differ now and then (`share`). In a sunshower it also
  // counts half a sun through thin cloud, which shows as light in it. `set` is for what can only be one
  // thing in the whole picture.
  const sums = [
    {name:'wash', off:.01, over:[[-45,45],[0,12]], page:(z, t) => wash(z,clock.value+t), shader:q => washAt(q.x,now.add(q.y)).x},
    {name:'breaker', off:.002, over:[[-3,40],[-45,45],[0,12]], page:(s, z, t) => breaker(s,z,clock.value+t), shader:q => wavesAt(q.x,q.yy,now.add(q.z)).x},
    {name:'cloudAt, low down', off:.05, share:.035, over:[round,[.02,.5],[0,.3],[0,0]], page:cloud, shader:hidden, set:under},
    {name:'cloudAt, overhead', off:.05, over:[round,[.4,.95],[0,1],[0,0]], page:cloud, shader:hidden, set:under},
    {name:'cloudAt, with the sun coming through', off:.05, over:[round,[.4,.95],[0,.48],[0,1]], page:cloud, shader:hidden, set:under},
    {name:'cloudAt, in a sunshower', off:.56, over:[round,[.15,.95],[.8,1],[1,1]], page:cloud, shader:hidden, set:under},
    {name:'gusts.at', over:meadow, page:(x, z) => gusts.at({x,z}), shader:q => gustAt(q.xy)},
    {name:'burn.at', over:[[-3,3],[-3,3]], page:burn.at, shader:q => { const fire = burnAt(q.xy).toVar(); return charred(fire.x).mul(smoothstep(.12,.5,fire.y)) }},
    {name:'offshore', over:meadow, page:land.offshore, shader:q => offshore(q.xy)},
    {name:'sand', over:[[-32,-8],[-40,40]], page:land.sand, shader:q => sandAt(q.xy)},
    {name:'run', over:stream, page:land.run, shader:q => runAt(q.x)},
    {name:'heading', over:stream, page:land.heading, shader:q => streamTurn(q.x)},
    {name:'breadth', over:stream, page:land.breadth, shader:q => breadthAt(q.x)},
    {name:'bank', over:stream, page:land.bank, shader:q => bankAt(q.xy)},
    {name:'shade', over:[[1,14],[-7,6]], page:land.shade, shader:q => shadeOf(q.xy)},
    {name:'verge', over:[[-6,6],[-40,40]], page:land.verge, shader:q => vergeAt(q.xy)},
    {name:'reclaimed', over:meadow, page:land.reclaimed, shader:q => reclaimedAt(q.xy)},
    {name:'tilled', over:[[12,22],[3,12]], page:tilled, shader:q => tilledAt(q.xy)}
  ]
  // One row: a place for each pixel, and what the shader makes of it.
  const places = new Float32Array(many*4), given = new DataTexture(places,many,1,RGBAFormat,FloatType), found = new Float32Array(many*4)
  const place = fetch(map({value:given}),ivec2(pixel.x,0)), row = new RenderTarget(many,1,{type:FloatType,depthBuffer:false})
  const quad = new Mesh(new PlaneGeometry(2,2)), camera = new OrthographicCamera(-1,1,1,-1,0,1)
  quad.frustumCulled = false
  row.scissorTest = true
  function draw(from, count) {
    row.viewport.set(from,0,count,1)
    row.scissor.set(from,0,count,1)
    renderer.setRenderTarget(row)
    renderer.render(quad,camera)
  }
  const wrong = []
  for (const {name,off = .001,share = .01,over,page,shader,set} of sums) {
    const gaps = []
    quad.material = Object.assign(new NodeMaterial(),{fog:false,depthTest:false,depthWrite:false,vertexNode:vec4(positionGeometry.xy,0,1),fragmentNode:Fn(() => vec4(vec3(shader(place.toVar())),1))()})
    for (const [time,high,hard,far] of moments) {
      land.flood.value = high
      combers.follow(time)
      sky.cloudDrift.value.set(time*.0035,time*.0016)
      gusts.blow(hard,far)
      gusts.update(.1,{x:0,z:0})
      // Something burnt here a while ago, and is half grown over.
      burn.uniforms.clock.value = time-19
      burn.disc({x:0,z:0},2.5)
      clock.value = burn.uniforms.clock.value = time
      const spots = Array.from({length:many},(_,i) => {
        over.forEach(([from,to], k) => { places[i*4+k] = from+dice()*(to-from) })
        return places.slice(i*4,i*4+over.length)
      })
      given.needsUpdate = true
      if (!set) draw(0,many)
      const here = spots.map((spot, i) => { if (set) { set(...spot); draw(i,1) } return page(...spot) })
      await renderer.readRenderTargetPixelsAsync(row,0,0,many,1,found)
      here.forEach((value, i) => gaps.push({value,seen:found[i*4],gap:Math.abs(value-found[i*4]),spot:spots[i],time}))
    }
    const apart = gaps.filter(({gap}) => !(gap <= off)).sort((a, b) => b.gap-a.gap), [worst] = apart
    if (apart.length > gaps.length*share) wrong.push(`${name}: ${apart.length} of ${gaps.length} places differ. At ${[...worst.spot].map(v => +v.toFixed(2))}, ${worst.time} s, the page has ${worst.value.toFixed(3)} and the shader ${worst.seen.toFixed(3)}.`)
  }
  return wrong
}
