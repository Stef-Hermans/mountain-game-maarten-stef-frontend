import * as THREE from 'three'
import { ALPINE_COLORS as COLORS, LEGO } from '../config/lego.js'
import terraces from '../config/terraces.js'
import level1 from '../config/levels/level1.js'
import level2 from '../levels/level2/config.js'
import { createOpenSpruce } from '../objects/createOpenSpruce.js'
import { createMossyRock } from '../objects/createMossyRock.js'
import { createFlowers } from '../objects/createFlowers.js'
import { createBush } from '../objects/createBush.js'
import { createLogPile } from '../objects/createLogPile.js'
import { createFence } from '../objects/createFence.js'
import { createInstances } from '../utils/createInstances.js'
import { random, noise } from '../utils/noise.js'

const BASE_Y = -2.8
const FOREST_GREEN = 0x2f5b2a
const ROCK = [COLORS.rock, COLORS.rock, COLORS.stone, 0x5d5f5a]

// Bright grass low down, dark forest floor higher up, like the rest of the mountain.
const grassColor = (top) => (top < 7 ? COLORS.grass : FOREST_GREEN)

// The platforms that stand on the terraces. No plants may poke through them.
const PLATFORMS = [level1.restPlatform, level2.platform]
const onPlatform = (px, pz) => PLATFORMS.some(({ width, depth, position: [x, , z] }) =>
  Math.abs(px - x) < width / 2 + 2 && Math.abs(pz - z) < depth / 2 + 2)

const topColor = ({ top, water }) => (water ? COLORS.water : grassColor(top))

// The radius factor of a terrace in a direction: noise makes the outline irregular.
// `pattern` picks which irregularity; `square` terraces vary less, so their corners stay filled.
function wobble(pattern, angle, square) {
  const value = noise(Math.cos(angle) * 2.5 + pattern * 9, Math.sin(angle) * 2.5)
  return square ? 1 + value * 0.14 : 0.82 + value * 0.36
}

// The distance from the centre, in units of the radius. A circle uses squares (Pythagoras);
// fourth powers push the outline out towards the corners of a rectangle.
function reach(dx, dz, square) {
  const power = square ? 4 : 2
  return (Math.abs(dx) ** power + Math.abs(dz) ** power) ** (1 / power)
}

// A point in a direction from the centre of a terrace, on (scale 1) or inside its outline.
function outlinePoint({ x, z, rx, rz, square }, pattern, angle, scale) {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const factor = (wobble(pattern, angle, square) * scale) / reach(cos, sin, square)
  return [x + cos * rx * factor, z + sin * rz * factor]
}

// The outline of a terrace as a flat shape.
function outline(pattern, scale, index = pattern) {
  const points = []
  for (let i = 0; i < 56; i++) {
    const [x, z] = outlinePoint(terraces[index], pattern, (i / 56) * Math.PI * 2, scale)
    // A shape is drawn in x/y; after turning it flat, y becomes -z.
    points.push(new THREE.Vector2(x, -z))
  }
  return new THREE.Shape(points)
}

// A point on (scale 1) or inside (scale < 1) the outline of a terrace.
const rim = (index, angle, scale = 1) => outlinePoint(terraces[index], index, angle, scale)

// The highest terrace at a spot, or null when there is none.
function terraceAt(px, pz) {
  let highest = null
  terraces.forEach((terrace, index) => {
    const { x, z, rx, rz, top, square } = terrace
    // Scale to radius 1, then compare with the outline in that direction.
    const dx = (px - x) / rx
    const dz = (pz - z) / rz
    if (reach(dx, dz, square) <= wobble(index, Math.atan2(dz, dx), square) && !(highest?.top > top)) highest = terrace
  })
  return highest
}

const topAt = (x, z) => terraceAt(x, z)?.top ?? -Infinity

