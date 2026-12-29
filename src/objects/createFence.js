import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A wooden fence of `length` studs along the z axis, centred on its origin.
export function createFence(length) {
  const fence = new THREE.Group()
  const darkWood = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.4 })
  const wood = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.4 })

  // A post every 3 studs
  for (let z = -length / 2; z <= length / 2; z += 3) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.4, 24), darkWood)
    post.position.set(0, 1.2, z)
    fence.add(post)

    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16), darkWood)
    stud.position.set(0, 2.5, z)
    fence.add(stud)
  }

  // Two horizontal rails
  for (const y of [1.1, 1.9]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.4, length), wood)
    rail.position.y = y
    fence.add(rail)
  }

  return fence
}
