import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'
import { createPineTree } from '../objects/createPineTree.js'
import { createSpruce } from '../objects/createSpruce.js'
import { createBush } from '../objects/createBush.js'
import { createFlowers } from '../objects/createFlowers.js'
import { createMossyRock } from '../objects/createMossyRock.js'
import { createFallenLog } from '../objects/createFallenLog.js'
import { createInstances } from '../utils/createInstances.js'
import { random, noise } from '../utils/noise.js'

// Spreads trees, bushes, rocks, logs and flowers over the terrain `cells`.
// `restArea` is the rest platform, which gets a few trees in its corners.
export function createVegetation(cells, restArea) {
  const kinds = {
    spruce: [createSpruce(), []],
    pine: [createPineTree(COLORS.darkPine), []],
    lightPine: [createPineTree(COLORS.pine), []],
    bush: [createBush(), []],
    flowers: [createFlowers(), []],
    rock: [createMossyRock(2.4, 1.4, 2), []],
    log: [createFallenLog(5, 0.6), []]
  }

  function place(kind, x, y, z, size, rotation) {
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotation)
    const matrix = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), turn, new THREE.Vector3(size, size, size))
    kinds[kind][1].push(matrix)
  }

  for (const { x, z, height, lowest, distance, carried, isPath, isWater } of cells) {
    if (carried || isPath || isWater || distance < 3.5) continue

    const chance = random(x, z, 1)
    const turn = random(x, z, 2) * Math.PI * 2
    // Moved a little off the grid, so the plants don't stand in rows.
    const px = x + random(x, z, 4) - 0.5
    const pz = z + random(x, z, 5) - 0.5
    const forest = noise(px / 14 + 7, pz / 14) // high values are dense forest, low values open spots
    const steep = height - lowest > 5

    if (!steep && forest > 0.4 && chance < 0.17) {
      // Smaller trees close to the path, so it stays visible.
      const size = (distance < 8 ? 0.45 : 0.7) + random(x, z, 6) * 0.35
      const kind = height < 10 ? (chance < 0.08 ? 'lightPine' : 'pine') : (chance < 0.11 ? 'spruce' : 'pine')
      place(kind, px, height, pz, size, turn)
    } else if (chance > 0.975) {
      place('rock', px, height - 0.3, pz, 0.6 + random(x, z, 6), turn)
    } else if (chance > 0.945) {
      place('bush', px, height, pz, 0.8 + random(x, z, 6) * 0.5, turn)
    } else if (!steep && forest < 0.45 && chance > 0.925) {
      place('flowers', px, height, pz, 0.8, turn)
    } else if (!steep && chance > 0.921 && distance > 7) {
      place('log', px, height, pz, 1, turn)
    }
  }

  const { minX, maxX, minZ, maxZ, top } = restArea
  place('spruce', minX + 3, top, minZ + 2.5, 0.7, 0)
  place('pine', minX + 2.5, top, maxZ - 2, 0.6, 0)
  place('spruce', maxX - 2.5, top, maxZ - 2.5, 0.85, 0)
  place('pine', maxX - 2.5, top, minZ + 2.5, 0.6, 0)

  const vegetation = new THREE.Group()
  for (const [template, placements] of Object.values(kinds)) vegetation.add(createInstances(template, placements))
  return vegetation
}
