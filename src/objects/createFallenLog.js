import * as THREE from 'three'
import { ALPINE_COLORS as COLORS } from '../config/lego.js'

// A fallen tree trunk lying along the z axis, resting on y = 0, with patches of moss.
export function createFallenLog(length, radius = 0.8) {
  const log = new THREE.Group()
  const bark = new THREE.MeshStandardMaterial({ color: COLORS.darkWood, roughness: 0.7 })
  const sawn = new THREE.MeshStandardMaterial({ color: COLORS.darkSand, roughness: 0.7 })
  const moss = new THREE.MeshStandardMaterial({ color: COLORS.moss, roughness: 0.8 })

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 16), bark)
  trunk.rotation.x = Math.PI / 2 // a cylinder stands upright by default
  trunk.position.y = radius
  log.add(trunk)

  const endGeometry = new THREE.CylinderGeometry(radius * 0.7, radius * 0.7, 0.1, 16)
  for (const side of [-1, 1]) {
    const end = new THREE.Mesh(endGeometry, sawn)
    end.rotation.x = Math.PI / 2
    end.position.set(0, radius, (side * length) / 2)
    log.add(end)
  }

  const patchGeometry = new THREE.BoxGeometry(radius, 0.15, 0.9)
  for (const offset of [-0.3, 0.1, 0.35]) {
    const patch = new THREE.Mesh(patchGeometry, moss)
    patch.position.set(0, radius * 2, offset * length)
    log.add(patch)
  }

  return log
}
