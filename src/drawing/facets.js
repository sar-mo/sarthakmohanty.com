import * as THREE from 'three'

const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), out = new THREE.Vector3()

/*
 * Things put together one flat face at a time. Points are [x,y,z]. The result
 * has what flora and zoo both want: position, normal, color and sway.
 */
export function facets(dice = Math.random) {
  const position = [], normal = [], color = [], sway = []
  const tones = [new THREE.Color(),new THREE.Color(),new THREE.Color()]
  let hue = '#ffffff', bend = 0, lift = 0, uneven = 0
  const api = {
    /* What the next faces are like. bend is their sway, negative for wood;
       lift turns their light upward; uneven varies them a little. */
    paint(colour, {sway = bend, up = 0, vary = 0} = {}) {
      hue = colour; bend = sway; lift = up; uneven = vary
      return api
    },
    /* One triangle. `from` is a point it must face away from. */
    tri(p, q, r, {from, colors, both = false} = {}) {
      n.crossVectors(a.fromArray(q).sub(b.fromArray(p)),out.fromArray(r).sub(b)).normalize()
      if (from) {
        out.set(p[0]+q[0]+r[0]-3*from[0],p[1]+q[1]+r[1]-3*from[1],p[2]+q[2]+r[2]-3*from[2])
        if (n.dot(out) < 0) {
          [q,r] = [r,q]
          n.negate()
          if (colors) colors = [colors[0],colors[2],colors[1]]
        }
      }
      const shade = 1+uneven*(dice()*2-1)
      tones.forEach((tone,i) => tone.set(colors ? colors[i] : hue).multiplyScalar(shade))
      const put = (list,order,flip) => {
        const y = lift && n.y*flip < 0 ? -flip : flip
        out.copy(n).multiplyScalar(y)
        if (lift) out.lerp(a.set(0,1,0),lift).normalize()
        for (const i of order) {
          position.push(...list[i])
          normal.push(out.x,out.y,out.z)
          color.push(tones[i].r,tones[i].g,tones[i].b)
          sway.push(bend)
        }
      }
      put([p,q,r],[0,1,2],1)
      if (both) put([p,q,r],[0,2,1],-1)
      return api
    },
    quad(p, q, r, s, {colors, ...how} = {}) {
      api.tri(p,q,r,{...how,colors:colors && [colors[0],colors[1],colors[2]]})
      return api.tri(p,r,s,{...how,colors:colors && [colors[0],colors[2],colors[3]]})
    },
    /* Skin between rings of points, one ring to the next, closed at the ends. */
    skin(rings, {caps = [true,true], both = false, heart} = {}) {
      const middle = ring => [0,1,2].map(k => ring.reduce((sum,p) => sum+p[k],0)/ring.length)
      for (let i = 0; i+1 < rings.length; i++) {
        const low = rings[i], high = rings[i+1], m = heart ?? middle([...low,...high])
        low.forEach((p,k) => { const l = (k+1)%low.length; api.quad(p,low[l],high[l],high[k],{from:m,both}) })
      }
      for (const [on,ring,next] of [[caps[0],rings[0],rings[1]],[caps[1],rings.at(-1),rings.at(-2)]]) {
        if (!on) continue
        const m = middle(next)
        for (let k = 1; k+1 < ring.length; k++) api.tri(ring[0],ring[k],ring[k+1],{from:m,both})
      }
      return api
    },
    /* A stick through some points, thick as given at each. rough makes it look
       split rather than turned. */
    beam(points, thick, {sides = 4, rough = 0, flat = 1, turn = .6, caps} = {}) {
      const along = new THREE.Vector3().fromArray(points.at(-1)).sub(b.fromArray(points[0])).normalize()
      const upright = Math.abs(along.y) > .8
      const across = new THREE.Vector3(upright ? 1 : 0,upright ? 0 : 1,0).cross(along).normalize()
      const over = new THREE.Vector3().crossVectors(along,across)
      const lumps = Array.from({length:sides},() => 1+rough*(dice()*2-1))
      return api.skin(points.map((p,i) => Array.from({length:sides},(_,k) => {
        const angle = turn+k/sides*2*Math.PI, r = (thick[i] ?? thick.at(-1) ?? thick)*lumps[k]*(1+rough*.5*(dice()*2-1))
        const x = Math.cos(angle)*r, y = Math.sin(angle)*r*flat
        return [p[0]+across.x*x+over.x*y,p[1]+across.y*x+over.y*y,p[2]+across.z*x+over.z*y]
      })),{caps})
    },
    /* Something round and full, from [radius,height] pairs. */
    turned(profile, sides, {wave = () => 1, sag = () => 0, caps, both} = {}) {
      const heart = [0,profile.reduce((sum,p) => sum+p[1],0)/profile.length,0]
      return api.skin(profile.map(([r,y],i) => Array.from({length:sides},(_,k) => {
        const angle = k/sides*2*Math.PI, w = r*wave(k,i)
        return [Math.cos(angle)*w,y+sag(k,i),Math.sin(angle)*w]
      })),{caps,both,heart})
    },
    /* Everything so far, optionally moved by a function of a point. */
    done(move) {
      if (move) for (let i = 0; i < position.length; i += 3) {
        const p = move(position[i],position[i+1],position[i+2])
        position[i] = p[0]; position[i+1] = p[1]; position[i+2] = p[2]
      }
      const whole = new THREE.BufferGeometry()
      for (const [name,list,wide] of [['position',position,3],['normal',normal,3],['color',color,3],['sway',sway,1]]) whole.setAttribute(name,new THREE.Float32BufferAttribute(list,wide))
      return whole
    }
  }
  return api
}

/* The same thing with a back to its first `count` corners, for whoever can come round behind it.
   `through` is how much brighter the back is, for a leaf with the light behind it. */
export function backed(shape, count, through = 1) {
  const whole = new THREE.BufferGeometry()
  for (const [name,{array,itemSize:wide}] of Object.entries(shape.attributes)) {
    const list = Array.from(array), much = name === 'normal' ? -1 : name === 'color' ? through : 1
    for (let i = 0; i < count; i++) {
      const from = i-i%3+[0,2,1][i%3]
      for (let k = 0; k < wide; k++) list.push(array[from*wide+k]*much)
    }
    whole.setAttribute(name,new THREE.Float32BufferAttribute(list,wide))
  }
  return whole
}
