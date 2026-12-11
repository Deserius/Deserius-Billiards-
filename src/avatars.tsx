// Avatar emblems.
//
// The club's avatars are house marks, not stock photography: fourteen engraved
// glyphs struck in four metal-and-enamel colourways, fifty-six in total. Each
// one is drawn with the same bevel, rim light and inner shadow as the rest of
// the interface, so a badge reads as a pin on a jacket.
//
// A player may also upload a photograph instead; the account service crops it
// to a small square so it lives comfortably in localStorage.

import type { ComponentType } from "react";
import {
  Anchor,
  Bird,
  Club,
  Coins,
  Crown,
  Crosshair,
  Diamond,
  Dice5,
  Feather,
  Flame,
  Gem,
  Ghost,
  Heart,
  Moon,
  Rabbit,
  Skull,
  Spade,
  Star,
  Sword,
  Target,
  Trophy,
  Wand2,
  Waves,
  Zap,
} from "lucide-react";

export type AvatarPalette = {
  from: string;
  to: string;
  ring: string;
  glow: string;
  ink: string;
};

const PALETTES: AvatarPalette[] = [
  // Violet enamel
  {
    from: "#b06cf2",
    to: "#3a1360",
    ring: "#e6c9ff",
    glow: "rgba(168,100,245,0.55)",
    ink: "#fdf7ff",
  },
  // Cyan lacquer
  {
    from: "#63d8f5",
    to: "#0b3b57",
    ring: "#cdf2ff",
    glow: "rgba(91,208,240,0.5)",
    ink: "#f2fdff",
  },
  // Gold leaf
  {
    from: "#f3d38a",
    to: "#5a3a10",
    ring: "#fff2ce",
    glow: "rgba(242,201,121,0.55)",
    ink: "#fffaf0",
  },
  // Blood lacquer
  {
    from: "#f2798c",
    to: "#4c0f24",
    ring: "#ffd2da",
    glow: "rgba(238,96,120,0.5)",
    ink: "#fff4f6",
  },
];

type Glyph = ComponentType<{ size?: number; strokeWidth?: number }>;

const GLYPHS: Glyph[] = [
  Spade,
  Club,
  Diamond,
  Heart,
  Crown,
  Gem,
  Trophy,
  Zap,
  Flame,
  Skull,
  Ghost,
  Anchor,
  Target,
  Crosshair,
  Wand2,
  Sword,
  Dice5,
  Coins,
  Star,
  Moon,
  Rabbit,
  Bird,
  Feather,
  Waves,
];

const GLYPH_NAMES = [
  "Spade",
  "Club",
  "Diamond",
  "Heart",
  "Crown",
  "Gem",
  "Trophy",
  "Bolt",
  "Flame",
  "Skull",
  "Ghost",
  "Anchor",
  "Mark",
  "Sight",
  "Wand",
  "Blade",
  "Dice",
  "Chips",
  "Star",
  "Moon",
  "Hare",
  "Bird",
  "Quill",
  "Tide",
];

const PALETTE_NAMES = ["Violet", "Cyan", "Gold", "Crimson"];

export interface AvatarPreset {
  id: string;
  glyph: Glyph;
  palette: AvatarPalette;
  name: string;
}

export const AVATARS: AvatarPreset[] = GLYPHS.flatMap((glyph, gi) =>
  PALETTES.map((palette, pi) => ({
    id: `av-${String(gi + 1).padStart(2, "0")}-${pi + 1}`,
    glyph,
    palette,
    name: `${PALETTE_NAMES[pi]} ${GLYPH_NAMES[gi]}`,
  })),
);

export const DEFAULT_AVATAR = AVATARS[0].id;

/** A stable badge for a name — used for the club's CPU opponents. */
export function avatarForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 9973;
  return AVATARS[hash % AVATARS.length].id;
}

export function getAvatar(id: string | undefined): AvatarPreset {
  return AVATARS.find((item) => item.id === id) ?? AVATARS[0];
}

/** A circular, bevelled badge — used at 20px in lists and at 88px in the studio. */
export function AvatarBadge({
  avatarId,
  photo,
  size = 40,
  className = "",
}: {
  avatarId?: string;
  photo?: string | null;
  size?: number;
  className?: string;
}) {
  if (photo) {
    return (
      <span
        className={`avatar-badge avatar-photo ${className}`}
        style={{ width: size, height: size }}
      >
        <img src={photo} alt="" draggable={false} />
      </span>
    );
  }
  const avatar = getAvatar(avatarId);
  const Glyph = avatar.glyph;
  return (
    <span
      className={`avatar-badge ${className}`}
      style={
        {
          width: size,
          height: size,
          "--av-from": avatar.palette.from,
          "--av-to": avatar.palette.to,
          "--av-ring": avatar.palette.ring,
          "--av-glow": avatar.palette.glow,
          "--av-ink": avatar.palette.ink,
        } as React.CSSProperties
      }
      title={avatar.name}
    >
      <Glyph size={Math.round(size * 0.46)} strokeWidth={1.7} />
    </span>
  );
}
