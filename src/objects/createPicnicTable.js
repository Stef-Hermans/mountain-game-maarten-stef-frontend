import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A picnic table: smooth planks on legs with a round arch underneath.
export function createPicnicTable() {
  const table = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.4 })
  const tan = new THREE.MeshStandardMaterial({ color: COLORS.sand, roughness: 0.4 })
  const plankGeometry = new RoundedBoxGeometry(8, 0.4, 1, 2, 0.04)

  // Three planks for the table top, two for each bench. [y, z]
  const planks = [[2.6, -1], [2.6, 0], [2.6, 1], [1.4, -3.6], [1.4, -2.6], [1.4, 2.6], [1.4, 3.6]]
  for (const [y, z] of planks) {
    const plank = new THREE.Mesh(plankGeometry, wood)
    plank.position.set(0, y, z)
    table.add(plank)
  }

  for (const x of [-2.5, 2.5]) {
    // Table leg: an arch with a block on top
    const leg = createArch(4, tan)
    leg.position.x = x
    table.add(leg)

    const block = new THREE.Mesh(new RoundedBoxGeometry(1, 1.2, 2, 2, 0.04), tan)
    block.position.set(x, 1.8, 0)
    table.add(block)

    // Bench legs
    for (const z of [-3.1, 3.1]) {
      const benchLeg = createArch(2, tan)
      benchLeg.position.set(x, 0, z)
      table.add(benchLeg)
    }
  }

  return table
}

// A brick with a half circle cut out of the bottom. `length` is its size along z.
function createArch(length, material) {
  const half = length / 2
  const radius = Math.min(half - 0.4, 0.9)

  // Draw the side view in 2D...
  const shape = new THREE.Shape()
  shape.moveTo(-half, 0)
  shape.lineTo(-radius, 0)
  shape.absarc(0, 0, radius, Math.PI, 0, true) // the half circle
  shape.lineTo(half, 0)
  shape.lineTo(half, 1.2)
  shape.lineTo(-half, 1.2)

  // ...and give it a thickness of 1. Then turn it, so the thickness runs along x.
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false })
  geometry.rotateY(Math.PI / 2)
  geometry.translate(-0.5, 0, 0)

  return new THREE.Mesh(geometry, material)
}