// The mountain side, built as rounded terraces of stacked plates with rock walls.
// `samples` are points along the trail; plants keep away from them.
export function createTerraces(samples) {
  const group = new THREE.Group()
  const rocks = []

  const distanceToTrail = (x, z) => Math.min(...samples.map((s) => Math.hypot(x - s.x, z - s.z)))
  const pick = (colors, value) => colors[Math.floor(value * colors.length)]

  terraces.forEach((terrace, index) => {
    const { rx, rz, top } = terrace
    // The body is the outline pulled in a little. On top of it lie two thin plates with their own
    // irregular outlines; the lower one sticks out further, which gives a layered edge.
    const layers = [
      [outline(index, 0.9), BASE_Y, top - 0.4 - BASE_Y, ROCK[3]],
      [outline(index + 60, 1.06, index), top - 0.9, 0.4, topColor(terrace)],
      [outline(index, 1), top - 0.4, 0.4, topColor(terrace)]
    ]
    for (const [shape, bottom, height, color] of layers) {
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
      geometry.rotateX(-Math.PI / 2)
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.6 }))
      mesh.position.y = bottom
      group.add(mesh)
    }

    const circumference = Math.PI * (rx + rz)

    // Rock wall: angular pieces of different width and depth around the edge.
    for (let i = 0; i < circumference / 1.9; i++) {
      const angle = (i / (circumference / 1.9)) * Math.PI * 2
      const [px, pz] = rim(index, angle, 0.86 + random(index, i, 3) * 0.09)
      // Each rock ends at its own height inside the lower plate: two surfaces at exactly
      // the same height would flicker.
      const wallTop = top - 0.6 - random(index, i, 20) * 0.25
      // Tall walls get more pieces on top of each other.
      const pieces = Math.max(2, Math.ceil((wallTop - BASE_Y) / 9))
      let bottom = BASE_Y
      for (let piece = 1; piece <= pieces; piece++) {
        const jitter = piece < pieces ? (random(index, i, 30 + piece) - 0.5) * 4 : 0
        const upper = BASE_Y + ((wallTop - BASE_Y) * piece) / pieces + jitter
        const seed = piece * 3 + 2
        if (upper - bottom > 0.3) {
          rocks.push({
            x: px, y: bottom, z: pz,
            sx: 1.1 + random(index, i, seed) * 0.9, sy: upper - bottom, sz: 1.1 + random(index, i, seed + 1) * 0.9,
            turn: random(index, i, seed + 2) * Math.PI, color: pick(ROCK, random(index, i, seed))
          })
          bottom = upper
        }
      }
    }
  })

  const studs = createStuds()

  group.add(
    createPieces(new THREE.CylinderGeometry(0.8, 1.05, 1, 5), rocks, true),
    createPieces(new THREE.CylinderGeometry(LEGO.studRadius, LEGO.studRadius, LEGO.studHeight, 8), studs),
    createPlants(distanceToTrail)
  )
  return group
}

// LEGO studs on top of the terraces, one per square of the baseplate.
function createStuds() {
  const studs = []
  const edges = (centre, radius) => terraces.map((t) => t[centre] + radius * 1.2 * t['r' + centre])
  const minX = Math.floor(Math.min(...edges('x', -1)))
  const maxX = Math.ceil(Math.max(...edges('x', 1)))
  const minZ = Math.floor(Math.min(...edges('z', -1)))
  const maxZ = Math.ceil(Math.max(...edges('z', 1)))

  for (let x = minX + 0.5; x < maxX; x++) {
    for (let z = minZ + 0.5; z < maxZ; z++) {
      const terrace = terraceAt(x, z)
      if (terrace) studs.push({ x, y: terrace.top, z, sx: 1, sy: 1, sz: 1, color: topColor(terrace) })
    }
  }

  return studs
}

