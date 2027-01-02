/*
 * His two lids, for whoever looks out from behind them. They are no part of the picture, but two small
 * paintings that lie over it. The browser slides them by itself, so they close as smoothly as ever
 * however busy the page is. While his sight is still being made they stay shut, and say how far it is.
 */
// How far down the page they meet, how much their edges bow, and how tall the upper and the lower one are.
const seam = .6, bow = .08, tall = [.8,.62]
const sheet = `
#lids,#lids *{position:absolute;pointer-events:none}#lids{position:fixed;inset:0;overflow:hidden}
#lids canvas{left:0;width:100%;will-change:transform}#lids canvas:first-of-type{bottom:0;height:${tall[1]*100}%}#lids canvas:last-of-type{top:0;height:${tall[0]*100}%}
#lids i{inset:0;background:#1a1322;opacity:0;will-change:opacity}#lids p{left:0;right:0;top:44%;margin:0;text-align:center;color:#fff9e8;font:600 17px system-ui,sans-serif;font-variant-numeric:tabular-nums;opacity:0;transition:opacity .2s}#lids p.told{opacity:.85}`
const smooth = 'cubic-bezier(.4,0,.6,1)'

export function lids(canvas, post, calm) {
  let box = null, low, high, plain, words, telling = 0
  // How far they are closed when nobody moves them, from 0 to 1. What is on its way, and from where to where.
  let resting = 0, painted = null, moving = null, from = 0, to = 0, veiled = false
  const place = amount => [`translateY(${(1-amount)*100}%)`,`translateY(${(amount-1)*100}%)`]

  /* Each column is the same few colours, begun a little higher or lower. */
  function paint(light) {
    const width = post.frame.width-2, height = post.frame.height-2, key = `${width} ${height} ${Math.round(light*8)}`
    if (key === painted) return
    painted = key
    const byte = value => 255*Math.max(0,value <= .0031308 ? value*12.92 : 1.055*value**(1/2.4)-.055)
    const step = (a, b, x) => {
      const t = Math.min(1,Math.max(0,(x-a)/(b-a)))
      return t*t*(3-2*t)
    }
    ;[low,high].forEach((lid,i) => {
      const down = lid.height = Math.ceil(height*tall[1-i])
      lid.width = width
      const pen = lid.getContext('2d'), picture = pen.createImageData(width,down), {data} = picture
      const colours = new Uint32Array(2*height), four = new Uint8ClampedArray(colours.buffer)
      for (let n = 0; n < 2*height; n++) {
        // How far this spot is past the edge. There is a little light on that, and shade beyond it.
        const past = (n-height+.5)*2/height
        if (past < 0) {
          four.set([47,38,63,255*.4*step(-.16,0,past)],n*4)
          continue
        }
        const rim = step(0,.012,past)*(1-step(.02,.055,past)), deep = Math.exp(-past*7)*light
        const color = [[.011,.04,.2],[.008,.03,.16],[.017,.06,.28]].map(([own,near,edge]) => byte((own+near*deep)*(1-rim)+edge*light*rim))
        four.set([...color,255],n*4)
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
  const now = () => {
    if (moving) return from+(to-from)*(moving[0].effect.getComputedTiming().progress ?? 1)
    return veiled ? 0 : resting
  }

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
        box.ariaHidden = 'true'
        box.innerHTML = `<style>${sheet}</style><canvas></canvas><canvas></canvas><i></i><p></p>`
        ;[,low,high,plain,words] = box.children
        canvas.after(box)
        this.rest(0)
      }
      paint(light)
    },
    close(light) { this.lay(light); return go(1,190) },
    open() { return go(veiled ? 0 : resting,340) },
    /* Writes on them how much of it is there, which `much` says from 0 to 1, until it is told null. */
    tell(much) {
      clearInterval(telling)
      words.classList.toggle('told',!!much)
      if (!much) return
      let told = 0
      const write = () => { told = Math.max(told,much()); words.textContent = `Loading ${Math.floor(100*told)}%` }
      write()
      telling = setInterval(write,100)
    },
    /* How far they are down while nobody opens or closes them. */
    rest(amount) {
      if (!box || amount === resting && low.style.transform) return
      resting = amount
      const [lower,upper] = place(amount)
      low.style.transform = lower
      high.style.transform = upper
    }
  }
}
