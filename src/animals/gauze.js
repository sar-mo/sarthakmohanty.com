import * as THREE from 'three'

/*
 * The clear part of small wings, all of them in one draw. A pane is hung on somebody's
 * wing joint after the rest of them is in the zoo, which moves it along with them.
 */
export function gauze(scene, most = 40, vertices = 600) {
  const mesh = new THREE.BatchedMesh(most,vertices,0,new THREE.MeshStandardMaterial({
    side:THREE.DoubleSide, flatShading:true, roughness:.9, opacity:.5,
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
      const pane = new THREE.Object3D(), id = mesh.addInstance(known.get(shape))
      mesh.setColorAt(id,tone.set(color))
      mesh.setVisibleAt(id,false)
      joint.add(pane)
      panes.push({root,joint,pane,id})
    },
    /* After the zoo, which works out where they all are. */
    update(focus, reach) {
      mesh.visible = false
      for (const {root,joint,pane,id} of panes) {
        const on = root.visible && joint.visible && Math.abs(root.position.x-focus.x) < reach && Math.abs(root.position.z-focus.z) < reach*1.7
        if (mesh.getVisibleAt(id) !== on) mesh.setVisibleAt(id,on)
        if (!on) continue
        mesh.setMatrixAt(id,pane.matrixWorld)
        mesh.visible = true
      }
    }
  }
}