// Plants along the edges; the middle around the trail stays open.
function createPlants(distanceToTrail) {
  const kinds = {
    spruce: [createOpenSpruce(), []],
    darkSpruce: [createOpenSpruce(COLORS.darkPine), []],
    rock: [createMossyRock(2.4, 1.4, 2), []],
    bush: [createBush(), []],
    flowers: [createFlowers(), []]
  }

  function place(kind, x, z, size, turn) {
    const terrace = terraceAt(x, z)
    if (!terrace || terrace.water || onPlatform(x, z)) return
    const y = terrace.top
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn)
    kinds[kind][1].push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(size, size, size)))
  }

  terraces.forEach((terrace, index) => {
    if (terrace.ledge || terrace.water) return
    for (let i = 0; i < 34; i++) {
      const chance = random(index, i, 11)
      const [x, z] = rim(index, random(index, i, 12) * Math.PI * 2, 0.62 + random(index, i, 13) * 0.28)
      // Keep the trail clear, and stay off the start platform.
      if (distanceToTrail(x, z) < 3.5 || (z > -28.5 && x < 36.5)) continue
      const kind = chance < 0.1 ? 'rock' : chance < 0.22 ? 'bush' : chance < 0.32 ? 'flowers' : null
      if (kind) place(kind, x, z, 0.6 + random(index, i, 14) * 0.5, chance * 20)
    }
  })

  // Trees in small groups: [x, z, size]
  const trees = [[-9, -46, 0.9], [13, -41, 0.65], [-14, -55, 1], [-7, -58, 0.8], [2, -66, 1], [10, -58, 0.9],
    [21, -57, 0.7], [31, -51, 0.8], [36, -64, 1.1], [45, -60, 0.9], [33, -60, 0.75], [39, -29, 0.55]]
  trees.forEach(([x, z, size], i) => place(i % 3 ? 'spruce' : 'darkSpruce', x, z, size, i))

  // Past the bridge the trees are spread over every terrace, away from the route.
  terraces.forEach((terrace, index) => {
    if (terrace.ledge || terrace.water || terrace.x < 55) return
    for (let i = 0; i < 9; i++) {
      const [x, z] = rim(index, random(index, i, 15) * Math.PI * 2, 0.25 + random(index, i, 16) * 0.6)
      if (distanceToTrail(x, z) < 6) continue
      place(i % 3 ? 'spruce' : 'darkSpruce', x, z, 0.6 + random(index, i, 17) * 0.5, i)
    }
  })

  // A tree in each corner of the rest platform
  const [restX, restY, restZ] = level1.restPlatform.position
  for (const [dx, dz, size] of [[-5, -3.5, 0.6], [-5.5, 3.5, 0.5], [5.5, 3, 0.65], [5.5, -3.5, 0.5]]) {
    const matrix = new THREE.Matrix4().makeScale(size, size, size).setPosition(restX + dx, restY, restZ + dz)
    kinds.spruce[1].push(matrix)
  }

  const plants = new THREE.Group()
  for (const [template, placements] of Object.values(kinds)) plants.add(createInstances(template, placements))

  const logs = createLogPile()
  logs.position.set(-8, topAt(-8, -39), -39)
  logs.rotation.y = 1.1
  const fence = createFence(9)
  fence.position.set(15, topAt(15, -34), -34)
  fence.rotation.y = 1.35
  plants.add(logs, fence)

  return plants
}

// Many copies of one shape, each with its own place, size, turn and colour.
function createPieces(geometry, pieces, flatShading = false) {
  geometry.translate(0, geometry.parameters.height / 2, 0) // place pieces by their bottom
  // Flat shading keeps every face of the rocks visible, which makes them look angular.
  const material = new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading })
  const mesh = new THREE.InstancedMesh(geometry, material, pieces.length)
  const matrix = new THREE.Matrix4()
  const color = new THREE.Color()
  const up = new THREE.Vector3(0, 1, 0)
  pieces.forEach(({ x, y, z, sx, sy, sz, turn = 0, color: hex }, i) => {
    matrix.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(up, turn), new THREE.Vector3(sx, sy, sz))
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color.setHex(hex))
  })
  return mesh
}
