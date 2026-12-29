import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// Six logs stacked with their sawn ends facing the front (+z).
export function createLogPile() {
  const pile = new THREE.Group()
  const bark = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.4 })
  const sawn = new THREE.MeshStandardMaterial({ color: COLORS.sand, roughness: 0.4 })

  // [x, y]
  const spots = [[-1.3, 0.65], [0, 0.65], [1.3, 0.65], [-0.65, 1.8], [0.65, 1.8], [0, 2.95]]
  for (const [x, y] of spots) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.4, 16), bark)
    log.rotation.x = Math.PI / 2 // a cylinder stands upright by default, so lay it down
    log.position.set(x, y, 0)
    pile.add(log)

    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 16), sawn)
    end.rotation.x = Math.PI / 2
    end.position.set(x, y, 1.21)
    pile.add(end)
  }

  return pile
}
