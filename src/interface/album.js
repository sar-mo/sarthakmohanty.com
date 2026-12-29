import * as THREE from 'three'

const names = {rabbit:'Rabbit', bird:'Songbird', snail:'Snail', duck:'Duck', duckling:'Duckling', crab:'Crab', gull:'Gull', butterfly:'Butterfly'}

// A page of small square prints. Only a deliberate tap takes a picture.
export function album({camera, canvas, life, flock, say, shutter}) {
  const prints = new Map(), page = document.getElementById('album')
  const frame = document.getElementById('finder'), point = new THREE.Vector3()
  const crop = document.createElement('canvas')
  crop.width = crop.height = 160
  const pen = crop.getContext('2d')
  pen.imageSmoothingEnabled = false
  const butterflies = flock.flock.map(fly => ({
    kind:'butterfly', at:fly.position, size:.23,
    get hidden() { return !fly.group.visible || fly.group.scale.x < .55 }
  }))
  const groups = [life.all,butterflies]
  let subject
  for (const kind in names) {
    try {
      const src = localStorage.getItem('meadow-print-'+kind)
      if (src?.startsWith('data:image/jpeg;base64,')) prints.set(kind,src)
    } catch {}
  }
  function project(animal) {
    if (animal.hidden || animal.here === false || animal.out === false) return false
    point.copy(animal.at)
    if (animal.kind !== 'butterfly') point.y += animal.size*.55
    point.project(camera)
    if (Math.abs(point.x) >= 1 || Math.abs(point.y) >= 1 || Math.abs(point.z) > 1) return false
    point.x = (1+point.x)*innerWidth/2
    point.y = (1-point.y)*innerHeight/2
    return true
  }
  const pixels = animal => animal.size*camera.zoom*innerHeight/(2*camera.top)
  function pick(x,y) {
    let best, gap = Infinity
    for (const group of groups) for (const animal of group) {
      if (!names[animal.kind] || !project(animal)) continue
      const d = Math.hypot(point.x-x,point.y-y)
      if (d < gap && d < Math.max(20,pixels(animal)*1.4)) {
        gap = d
        best = animal
      }
    }
    return best
  }
  return {
    touch(x,y) {
      subject = pick(x,y)
      return !!subject
    },
    hover(x,y) { canvas.style.cursor = pick(x,y) ? 'crosshair' : '' },
    frame() {
      if (!subject) return
      // Read the finished scene while the drawing buffer is still available.
      const animal = subject
      subject = null
      if (!project(animal)) return
      const {kind} = animal
      const side = Math.min(innerWidth,innerHeight,Math.max(50,pixels(animal)*5))
      const x = Math.min(innerWidth-side,Math.max(0,point.x-side/2))
      const y = Math.min(innerHeight-side,Math.max(0,point.y-side/2))
      const u = canvas.width/innerWidth, v = canvas.height/innerHeight
      pen.drawImage(canvas,x*u,y*v,side*u,side*v,0,0,160,160)
      const src = crop.toDataURL('image/jpeg',.9)
      const again = prints.has(kind)
      prints.set(kind,src)
      try { localStorage.setItem('meadow-print-'+kind,src) } catch {}
      shutter()
      frame.style.cssText = 'left:'+x+'px;top:'+y+'px;width:'+side+'px;height:'+side+'px'
      frame.animate([{opacity:1},{opacity:0}],550)
      say(names[kind]+(again ? ' · Photo updated' : ' · '+prints.size+' of '+Object.keys(names).length+' spotted'),src)
    },
    show() {
      page.replaceChildren()
      for (const kind in names) {
        const cell = document.createElement('div')
        if (prints.has(kind)) {
          const photo = new Image()
          photo.src = prints.get(kind)
          photo.alt = names[kind]
          const link = document.createElement('a')
          link.href = photo.src
          link.download = kind+'.jpg'
          link.append(photo)
          cell.append(link)
        } else cell.append(document.createElement('span'))
        cell.append(names[kind])
        page.append(cell)
      }
    }
  }
}
