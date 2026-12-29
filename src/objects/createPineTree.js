import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A pine tree: a round trunk with four cones that get smaller towards the top.
export function createPineTree(color = COLORS.pine) {
  const tree = new THREE.Group()
  const leaves = new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
  const bark = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.4 })

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2, 24), bark)
  trunk.position.y = 1 // half the height, so it stands on the ground
  tree.add(trunk)

  // [bottom radius, top radius, height above the ground]
  const tiers = [[3, 1.2, 1.8], [2.5, 0.9, 3.6], [2, 0.6, 5.4], [1.5, 0.3, 7.2]]
  for (const [bottom, top, y] of tiers) {
    // A thin round plate as the edge, with a cone on top of it
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(bottom, bottom, 0.4, 24), leaves)
    edge.position.y = y + 0.2
    tree.add(edge)

    const cone = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom - 0.3, 1.6, 24), leaves)
    cone.position.y = y + 1.2
    tree.add(cone)
  }

  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 16), leaves)
  tip.position.y = 9.5
  tree.add(tip)

  return tree
}
