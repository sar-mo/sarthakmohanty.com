/*
 * Makes the drawing that lies over the first picture while the world is being made, out of the meadow
 * itself: `pnpm sight`, together with those pictures. It finds the outlines of what stands there, puts
 * them in the order in which somebody might draw them, and works out the strokes that colour it all in.
 * public/pencil.js only follows. One stroke is a line of numbers: how long after the last one it begins,
 * how long it takes, what with (a pencil and how thick, a hundred more for what is straight; below nought
 * a brush), and then its corners, each as the way from the one before.
 */
import { writeFileSync } from 'node:fs'
import { browser } from './browser.js'
import { source } from './server.js'

const shapes = {tall:{w:547, h:928, middle:.4}, wide:{w:1441, h:500, middle:.48}}
// What there is to be seen: the ground, him, whatever has flat sides, plants, leaves on a tree, water, and the trail.
const kinds = {bare:1, he:2, hard:3, plant:4, leaf:5, wet:6, trail:7}, {bare, he, hard, plant, leaf, wet, trail} = kinds
const away = ([ax,ay], [bx,by]) => Math.hypot(ax-bx,ay-by), long = line => line.reduce((sum,at,i) => i ? sum+away(at,line[i-1]) : 0,0)

/* Runs in the page. Gives the outlines, as [kind, corners], and of what kind each spot of the picture is. */
async function trace({w, h, kinds:{bare, he, hard, plant, leaf, wet, trail}}) {
  const loaded = name => import(performance.getEntriesByType('resource').map(({name}) => name).find(url => url.includes(`deps/${name}.js`)))
  const THREE = await loaded('three_webgpu'), {clamp, floor, fract, normalFlat, positionView, vec3} = await loaded('three_tsl')
  const land = await import('/src/world/terrain.js')
  const {scene, camera, renderer, him} = window.robot, fine = 3, W = w*fine, H = h*fine, N = W*H
  const own = new Set(), all = []
  for (const part of [him,window.robot.walk.limbs]) part.traverse(thing => own.add(thing))
  scene.traverse(thing => { if (thing.isMesh || thing.isPoints || thing.isSprite) all.push(thing) })
  // Grass, light and water are left out, which have materials of their own, and what has yet to come up out of the
  // ground. Pebbles and animals are in it: everybody begins with the same ones, see random.js.
  const kindOf = ({material, geometry, count, castShadow, isInstancedMesh, isBatchedMesh, customDepthMaterial}, thing) => {
    if (isBatchedMesh) return own.has(thing) ? he : plant
    // The bush by the beach and its flowers, which grow in a way of their own.
    if (geometry.attributes.joint || geometry.attributes.holder) return plant
    if (!(material.isMeshStandardMaterial || material.isMeshStandardNodeMaterial) || material.transparent || customDepthMaterial || geometry.attributes.position.count < 20) return 0
    if (geometry.userData.rougher) return bare
    if (own.has(thing)) return he
    if (isInstancedMesh) return !castShadow ? plant : material.flatShading ? 0 : count > 1000 ? leaf : plant
    return material.flatShading ? hard : plant
  }
  const known = new Map(all.map(thing => [thing,kindOf(thing,thing)])), target = new THREE.RenderTarget(W,H)
  // Seen three times as sharply, once for each: what it is, which way it faces, and how far off it is.
  async function seen(wear) {
    const was = all.map(thing => [thing,thing.layers.mask,thing.material,thing.instanceColor]), {background, fog} = scene, rows = new Uint8Array(N*4), out = new Uint8Array(N*4)
    for (const thing of all) {
      const {material} = thing
      if (!known.get(thing)) { thing.layers.mask = 0; continue }
      thing.material = Object.assign(wear(known.get(thing)),{positionNode:material.positionNode ?? null})
      thing.instanceColor = null
    }
    scene.background = scene.fog = null
    renderer.setClearColor(0,0)
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(scene,camera)
    await renderer.readRenderTargetPixelsAsync(target,0,0,W,H,rows)
    renderer.setRenderTarget(null)
    Object.assign(scene,{background,fog})
    for (const [thing,mask,material,instanceColor] of was) { thing.layers.mask = mask; Object.assign(thing,{material,instanceColor}) }
    for (let y = 0; y < H; y++) out.set(rows.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4)
    return out
  }
  const dress = colorNode => Object.assign(new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide}),{colorNode})
  const deep = clamp(positionView.z.negate().sub(camera.near).div(camera.far-camera.near),0,1).mul(255)
  const what = (await seen(kind => dress(vec3(kind/20,0,0)))).filter((_,i) => i%4 === 0).map(red => Math.round(red/255*20))
  const facing = await seen(() => dress(normalFlat.mul(.5).add(.5)))
  const depth = await seen(() => dress(vec3(floor(deep),floor(fract(deep).mul(255)),fract(deep.mul(255)).mul(255)).div(255)))
  const far = i => (depth[i*4]+depth[i*4+1]/255+depth[i*4+2]/65025)/255*(camera.far-camera.near)
  const turned = (i, j) => [0,1,2].reduce((sum,k) => sum+(facing[i*4+k]-127.5)*(facing[j*4+k]-127.5),0)/16256

  // An edge is where one thing ends, one stands before another, or a flat side ends.
  const edge = new Uint8Array(N), gap = {[he]:.16, [hard]:.16, [plant]:.12, [leaf]:.5}, corner = {[he]:Math.cos(.35), [hard]:Math.cos(.3)}
  for (let y = 1; y < H-2; y++) for (let x = 1; x < W-2; x++) for (const step of [1,W]) {
    const i = y*W+x, j = i+step, a = what[i], b = what[j]
    if (a === b && (a <= bare || Math.abs(far(i)-far(j)) <= gap[a] && !(turned(i,j) < corner[a]))) continue
    edge[b > bare && a <= bare ? j : i] = 1
  }
  // Worn down until it is one dot wide (Zhang and Suen).
  for (let more = true; more;) {
    more = false
    for (const second of [0,1]) {
      const gone = []
      for (let y = 1; y < H-1; y++) for (let x = 1; x < W-1; x++) {
        const i = y*W+x
        if (!edge[i]) continue
        const [n,ne,e,se,s,sw,west,nw] = [i-W,i-W+1,i+1,i+W+1,i+W,i+W-1,i-1,i-W-1].map(j => edge[j]), ring = [n,ne,e,se,s,sw,west,nw], many = ring.reduce((a,b) => a+b)
        if (many < 2 || many > 6 || ring.filter((on,k) => !on && ring[(k+1)%8]).length !== 1) continue
        if (second ? n && west && (e || s) : e && s && (n || west)) continue
        gone.push(i)
      }
      for (const i of gone) edge[i] = 0
      more ||= !!gone.length
    }
  }
  // Followed from dot to dot, loose ends first.
  const around = [1,-1,W,-W,W+1,W-1,1-W,-W-1], used = new Uint8Array(N), lines = []
  const walk = at => { const line = []; for (;;) { const to = around.map(d => at+d).find(j => edge[j] && !used[j]); if (!to) return line; used[to] = 1; line.push(at = to) } }
  const dots = [...edge.keys()].filter(i => edge[i] && i > W && i < N-W), ends = dots.filter(i => around.filter(d => edge[i+d]).length === 1)
  for (const i of [...ends,...dots]) if (!used[i]) { used[i] = 1; const on = walk(i); lines.push([...walk(i).reverse(),i,...on]) }
  const smooth = line => line.map((_,i) => { const k = Math.min(3,i,line.length-1-i), near = line.slice(i-k,i+k+1); return [0,1].map(n => near.reduce((sum,at) => sum+at[n],0)/near.length) })
  // Without the corners that make no difference.
  function thin(line, much) {
    const a = line[0], b = line.at(-1), span = Math.hypot(b[0]-a[0],b[1]-a[1])
    const off = ([x,y]) => span < .001 ? Math.hypot(x-a[0],y-a[1]) : Math.abs((b[0]-a[0])*(a[1]-y)-(a[0]-x)*(b[1]-a[1]))/span
    const most = line.reduce((best,at,i) => off(at) > off(line[best]) ? i : best,0)
    return line.length < 3 || off(line[most]) < much ? [a,b] : [...thin(line.slice(0,most+1),much).slice(0,-1),...thin(line.slice(most),much)]
  }
  const long = line => line.reduce((sum,[x,y],i) => i ? sum+Math.hypot(x-line[i-1][0],y-line[i-1][1]) : 0,0), found = []
  for (const line of lines) {
    const votes = [0,0,0,0,0,0,0,0]
    for (const i of line) for (const d of [0,1,-1,W,-W]) if (what[i+d] > bare) votes[what[i+d]]++
    const kind = votes.indexOf(Math.max(...votes)), way = thin(smooth(line.map(i => [i%W/fine,(i/W|0)/fine])),kind === he ? .28 : kind === hard ? .5 : .55)
    if (kind && long(way) >= (kind === he ? 3 : 5.5)) found.push([kind,way])
  }

  // Water and the trail have no edge of their own, so theirs come from the sums that make the land.
  const step = 2, across = (w/step|0)+1, down = (h/step|0)+1, look = camera.getWorldDirection(new THREE.Vector3()), at = new THREE.Vector3(), places = []
  for (let y = 0; y < down; y++) for (let x = 0; x < across; x++) {
    at.set(x*step/w*2-1,1-y*step/h*2,-1).unproject(camera)
    let t = -at.y/look.y
    for (let i = 0; i < 9; i++) t += (land.height(at.x+look.x*t,at.z+look.z*t)-at.y-look.y*t)/look.y*.8
    places.push([at.x+look.x*t,at.z+look.z*t])
  }
  const water = places.map(([x,z]) => land.depthAt(x,z)-.015), path = places.map(([x,z]) => -land.verge(x,z)-.02*Math.sin(x*9)-.02*Math.sin(z*11))
  const spot = (x, y) => Math.min(down-1,Math.round(y/step))*across+Math.min(across-1,Math.round(x/step)), under = (x, y) => what[Math.min(H-1,Math.round(y*fine))*W+Math.min(W-1,Math.round(x*fine))]
  for (const [kind,field] of [[wet,water],[trail,path]]) {
    const next = new Map(), name = at => at.map(n => n.toFixed(3)).join(), tie = (a, b) => { for (const [p,q] of [[a,b],[b,a]]) next.set(name(p),[...next.get(name(p)) ?? [],q]) }
    for (let y = 0; y < down-1; y++) for (let x = 0; x < across-1; x++) {
      const square = [[x,y],[x+1,y],[x+1,y+1],[x,y+1]], v = square.map(([x,y]) => field[y*across+x]), cuts = []
      // Always from the same end, so that two squares agree on it to the last digit.
      for (const [a,b] of [[0,1],[1,2],[3,2],[0,3]]) if (v[a] > 0 !== v[b] > 0) cuts.push(square[a].map((n,i) => (n+(square[b][i]-n)*v[a]/(v[a]-v[b]))*step))
      for (let i = 0; i+1 < cuts.length; i += 2) tie(cuts[i],cuts[i+1])
    }
    const done = new Set(), follow = at => { const line = []; for (;;) { at = next.get(name(at))?.find(to => !done.has(name(to))); if (!at) return line; done.add(name(at)); line.push(at) } }
    for (const key of next.keys()) {
      if (done.has(key)) continue
      done.add(key)
      const at = key.split(',').map(Number), on = follow(at)
      let run = []
      const end = () => { if (long(run) > 14) found.push([kind,thin(smooth(run),.5)]); run = [] }
      for (const [x,y] of [...follow(at).reverse(),at,...on]) under(x,y) <= bare && (kind === wet || water[spot(x,y)] < 0) ? run.push([x,y]) : end()
      end()
    }
  }
  const spots = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const kind = what[(y*fine+1)*W+x*fine+1]; spots.push(kind > bare ? kind : water[spot(x,y)] > 0 ? wet : bare) }
  return {lines:found, spots:spots.join('')}
}

