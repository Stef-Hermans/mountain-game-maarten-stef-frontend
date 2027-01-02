import * as THREE from 'three'
import trail from '../config/trail.js'
import { createBridge } from '../objects/createBridge.js'
import { disposeObject } from '../utils/disposeObject.js'
import { createTerraces } from './createTerraces.js'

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

// The mountain between the start platform and level 2: terraces, stream and bridge.
// The trail is not marked, so the player has to find the way.
export function createMountainSide() {
  const object = new THREE.Group()
  const samples = sampleTrail()
  const crossing = findCrossing(samples)

  const bridge = createBridge(9, 3.4, 4)
  bridge.position.set(crossing.x, crossing.y + 0.4 - 4, crossing.z)
  bridge.rotation.y = Math.atan2(crossing.dirX, crossing.dirZ) // point its z axis along the trail
  object.add(bridge, createTerraces(samples))

  return { object, dispose: () => disposeObject(object) }
}
