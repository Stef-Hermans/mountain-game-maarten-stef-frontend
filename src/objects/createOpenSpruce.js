import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// An open spruce: a visible trunk with separate branches in layers, about 13 high.
export function createOpenSpruce(color = COLORS.pine) {
  const tree = new THREE.Group()
  const leaves = new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
  const bark = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.6 })

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.65, 12, 10), bark)
  trunk.position.y = 6
  tree.add(trunk)

  // One branch: a flat pointed leaf with two studs, starting at the trunk and pointing along +x.
  const leafGeometry = new THREE.CylinderGeometry(1, 1, 0.3, 6)
  leafGeometry.scale(1, 1, 0.38)
  leafGeometry.translate(1, 0, 0)
  const studGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.2, 8)

  for (let layer = 0; layer < 7; layer++) {
    const size = 1.9 - layer * 0.2
    for (let i = 0; i < 6; i++) {
      const branch = new THREE.Group()
      branch.position.y = 3.6 + layer * 1.35 + (i % 2) * 0.35
      // Each layer is turned a bit, so the branches don't line up.
      branch.rotation.y = (i / 6) * Math.PI * 2 + layer * 0.5

      const leaf = new THREE.Mesh(leafGeometry, leaves)
      leaf.scale.setScalar(size)
      leaf.rotation.z = -0.22 // tips hang down a little
      branch.add(leaf)

      for (const distance of [0.8, 1.45]) {
        const stud = new THREE.Mesh(studGeometry, leaves)
        stud.position.set(distance * size, 0.2 - distance * size * 0.22, 0)
        branch.add(stud)
      }
      tree.add(branch)
    }
  }

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.6, 6), leaves)
  tip.position.y = 12.6
  tree.add(tip)

  return tree
}
