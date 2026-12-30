import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'

/* How big the `late` ones are. When somebody is looking already, they grow where they are. */
const little = new THREE.Matrix4()
export const grown = {size:1, of({matrixWorld}, {x,y,z}) {
  const s = this.size
  return s === 1 ? matrixWorld : little.makeScale(s,s,s).setPosition(x*(1-s),y*(1-s),z*(1-s)).multiply(matrixWorld)
}}

/*
 * Every animal is made of a few small parts, and all the parts of all the
 * animals are drawn in one go. A part is an ordinary Object3D: hang it on a
 * group, move it, turn it, and it is drawn wherever it ends up.
 */
export function menagerie(scene, {late = false, parts = 900, vertices = 66000, material = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85,...solid})} = {}) {
  const mesh = new THREE.BatchedMesh(parts,vertices,0,material)
  mesh.sortObjects = false
  mesh.perObjectFrustumCulled = false
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  const known = new Map()
  const roots = []
  const tone = new THREE.Color(), corner = new THREE.Vector3(), placed = new THREE.Matrix4()
  const sides = new THREE.Frustum(), view = new THREE.Matrix4()
  // Whether any of it could be in his picture, or its shadow, or the two of them in the water.
  // There is room for how far he turns before the next one.
  function framed(at) {
    for (let i = 0; i < 4; i++) if (sides.planes[i].distanceToPoint(at) < -4.5) return false
    return true
  }
  const find = ({root:own, at}) => roots.find(({root}) => root === own || root.position === at)
    ?? roots.filter(({root,nodes}) => root.visible && nodes.length > 4 && root.position.distanceTo(at) < .3)
      .sort((a,b) => a.root.position.distanceTo(at)-b.root.position.distanceTo(at))[0]
  const shape = geometry => {
    let id = known.get(geometry)
    if (id === undefined) {
      const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone()
      if (!flat.attributes.normal) flat.computeVertexNormals()
      if (!flat.attributes.color) flat.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(flat.attributes.position.count*3).fill(1),3))
      for (const name of Object.keys(flat.attributes)) if (!['position','normal','color'].includes(name)) flat.deleteAttribute(name)
      known.set(geometry,id = mesh.addGeometry(flat))
    }
    return id
  }
  const api = {
    mesh,
    /* A part of an animal. Geometry may have its own vertex colours. */
    part(geometry, color = '#ffffff') {
      const node = new THREE.Object3D()
      node.slot = mesh.addInstance(shape(geometry))
      mesh.setColorAt(node.slot,tone.set(color))
      mesh.setVisibleAt(node.slot,false)
      node.tint = color => mesh.setColorAt(node.slot,tone.set(color))
      // The same part, made some other way.
      node.shape = geometry => { mesh.setGeometryIdAt(node.slot,shape(geometry)) }
      return node
    },
    /* Put a whole animal, a group with parts hanging on it, into the world.
       Set root.visible to false and it costs nothing. */
    add(root) {
      const nodes = []
      root.traverse(node => { if (node.slot !== undefined) nodes.push(node) })
      roots.push({root,nodes,shown:false})
      return root
    },
    remove(root) {
      const i = roots.findIndex(entry => entry.root === root)
      if (i < 0) return
      for (const node of roots[i].nodes) mesh.deleteInstance(node.slot)
      roots.splice(i,1)
    },
    /* `eye` is the camera of whoever stands among them, if anybody does. */
    update(focus, reach, eye) {
      let any = false
      if (eye) sides.setFromProjectionMatrix(view.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
      for (const entry of roots) {
        const {root,nodes} = entry
        // Out of the picture is out of mind; the animal itself carries on.
        const seen = root.visible && Math.abs(root.position.x-focus.x) < reach && Math.abs(root.position.z-focus.z) < reach*1.7 && (!eye || framed(root.position))
        any ||= seen
        if (!seen && !entry.shown) continue
        if (seen) root.updateMatrixWorld(true)
        for (const node of nodes) {
          const on = seen && node.visible
          if (mesh.getVisibleAt(node.slot) !== on) mesh.setVisibleAt(node.slot,on)
          if (on) mesh.setMatrixAt(node.slot,late ? grown.of(node,root.position) : node.matrixWorld)
        }
        entry.shown = seen
      }
      mesh.visible = any
    },
    /* Every corner of one animal as it was last drawn, three to a face. None if nobody is there. */
    measure(animal, tell) {
      const {nodes, shown} = find(animal) ?? {}
      if (!shown) return
      const {position} = mesh.geometry.attributes
      for (const {slot} of nodes) {
        if (!mesh.getVisibleAt(slot)) continue
        const {vertexStart,vertexCount} = mesh.getGeometryRangeAt(mesh.getGeometryIdAt(slot))
        mesh.getMatrixAt(slot,placed)
        for (let i = 0; i < vertexCount; i++) tell(corner.fromBufferAttribute(position,vertexStart+i).applyMatrix4(placed))
      }
    },
    get count() { return roots.length }
  }
  return api
}
