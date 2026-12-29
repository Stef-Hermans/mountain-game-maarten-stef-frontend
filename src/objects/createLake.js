import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// An oval lake: a blue plate with studs, with a rim of round rocks.
export function createLake(radiusX, radiusZ) {
  const lake = new THREE.Group()
  const water = new THREE.MeshStandardMaterial({ color: COLORS.water, roughness: 0.4 })
  const stone = new THREE.MeshStandardMaterial({ color: COLORS.lightRock, roughness: 0.4 })
  const studGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16)

  // A round disc with radius 1, stretched into an oval.
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.3, 64), water)
  plate.scale.set(radiusX, 1, radiusZ)
  plate.position.y = 0.15
  lake.add(plate)

  // True when a point falls inside the oval.
  const isWater = (x, z) => (x / radiusX) ** 2 + (z / radiusZ) ** 2 <= 1

  // Walk over a grid: a stud inside the oval, a rock just outside it.
  for (let x = -radiusX - 0.5; x <= radiusX + 0.5; x++) {
    for (let z = -radiusZ - 0.5; z <= radiusZ + 0.5; z++) {
      if (isWater(x, z)) {
        const stud = new THREE.Mesh(studGeometry, water)
        stud.position.set(x, 0.41, z)
        lake.add(stud)
      } else if (isWater(x - 1, z) || isWater(x + 1, z) || isWater(x, z - 1) || isWater(x, z + 1)) {
        // Different heights make the rim look less regular.
        const height = 0.5 + (Math.abs(x * 3 + z * 5) % 3) * 0.25
        const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, height, 24), stone)
        rock.position.set(x, height / 2, z)
        lake.add(rock)

        const stud = new THREE.Mesh(studGeometry, stone)
        stud.position.set(x, height + 0.11, z)
        lake.add(stud)
      }
    }
  }

  return lake
}
