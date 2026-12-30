import * as THREE from 'three'
import { picture } from '../drawing/picture.js'
import { corners, grown } from './zoo.js'

/*
 * The clear part of small wings, all of them in one draw. A pane goes wherever
 * the zoo puts the joint it belongs to.
 */
export function gauze(scene, most = 40, vertices = 600) {
  const mesh = new THREE.BatchedMesh(most,vertices,0,new THREE.MeshStandardMaterial({
    side:THREE.DoubleSide, forceSinglePass:true, flatShading:true, roughness:.9, opacity:.5,
    // Three draws whatever is clear and has two sides twice, and looks both shaders up again each time.
    // These are too thin and few for that to be seen.
    // Alpha is where puddles are marked, so it is left alone.
    transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor
  }))
  mesh.sortObjects = mesh.perObjectFrustumCulled = mesh.frustumCulled = false
  mesh.receiveShadow = true
  scene.add(mesh)
  const known = new Map(), panes = [], tone = new THREE.Color()
  return {
    hang(root, joint, shape, color) {
      if (!known.has(shape)) known.set(shape,mesh.addGeometry(shape))
      const id = mesh.addInstance(known.get(shape))
      mesh.setColorAt(id,tone.set(color))
      mesh.setVisibleAt(id,false)
      panes.push({root,joint,id})
    },
    /* The corners of its wings, as `measure` in the zoo has those of the rest of it. */
    measure({at}, tell) {
      for (const {root,id} of panes) if (root.position === at) corners(mesh,id,tell)
    },
    /* After the zoo, which works out where they all are. */
    update() {
      mesh.visible = false
      for (const {root,joint,id} of panes) {
        const on = root.visible && joint.visible && picture.sees(root.position)
        if (mesh.getVisibleAt(id) !== on) mesh.setVisibleAt(id,on)
        if (!on) continue
        mesh.setMatrixAt(id,grown.of(joint,root.position))
        mesh.visible = true
      }
    }
  }
}
