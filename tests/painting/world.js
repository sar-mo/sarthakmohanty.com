/*
 * What a painter sees in the meadow: every thing, every flat side of it, and its colour. The picture is the first one a
 * visitor gets at one in the afternoon, and everything else is asked of the world itself. So whatever is moved, added or
 * taken away there is painted where it is. A phone has fewer flowers and another grass than a computer. So the upright
 * painting shows the meadow of the one, and the wide one the meadow of the other.
 */
import { browser } from '../browser.js'
import { first } from '../first.js'
import { source } from '../server.js'

// The painting holds what an upright and a wide window see of the meadow. Its height is the one's and its width the other's.
export const shapes = {tall:{x:447, y:0, w:547, h:928}, wide:{x:0, y:131, w:1441, h:500}}
export const w = 1441, h = 928, W = w*2, H = h*2, N = W*H
export const kinds = {grass:1, trail:2, water:3, rock:4, robot:5, flower:6, green:7, leaf:8, other:9}

/* Runs in the page. */
async function gather(w, h) {
  const {kinds, looking} = await import('/tests/seen.js'), land = await import('/src/world/terrain.js')
  const look = looking(w,h,2), {W, H} = look, large = new OffscreenCanvas(W,H).getContext('2d'), signed = far => Math.max(0,Math.min(255,Math.round(128+far*200)))
  large.imageSmoothingQuality = 'high'
  large.drawImage(window.first.canvas,0,0,W,H)
  // The bush grows in a way of its own: one piece of it is leaves, the other flowers.
  const kindOf = (kind, {geometry}) => geometry.attributes.joint ? 20 : geometry.attributes.holder ? 21 : kind
  const which = [(_,thing) => look.one(thing),(_,thing,i) => i%255+1]
  const all = {
    picture:large.getImageData(0,0,W,H).data,
    id:await look.numbered([kindOf,...which]),
    normal:await look.facing(),
    own:await look.seen((_,thing) => look.plain(thing)),
    blade:await look.blades(),
    // From the middle of each pixel. Water is the stream, the puddles and the sea, and what is worn bare is the trail and the beach.
    land:new Uint8Array(look.ground(1,w,h,(x,z) => {
      const sea = land.offshore(x,z), beach = land.sand(x,z)-.5
      return [Math.max(look.water(x,z),sea),Math.max(look.path(x,z),beach),Math.max(sea,beach)].map(signed)
    },.5).flat())
  }
  // He is in the puddle as well, wherever nothing stands in front of it.
  const twin = {id:await look.numbered([() => 22,...which],{twin:true}), normal:await look.facing({twin:true})}
  for (let i = 0; i < W*H; i++) {
    const spot = (i/W>>1)*w+(i%W>>1)
    if (!twin.id[i*4] || all.id[i*4] > 1 || all.land[spot*3] <= 128) continue
    for (const map of ['id','normal']) all[map].set(twin[map].subarray(i*4,i*4+3),i*4)
  }
  return Object.fromEntries(Object.entries(all).map(([name,bytes]) => {
    let text = ''
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i,i+32768))
    return [name,btoa(text)]
  }))
}

/*
 * Gives `picture`, four bytes for each spot, `maps` for strokes.js, `kind`, one for each, `side`, the number of the region that it is in, and for every other spot
 * each way whether it is `coast`, the sea or the beach. A region is one flat side of a rock or of him, one head of a flower, one clump of green, or one patch of
 * water or trail, and all of the grass is one: {kind, many, x, y, box:[left, right, top, bottom], lit and own (its mean colours), normal}.
 */
export async function world(shape) {
  const site = await source(), phone = shape === 'tall', page = await browser({size:phone ? 'phone' : 'desk',before:first})
  await page.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:phone})
  await page.goto(`${site.origin}/?webgl&hour=13&whole`)
  if (!await page.until('window.first',90)) throw Error(`never opened: ${page.errors}`)
  const all = Object.entries(await page.run(`return (${gather})(${w},${h})`)).map(([name,text]) => [name,new Uint8Array(Buffer.from(text,'base64'))])
  await page.close()
  await site.close()
  const {picture, id, normal, own, blade, land} = Object.fromEntries(all), kind = new Uint8Array(N)
  for (let i = 0; i < N; i++) {
    const what = id[i*4], spot = ((i/W|0)>>1)*w+((i%W)>>1), [r,g,b] = own.subarray(i*4,i*4+3), most = Math.max(r,g,b), least = Math.min(r,g,b)
    // What has no colour of its own to tell has the one it has in the picture.
    if (what >= 20) own.set(picture.subarray(i*4,i*4+3),i*4)
    kind[i] = what <= 1 ? land[spot*3] > 128 ? kinds.water : land[spot*3+1] > 128 ? kinds.trail : kinds.grass
      : what === 2 ? kinds.robot : what === 3 ? kinds.rock : what === 5 ? kinds.leaf : what === 22 ? kinds.water : what === 20 ? kinds.green : what === 21 ? kinds.flower
      : g >= r && g >= b && most < 150 ? kinds.green : least > 120 || most-least > 70 ? kinds.flower : kinds.other
  }

  const side = new Int32Array(N).fill(-1), regions = [], solid = kind => kind === kinds.rock || kind === kinds.robot
  const bent = (i, j) => [0,1,2].reduce((sum,k) => sum+Math.abs(normal[i*4+k]-normal[j*4+k]),0) > 14
  for (let first = 0; first < N; first++) {
    if (side[first] >= 0) continue
    const of = kind[first], number = regions.length, all = [first], sum = Array(9).fill(0), box = [W,0,H,0]
    let across = 0, down = 0
    side[first] = number
    for (let n = 0; n < all.length; n++) {
      const i = all[n], x = i%W, y = i/W|0
      across += x; down += y
      box[0] = Math.min(box[0],x); box[1] = Math.max(box[1],x); box[2] = Math.min(box[2],y); box[3] = Math.max(box[3],y)
      for (let k = 0; k < 3; k++) { sum[k] += picture[i*4+k]; sum[3+k] += own[i*4+k]; sum[6+k] += normal[i*4+k] }
      for (const j of [x ? i-1 : -1,x < W-1 ? i+1 : -1,i-W,i+W]) {
        if (j < 0 || j >= N || side[j] >= 0 || kind[j] !== of || solid(of) && (id[i*4+2] !== id[j*4+2] || bent(i,j))) continue
        side[j] = number
        all.push(j)
      }
    }
    const many = all.length, mean = from => sum.slice(from,from+3).map(sum => sum/many)
    regions.push({kind:of, many, x:across/many, y:down/many, box, lit:mean(0).map(Math.floor), own:mean(3).map(Math.floor), normal:mean(6).map(part => part/127.5-1)})
  }
  return {picture, kind, side, regions, maps:{id,normal,plain:own,blade}, coast:Uint8Array.from({length:w*h},(_,i) => +(land[i*3+2] > 128))}
}
