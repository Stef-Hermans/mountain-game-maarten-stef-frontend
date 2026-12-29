import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// An alpine chalet: stone below, wood above, with a balcony and a wide roof.
// It is 16 wide and 12 deep, and the front faces +z.
export function createMountainHut() {
  const hut = new THREE.Group()

  addWalls(hut)
  addDoorsAndWindows(hut)
  addBalcony(hut)
  addGables(hut)
  addRoof(hut)
  addChimney(hut)

  return hut
}

// Adds one LEGO block to a group. y is the height of its BOTTOM, which makes stacking easy.
function addBlock(group, width, height, depth, color, x, y, z) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 2, 0.04)
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
  const block = new THREE.Mesh(geometry, material)
  block.position.set(x, y + height / 2, z)
  group.add(block)
  return block
}

// Eight rows of bricks of 2 studs long: four rows of stone, then four rows of wood.
function addWalls(hut) {
  for (let row = 0; row < 8; row++) {
    const colors = row < 4 ? [COLORS.lightRock, COLORS.stone] : [COLORS.wood, COLORS.darkWood]
    const y = row * 1.2

    // Front and back wall
    for (let i = 0; i < 8; i++) {
      const color = colors[(i + row) % 2]
      addBlock(hut, 2, 1.2, 1, color, -7 + i * 2, y, 5.5)
      addBlock(hut, 2, 1.2, 1, color, -7 + i * 2, y, -5.5)
    }

    // Left and right wall
    for (let i = 0; i < 5; i++) {
      const color = colors[(i + row) % 2]
      addBlock(hut, 1, 1.2, 2, color, -7.5, y, -4 + i * 2)
      addBlock(hut, 1, 1.2, 2, color, 7.5, y, -4 + i * 2)
    }
  }
}

function addDoorsAndWindows(hut) {
  // Front doors: ground floor and balcony
  addBlock(hut, 3, 3.6, 0.4, COLORS.darkWood, 0.5, 0, 6)
  addBlock(hut, 2, 3.6, 0.4, COLORS.darkWood, 0, 4.8, 6)
  addBlock(hut, 0.3, 0.3, 0.3, COLORS.yellow, 1.4, 1.8, 6.35) // door knob

  // Front windows; only the upper floor has shutters
  for (const x of [-5, 5]) addWindow(hut, x, 1.2, 6, false)
  for (const x of [-4, 4]) addWindow(hut, x, 6, 6, true)

  // Side windows: the same window in a group that is turned a quarter
  for (const angle of [Math.PI / 2, -Math.PI / 2]) {
    const side = new THREE.Group()
    side.rotation.y = angle
    addWindow(side, 0, 1.2, 8, true)
    addWindow(side, 0, 6, 8, true)
    hut.add(side)
  }
}

// A window with a wooden cross and sill.
function addWindow(group, x, y, z, shutters) {
  addBlock(group, 2, 2.4, 0.4, COLORS.windowGlass, x, y, z)
  addBlock(group, 0.2, 2.4, 0.2, COLORS.wood, x, y, z + 0.25)
  addBlock(group, 2, 0.2, 0.2, COLORS.wood, x, y + 1.2, z + 0.25)
  addBlock(group, 2.6, 0.3, 0.6, COLORS.wood, x, y - 0.3, z + 0.3)

  if (shutters) {
    addBlock(group, 1, 2.4, 0.25, COLORS.pine, x - 1.55, y, z + 0.2)
    addBlock(group, 1, 2.4, 0.25, COLORS.pine, x + 1.55, y, z + 0.2)
  }
}

function addBalcony(hut) {
  // Floor
  addBlock(hut, 17, 0.5, 3.5, COLORS.wood, 0, 4.8, 7.25)

  // Posts that carry the balcony
  for (const x of [-8, -2.5, 3.5, 8]) addBlock(hut, 0.7, 4.8, 0.7, COLORS.darkWood, x, 0, 8.5)

  // Railing along the front
  for (let x = -8.25; x <= 8.25; x += 1.5) addBlock(hut, 0.4, 1.6, 0.4, COLORS.wood, x, 5.3, 8.75)
  addBlock(hut, 17, 0.4, 0.6, COLORS.darkWood, 0, 6.9, 8.75)

  // Railing on both sides
  for (const x of [-8.25, 8.25]) {
    addBlock(hut, 0.4, 1.6, 0.4, COLORS.wood, x, 5.3, 7)
    addBlock(hut, 0.6, 0.4, 3.5, COLORS.darkWood, x, 6.9, 7.25)
  }

  // Flower boxes with red flowers
  for (const x of [-5.5, 0, 5.5]) {
    addBlock(hut, 3, 0.6, 0.8, COLORS.darkWood, x, 7.3, 8.75)
    for (const offset of [-1, 0, 1]) addBlock(hut, 0.6, 0.5, 0.6, COLORS.red, x + offset, 7.9, 8.75)
  }
}

// The triangular walls under the roof, at the front and the back.
function addGables(hut) {
  const triangle = new THREE.Shape()
  triangle.moveTo(-8, 0)
  triangle.lineTo(8, 0)
  triangle.lineTo(0, 4.8)
  const geometry = new THREE.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false })
  const material = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.4 })

  for (const z of [5, -6]) {
    const gable = new THREE.Mesh(geometry, material)
    gable.position.set(0, 9.6, z)
    hut.add(gable)
  }

  // Beams across the front, shorter towards the top
  addBlock(hut, 14.6, 0.4, 1.3, COLORS.darkWood, 0, 9.6, 5.5)
  addBlock(hut, 9.6, 0.4, 1.3, COLORS.darkWood, 0, 11.1, 5.5)
  addBlock(hut, 4.6, 0.4, 1.3, COLORS.darkWood, 0, 12.6, 5.5)
  addWindow(hut, 0, 10.4, 6.1, false)
}

// Two sloping sides made of overlapping tiles. The ridge runs from front to back.
function addRoof(hut) {
  const slope = 0.54 // tilt of the roof in radians, about 31 degrees

  // Five rows per side: [distance from the middle, height]
  const rows = [[9.45, 8.8], [7.35, 10.06], [5.25, 11.32], [3.15, 12.58], [1.05, 13.84]]

  rows.forEach(([distance, height], row) => {
    for (let piece = 0; piece < 6; piece++) {
      const color = (row + piece) % 3 === 0 ? COLORS.roofLight : COLORS.roofWood
      const z = -5.75 + piece * 2.5

      const left = addBlock(hut, 2.75, 0.5, 2.5, color, -distance, height, z)
      left.rotation.z = slope

      const right = addBlock(hut, 2.75, 0.5, 2.5, color, distance, height, z)
      right.rotation.z = -slope
    }
  })

  // The ridge on top
  addBlock(hut, 1.2, 0.6, 15.2, COLORS.darkWood, 0, 14.5, 0.5)
}

function addChimney(hut) {
  for (let i = 0; i < 7; i++) {
    const color = i % 2 === 0 ? COLORS.lightRock : COLORS.stone
    addBlock(hut, 2, 1.2, 2, color, -4, 9.6 + i * 1.2, -2)
  }
  addBlock(hut, 2.6, 0.4, 2.6, COLORS.rock, -4, 18, -2)
}
