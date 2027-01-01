/*
 * Takes the pictures that the page shows until the world itself is there: `pnpm sight`, after anything
 * that changes how the meadow looks where it begins. They are what a visitor would see in the first
 * moment, in each kind of light, for upright screens and for wide ones, and of his head a few more, for
 * looking about. Whatever was somewhere else on each of three visits, like a butterfly, is left out.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { browser } from './browser.js'
import { source } from './server.js'

const folder = new URL('../public/sight/',import.meta.url), visits = 3
// Hours after sunrise or sunset at which each is taken. The light changes about as much from one to the next, and
// index.html has the hours in between, at which it goes over to the next.
const near = {rise:[-.73,-.45,-.2,.15,1.12], set:[-1.14,-.25,.2,.45,.7]}
const lights = {night:[0,0], day:[13,0]}
for (const [of,name] of [['rise','dawn'],['set','dusk']]) near[of].forEach((later,i) => { lights[name+(i+1)] = [of,later] })
const shapes = {tall:{width:547, height:928}, wide:{width:1441, height:500}}
// How his head is held: turned, up, tilted, how far his eye is open, and how bright it is.
const poses = [[0,.5,0,1,1],[0,.5,0,.45,1],[0,.5,0,.08,1],
  ...[1,-1].flatMap(side => [[.12,.46],[.36,.38],[.6,.27],[.7,.22]].map(([yaw,pitch]) => [side*yaw,pitch,0,1,1])),
  ...[1,-1].flatMap(side => [.08,.19,.26].map(roll => [0,.5,side*roll,1,1.3]))]
// The first picture that is shown is kept, and then he stands still.
const before = `addEventListener('DOMContentLoaded',() => new MutationObserver(() => {
  if (document.body.classList.contains('loading') || !window.robot || window.first) return
  robot.renderer.setAnimationLoop(null)
  const {width,height} = robot.renderer.domElement, all = window.first = new OffscreenCanvas(width,height).getContext('2d')
  all.drawImage(robot.renderer.domElement,0,0)
}).observe(document.body,{attributes:true}))`

// Only some of them, if they are named.
const asked = process.argv.slice(2)
const site = await source(), page = await browser({size:'phone',before})
mkdirSync(folder,{recursive:true})
const now = new Date(), season = Math.cos((now.getMonth()+now.getDate()/31+.35)/6*Math.PI), sun = {rise:6.4+.9*season, set:18.2-1.2*season}
await page.goto(site.origin+'/robots.txt')
for (const [light,[from,later]] of Object.entries(lights)) if (!asked.length || asked.includes(light)) for (const [shape,size] of Object.entries(shapes)) {
  const shots = []
  for (let i = 0; i < visits; i++) {
    await page.send('Emulation.setDeviceMetricsOverride',{...size,deviceScaleFactor:1,mobile:true})
    await page.goto(`${site.origin}/?webgl&hour=${(sun[from] ?? from)+later}`)
    if (!await page.until('window.first',40)) throw Error(`never opened: ${page.errors}`)
    shots.push(await page.run(`
      const {robot:him,first} = window, {head,renderer,post,focus} = him, {canvas} = first, urls = []
      const url = async canvas => { const bytes = new Uint8Array(await (await canvas.convertToBlob()).arrayBuffer()); let text = ''; for (const byte of bytes) text += String.fromCharCode(byte); return btoa(text) }
      urls.push(await url(canvas))
      if (${shape === 'wide'}) return urls
      const strip = new OffscreenCanvas(${112*poses.length},100).getContext('2d')
      const eye = head.getObjectByName('Light'), glow = head.children.find(child => child.isSprite), {emissiveIntensity} = eye.material, {opacity} = glow.material
      const own = head.quaternion.clone(), aim = own.clone(), body = head.parent.quaternion.clone().invert()
      const order = head.rotation.clone().set(0,0,0,'YXZ'), base = order.clone().setFromQuaternion(head.parent.quaternion.clone().multiply(own),'YXZ').y
      const poses = ${JSON.stringify(poses)}
      poses.forEach(([yaw,pitch,roll,lid,bright],i) => {
        if (i) head.quaternion.copy(body).multiply(aim.setFromEuler(order.set(pitch,base+yaw,roll,'YXZ')))
        eye.scale.y = lid
        eye.material.emissiveIntensity = emissiveIntensity*bright
        glow.material.opacity = opacity*(.35+.65*lid)
        post.render(.07,focus)
        strip.drawImage(renderer.domElement,${size.width/2-56},${size.height*.4-88},112,100,112*i,0,112,100)
      })
      return [...urls,await url(strip.canvas)]`))
  }
  const files = [[`${shape}-${light}`,.5],[`him-${light}`,.6]]
  for (const [n,[name,quality]] of files.entries()) {
    if (!shots[0][n]) continue
    // The middle one of the three, for each spot.
    const packed = await page.run(`
      const all = await Promise.all(${JSON.stringify(shots.map(shot => shot[n]))}.map(async data => {
        const image = await createImageBitmap(new Blob([Uint8Array.from(atob(data),char => char.charCodeAt())]))
        const canvas = new OffscreenCanvas(image.width,image.height).getContext('2d')
        canvas.drawImage(image,0,0)
        return canvas.getImageData(0,0,image.width,image.height)
      })), [{data:a,width,height},{data:b},{data:c}] = all, tone = (d,i) => d[i]+d[i+1]+d[i+2]
      const out = new ImageData(width,height)
      for (let i = 0; i < a.length; i += 4) {
        const [middle] = [a,b,c].sort((p,q) => tone(p,i)-tone(q,i)).slice(1)
        for (let k = 0; k < 4; k++) out.data[i+k] = middle[i+k]
      }
      const canvas = new OffscreenCanvas(width,height)
      canvas.getContext('2d').putImageData(out,0,0)
      const bytes = new Uint8Array(await (await canvas.convertToBlob({type:'image/webp',quality:${quality}})).arrayBuffer())
      return btoa(Array.from(bytes,byte => String.fromCharCode(byte)).join(''))`)
    const bytes = Buffer.from(packed,'base64')
    writeFileSync(new URL(`${name}.webp`,folder),bytes)
    console.log(name,`${(bytes.length/1000).toFixed(1)} KB`)
  }
}
await page.close()
await site.close()
process.exit()
