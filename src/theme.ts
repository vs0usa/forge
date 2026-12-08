/**
 * Minimal theme: pure black, typography and hairlines. Lime is reserved for the
 * primary action and for completed sets.
 */
export const colors = {
  bg: "#000000",
  /** Raised surfaces (inputs, sheets, pressed rows). */
  card: "#0D0E11",
  cardAlt: "#16171B",
  /** Hairlines between rows. */
  border: "#1C1D22",
  text: "#F2F3F5",
  muted: "#7D8190",
  faint: "#4A4D57",
  accent: "#C6F432",
  accentText: "#0B0C06",
  danger: "#FF5A5F",
  warning: "#FFB547",
  success: "#C6F432",
  info: "#5AA9FF",
}

export const workoutColors = [
  "#C6F432",
  "#5AA9FF",
  "#FF7A59",
  "#B57BFF",
  "#3DDC97",
  "#FFB547",
  "#FF5AA5",
  "#4DD9E8",
]

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 }

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 }

/** Embedded with the expo-font config plugin (family name = file name). */
export const fonts = {
  mono: "JetBrainsMono_500Medium",
  monoLight: "JetBrainsMono_300Light",
}
