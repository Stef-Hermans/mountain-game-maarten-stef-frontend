// A fixed "random" number between 0 and 1 for a grid point, so the world looks the same every time.
export function random(x, z, seed = 0) {
  const value = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453
  return value - Math.floor(value)
}

// Value noise: random numbers on a grid, smoothly blended in between. Nearby points get
// similar values, which gives rolling hills and patches instead of static.
export function noise(x, z) {
  const x0 = Math.floor(x)
  const z0 = Math.floor(z)
  const smooth = (t) => t * t * (3 - 2 * t)
  const tx = smooth(x - x0)
  const tz = smooth(z - z0)
  const near = random(x0, z0) * (1 - tx) + random(x0 + 1, z0) * tx
  const far = random(x0, z0 + 1) * (1 - tx) + random(x0 + 1, z0 + 1) * tx
  return near * (1 - tz) + far * tz
}
