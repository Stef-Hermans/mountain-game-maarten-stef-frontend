import * as THREE from 'three'

// Draws many copies of `template` (a group of meshes). Each mesh in it becomes one InstancedMesh,
// so hundreds of trees cost only a few draw calls. `placements` are matrices, one per copy.
export function createInstances(template, placements) {
  const group = new THREE.Group()
  const matrix = new THREE.Matrix4()
  template.updateMatrixWorld(true)

  template.traverse((child) => {
    if (!child.isMesh) return
    const instances = new THREE.InstancedMesh(child.geometry, child.material, placements.length)
    // First the place of the mesh inside the template, then the place of the copy in the world.
    placements.forEach((placement, i) => instances.setMatrixAt(i, matrix.multiplyMatrices(placement, child.matrixWorld)))
    group.add(instances)
  })

  return group
}
