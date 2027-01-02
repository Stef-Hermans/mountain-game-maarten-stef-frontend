import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A spruce: taller and narrower than the pine, about 14 high.
export function createSpruce(color = COLORS.spruce) {
  const tree = new THREE.Group()
  const needles = new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
  const bark = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.5 })

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 3, 16), bark)
  trunk.position.y = 1.5
  tree.add(trunk)

  // Six cones that overlap and get narrower towards the top.
  for (let i = 0; i < 6; i++) {
    const radius = 2.4 - i * 0.32
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.25, radius, 2.4, 16), needles)
    cone.position.y = 3.4 + i * 1.7
    tree.add(cone)
  }

  const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16), needles)
  stud.position.y = 13.2
  tree.add(stud)

  return tree
}
