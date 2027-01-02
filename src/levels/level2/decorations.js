import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../../config/lego.js'
import { createOpenSpruce } from '../../objects/createOpenSpruce.js'
import { createMilestoneSign } from '../../objects/createMilestoneSign.js'
import { createInstances } from '../../utils/createInstances.js'
import { createMossyRock } from '../../objects/createMossyRock.js'
import { createFallenLog } from '../../objects/createFallenLog.js'
import { createBridge } from '../../objects/createBridge.js'
import { createWaterfall } from '../../objects/createWaterfall.js'
import { disposeObject } from '../../utils/disposeObject.js'

// Decorations for the 40 x 32 area of level 2: x runs from -20 to 20, z from -16 (back) to 16 (front).
// The route comes in at the front and leaves at the back left.
export function createLevel2Decorations() {
  const object = new THREE.Group()

  function place(child, x, z, rotation = 0) {
    child.position.set(x, 0, z)
    child.rotation.y = rotation
    object.add(child)
  }

  addWater(place)
  addRoute(place)
  addForest(object, place)
  // Next to the entrance, facing the player who arrives
  place(createMilestoneSign(2, 'Alpine Forest'), -3.5, 13)

  return { object, dispose: () => disposeObject(object) }
}

// A waterfall on the right, a pool below it and a stream that runs to the left edge.
function addWater(place) {
  // A quarter turn, so the front of the waterfall faces the middle of the platform.
  place(createWaterfall(), 15, 0, -Math.PI / 2)

  const water = new THREE.MeshStandardMaterial({ color: COLORS.water, roughness: 0.2 })
  // Higher than the studs of the platform (0.22), so they don't stick through the water.
  const stream = new THREE.Mesh(new THREE.BoxGeometry(29, 0.3, 4), water)
  place(stream, -5.5, 0)
  stream.position.y = 0.15 // set after place(), which puts everything at y = 0

  const pool = new THREE.Mesh(new THREE.BoxGeometry(6, 0.36, 8), water) // slightly higher than the stream to avoid flickering
  place(pool, 12, 0)
  pool.position.y = 0.18

  // Rocks along both banks, leaving room for the bridge: [x, z]
  const banks = [[-18, 2.6], [-14, -2.6], [-12, 2.6], [-3, -2.6], [-1, 2.6], [5, -2.6], [7, 2.6], [10, -4.5], [11, 4.5], [13.5, -5]]
  banks.forEach(([x, z], index) => {
    place(createMossyRock(1.8, 0.7 + (index % 3) * 0.3, 1.4), x, z, index)
  })
}

// A narrow route at x = -8: stepping stones, a log, the bridge and down again.
function addRoute(place) {
  place(createMossyRock(2.2, 0.6, 1.5), -8, 11.2)
  place(createMossyRock(2.2, 1.1, 1.5), -8, 9.6)
  place(createFallenLog(5.4, 0.8), -8, 6.1) // its top is at 1.6, level with the bridge
  place(createBridge(7, 2.6, 1.6), -8, 0)
  place(createMossyRock(2.2, 1.1, 1.5), -8, -4.4)
  place(createMossyRock(2.2, 0.6, 1.5), -8, -6)
}

function addForest(object, place) {
  // [x, z, size]
  const spruces = [
    [-18, -13, 0.9], [-17, -7, 0.8], [-18.5, -4.5, 0.65], [-17, 6, 0.95], [-18, 12, 0.8], [-14, 14, 0.7],
    [-13, 8, 0.8], [-12.5, -9, 0.85], [2, 13, 0.75], [-3.5, 5, 0.7], [-4, -8, 0.95], [-3, -14, 0.8],
    [2, -12, 1], [7, -13, 0.8], [12, -12, 0.95], [17, -13, 0.85], [18, -9, 0.7], [2, 8, 0.8],
    [9, 13, 0.95], [17, 12, 0.8], [18, 8, 0.7]
  ]
  const darkSpruces = [
    [-14, -5, 0.7], [-13.5, 4.5, 0.6], [-12, 12, 0.55], [-2, -5, 0.6], [3, -7, 0.75],
    [5, 6, 0.7], [13, 9, 0.85], [13, -9, 0.6], [14, 14, 0.6], [8, -8, 0.7]
  ]
  for (const [color, spots] of [[COLORS.pine, spruces], [COLORS.darkPine, darkSpruces]]) {
    const placements = spots.map(([x, z, size]) => new THREE.Matrix4().makeScale(size, size, size).setPosition(x, 0, z))
    object.add(createInstances(createOpenSpruce(color), placements))
  }

  // Fallen logs on the forest floor: [x, z, length, rotation]
  for (const [x, z, length, rotation] of [[-15, 10, 5, 1.1], [4, -10, 6, -0.7], [6, 11, 4.5, 0.4]]) {
    place(createFallenLog(length, 0.6), x, z, rotation)
  }

  // Loose rocks: [x, z, width, height]
  for (const [x, z, width, height] of [[-15, -11, 3, 1.6], [-5, 8, 2, 1], [0, -8, 2.5, 1.3], [9, 8, 3, 1.8], [-5, -12, 1.6, 0.8], [17, -7, 2.5, 3]]) {
    place(createMossyRock(width, height, width * 0.8), x, z, x)
  }
}
