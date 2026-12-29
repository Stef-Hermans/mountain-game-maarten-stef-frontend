import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A path of 2x2 tiles, centred on its origin. Use even numbers for width and depth.
export function createPath(width, depth) {
  const path = new THREE.Group()
  const light = new THREE.MeshStandardMaterial({ color: COLORS.sand, roughness: 0.4 })
  const dark = new THREE.MeshStandardMaterial({ color: COLORS.darkSand, roughness: 0.4 })
  const geometry = new RoundedBoxGeometry(2, 0.4, 2, 2, 0.04) // all tiles have the same shape

  for (let x = -width / 2 + 1; x < width / 2; x += 2) {
    for (let z = -depth / 2 + 1; z < depth / 2; z += 2) {
      // Gives some tiles a darker shade
      const isDark = Math.abs(x * 7 + z * 3) % 5 === 0
      const tile = new THREE.Mesh(geometry, isDark ? dark : light)
      tile.position.set(x, 0.2, z)
      path.add(tile)
    }
  }

  return path
}
