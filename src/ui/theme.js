// The shared look of the UI. Every screen binds `theme` to its root element so they all match.
import { ALPINE_COLORS } from '../config/lego.js'

// Three.js writes colours as numbers (0xc91a09), CSS needs text ('#c91a09').
const toCss = (color) => `#${color.toString(16).padStart(6, '0')}`

// Each entry becomes a CSS variable, so `theme['--ui-red']` is used in CSS as `var(--ui-red)`.
export const theme = {
  '--ui-red': toCss(ALPINE_COLORS.red),
  '--ui-yellow': toCss(ALPINE_COLORS.yellow),
  '--ui-green': toCss(ALPINE_COLORS.grass),
  '--ui-blue': toCss(ALPINE_COLORS.water),
  '--ui-white': toCss(ALPINE_COLORS.snow),
  '--ui-ink': '#1b1b1b',
  '--ui-font': "'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif"
}
