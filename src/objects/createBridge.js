import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A wooden footbridge along the z axis. `height` is the top of the deck.
export function createBridge(length, width, height) {
  const bridge = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.5 })
  const darkWood = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.5 })

  function addBox(material, sizeX, sizeY, sizeZ, x, y, z) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(sizeX, sizeY, sizeZ), material)
    box.position.set(x, y, z)
    bridge.add(box)
  }

  // Planks with small gaps between them
  const planks = Math.round(length)
  const step = length / planks
  for (let i = 0; i < planks; i++) {
    addBox(wood, width, 0.3, step - 0.1, 0, height - 0.15, -length / 2 + step * (i + 0.5))
  }

  for (const x of [-width / 2, width / 2]) {
    addBox(darkWood, 0.3, 0.4, length, x, height - 0.4, 0) // beam under the deck
    addBox(darkWood, 0.25, 0.25, length, x, height + 1.4, 0) // handrail
    // Posts from the ground up to the handrail
    for (const z of [-length / 2 + 0.2, 0, length / 2 - 0.2]) {
      addBox(darkWood, 0.35, height + 1.4, 0.35, x, (height + 1.4) / 2, z)
    }
  }

  return bridge
}
