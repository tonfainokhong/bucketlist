import { PRESETS, PRESET_KEYS } from "@/lib/colors";

/**
 * Deterministically pick a preset color from a profile id.
 * Sums char codes and mods by 6.
 */
function presetFromId(profileId: string) {
  let hash = 0;
  for (let i = 0; i < profileId.length; i++) {
    hash = (hash + profileId.charCodeAt(i)) | 0;
  }
  const key = PRESET_KEYS[Math.abs(hash) % PRESET_KEYS.length];
  return PRESETS[key];
}

interface MonogramProps {
  profileId: string;
  displayName: string | null;
  /** px size, default 20 */
  size?: number;
}

export function Monogram({ profileId, displayName, size = 20 }: MonogramProps) {
  const preset = presetFromId(profileId);
  const initial = (displayName ?? "?").charAt(0).toLowerCase();

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center font-display font-semibold lowercase"
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: preset.bg,
        color: preset.text,
        fontSize: size * 0.52,
        lineHeight: 1,
        letterSpacing: "-0.01em",
      }}
    >
      {initial}
    </span>
  );
}
