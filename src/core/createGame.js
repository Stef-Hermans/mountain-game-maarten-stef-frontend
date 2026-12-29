import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createStartPlatform } from '../objects/createStartPlatform.js'

// Builds the three.js scene inside `container` and returns a function that tears it down again.
export function createGame(container) {
  // A three.js app needs three things: a scene (the world), a camera (the viewpoint)
  // and a renderer (draws the scene as seen by the camera onto a canvas).
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x87ceeb)

  const camera = new THREE.PerspectiveCamera(
    60, // vertical field of view in degrees
    window.innerWidth / window.innerHeight, // aspect ratio
    0.1, // near clipping plane
    1000 // far clipping plane
  )
  camera.position.set(22, 20, 30)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  // Cap the pixel ratio at 2: very dense screens would render many more pixels for little visible gain.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  // Orbit controls move the camera around a target point: drag to rotate, scroll to zoom, right-drag to pan.
  // They need the canvas to listen for mouse/touch events, so they are created after the renderer.
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, -1, 0) // look at the middle of the start platform

  const startPlatform = createStartPlatform()
  scene.add(startPlatform.object)

  // MeshStandardMaterial reacts to light, so it is black without these.
  scene.add(new THREE.AmbientLight(0xffffff, 0.5))
  const sun = new THREE.DirectionalLight(0xffffff, 2)
  sun.position.set(3, 5, 2)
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
    startPlatform.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
