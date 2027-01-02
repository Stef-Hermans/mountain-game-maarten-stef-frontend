// Frees the geometries and materials of every mesh inside `object`.
export function disposeObject(object) {
  // Sets, because many meshes share the same geometry or material.
  const resources = new Set()
  object.traverse((child) => {
    if (child.isMesh) resources.add(child.geometry).add(child.material)
    // An InstancedMesh also holds its own list of positions on the GPU.
    if (child.isInstancedMesh) child.dispose()
  })
  resources.forEach((resource) => {
    resource.map?.dispose() // a material does not free its own texture
    resource.dispose()
  })
}
