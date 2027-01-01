/*
 * Draws the first picture while the page is too busy making the world to do so: outlines first, and then
 * the paper is rubbed away in strokes, as if somebody coloured it in. What is under it shows through there,
 * the picture of the meadow or by then the meadow itself. Everything goes by how far things have got.
 * Which stroke comes when is worked out beforehand, in tests/sketch.js.
 */
let paper, ink, rows, strokes, coming, busy, size, seed
let told = 0, shown = 0, last = 0
const roll = () => (seed = seed*16807%2147483647)/2147483647, off = much => (roll()+roll()-1)*much
const between = (t, a, b) => Math.min(1,Math.max(0,(t-a)/(b-a)))

/* One stroke. Nobody draws a line just where it should be: it wanders, and a straight one goes on past its corner. */
let clock = 0
function read([wait, time, kind, ...steps]) {
  const brush = kind < 0, straight = kind >= 100, width = brush ? -kind : kind%100/5, fine = brush ? 1 : 2, line = []
  const sway = brush ? width*.22 : straight ? .5 : .35, ends = brush ? 2 : 1, dx = brush ? 0 : off(.6), dy = brush ? 0 : off(.6)
  let x = 0, y = 0, long = 0
  const to = (x, y) => {
    const from = line.at(-1)
    if (from) long += Math.hypot(x-from[0],y-from[1])
    line.push([x,y,long])
  }
  for (let i = 0; i < steps.length; i += 2) {
    const px = x, py = y
    x += steps[i]/fine
    y += steps[i+1]/fine
    const parts = i && (straight || brush) ? Math.ceil(Math.hypot(x-px,y-py)/(brush ? 60 : 22)) : 1
    for (let n = 1; n < parts; n++) to(px+(x-px)*n/parts+dx+off(sway),py+(y-py)*n/parts+dy+off(sway))
    to(x+dx+off(sway*ends),y+dy+off(sway*ends))
  }
  if (straight && long > 14 && roll() < .65) {
    const [[x,y],[px,py]] = [line.at(-1),line.at(-2)], past = (1+roll()*3)/(Math.hypot(x-px,y-py) || 1)
    to(x+(x-px)*past,y+(y-py)*past)
  }
  clock += wait/2000
  return {from:clock,till:clock+time/2000,brush,width,line,long,at:0,next:1}
}

/* Goes on with it from where it stopped. A pencil presses hardest on the way, and lets go in the end. */
function draw(stroke, till) {
  const {brush, width, line, long} = stroke, on = brush ? paper : ink
  while (stroke.at < till && stroke.next < line.length) {
    const [ax,ay,from] = line[stroke.next-1], [bx,by,to] = line[stroke.next], end = Math.min(till,to,brush ? to : stroke.at+7)
    const a = between(stroke.at,from,to), b = between(end,from,to)
    on.lineWidth = width*(brush ? 1+.18*Math.sin(end*.09+line[0][1]) : .55+.55*Math.sin(Math.PI*(.12+end/long*.86))+.16*Math.sin(end*.21+line[0][0]))
    on.beginPath()
    on.moveTo(ax+(bx-ax)*a,ay+(by-ay)*a)
    on.lineTo(ax+(bx-ax)*b,ay+(by-ay)*b)
    on.stroke()
    stroke.at = end
    if (end >= to) stroke.next++
  }
}

/* From an empty sheet on: so also when the window has another size by now. */
function lay({width, height, sharp, x, y, scale, colors}) {
  for (const on of [paper,ink]) {
    Object.assign(on.canvas,{width:width*sharp,height:height*sharp})
    Object.assign(on,{lineCap:'round',lineJoin:'round',strokeStyle:colors[1]})
  }
  paper.fillStyle = colors[0]
  paper.fillRect(0,0,width*sharp,height*sharp)
  paper.globalCompositeOperation = 'destination-out'
  for (const on of [paper,ink]) on.setTransform(scale*sharp,0,0,scale*sharp,x*sharp,y*sharp)
  seed = 7
  clock = coming = 0
  strokes = rows.map(read)
  busy = []
}

/* The outlines go once most of it has its colours, a little with every picture. */
const kept = () => 1-between(shown,.84,.98)
function step(was) {
  while (strokes[coming]?.from <= shown) busy.push(strokes[coming++])
  busy = busy.filter(stroke => { draw(stroke,between(shown,stroke.from,stroke.till)*stroke.long); return stroke.till > shown })
  if (kept() === was) return
  ink.save()
  ink.resetTransform()
  ink.globalCompositeOperation = 'destination-out'
  ink.globalAlpha = 1-kept()/was
  ink.fillRect(0,0,ink.canvas.width,ink.canvas.height)
  ink.restore()
}

const next = self.requestAnimationFrame ? act => requestAnimationFrame(act) : act => setTimeout(() => act(performance.now()),16)
/* After what there is by now: faster the further behind, but never too fast to be followed. With nothing new it
   creeps on for a little, as whoever waits would think that it had stopped. */
function turn(now) {
  const dt = Math.min(.05,(now-last)/1000), was = shown, had = kept()
  last = now
  if (told > shown) shown = Math.min(told,shown+Math.max(.03,Math.min(told === 1 ? .9 : .5,(told-shown)*(told === 1 ? 5 : 2.4)))*dt)
  else if (shown < Math.min(.97,told+.07)) shown += .02*dt
  if (shown !== was) step(had)
  if (shown < 1) next(turn)
  else postMessage('done')
}

onmessage = async ({data}) => {
  // Somebody else has drawn so much of it already.
  if (data.shown) shown = data.shown
  if (data.told) told = Math.max(told,data.told)
  if (data.sheets) [paper,ink] = data.sheets.map(sheet => sheet.getContext('2d'))
  if (data.drawing) rows = (await data.drawing.text()).split('\n').map(row => row.split(',').map(Number))
  if (data.size) size = data.size
  if (!rows || !size || !data.size && !data.sheets) return
  lay(size)
  step(1)
  if (last) return
  last = performance.now()
  postMessage('begun')
  next(turn)
}
