import * as THREE from 'three'
import { ALPINE_COLORS as COLORS, LEGO } from '../config/lego.js'
import level1 from '../config/levels/level1.js'
import level2 from '../levels/level2/config.js'
import trail from '../config/trail.js'
import { createBridge } from '../objects/createBridge.js'
import { createPath } from '../objects/createPath.js'
import { disposeObject } from '../utils/disposeObject.js'
import { random, noise } from '../utils/noise.js'
import { createVegetation } from './createVegetation.js'

const CELL = 2 // the terrain is built from columns of 2 x 2 studs
const BASE_Y = -2.8 // the underside of the start platform
const STEEPNESS = 1.25 // how fast the mountain drops away from the trail
const PATH_RADIUS = 2.2

// The area that is covered by the terrain.
const AREA = { minX: -44, maxX: 164, minZ: -180, maxZ: 26 }

function platformArea({ width, depth, position: [x, y, z] }) {
  return { minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2, top: y }
}

const START = platformArea(level1.platform)
// The mountain carries these platforms.
const CARRIED = [level1.restPlatform, level2.platform].map(platformArea)

// Distance from a point to a rectangle; 0 when the point is inside.
function distanceToArea(area, x, z) {
  return Math.hypot(Math.max(area.minX - x, 0, x - area.maxX), Math.max(area.minZ - z, 0, z - area.maxZ))
}

// Points every stud or so along the trail, with the height of the trail at that point.
function sampleTrail() {
  return trail.flatMap(({ points, startY, endY }) => {
    // A Catmull-Rom curve flows smoothly through all the given points.
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
    const count = Math.ceil(curve.getLength())
    return curve.getSpacedPoints(count).map((point, i) => ({ x: point.x, z: point.z, y: THREE.MathUtils.lerp(startY, endY, i / count) }))
  })
}

// The place where the stream crosses the trail.
function findCrossing(samples) {
  const index = samples.findIndex((sample) => sample.x > 50)
  const before = samples[index - 3]
  const after = samples[index + 3]
  const length = Math.hypot(after.x - before.x, after.z - before.z)
  return { ...samples[index], dirX: (after.x - before.x) / length, dirZ: (after.z - before.z) / length }
}

// The height and kind of ground at one spot, or null when there is no mountain there.
function groundAt(x, z, samples, crossing) {
  // Under the start platform there is nothing to build.
  if (distanceToArea(START, x, z) === 0) return null

  let nearest = samples[0]
  let distance = Infinity
  // The mountain is as high as the highest "cone" around any part of the trail or a platform.
  let height = START.top - 0.4 - distanceToArea(START, x, z) * 0.6
  for (const sample of samples) {
    const d = Math.hypot(x - sample.x, z - sample.z)
    height = Math.max(height, sample.y - Math.max(0, d - 3) * STEEPNESS)
    if (d < distance) {
      distance = d
      nearest = sample
    }
  }

  // A wide strip of low ground along the whole trail, so the valley has no holes.
  height = Math.max(height, -0.4 - Math.max(0, distance - 24) * 0.6)

  let carried = false
  for (const area of CARRIED) {
    const d = distanceToArea(area, x, z)
    height = Math.max(height, area.top - 2.8 - d * STEEPNESS)
    // Strictly inside: a column exactly on the edge would leave a gap in the trail.
    if (x > area.minX && x < area.maxX && z > area.minZ && z < area.maxZ) carried = true
  }

  const isPath = !carried && distance < PATH_RADIUS
  if (isPath) {
    height = nearest.y + 0.4
  } else if (!carried) {
    // Next to the path the ground stays level with it; further away it gets bumpy.
    if (distance < 4.5) height = nearest.y + (noise(x / 4, z / 4) > 0.62 ? 0.8 : 0)
    else height += (noise(x / 9, z / 9) - 0.5) * 7 * Math.min(1, (distance - 4.5) / 6)
  }

  // The bumps must not punch holes in the valley floor.
  if (distance < 24) height = Math.max(height, -0.8)

  // Next to a platform the ground stays below its foundation, so it never buries the edge.
  for (const area of CARRIED) {
    if (carried ? distanceToArea(area, x, z) === 0 : !isPath && distanceToArea(area, x, z) < 4) {
      height = carried ? area.top - 2.8 : Math.min(height, area.top - 2.8)
    }
  }

  // The stream runs in a gully across the trail, and meanders a bit.
  const dx = x - crossing.x
  const dz = z - crossing.z
  const across = dz * crossing.dirX - dx * crossing.dirZ
  const along = dx * crossing.dirX + dz * crossing.dirZ + Math.sin(across / 5) * 2
  const isWater = !carried && Math.abs(along) < 3 && Math.abs(across) < 34 && distance < 22
  if (isWater) height = Math.min(height, crossing.y - 3.6)

  // Heights are whole plates, like real LEGO.
  height = Math.round(height / LEGO.plateHeight) * LEGO.plateHeight
  if (height <= BASE_Y + LEGO.plateHeight) return null

  return { x, z, height, distance, carried, isWater, isPath: isPath && !isWater }
}

