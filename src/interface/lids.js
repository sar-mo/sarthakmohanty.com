/*
 * His two lids, for whoever looks out from behind them. They are no part of the picture, but two small
 * paintings that lie over it. The browser slides them by itself, so they close as smoothly as ever
 * however busy the page is. If what is behind them has to be made first, they say how far it is.
 */
// How far down the page they meet, how much their edges bow, and how tall the upper and the lower one are.
const seam = .6, bow = .08, tall = [.8,.62]
const sheet = `
#lids,#lids *{position:absolute;pointer-events:none}#lids{position:fixed;inset:0;overflow:hidden}
#lids canvas{left:0;width:100%;will-change:transform}#lids canvas:first-of-type{bottom:0;height:${tall[1]*100}%}#lids canvas:last-of-type{top:0;height:${tall[0]*100}%}
#lids i{inset:0;background:#1a1322;opacity:0;will-change:opacity}
#lids p{left:0;right:0;top:${(seam+bow)*100}%;margin:0;text-align:center;font:600 14px/1 system-ui,sans-serif;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:#e4eaff;opacity:0;transition:opacity .12s}
#lids p.on{opacity:.85;transition:opacity .3s;animation:waits 1.1s .3s ease-in-out infinite alternate}@keyframes waits{to{opacity:.5}}
body:has(#lids p.on) :is(header,footer){color:#e4eaff;text-shadow:none}`
const smooth = 'cubic-bezier(.4,0,.6,1)'

export function lids(canvas, post, calm) {
  let box = null, low, high, plain, words
  // How far they are closed when nobody moves them, from 0 to 1. What is on its way, and from where to where.
  let resting = 0, painted = null, moving = null, from = 0, to = 0, veiled = false
  const place = amount => [`translateY(${(1-amount)*100}%)`,`translateY(${(amount-1)*100}%)`]

  /* Each column is the same few colours, begun a little higher or lower. */
  function paint(light) {
    const width = post.frame.width-2, height = post.frame.height-2, key = `${width} ${height} ${Math.round(light*8)}`
    if (key === painted) return
    painted = key
    const byte = value => 255*Math.max(0,value <= .0031308 ? value*12.92 : 1.055*value**(1/2.4)-.055), step = (a, b, x) => { const t = Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t) }
    ;[low,high].forEach((lid,i) => {
      const down = lid.height = Math.ceil(height*tall[1-i])
      lid.width = width
      const pen = lid.getContext('2d'), picture = pen.createImageData(width,down), {data} = picture
      const colours = new Uint32Array(2*height), four = new Uint8ClampedArray(colours.buffer)
      for (let n = 0; n < 2*height; n++) {
        // How far this spot is past the edge. There is a little light on that, and shade beyond it.
        const past = (n-height+.5)*2/height, rim = step(0,.012,past)*(1-step(.02,.055,past)), deep = Math.exp(-Math.max(0,past)*7)*light
        four.set(past < 0 ? [47,38,63,255*.4*step(-.16,0,past)] : [[.011,.04,.2],[.008,.03,.16],[.017,.06,.28]].map(([own,near,edge]) => byte((own+near*deep)*(1-rim)+edge*light*rim)).concat(255),n*4)
      }
      const all = new Uint32Array(data.buffer)
      for (let x = 0; x < width; x++) {
        const p = (x+.5)/width*2-1, arch = bow*(1-p*p)
        // The upper one lies over the other, so that one reaches up behind it all along.
        const edge = Math.round(height*(i ? seam+bow-arch : 1.015-seam+(bow-arch)*.7))
        for (let y = 0; y < down; y++) all[(i ? y : down-1-y)*width+x] = colours[height+edge-y]
      }
      pen.putImageData(picture,0,0)
    })
  }
  const now = () => moving ? from+(to-from)*(moving[0].effect.getComputedTiming().progress ?? 1) : veiled ? 0 : resting

  /* All the way, from wherever they are by now. Somebody who would rather have nothing fly about gets a
     curtain in place of them. Done once the browser says so, not the page. */
  function go(amount, ms) {
    const past = moving
    if (!past) veiled = calm.matches
    from = now()
    to = amount
    const how = {duration:Math.max(60,ms*Math.abs(to-from)),easing:smooth,fill:'both'}
    moving = veiled ? [plain.animate([{opacity:from},{opacity:to}],how)] : [low,high].map((lid,i) => lid.animate([{transform:place(from)[i]},{transform:place(to)[i]}],how))
    past?.forEach(one => one.cancel())
    const mine = moving
    return Promise.all(mine.map(one => one.finished)).then(() => {
      if (amount === 1 || moving !== mine) return
      mine.forEach(one => one.cancel())
      moving = null
    },() => {})
  }
  return {
    /* Has them there, out of sight, before anybody needs them. */
    lay(light = 1) {
      if (!box) {
        box = document.createElement('div')
        box.id = 'lids'
        box.innerHTML = `<style>${sheet}</style><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas><i></i><p role="progressbar" aria-label="Getting ready" hidden></p>`
        ;[,low,high,plain,words] = box.children
        canvas.after(box)
        this.rest(0)
      }
      paint(light)
    },
    close(light) { this.lay(light); return go(1,190) },
    open() { return go(veiled ? 0 : resting,340) },
    /* How much is ready, from 0 to 1, for whoever waits behind them. Null once nobody does. */
    say(much) {
      words.classList.toggle('on',much !== null)
      if (much === null) return
      const percent = Math.min(99,Math.floor(much*100)), text = `Getting ready ${percent}%`
      words.hidden = false
      if (words.textContent === text) return
      words.textContent = text
      words.setAttribute('aria-valuenow',percent)
    },
    /* How far they are down while nobody opens or closes them. */
    rest(amount) {
      if (!box || amount === resting && low.style.transform) return
      resting = amount;
      [low.style.transform,high.style.transform] = place(amount)
    }
  }
}
