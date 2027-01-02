// The flat levels of the mountain side, from the start platform up to level 2.
// Each is a rounded shape around [x, z] with radius rx / rz; `top` is its height.
// Where terraces overlap, the highest one is what you see.
// The player jumps from level to level, so along the trail each step up is at most 2.4 (two bricks).
// A `ledge` is a small in-between step; no plants grow on it. `water` makes it part of the stream.
// `square` gives a rounded rectangle instead of an oval.
export default [
  { x: 4, z: -40, rx: 19, rz: 12.8, top: 0.2 },
  { x: 28, z: -35, rx: 10, rz: 6.5, top: -0.6 },
  { x: 16, z: -52, rx: 12, rz: 9, top: 5 },
  { x: 35, z: -45, rx: 10.5, rz: 9.5, top: 9.8 },
  { x: 42, z: -33, rx: 6.5, rz: 7, top: 14.6 }, // ends at the bridge
  // Behind the trail, as a backdrop
  { x: -11, z: -53, rx: 9, rz: 8, top: 6.6 },
  { x: 1, z: -63, rx: 10, rz: 7, top: 11 },
  { x: 40, z: -61, rx: 11, rz: 8, top: 16.5 },
  // Stepping ledges between the levels of the trail
  { x: 5, z: -46.5, rx: 4.5, rz: 4.5, top: 2.6, ledge: true },
  { x: 22.5, z: -49.5, rx: 4.5, rz: 4.5, top: 7.4, ledge: true },
  { x: 36, z: -40, rx: 4.5, rz: 4.5, top: 12.2, ledge: true },

  // The stream under the bridge, with a lower pool
  { x: 50.5, z: -32, rx: 4.5, rz: 17, top: 11, water: true },
  { x: 53, z: -15, rx: 6, rz: 7, top: 5, water: true },

  // From the bridge to the rest platform
  { x: 59.5, z: -32.5, rx: 5.5, rz: 7, top: 14.6 },
  { x: 68, z: -37, rx: 7, rz: 7, top: 17 },
  { x: 75, z: -40, rx: 5, rz: 5, top: 19.4, ledge: true },
  { x: 84, z: -39, rx: 13, rz: 10, top: 17.2, ledge: true }, // carries the rest platform

  // From the rest platform up to level 2
  { x: 84, z: -52, rx: 6.5, rz: 7, top: 22.4 },
  { x: 86, z: -62.5, rx: 6.5, rz: 6.5, top: 24.8 },
  { x: 93, z: -69.5, rx: 6.5, rz: 6.5, top: 27.2 },
  { x: 101, z: -73.5, rx: 6.5, rz: 6.5, top: 29.6 },
  { x: 108, z: -80, rx: 6.5, rz: 6.5, top: 32 },
  { x: 110, z: -89, rx: 6.5, rz: 6.5, top: 34.4 },
  { x: 104, z: -98.5, rx: 6.5, rz: 6.5, top: 36.8 },
  { x: 100, z: -108.5, rx: 5, rz: 5.5, top: 39.2, ledge: true },
  // Level 2 itself; its decorations are in levels/level2/
  { x: 108, z: -129, rx: 23, rz: 19, top: 40, ledge: true, square: true },

  // Around the route
  { x: 66, z: -52, rx: 12, rz: 10, top: 12 },
  { x: 66, z: -21, rx: 11, rz: 8, top: 9 },
  { x: 85, z: -24, rx: 11, rz: 9, top: 14 },
  { x: 101, z: -43, rx: 11, rz: 10, top: 18 },
  { x: 71, z: -69, rx: 12, rz: 11, top: 18 },
  { x: 100, z: -58, rx: 11, rz: 9, top: 20 },
  { x: 72, z: -86, rx: 12, rz: 11, top: 13 },
  { x: 87, z: -85, rx: 13, rz: 11, top: 23 },
  { x: 119, z: -68, rx: 10, rz: 11, top: 25 },
  { x: 124, z: -89, rx: 11, rz: 13, top: 30 },
  { x: 92, z: -99, rx: 10, rz: 10, top: 29 },
  { x: 125, z: -108, rx: 11, rz: 10, top: 34 },
  { x: 81, z: -122, rx: 10, rz: 11, top: 31 },
  { x: 136, z: -128, rx: 10, rz: 12, top: 33 },
  { x: 108, z: -156, rx: 16, rz: 8, top: 42.5 }
]