// The mountain between the start platform and level 2: terrain, trail, stream, bridge and plants.
export function createMountainSide() {
  const object = new THREE.Group()
  const samples = sampleTrail()
  const crossing = findCrossing(samples)

  const cells = new Map()
  for (let x = AREA.minX; x <= AREA.maxX; x += CELL) {
    for (let z = AREA.minZ; z <= AREA.maxZ; z += CELL) {
      const cell = groundAt(x + CELL / 2, z + CELL / 2, samples, crossing)
      if (cell) cells.set(`${cell.x},${cell.z}`, cell)
    }
  }

  // Remember for every cell how far down its sides can be seen.
  for (const cell of cells.values()) {
    const neighbours = [[CELL, 0], [-CELL, 0], [0, CELL], [0, -CELL]]
    cell.lowest = Math.min(...neighbours.map(([dx, dz]) => cells.get(`${cell.x + dx},${cell.z + dz}`)?.height ?? BASE_Y))
  }

  object.add(createTerrain([...cells.values()]))
  object.add(createVegetation([...cells.values()], CARRIED[0]))

  const bridge = createBridge(9, 3.4, 4)
  bridge.position.set(crossing.x, crossing.y + 0.4 - 4, crossing.z)
  bridge.rotation.y = Math.atan2(crossing.dirX, crossing.dirZ) // point its z axis along the trail
  object.add(bridge)

  // The trail crosses the rest platform as tiles.
  const [x, y, z] = level1.restPlatform.position
  const acrossPath = createPath(10, 4)
  acrossPath.position.set(x - 3, y, z)
  const backPath = createPath(4, 6)
  backPath.position.set(x + 1, y + 0.01, z - 3) // the two paths overlap; the offset avoids flickering
  object.add(acrossPath, backPath)

  return { object, dispose: () => disposeObject(object) }
}

// All columns in three InstancedMeshes: rock bricks, a plate on top of each column, and studs.
function createTerrain(cells) {
  const terrain = new THREE.Group()
  const bricks = [] // [x, bottom, z, height, colour]
  const plates = []
  const studs = []
  const rockColors = [COLORS.rock, COLORS.rock, COLORS.stone, 0x5d5f5a]

  for (const cell of cells) {
    const { x, z, height } = cell
    const top = height - LEGO.plateHeight

    // Only the part of the sides that can be seen gets bricks, two bricks high each.
    let bottom = Math.min(cell.lowest - LEGO.plateHeight, top - LEGO.plateHeight)
    bottom = Math.max(bottom, BASE_Y)
    for (let y = top; y > bottom + 0.01; y -= 2.4) {
      const brickHeight = Math.min(2.4, y - bottom)
      const color = rockColors[Math.floor(random(x, z, Math.round(y)) * rockColors.length)]
      bricks.push([x, y - brickHeight, z, brickHeight, color])
    }

    const color = surfaceColor(cell)
    plates.push([x, top, z, LEGO.plateHeight, color])
    // Paths are smooth tiles, so they get no studs.
    if (cell.isPath || cell.carried) continue
    for (const dx of [-0.5, 0.5]) {
      for (const dz of [-0.5, 0.5]) studs.push([x + dx, height, z + dz, 1, color])
    }
  }

  const box = new THREE.BoxGeometry(CELL - 0.04, 1, CELL - 0.04) // the small gap shows as a seam
  box.translate(0, 0.5, 0) // origin at the bottom, so scaling makes it grow upwards
  const stud = new THREE.CylinderGeometry(LEGO.studRadius, LEGO.studRadius, LEGO.studHeight, 8)
  stud.translate(0, LEGO.studHeight / 2, 0)
  const material = new THREE.MeshStandardMaterial({ roughness: 0.6 }) // white: each instance brings its own colour

  terrain.add(createBlocks(box, material, bricks), createBlocks(box, material, plates), createBlocks(stud, material, studs))
  return terrain
}

function createBlocks(geometry, material, blocks) {
  const mesh = new THREE.InstancedMesh(geometry, material, blocks.length)
  const matrix = new THREE.Matrix4()
  const color = new THREE.Color()
  blocks.forEach(([x, y, z, height, hex], i) => {
    matrix.makeScale(1, height, 1).setPosition(x, y, z)
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color.setHex(hex))
  })
  return mesh
}

function surfaceColor({ x, z, height, lowest, isPath, isWater, distance }) {
  if (isWater) return random(x, z) > 0.9 ? COLORS.snow : COLORS.water
  if (isPath) return random(x, z) > 0.75 ? COLORS.darkSand : COLORS.sand
  if (height - lowest > 3.5 && distance > 4 && random(x, z, 3) > 0.45) return COLORS.rock // bare cliffs
  if (noise(x / 6 + 20, z / 6) > 0.68) return COLORS.moss
  // The bright grass of the valley turns into dark forest floor higher up.
  return height + (noise(x / 5, z / 5) - 0.5) * 10 < 7 ? COLORS.grass : 0x2f5b2a
}
