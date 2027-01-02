import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LEGO, ALPINE_COLORS as COLORS } from '../config/lego.js'
import { createCanvasTexture } from '../utils/createCanvasTexture.js'

// A milestone that marks a level: a stone base, two posts and a board with the level number.
// The front faces +z.
export function createMilestoneSign(level, name) {
  const sign = new THREE.Group()
  const stone = new THREE.MeshStandardMaterial({ color: COLORS.lightRock, roughness: 0.5 })
  const darkWood = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.5 })

  function add(material, width, height, depth, x, y, z) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 2, LEGO.edgeRadius), material)
    mesh.position.set(x, y, z)
    sign.add(mesh)
  }

  add(stone, 6, 0.8, 2, 0, 0.4, 0)
  for (const x of [-2.4, 2.4]) add(darkWood, 0.5, 4, 0.5, x, 2.8, 0)
  add(darkWood, 5.8, 3.4, 0.4, 0, 3.8, 0)

  // Studs along the top of the board
  const studGeometry = new THREE.CylinderGeometry(LEGO.studRadius, LEGO.studRadius, LEGO.studHeight, 16)
  for (let x = -2.5; x <= 2.5; x++) {
    const stud = new THREE.Mesh(studGeometry, darkWood)
    stud.position.set(x, 5.5 + LEGO.studHeight / 2, 0)
    sign.add(stud)
  }

  // The sheet fits between the two posts. The text is drawn on a canvas, so no image file is needed.
  const texture = createCanvasTexture(512, 288, (context) => {
    context.fillStyle = '#f4f4f4'
    context.fillRect(0, 0, 512, 288)
    context.fillStyle = '#184632'
    context.textAlign = 'center'
    context.font = 'bold 130px sans-serif'
    context.fillText(`LEVEL ${level}`, 256, 155)
    context.font = '56px sans-serif'
    context.fillText(name, 256, 240)
  })
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.36), new THREE.MeshStandardMaterial({ map: texture }))
  sheet.position.set(0, 3.8, 0.22) // just in front of the board
  sign.add(sheet)

  return sign
}
