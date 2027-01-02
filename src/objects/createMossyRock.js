import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A rock with a plate of moss and studs on top. `height` is the total height without studs,
// so it can be used as a stepping stone.
export function createMossyRock(width, height, depth) {
  const rock = new THREE.Group()
  const stone = new THREE.MeshStandardMaterial({ color: COLORS.rock, roughness: 0.6 })
  const moss = new THREE.MeshStandardMaterial({ color: COLORS.moss, roughness: 0.8 })
  const mossHeight = 0.2

  const base = new THREE.Mesh(new RoundedBoxGeometry(width, height - mossHeight, depth, 2, 0.12), stone)
  base.position.y = (height - mossHeight) / 2
  rock.add(base)

  const top = new THREE.Mesh(new RoundedBoxGeometry(width * 0.9, mossHeight, depth * 0.9, 2, 0.04), moss)
  top.position.y = height - mossHeight / 2
  rock.add(top)

  const studGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16)
  for (const x of [-width / 4, width / 4]) {
    const stud = new THREE.Mesh(studGeometry, moss)
    stud.position.set(x, height + 0.11, 0)
    rock.add(stud)
  }

  return rock
}
