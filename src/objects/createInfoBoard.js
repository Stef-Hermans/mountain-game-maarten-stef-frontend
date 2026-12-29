import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A large information board with an empty white sheet and a small roof. The front faces +z.
export function createInfoBoard() {
  const board = new THREE.Group()
  const darkWood = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.4 })
  const wood = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.4 })
  const red = new THREE.MeshStandardMaterial({ color: COLORS.roof, roughness: 0.4 })

  for (const x of [-3.5, 3.5]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7, 0.8), darkWood)
    post.position.set(x, 3.5, 0)
    board.add(post)
  }

  const panel = new THREE.Mesh(new THREE.BoxGeometry(7, 4.6, 0.4), wood)
  panel.position.y = 3.7
  board.add(panel)

  // Two tilted planks form the roof
  for (const side of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 1.8), red)
    roof.position.set(0, 7.1, side * 0.7)
    roof.rotation.x = side * 0.5
    board.add(roof)
  }

  // Empty for now; the map can be added later.
  const white = new THREE.MeshStandardMaterial({ color: COLORS.snow, roughness: 0.4 })
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4), white)
  sheet.position.set(0, 3.7, 0.22) // just in front of the panel
  board.add(sheet)

  return board
}
