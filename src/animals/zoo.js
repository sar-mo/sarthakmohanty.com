import * as THREE from 'three'
import { solid } from '../drawing/stencil.js'

/*
 * Every animal is made of a few small parts, and all the parts of all the
 * animals are drawn in one go. A part is an ordinary Object3D: hang it on a
 * group, move it, turn it, and it is drawn wherever it ends up.
 */
export function menagerie(scene, {parts = 900, vertices = 40000, material = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85,...solid})} = {}) {
  const mesh = new THREE.BatchedMesh(parts,vertices,0,material)
  mesh.sortObjects = false
  mesh.perObjectFrustumCulled = false
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  const known = new Map()
  const roots = []
  const tone = new THREE.Color()
  const find = ({root:own, at}) => roots.find(({root}) => root === own || root.position === at)
    ?? roots.filter(({root,nodes}) => root.visible && nodes.length > 4 && root.position.distanceTo(at) < .3)
      .sort((a,b) => a.root.position.distanceTo(at)-b.root.position.distanceTo(at))[0]
  const api = {
    mesh,
    /* A part of an animal. Geometry may have its own vertex colours. */
    part(geometry, color = '#ffffff') {
      let id = known.get(geometry)
      if (id === undefined) {
        const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone()
        if (!flat.attributes.normal) flat.computeVertexNormals()
        if (!flat.attributes.color) flat.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(flat.attributes.position.count*3).fill(1),3))
        for (const name of Object.keys(flat.attributes)) if (!['position','normal','color'].includes(name)) flat.deleteAttribute(name)
        known.set(geometry,id = mesh.addGeometry(flat))
      }
      const node = new THREE.Object3D()
      node.slot = mesh.addInstance(id)
      mesh.setColorAt(node.slot,tone.set(color))
      mesh.setVisibleAt(node.slot,false)
      node.tint = color => mesh.setColorAt(node.slot,tone.set(color))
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
    update(focus, reach) {
      let any = false
      for (const entry of roots) {
        const {root,nodes} = entry
        // Out of the picture is out of mind; the animal itself carries on.
        const seen = root.visible && Math.abs(root.position.x-focus.x) < reach && Math.abs(root.position.z-focus.z) < reach*1.7
        any ||= seen
        if (!seen && !entry.shown) continue
        if (seen) root.updateMatrixWorld(true)
        for (const node of nodes) {
          const on = seen && node.visible
          if (mesh.getVisibleAt(node.slot) !== on) mesh.setVisibleAt(node.slot,on)
          if (on) mesh.setMatrixAt(node.slot,node.matrixWorld)
        }
        entry.shown = seen
      }
      mesh.visible = any
    },
    /* Every corner of one animal, in the world, and how it is turned. The photographer asks,
       to get all of it in the picture. Nothing if nobody is there. */
    measure(animal, into) {
      const {root,nodes} = find(animal) ?? {}
      if (!root) return null
      const {position} = mesh.geometry.attributes
      root.updateMatrixWorld(true)
      for (const node of nodes) {
        if (!node.visible) continue
        const {vertexStart,vertexCount} = mesh.getGeometryRangeAt(mesh.getGeometryIdAt(node.slot))
        for (let i = 0; i < vertexCount; i++) into.push(new THREE.Vector3().fromBufferAttribute(position,vertexStart+i).applyMatrix4(node.matrixWorld))
      }
      return root.matrixWorld
    },
    /* Has moved since the last update, and is to be drawn again before the next. Or is left
       out until then, if `seen` is false. */
    redraw(animal, seen = true) {
      const {root,nodes} = find(animal) ?? {}
      if (!root?.visible) return
      root.updateMatrixWorld(true)
      for (const node of nodes) {
        mesh.setVisibleAt(node.slot,seen && node.visible)
        mesh.setMatrixAt(node.slot,node.matrixWorld)
      }
    },
    get count() { return roots.length }
  }
  return api
}
