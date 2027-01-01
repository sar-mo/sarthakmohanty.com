/*
 * Paints the first picture, out of the meadow itself: `pnpm sight`, after the pictures and the outline. First it looks at what
 * stands where (world.js), then lets water and pigment run over the paper (water.js), and then finds the strokes that finish it
 * (strokes.js). One for each shape of screen: `tall` or `wide`. public/painting/painter.js only follows.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { browser } from '../browser.js'
import { source } from '../server.js'
import { water } from './water.js'
import { h, H, kinds, shapes, w, W, world } from './world.js'

const name = process.argv[2], shape = shapes[name], began = performance.now(), say = what => console.log(name,`${((performance.now()-began)/1000).toFixed(0)} s`,what)
const scene = await world(name), {picture, regions, maps} = scene
say(`${regions.length} things, or sides of them`)
const {times, sheets} = water(scene)

// Too much to tell a browser, so it fetches them.
const folder = new URL(`../../node_modules/.painting-${name}/`,import.meta.url), site = await source(), page = await browser({size:'desk'})
mkdirSync(folder,{recursive:true})
/* What of a map is in this painting. */
function cut(map) {
  const out = Buffer.alloc(shape.w*shape.h*16), wide = shape.w*8
  for (let y = 0; y < shape.h*2; y++) out.set(map.subarray(((y+shape.y*2)*W+shape.x*2)*4,((y+shape.y*2)*W+shape.x*2)*4+wide),y*wide)
  return out
}
const he = regions.filter(({kind}) => kind === kinds.robot).sort((a,b) => b.many-a.many)[0]
for (const [name,bytes] of Object.entries({...Object.fromEntries(Object.entries(maps).map(([name,map]) => [name,cut(map)])),picture,times,sheet0:sheets[0],sheet1:sheets[1],sheet2:sheets[2]})) writeFileSync(new URL(`${name}.bin`,folder),bytes)

