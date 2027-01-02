import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LEGO, ALPINE_COLORS as COLORS } from '../config/lego.js'

// A rock wall of 12 wide and 4 deep with water running down the middle. The front faces +z
// and lies at z = 0. The water does not move.
export function createWaterfall() {
  const waterfall = new THREE.Group()
  const rock = new THREE.MeshStandardMaterial({ color: COLORS.rock, roughness: 0.6 })
  const stone = new THREE.MeshStandardMaterial({ color: COLORS.stone, roughness: 0.6 })
  const water = new THREE.MeshStandardMaterial({ color: COLORS.water, roughness: 0.2 })
  const foam = new THREE.MeshStandardMaterial({ color: COLORS.snow, roughness: 0.4 })
  const brickGeometry = new RoundedBoxGeometry(2, LEGO.brickHeight, 4, 2, LEGO.edgeRadius)
  const waterGeometry = new RoundedBoxGeometry(1, LEGO.brickHeight, 0.4, 2, LEGO.edgeRadius)

  function addMesh(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    waterfall.add(mesh)
  }

  // Columns of bricks: [x, number of bricks]
  const columns = [[-5, 6], [-3, 9], [-1, 10], [1, 10], [3, 8], [5, 5]]
  for (const [x, count] of columns) {
    for (let row = 0; row < count; row++) {
      const material = (row + x) % 3 === 0 ? stone : rock
      addMesh(brickGeometry, material, x, (row + 0.5) * LEGO.brickHeight, -2)
    }
  }

  // Three streams of water, with a white piece here and there to suggest movement.
  const top = 10 * LEGO.brickHeight
  for (const x of [-1, 0, 1]) {
    for (let row = 0; row < 10; row++) {
      const isFoam = (row * 3 + x * 5 + 10) % 7 === 0
      addMesh(waterGeometry, isFoam ? foam : water, x, (row + 0.5) * LEGO.brickHeight, 0.2)
    }
  }
  addMesh(new THREE.BoxGeometry(3, 0.2, 4), water, 0, top + 0.1, -2) // the water coming over the top

  // Splashing foam at the bottom: [x, z]
  const foamGeometry = new THREE.CylinderGeometry(0.5, 0.6, 0.7, 12)
  for (const [x, z] of [[-1.5, 0.9], [-0.4, 1.2], [0.6, 0.8], [1.5, 1.1]]) {
    addMesh(foamGeometry, foam, x, 0.35, z)
  }

  return waterfall
}
