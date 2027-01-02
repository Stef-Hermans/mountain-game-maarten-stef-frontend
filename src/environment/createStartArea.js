import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'
import { createMountainHut } from '../objects/createMountainHut.js'
import { createLogPile } from '../objects/createLogPile.js'
import { createCampfire } from '../objects/createCampfire.js'
import { createPicnicTable } from '../objects/createPicnicTable.js'
import { createOpenSpruce } from '../objects/createOpenSpruce.js'
import { createInstances } from '../utils/createInstances.js'
import { createBush } from '../objects/createBush.js'
import { createFlowers } from '../objects/createFlowers.js'
import { createFence } from '../objects/createFence.js'
import { createSignpost } from '../objects/createSignpost.js'
import { createInfoBoard } from '../objects/createInfoBoard.js'
import { createLake } from '../objects/createLake.js'

// Creates all decorations and puts them on the 72 x 56 start platform.
// x runs from -36 (left) to 36 (right), z from -28 (back) to 28 (front).
export function createStartArea() {
  const startArea = new THREE.Group()

  // Hut with its log pile and campfire
  const hut = createMountainHut()
  hut.position.set(-17, 0, -9)
  startArea.add(hut)

  const logPile = createLogPile()
  logPile.position.set(-21.5, 0, -1.5)
  startArea.add(logPile)

  const campfire = createCampfire()
  campfire.position.set(-11, 0, 2)
  startArea.add(campfire)

  const lake = createLake(10, 7)
  lake.position.set(19, 0, -4)
  startArea.add(lake)

  const firstTable = createPicnicTable()
  firstTable.position.set(-25, 0, 9)
  startArea.add(firstTable)

  const secondTable = createPicnicTable()
  secondTable.position.set(-13, 0, 17)
  startArea.add(secondTable)

  const infoBoard = createInfoBoard()
  infoBoard.position.set(13, 0, 16)
  infoBoard.scale.set(1.3, 1.3, 1.3)
  startArea.add(infoBoard)

  // Fences: [x, z, length]
  for (const [x, z, length] of [[-5, 19, 18], [5, 19, 18], [-5, -16, 21], [5, -16, 21]]) {
    const fence = createFence(length)
    fence.position.set(x, 0, z)
    startArea.add(fence)
  }

  // Signposts
  const routeSign = createSignpost([{ icon: 'mountain', direction: 1 }, { icon: 'flag', direction: -1 }])
  routeSign.position.set(7.5, 0, -25)
  startArea.add(routeSign)

  const hutSign = createSignpost([{ icon: 'hut', direction: -1 }, { icon: 'lake', direction: 1 }])
  hutSign.position.set(-6, 0, 2)
  startArea.add(hutSign)

  // Trees: [x, z, size]
  const trees = [
    [-33, -10, 1.2], [-31, -7, 0.8], [-33, -1, 0.9], [-32, 17, 1.1], [-27, 21, 0.8], [-32, 24, 1],
    [-21, 24, 0.9], [-31, -14, 0.9], [-10, -20, 1], [-11, -22, 0.7], [16, -17, 1.1], [12.5, -14, 0.8],
    [-31, -23, 1.2], [-23, -20, 0.9], [-15, -24, 1.1], [17, -23, 0.9], [25, -18, 1.2], [31, -24, 1],
    [33, -10, 1.1], [32, 6, 0.9], [33, 14, 1.2], [28, 17, 0.8], [31, 23, 1], [22, 24, 0.9]
  ]
  // Every third tree is dark. The open spruce is taller than `size` 1 suggests, so it is scaled down.
  for (const [color, isDark] of [[COLORS.darkPine, true], [COLORS.pine, false]]) {
    const placements = trees
      .filter((_, index) => (index % 3 === 0) === isDark)
      .map(([x, z, size]) => new THREE.Matrix4().makeScale(size * 0.75, size * 0.75, size * 0.75).setPosition(x, 0, z))
    startArea.add(createInstances(createOpenSpruce(color), placements))
  }

  // Flowers: [x, z]
  for (const [x, z] of [[-9, 13], [-27, 2], [-18, 14], [9, -9], [8, 23], [-9, 24], [22, 9], [27, 6], [-30, 4], [-9, -26]]) {
    const flowers = createFlowers()
    flowers.position.set(x, 0, z)
    startArea.add(flowers)
  }

  // Bushes: [x, z]
  for (const [x, z] of [[-26, -2], [-7, -5], [9, -25], [31, -1], [17, 8], [-10, 11], [25, 22], [-24, 18]]) {
    const bush = createBush()
    bush.position.set(x, 0, z)
    startArea.add(bush)
  }

  return startArea
}
