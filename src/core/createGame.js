import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createLevels } from '../environment/createLevels.js'
import { createStartArea } from '../environment/createStartArea.js'
import { createMountainSide } from '../environment/createMountainSide.js'

// Builds the three.js scene inside `container` and returns a function that tears it down again.
export function createGame(container) {
  // A three.js app needs three things: a scene (the world), a camera (the viewpoint)
  // and a renderer (draws the scene as seen by the camera onto a canvas).
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x87ceeb)

  const camera = new THREE.PerspectiveCamera(
    45, // vertical field of view in degrees
    window.innerWidth / window.innerHeight, // aspect ratio
    // Near clipping plane. A very small value wastes depth precision close to the camera,
    // so that surfaces far away that lie close together start to flicker (z-fighting).
    1,
    1000 // far clipping plane
  )
  camera.position.set(330, 120, 290)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  // Cap the pixel ratio at 2: very dense screens would render many more pixels for little visible gain.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  // Keeps bright colours from clipping to white, while staying close to the real colour.
  renderer.toneMapping = THREE.NeutralToneMapping
  container.appendChild(renderer.domElement)

  // An environment map gives the plastic something to reflect, which makes it look glossy.
  const pmremGenerator = new THREE.PMREMGenerator(renderer)
  const environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.5
  pmremGenerator.dispose()

  // Orbit controls move the camera around a target point: drag to rotate, scroll to zoom, right-drag to pan.
  // They need the canvas to listen for mouse/touch events, so they are created after the renderer.
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 70, -110) // the axis of the spiral, so rotating circles around the route

  const levels = createLevels()
  scene.add(levels.object)

  scene.add(createStartArea())

  const mountainSide = createMountainSide()
  scene.add(mountainSide.object)

  // Light from the sky and from below, plus one sun.
  scene.add(new THREE.HemisphereLight(0xdcefff, 0x4a5a3a, 0.8))
  const sun = new THREE.DirectionalLight(0xfff2dd, 2)
  sun.position.set(30, 50, 25)
  scene.add(sun)

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight
    // The projection matrix must be rebuilt after changing the aspect ratio.
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  }
  window.addEventListener('resize', onResize)

  // setAnimationLoop calls this once per frame, synced to the display refresh rate.
  renderer.setAnimationLoop(() => {
    controls.update()
    renderer.render(scene, camera)
  })

  // Cleans up everything createGame started, so nothing keeps running or holding memory
  // after the game is removed from the page. Anything new added above must be cleaned up here too.
  return function dispose() {
    renderer.setAnimationLoop(null)
    window.removeEventListener('resize', onResize)
    controls.dispose()
    // GPU memory is not garbage collected, so geometries, materials and the renderer are freed by hand.
    levels.dispose()
    mountainSide.dispose()
    // TODO (later issue): also free the geometries and materials of the decorations.
    environment.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