/* Out of that, which stroke comes when. The same every time. */
function plan({lines, spots}, {w, h, middle}) {
  let seed = 11
  const roll = () => (seed = seed*16807%2147483647)/2147483647, off = much => (roll()+roll()-1)*much
  const him = [w/2,h*middle-6], reach = Math.hypot(w,h)/2, strokes = []
  const mean = all => [0,1].map(i => all.reduce((sum,at) => sum+at[i],0)/all.length)
  // Takes whatever `cost` likes best, again and again.
  function choose(left, cost) {
    const chosen = []
    while (left.length) {
      const costs = left.map(one => cost(one,chosen.at(-1),chosen.length)), [one] = left.splice(costs.indexOf(Math.min(...costs)),1)
      chosen.push(one)
    }
    return chosen
  }
  // Several hands at a time, none as quick as the other. Each takes the next thing when it is through with one.
  function hands(things, many, from, till, cost) {
    const busy = Array(many).fill(0), begun = strokes.length
    for (const {parts, alone} of things) {
      const hand = busy.indexOf(Math.min(...busy)), pace = .7+roll()*.7
      for (const part of parts) {
        const time = cost(part)*pace*(.8+roll()*.4)
        strokes.push({...part, from:busy[hand], till:busy[hand]+time})
        busy[hand] += time+(part.brush ? 4 : 0)
      }
      if (alone) busy.fill(busy[hand])
    }
    const scale = (till-from)/Math.max(...busy)
    for (const one of strokes.slice(begun)) { one.from = from+one.from*scale; one.till = from+one.till*scale }
  }

  // What lies close together and is of one kind is one thing, though no larger than what one would do in one go.
  const things = [], near = {[he]:[60,400], [hard]:[7,240], [plant]:[13,80], [leaf]:[14,75], [wet]:[1,1], [trail]:[1,1]}
  for (const [kind,line] of lines.sort((a,b) => long(b[1])-long(a[1]))) {
    const [close,most] = near[kind], fits = thing => thing.kind === kind && line.every(at => away(at,thing.first) < most) && thing.lines.some(other => other.some(a => line.some(b => away(a,b) < close)))
    const thing = things.find(fits)
    if (thing) thing.lines.push(line)
    else things.push({kind,lines:[line],first:line[line.length>>1]})
  }
  for (const thing of things) {
    const all = thing.lines.flat()
    thing.at = mean(all)
    thing.much = thing.lines.reduce((sum,line) => sum+long(line),0)
    thing.box = [0,1].map(i => all.map(at => at[i])).flatMap(list => [Math.min(...list),Math.max(...list)])
    // From the end of each line on to what begins nearest, long ones sooner.
    let pen = thing.kind === he ? him : thing.lines[0][0]
    thing.lines = choose(thing.lines.flatMap(line => [{line,twin:line},{line:[...line].reverse(),twin:line}]),({line,twin},last) => {
      if (last?.twin !== undefined) { pen = last.line.at(-1); last.twin.done = true; last.twin = undefined }
      return twin.done ? 1e9 : away(pen,line[0])-Math.min(40,long(line))*.35
    }).slice(0,thing.lines.length).map(({line}) => line)
  }
  // What is made as he is but is not him, like a pebble or the swing, is a thing like any other.
  const mine = things.filter(({kind}) => kind === he).sort((a,b) => b.much-a.much)
  for (const thing of mine.slice(1)) thing.kind = hard
  // Him first. Then not on to what is nearest, or it would all grow like a stain: rather over to the other side, only not too
  // far from him to begin with, and large things sooner.
  const large = ({kind, much}) => [hard,wet,trail].includes(kind) && much > 120
  const order = [...things.filter(({kind}) => kind === he),...choose(things.filter(({kind}) => kind !== he),(thing, last, n) => {
    const early = 1-n/things.length
    return Math.abs(away(thing.at,last?.at ?? him)/reach-.42)*.9+(away(thing.at,him)/reach*.4-(large(thing) ? .55 : 0))*early+roll()*.75
  })]
  const size = ([left,right,top,bottom]) => (right-left)*(bottom-top), framed = things.filter(({kind}) => kind === hard).sort((a,b) => size(b.box)-size(a.box)).slice(0,3)
  const weight = {[he]:1.1, [hard]:1.25, [plant]:.82, [leaf]:.85, [wet]:1, [trail]:.9}
  for (const thing of order) {
    const {kind, lines, box:[left,right,top,bottom]} = thing, parts = thing.parts = [], straight = kind === he || kind === hard
    thing.alone = kind === he
    // For him and the largest a few faint lines first, to find the shape.
    if (thing.alone || framed.includes(thing)) {
      const x = (left+right)/2, y = top+(bottom-top)*.35
      for (const line of [[[x+off(6),top-9],[x+off(6),bottom+7]],[[left-8,bottom+off(5)],[right+9,bottom+off(5)]],[[left-6,y+off(5)],[right+6,y+off(5)]]]) parts.push({line,width:.45,straight})
    }
    for (const line of lines) {
      parts.push({line,width:weight[kind]*(.85+roll()*.3),straight})
      // Now and then a line is gone over again.
      if (long(line) > 22 && roll() < (kind === hard ? .3 : kind === he ? .1 : 0)) parts.push({line,width:weight[kind]*.6,straight})
    }
  }
  hands(order,4,0,.7,({line}) => 8+long(line)**.8*2.2)

  // Colour. Each thing by itself, and the ground in patches of no particular shape.
  const what = Uint8Array.from(spots,Number).map(kind => kind === plant ? bare : kind), area = new Int16Array(w*h).fill(-1), areas = []
  for (let i = 0; i < w*h; i++) {
    if (what[i] === bare || area[i] >= 0) continue
    const all = [i], kind = what[i]
    area[i] = areas.length
    for (const j of all) for (const [to,inside] of [[j-1,j%w > 0],[j+1,j%w < w-1],[j-w,j >= w],[j+w,j < w*(h-1)]]) if (inside && area[to] < 0 && what[to] === kind) { area[to] = areas.length; all.push(to) }
    areas.push({kind,all})
  }
  for (const {all} of areas) if (all.length < 90) for (const i of all.splice(0)) area[i] = -1
  const patches = []
  for (let y = 4; y < h+124; y += 128) for (let x = 4; x < w+124; x += 128) patches.push({kind:bare,all:[],middle:[x+off(75),y+off(75)]})
  const first = areas.push(...patches)-patches.length
  for (let i = 0; i < w*h; i++) {
    if (area[i] >= 0) continue
    const x = i%w, y = i/w|0, at = [x+13*Math.sin(y*.045+1)+7*Math.sin(y*.13+x*.02),y+13*Math.sin(x*.05)+7*Math.sin(x*.12-y*.03)], far = patches.map(({middle}) => away(middle,at))
    const mine = far.indexOf(Math.min(...far))
    area[i] = first+mine
    patches[mine].all.push(i)
  }
  const brushes = {[bare]:[10,-.95], [he]:[6,-1], [hard]:[8,-1.15], [leaf]:[8,-.75], [wet]:[8,-.12]}
  const paints = areas.flatMap(({kind, all}, own) => {
    if (all.length < 40) return []
    const [thick,lean] = brushes[kind], width = thick*(.88+roll()*.24), turn = lean+off(kind === bare ? .5 : .25), cos = Math.cos(turn), sin = Math.sin(turn), parts = []
    let [left,right,top,bottom] = [1e9,-1e9,1e9,-1e9]
    for (const i of all) {
      const x = i%w, y = i/w|0, u = x*cos+y*sin, v = y*cos-x*sin
      left = Math.min(left,u); right = Math.max(right,u); top = Math.min(top,v); bottom = Math.max(bottom,v)
    }
    // Hatched to and fro with a thin one, so that paper shows in between, and then there once more with a broader one.
    for (const [much,shift] of [[.42,0],[.86,.5]]) {
      const step = width*.8
      let line = [], back = false
      const end = () => { if (line.length > 1) parts.push({line,width:width*much,brush:true}); line = [] }
      for (let v = top+step*(.25+shift); v < bottom+step*.3; v += step) {
        const spans = [], place = u => [u*cos-v*sin,u*sin+v*cos]
        for (let u = left-2; u <= right+3; u += 2) {
          const [x,y] = place(u).map(Math.round)
          if (x < 0 || y < 0 || x >= w || y >= h || area[y*w+x] !== own) continue
          if (u-(spans.at(-1)?.[1] ?? -1e9) < width*1.2) spans.at(-1)[1] = u
          else spans.push([u,u])
        }
        if (spans.length !== 1) end()
        for (const [from,till] of spans) {
          const inset = Math.min(width*.1,(till-from)/2-1), ends = [place(from+inset),place(till-inset)]
          if (back) ends.reverse()
          if (line.length && away(line.at(-1),ends[0]) > width*3) end()
          line.push(...ends)
          if (spans.length > 1) end()
        }
        back = !back
      }
      end()
    }
    return parts.length ? [{kind,parts,at:mean(all.map(i => [i%w,i/w|0]))}] : []
  })
  const row = choose(paints,({kind, at}, last, n) => Math.abs(away(at,last?.at ?? him)/reach-.5)+roll()*.8+(kind === he ? n < 3 ? 9 : -3 : 0))
  hands(row,6,.6,1,({line}) => 4+long(line)**.9)

  let before = 0
  return strokes.sort((a,b) => a.from-b.from).map(({from, till, line, width, straight, brush}) => {
    const fine = brush ? 1 : 2, start = Math.round(from*2000), row = [start-before,Math.max(1,Math.round((till-from)*2000)),brush ? -Math.round(width) : Math.round(width*5)+(straight ? 100 : 0)]
    let [x,y] = [0,0]
    before = start
    for (const at of line) {
      const [to,down] = at.map(n => Math.round(n*fine))
      row.push(to-x,down-y)
      ;[x,y] = [to,down]
    }
    return row.join()
  }).join('\n')
}

const site = await source(), before = `addEventListener('DOMContentLoaded',() => new MutationObserver(() => {
  if (!document.body.classList.contains('loading') && window.robot) robot.renderer.setAnimationLoop(null)
}).observe(document.body,{attributes:true}))`
for (const [shape,size] of Object.entries(shapes)) {
  const page = await browser({size:'phone',before}), {w, h} = size
  await page.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true})
  await page.goto(`${site.origin}/?webgl&hour=13`)
  if (!await page.until('window.robot && !document.body.classList.contains("loading")',90)) throw Error(`never opened: ${page.errors}`)
  const drawing = plan(await page.run(`return (${trace})(${JSON.stringify({w,h,kinds})})`),size)
  writeFileSync(new URL(`../public/sight/${shape}.txt`,import.meta.url),drawing)
  console.log(shape,`${drawing.split('\n').length} strokes, ${(drawing.length/1000).toFixed(0)} KB`)
  await page.close()
}
await site.close()
process.exit()
