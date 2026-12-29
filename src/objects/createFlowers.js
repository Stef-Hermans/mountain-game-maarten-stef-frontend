import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// Four flowers, each a thin stem with a round head.
export function createFlowers() {
  const flowers = new THREE.Group()
  const stemMaterial = new THREE.MeshStandardMaterial({ color: COLORS.pine, roughness: 0.4 })

  // [x, z, colour]
  const spots = [[0, 0, COLORS.yellow], [1.4, 0.8, COLORS.snow], [-0.6, 1.6, COLORS.pink], [1, -1.3, COLORS.red]]
  for (const [x, z, color] of spots) {
    const petals = new THREE.MeshStandardMaterial({ color, roughness: 0.4 })

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.7, 8), stemMaterial)
    stem.position.set(x, 0.35, z)
    flowers.add(stem)

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 24), petals)
    head.position.set(x, 0.85, z)
    flowers.add(head)

    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16), petals)
    stud.position.set(x, 1.1, z)
    flowers.add(stud)
  }

  return flowers
}
