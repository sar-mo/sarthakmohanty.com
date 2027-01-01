/*
 * Takes the pictures that the page shows until the world itself is there. They are what a visitor would see
 * in the first moment, in each kind of light, for upright screens and for wide ones, and of his head a few
 * more, for looking about. Whatever was somewhere else on each of three visits, like a butterfly, is left out.
 *
 * Part of `pnpm build`. It looks at the meadow in a few kinds of light, and if that is still what the pictures
 * show, it is done after ten seconds. Otherwise it takes those again that are not right any more, and if the day
 * is among them it has everything drawn and painted again too. `pnpm sight` does it all in any case.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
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

// What is built on a machine without a graphics card has the pictures that came with it.
if (process.env.CI) process.exit()
// Whoever names some lights, or `all`, has them taken whether they are right or not.
const asked = process.argv.slice(2), all = asked.includes('all')
const telling = ['day','night','dawn3','dusk3']
const site = await source()
// Upright it is a phone, which has fewer flowers and another grass, and wide a computer.
const pages = {tall:await browser({size:'phone',before}), wide:await browser({before})}
mkdirSync(folder,{recursive:true})
const now = new Date(), season = Math.cos((now.getMonth()+now.getDate()/31+.35)/6*Math.PI)
const sun = {rise:6.4+.9*season, set:18.2-1.2*season}
for (const page of Object.values(pages)) await page.goto(site.origin+'/robots.txt')
const changed = new Set()
const order = [...telling,...Object.keys(lights).filter(light => !telling.includes(light))]
const wanted = order.filter(light => !asked.length || all || asked.includes(light))
/* Whether the page looks like the picture that there is of it. No part of it may be of another colour; the same meadow is off by 5 at most. */
const fits = (page, name, {width, height}) => existsSync(new URL(`${name}.webp`,folder)) && page.run(`
  const canvas = new OffscreenCanvas(${width},${height}).getContext('2d'), part = 24
  canvas.drawImage(await createImageBitmap(await (await fetch('/sight/${name}.webp')).blob()),0,0)
  const [a,b] = [canvas,window.first].map(one => one.getImageData(0,0,${width},${height}).data)
  for (let y = 0; y+part <= ${height}; y += part) for (let x = 0; x+part <= ${width}; x += part) {
    const off = [0,0,0]
    for (let i = 0; i < part*part; i++) for (let k = 0; k < 3; k++) {
      const at = ((y+(i/part|0))*${width}+x+i%part)*4+k
      off[k] += (a[at]-b[at])/part/part
    }
    if (Math.hypot(...off) > 12) return false
  }
  return true`)
for (const light of wanted) for (const [shape,size] of Object.entries(shapes)) {
  const [from,later] = lights[light], page = pages[shape], shots = []
  // These few would show it if anything was different.
  if (!asked.length && !changed.size && !telling.includes(light)) break
  for (let i = 0; i < visits; i++) {
    await page.send('Emulation.setDeviceMetricsOverride',{...size,deviceScaleFactor:1,mobile:shape === 'tall'})
    await page.goto(`${site.origin}/?webgl&hour=${(sun[from] ?? from)+later}`)
    if (!await page.until('window.first',40)) throw Error(`never opened: ${page.errors}`)
    if (!i && !asked.length && await fits(page,`${shape}-${light}`,size)) break
    changed.add(light)
    shots.push(await page.run(`
      const {robot:him,first} = window, {head,renderer,post,focus} = him, {canvas} = first, urls = []
      const url = async canvas => {
        const bytes = new Uint8Array(await (await canvas.convertToBlob()).arrayBuffer())
        let text = ''
        for (const byte of bytes) text += String.fromCharCode(byte)
        return btoa(text)
      }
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
  if (!shots.length) continue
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
      }))
      const [{data:a,width,height},{data:b},{data:c}] = all
      const tone = (d,i) => d[i]+d[i+1]+d[i+2]
      const out = new ImageData(width,height)
      for (let i = 0; i < a.length; i += 4) {
        const middle = [a,b,c].sort((p,q) => tone(p,i)-tone(q,i))[1]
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
for (const page of Object.values(pages)) await page.close()
await site.close()
if (changed.has('day')) {
  for (const [next,...shape] of [['sketch.js'],['painting/index.js','tall'],['painting/index.js','wide']]) {
    execFileSync(process.execPath,[fileURLToPath(new URL(next,import.meta.url)),...shape],{stdio:'inherit'})
  }
}
console.log(changed.size ? 'The opening is made again. Commit public/sight and public/painting.' : 'The opening still shows the meadow as it is.')
process.exit()
