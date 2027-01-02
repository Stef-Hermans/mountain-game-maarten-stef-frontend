import * as THREE from 'three'
import { createStartPlatform } from '../objects/createStartPlatform.js'
import level1 from '../config/levels/level1.js'
import level2 from '../levels/level2/config.js'
import { createLevel2Decorations } from '../levels/level2/decorations.js'
import level3 from '../config/levels/level3.js'
import level4 from '../config/levels/level4.js'
import level5 from '../config/levels/level5.js'

// Builds the platforms of all levels and the rest platforms between them.
// Their positions form a spiral around a vertical axis at x = 0, z = -110: each next platform
// is 50 degrees further along a circle with radius 110, and 20 units higher.
export function createLevels() {
  const object = new THREE.Group()
  const platforms = []
  const decorations = []

  for (const level of [level1, level2, level3, level4, level5]) {
    // The last level has no rest platform, so filter(Boolean) drops the missing entry.
    for (const { width, depth, position, color } of [level.platform, level.restPlatform].filter(Boolean)) {
      // Level 2 is part of the mountain side (see config/terraces.js), so it gets no separate
      // platform. Its decorations hang in an empty group at the same spot.
      const isMountain = level === level2 && position === level.platform.position
      const platform = isMountain ? { object: new THREE.Group() } : createStartPlatform({ width, depth, color })
      platform.object.position.set(...position)
      object.add(platform.object)

      if (isMountain) {
        // A child of the group, so its positions are relative to the level and it moves along.
        const decoration = createLevel2Decorations()
        platform.object.add(decoration.object)
        decorations.push(decoration)
      } else {
        platforms.push(platform)
      }
    }
  }

  function dispose() {
    decorations.forEach((decoration) => decoration.dispose())
    platforms.forEach((platform) => platform.dispose())
  }

  return { object, dispose }
}
