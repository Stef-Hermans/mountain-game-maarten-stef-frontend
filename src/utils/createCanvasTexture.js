import * as THREE from 'three'

// Draws on a normal 2D canvas and turns the result into a texture, so we need no image files.
export function createCanvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))

  const texture = new THREE.CanvasTexture(canvas)
  // Canvas colours are sRGB; without this they look washed out.
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
