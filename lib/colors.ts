export const PRESETS = {
  pink:   { bg: "#F2A9C0", text: "#121013" },
  mint:   { bg: "#A9D9C4", text: "#0E1A14" },
  butter: { bg: "#F5C97A", text: "#1A1408" },
  lilac:  { bg: "#C9B8F0", text: "#160E2A" },
  coral:  { bg: "#F5A38C", text: "#2A1108" },
  sky:    { bg: "#9EC9E8", text: "#081A2A" },
} as const;

export type PresetKey = keyof typeof PRESETS;

export const PRESET_KEYS = Object.keys(PRESETS) as PresetKey[];