/* In the page, which can draw and write pictures. */
async function paint({w, h, W, H, name, shape, him}) {
  const {strokes, shading} = await import('/tests/painting/strokes.js')
  const painter = new Function('self',`let onmessage,onunhandledrejection;${await (await fetch('/painting/painter.js')).text()};return painter`)
  const read = async file => new Uint8Array(await (await fetch(`/node_modules/.painting-${name}/${file}.bin`)).arrayBuffer())
  const [picture,times,...sheets] = await Promise.all(['picture','times','sheet0','sheet1','sheet2'].map(read))
  const maps = Object.fromEntries(await Promise.all(['id','normal','plain','blade'].map(async name => [name,await read(name)])))
  const close = (v, least, most) => Math.min(most,Math.max(least,v))

  // The first sheet says when: for each spot the three layers and whether it is ground, side by side, and next to them, half as fine, when that got wet.
  function when({x:left, y:top, w:across, h:down}) {
    const half = across+1>>1, out = new ImageData(across*2+half,down), at = (x, y) => ((Math.min(down-1,y)+top)*w+Math.min(across-1,x)+left)*6
    out.data.fill(255)
    for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
      const i = at(x,y), o = (y*out.width+x)*4
      for (let k = 0; k < 3; k++) { out.data[o+k] = times[i+k]; out.data[o+across*4+k] = k === 2 ? times[i+3] : 0 }
    }
    for (let y = 0; y < down; y++) for (let x = 0; x < half; x++) {
      const o = (y*out.width+across*2+x)*4, mean = k => [[0,0],[1,0],[0,1],[1,1]].reduce((sum,[a,b]) => sum+times[at(x*2+a,y*2+b)+k]/4,0), some = y < down>>1
      for (let k = 0; k < 3; k++) out.data[o+k] = !some || k === 2 ? 0 : k ? close(Math.round(mean(5)/3)*3,12,255) : Math.round(mean(4))
    }
    return out
  }
  function piece(sheet, {x:left, y:top, w:across, h:down}) {
    const out = new ImageData(across*2,down*2)
    for (let y = 0; y < down*2; y++) for (let x = 0; x < across*2; x++) for (let k = 0; k < 4; k++) out.data[(y*across*2+x)*4+k] = k === 3 ? 255 : sheet[((y+top*2)*W+x+left*2)*3+k]
    return out
  }
  const small = new OffscreenCanvas(w,h).getContext('2d'), large = new OffscreenCanvas(W,H).getContext('2d')
  large.putImageData(new ImageData(new Uint8ClampedArray(picture),W,H),0,0)
  small.drawImage(large.canvas,0,0,w,h)
  const shade = shading(small.getImageData(0,0,w,h),him)

  /* One after the other: how many, then each column, low bytes first and high ones after. Places go from the one before, and so do moments. */
  function pack(list, {x, y, w:across, h:down}, [place,bend,thick,long]) {
    const rows = []
    for (const one of list) {
      const wide = one[6]/2+2, [xs,ys] = [0,1].map(k => [one[k],one[k+2],one[k+4]])
      if (Math.max(...xs)+wide < x || Math.min(...xs)-wide > x+across || Math.max(...ys)+wide < y || Math.min(...ys)-wide > y+down) continue
      rows.push(one.map((v,i) => i < 6 ? v-[x,y][i%2] : v))
    }
    const many = rows.length, out = new Uint8Array(4+many*18)
    let last = 0
    new DataView(out.buffer).setUint32(0,many,true)
    for (const [i,row] of rows.entries()) {
      const now = Math.min(65535,Math.round(row[7]*65535)), start = [0,1].map(k => Math.round(row[k]*place))
      const all = [...start,...[2,3,4,5].map(k => Math.round((row[k]-start[k%2]/place)*bend)),Math.round(row[6]*thick),now-last,Math.max(1,Math.round(row[8]*65535/long))]
      last = now
      for (const [c,n] of all.entries()) { out[4+c*2*many+i] = n&255; out[4+(c*2+1)*many+i] = n>>8&255 }
    }
    return out
  }
  async function written(image, quality) {
    const canvas = new OffscreenCanvas(image.width,image.height)
    canvas.getContext('2d').putImageData(image,0,0)
    return new Uint8Array(await (await canvas.convertToBlob({type:'image/webp',quality})).arrayBuffer())
  }
  // At quality 1 nothing is lost.
  const files = {'water-0.webp':await written(when(shape),1), 'shade.txt':pack(shade,shape,[1,1,2,2048])}
  for (const [i,sheet] of sheets.entries()) files[`water-${i+1}.webp`] = await written(piece(sheet,shape),i ? .66 : .6)
  const picked = async source => createImageBitmap(source instanceof Blob ? source : new Blob([source]),{premultiplyAlpha:'none',colorSpaceConversion:'none'})
  // The water is mixed for the day. In any other light this tells what is different.
  const day = await picked(await (await fetch(`/sight/${name}-day.webp`)).blob()), tiny = new OffscreenCanvas(shape.w>>3,shape.h>>3).getContext('2d')
  tiny.imageSmoothingQuality = 'high'
  tiny.drawImage(day,0,0,tiny.canvas.width,tiny.canvas.height)
  files['day.webp'] = await written(tiny.getImageData(0,0,tiny.canvas.width,tiny.canvas.height),.9)

  // The painter itself shows what is there when everything is washed in, and the strokes come on top of that.
  const work = painter({name:`${shape.w}x${shape.h}`})(new ImageData(8,8)), sheet = new OffscreenCanvas(shape.w,shape.h).getContext('2d',{willReadFrequently:true}), all = () => sheet.getImageData(0,0,shape.w,shape.h)
  work.size(shape.w,shape.h,[0,0,shape.w,shape.h],['#f3f0d8','#39443a'])
  const inside = ({x, y}) => shade.map(row => row.map((v,i) => i < 6 ? v-[x,y][i%2] : v))
  work.fill({picture:day, sheets:await Promise.all([0,1,2,3].map(n => picked(files[`water-${n}.webp`]))), parts:new ImageData(1,1), lists:[new Float32Array(inside(shape).flat()),new Float32Array(0)]})
  work.at(1,30,0)
  sheet.drawImage(work.canvas,0,0)
  const dry = all()
  sheet.drawImage(day,0,0)
  const {strokes:brush, map, says} = strokes({picture:all(),dry,maps,him:[him[0]-shape.x,him[1]-shape.y]})
  files['strokes.txt'] = pack(brush,{...shape,x:0,y:0},[4,4,8,256])
  files['parts.webp'] = await written(new ImageData(Uint8ClampedArray.from({length:map.length*4},(_,i) => i%4 === 3 ? 255 : map[i>>2]*12),shape.w,shape.h),1)
  return {says, files:Object.entries(files).map(([name,bytes]) => {
    let text = ''
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i,i+32768))
    return [name,btoa(text)]
  })}
}
await page.goto(`${site.origin}/robots.txt`)
const {says, files} = await page.run(`return (${paint})(${JSON.stringify({w,h,W,H,name,shape,him:[he.x/2,he.y/2]})})`)
for (const line of says) say(line)
/* The same picture in a third less, where there is somebody who can: `brew install webp`. */
function tighter(file) {
  const plain = join(tmpdir(),`painting-${process.pid}.png`)
  try {
    execFileSync('dwebp',['-quiet',file,'-o',plain])
    execFileSync('cwebp',['-quiet','-lossless','-z','9',plain,'-o',file])
  } catch { console.log('cwebp is not installed, so this one stays larger than it has to be:') }
  rmSync(plain,{force:true})
}
for (const [part,text] of files) {
  const file = fileURLToPath(new URL(`../../public/painting/${name}/${part}`,import.meta.url))
  mkdirSync(join(file,'..'),{recursive:true})
  writeFileSync(file,Buffer.from(text,'base64'))
  if (['water-0.webp','parts.webp'].includes(part)) tighter(file)
  console.log(`${name}/${part}`,`${(readFileSync(file).length/1000).toFixed(1)} KB`)
}
rmSync(folder,{recursive:true,force:true})
await page.close()
await site.close()
process.exit()
