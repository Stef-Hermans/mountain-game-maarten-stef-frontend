import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A ring of stones with three flames.
export function createCampfire() {
  const fire = new THREE.Group()
  const stone = new THREE.MeshStandardMaterial({ color: COLORS.rock, roughness: 0.4 })
  const orange = new THREE.MeshStandardMaterial({ color: COLORS.fire, roughness: 0.4 })
  const yellow = new THREE.MeshStandardMaterial({ color: COLORS.yellow, roughness: 0.4 })

  // Eight stones in a circle
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 16), stone)
    rock.position.set(Math.cos(angle) * 1.3, 0.25, Math.sin(angle) * 1.3)
    fire.add(rock)
  }

  // Flames are cones: [x, z, radius, height, material]
  const flames = [[0, 0, 0.6, 2, orange], [0.45, 0.3, 0.36, 1.2, orange], [-0.4, -0.2, 0.42, 1.4, orange], [0.1, 0.45, 0.35, 1.2, yellow]]
  for (const [x, z, radius, height, material] of flames) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 16), material)
    flame.position.set(x, 0.2 + height / 2, z)
    fire.add(flame)
  }

  return fire
}
