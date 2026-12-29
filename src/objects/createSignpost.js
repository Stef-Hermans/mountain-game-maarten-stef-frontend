import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'
import { createCanvasTexture } from '../utils/createCanvasTexture.js'

// A wooden signpost with two signs. `signs` is a list like [{ icon: 'mountain', direction: 1 }],
// where direction 1 points right and -1 points left. Icons: mountain, hut, lake, flag.
export function createSignpost(signs) {
  const signpost = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.4 })
  const height = signs.length * 2 + 2

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, height, 24), wood)
  post.position.y = height / 2
  signpost.add(post)

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 24), wood)
  cap.position.y = height + 0.25
  signpost.add(cap)

  signs.forEach(({ icon, direction }, index) => {
    const y = height - 1.2 - index * 2

    // Board with the icon
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.4), wood)
    board.position.set(-0.8 * direction, y, 0.5)
    signpost.add(board)

    // Board with the pointed end: a 2D outline with thickness
    const shape = new THREE.Shape()
    shape.moveTo(0.65 * direction, -0.9)
    shape.lineTo(1.9 * direction, -0.9)
    shape.lineTo(2.8 * direction, 0)
    shape.lineTo(1.9 * direction, 0.9)
    shape.lineTo(0.65 * direction, 0.9)
    const tip = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false }), wood)
    tip.position.set(0, y, 0.3)
    signpost.add(tip)

    const picture = createPicture((context) => ICONS[icon](context))
    picture.position.set(-0.8 * direction, y, 0.72) // just in front of the board
    signpost.add(picture)

    const arrow = createPicture((context) => drawArrow(context, direction))
    arrow.position.set(1.55 * direction, y, 0.72)
    signpost.add(arrow)
  })

  return signpost
}

// A flat square with a white drawing on it; the rest is see-through.
function createPicture(draw) {
  const texture = createCanvasTexture(128, 128, (context) => {
    context.fillStyle = '#f4f4f4'
    context.strokeStyle = '#f4f4f4'
    context.lineWidth = 12
    draw(context)
  })
  const material = new THREE.MeshStandardMaterial({ map: texture, transparent: true })
  return new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), material)
}

// The drawings use a 128 x 128 canvas, where y = 0 is the top.
function fillPolygon(context, points) {
  context.beginPath()
  points.forEach(([x, y]) => context.lineTo(x, y))
  context.fill()
}

const ICONS = {
  mountain(context) {
    fillPolygon(context, [[2, 104], [46, 28], [66, 62], [84, 42], [126, 104]])
  },
  hut(context) {
    fillPolygon(context, [[8, 62], [64, 18], [120, 62]])
    context.fillRect(24, 62, 80, 46)
    context.clearRect(54, 76, 20, 32) // door
  },
  lake(context) {
    // Three waves
    for (const y of [42, 68, 94]) {
      context.beginPath()
      context.moveTo(12, y)
      context.bezierCurveTo(38, y - 20, 52, y + 20, 68, y)
      context.bezierCurveTo(86, y - 20, 100, y + 20, 118, y)
      context.stroke()
    }
  },
  flag(context) {
    context.fillRect(30, 16, 10, 96)
    fillPolygon(context, [[40, 18], [108, 40], [40, 64]])
  }
}

function drawArrow(context, direction) {
  // Mirror the drawing for an arrow that points left.
  if (direction === -1) {
    context.translate(128, 0)
    context.scale(-1, 1)
  }
  fillPolygon(context, [[18, 52], [66, 52], [66, 30], [112, 64], [66, 98], [66, 76], [18, 76]])
}
