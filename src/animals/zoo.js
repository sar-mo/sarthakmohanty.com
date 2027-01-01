import * as THREE from 'three'
import { picture } from '../drawing/picture.js'
import { solid } from '../drawing/stencil.js'

/* How big the `late` ones are. When somebody is looking already, they grow where they are. */
const little = new THREE.Matrix4()
export const grown = {size:1, of({matrixWorld}, {x,y,z}) {
  const s = this.size
  return s === 1 ? matrixWorld : little.makeScale(s,s,s).setPosition(x*(1-s),y*(1-s),z*(1-s)).multiply(matrixWorld)
}}

/* Every corner of one piece of a batch as it was last drawn, if it was. */
const corner = new THREE.Vector3(), placed = new THREE.Matrix4()
export function corners(mesh, slot, tell) {
  if (!mesh.getVisibleAt(slot)) return
  const {position} = mesh.geometry.attributes, {vertexStart,vertexCount} = mesh.getGeometryRangeAt(mesh.getGeometryIdAt(slot))
  mesh.getMatrixAt(slot,placed)
  for (let i = 0; i < vertexCount; i++) tell(corner.fromBufferAttribute(position,vertexStart+i).applyMatrix4(placed))
}

/*
 * Every animal is made of a few small parts, and all the parts of all the
 * animals are drawn in one go. A part is an ordinary Object3D: hang it on a
 * group, move it, turn it, and it is drawn wherever it ends up.
 */
export function menagerie(scene, {
  late = false, parts = 900, vertices = 66000,
  material = new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85,...solid})
} = {}) {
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
  const shape = geometry => {
    let id = known.get(geometry)
    if (id === undefined) {
      const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone()
      if (!flat.attributes.normal) flat.computeVertexNormals()
      if (!flat.attributes.color) {
        const white = new Float32Array(flat.attributes.position.count*3).fill(1)
        flat.setAttribute('color',new THREE.Float32BufferAttribute(white,3))
      }
      for (const name of Object.keys(flat.attributes)) if (!['position','normal','color'].includes(name)) flat.deleteAttribute(name)
      id = mesh.addGeometry(flat)
      known.set(geometry,id)
    }
    return id
  }
  return {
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
    update() {
      let any = false
      for (const entry of roots) {
        const {root,nodes} = entry
        // Out of the picture is out of mind; the animal itself carries on.
        const seen = root.visible && picture.sees(root.position)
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
      for (const {slot} of nodes) corners(mesh,slot,tell)
    }
  }
}
