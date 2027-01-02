import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LEGO, ALPINE_COLORS } from '../config/lego.js'

// Builds a LEGO platform of `width` x `depth` studs: a grey foundation with a baseplate (`color`) on top.
// The origin is the centre of the top surface, so `object.position.y` is the height players stand on.
export function createStartPlatform({ width = 72, depth = 56, color = ALPINE_COLORS.grass } = {}) {
  const object = new THREE.Group()

  // A low roughness gives the slight shine of ABS plastic.
  const rockMaterial = new THREE.MeshStandardMaterial({ color: ALPINE_COLORS.rock, roughness: 0.4 })
  const grassMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.4 })

  // Foundation: as high as two bricks. No studs, because something is always built on top of it.
  const foundationHeight = 2 * LEGO.brickHeight
  const foundationGeometry = new RoundedBoxGeometry(width, foundationHeight, depth, 2, LEGO.edgeRadius)
  const foundation = new THREE.Mesh(foundationGeometry, rockMaterial)
  // A mesh is positioned by its centre, so move it down by half its height.
  foundation.position.y = -LEGO.plateHeight - foundationHeight / 2
  object.add(foundation)

  const plateGeometry = new RoundedBoxGeometry(width, LEGO.plateHeight, depth, 2, LEGO.edgeRadius)
  const plate = new THREE.Mesh(plateGeometry, grassMaterial)
  plate.position.y = -LEGO.plateHeight / 2
  object.add(plate)

  // InstancedMesh draws many copies of one geometry in a single draw call, much cheaper than a mesh per stud.
  const studGeometry = new THREE.CylinderGeometry(LEGO.studRadius, LEGO.studRadius, LEGO.studHeight, 16)
  const studs = new THREE.InstancedMesh(studGeometry, grassMaterial, width * depth)
  const matrix = new THREE.Matrix4() // describes where one copy goes
  for (let x = 0; x < width; x++) {
    for (let z = 0; z < depth; z++) {
      matrix.setPosition(x + 0.5 - width / 2, LEGO.studHeight / 2, z + 0.5 - depth / 2)
      studs.setMatrixAt(x * depth + z, matrix)
    }
  }
  object.add(studs)

  function dispose() {
    foundationGeometry.dispose()
    plateGeometry.dispose()
    studGeometry.dispose()
    studs.dispose()
    rockMaterial.dispose()
    grassMaterial.dispose()
  }

  return { object, dispose }
}
