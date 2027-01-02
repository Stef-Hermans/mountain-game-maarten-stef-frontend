import * as THREE from 'three'
import { createStartPlatform } from '../objects/createStartPlatform.js'
import level1 from '../config/levels/level1.js'
import level2 from '../config/levels/level2.js'
import level3 from '../config/levels/level3.js'
import level4 from '../config/levels/level4.js'
import level5 from '../config/levels/level5.js'

// Builds the platforms of all levels and the rest platforms between them.
// Their positions form a spiral around a vertical axis at x = 0, z = -110: each next platform
// is 50 degrees further along a circle with radius 110, and 20 units higher.
export function createLevels() {
  const object = new THREE.Group()
  const platforms = []

  for (const level of [level1, level2, level3, level4, level5]) {
    // The last level has no rest platform, so filter(Boolean) drops the missing entry.
    for (const { width, depth, position } of [level.platform, level.restPlatform].filter(Boolean)) {
      const platform = createStartPlatform({ width, depth })
      platform.object.position.set(...position)
      object.add(platform.object)
      platforms.push(platform)
    }
  }

  function dispose() {
    platforms.forEach((platform) => platform.dispose())
  }

  return { object, dispose }
}
