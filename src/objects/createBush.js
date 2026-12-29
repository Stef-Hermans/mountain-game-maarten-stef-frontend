import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A round bush of two stacked pieces.
export function createBush() {
  const bush = new THREE.Group()
  const dark = new THREE.MeshStandardMaterial({ color: COLORS.darkPine, roughness: 0.4 })
  const light = new THREE.MeshStandardMaterial({ color: COLORS.pine, roughness: 0.4 })

  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 1.2, 24), dark)
  bottom.position.y = 0.6
  bush.add(bottom)

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.1, 0.8, 24), light)
  top.position.y = 1.6
  bush.add(top)

  const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16), light)
  stud.position.y = 2.1
  bush.add(stud)

  return bush
}
