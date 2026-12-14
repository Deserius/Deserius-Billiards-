// Club faces.
//
// Every portrait is a rendered character — humans of every age, colour and
// build, robots, aliens and creatures, each one lit in the same plum studio so
// the grid reads as a single cast. Each face carries its own house nickname,
// which doubles as a suggested player name.
//
// Older saves still point at the enamel marks this club used to issue; those
// ids resolve through the legacy glyph path below, so nothing breaks.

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
  { from: "#b06cf2", to: "#3a1360", ring: "#e6c9ff", glow: "rgba(168,100,245,0.55)", ink: "#fdf7ff" },
  { from: "#63d8f5", to: "#0b3b57", ring: "#cdf2ff", glow: "rgba(91,208,240,0.5)", ink: "#f2fdff" },
  { from: "#f3d38a", to: "#5a3a10", ring: "#fff2ce", glow: "rgba(242,201,121,0.55)", ink: "#fffaf0" },
  { from: "#f2798c", to: "#4c0f24", ring: "#ffd2da", glow: "rgba(238,96,120,0.5)", ink: "#fff4f6" },
];

type Glyph = ComponentType<{ size?: number; strokeWidth?: number }>;

const GLYPHS: Glyph[] = [
  Spade, Club, Diamond, Heart, Crown, Gem, Trophy, Zap, Flame, Skull, Ghost,
  Anchor, Target, Crosshair, Wand2, Sword, Dice5, Coins, Star, Moon, Rabbit,
  Bird, Feather, Waves,
];

const GLYPH_NAMES = [
  "Spade", "Club", "Diamond", "Heart", "Crown", "Gem", "Trophy", "Bolt",
  "Flame", "Skull", "Ghost", "Anchor", "Mark", "Sight", "Wand", "Blade",
  "Dice", "Chips", "Star", "Moon", "Hare", "Bird", "Quill", "Tide",
];

const PALETTE_NAMES = ["Violet", "Cyan", "Gold", "Crimson"];

/** The enamel marks issued before the club photographed its regulars. */
export const LEGACY_AVATARS = GLYPHS.flatMap((glyph, gi) =>
  PALETTES.map((palette, pi) => ({
    id: `av-${String(gi + 1).padStart(2, "0")}-${pi + 1}`,
    glyph,
    palette,
    name: `${PALETTE_NAMES[pi]} ${GLYPH_NAMES[gi]}`,
  })),
);

export interface AvatarPreset {
  /** Stable id stored on the profile. */
  id: string;
  /** The face itself. */
  src: string;
  /** House nickname — also used as a suggested player name. */
  name: string;
  /** One line under the name. */
  tag: string;
}

export const AVATARS: AvatarPreset[] = [
  { id: "face-01", src: "/avatars/face-01.jpg", name: "Chalk Norris", tag: "Human · House veteran" },
  { id: "face-02", src: "/avatars/face-02.jpg", name: "Cue Tang Clan", tag: "Human · Razor cut" },
  { id: "face-03", src: "/avatars/face-03.jpg", name: "Sir Cuesalot", tag: "Human · Club owner" },
  { id: "face-04", src: "/avatars/face-04.jpg", name: "Felt Cute", tag: "Human · Tuesday regular" },
  { id: "face-05", src: "/avatars/face-05.jpg", name: "Ragnarack", tag: "Human · Norseman" },
  { id: "face-06", src: "/avatars/face-06.jpg", name: "Silver Break", tag: "Human · Club elder" },
  { id: "face-07", src: "/avatars/face-07.jpg", name: "Sultan of Spin", tag: "Human · Spin doctor" },
  { id: "face-08", src: "/avatars/face-08.jpg", name: "Punk Pocket", tag: "Human · Wildcard" },
  { id: "face-09", src: "/avatars/face-09.jpg", name: "Colonel Cue", tag: "Human · Southern charm" },
  { id: "face-10", src: "/avatars/face-10.jpg", name: "Snowball", tag: "Human · Night owl" },
  { id: "face-11", src: "/avatars/face-11.jpg", name: "Rusty Break", tag: "Robot · House maintenance" },
  { id: "face-12", src: "/avatars/face-12.jpg", name: "Orbit Chalkov", tag: "Alien · Ringside regular" },
  { id: "face-13", src: "/avatars/face-13.jpg", name: "Velvet Rackwell", tag: "Human · Lounge royalty" },
  { id: "face-14", src: "/avatars/face-14.jpg", name: "Silk Cushion", tag: "Human · Silk Road regular" },
  { id: "face-15", src: "/avatars/face-15.jpg", name: "Panama Pot", tag: "Human · Hat and hustle" },
  { id: "face-16", src: "/avatars/face-16.jpg", name: "Seoul Cue", tag: "Human · Late-night stylist" },
  { id: "face-17", src: "/avatars/face-17.jpg", name: "Chalk Dust", tag: "Human · Big break energy" },
  { id: "face-18", src: "/avatars/face-18.jpg", name: "Tweed Break", tag: "Human · Corner-table veteran" },
  { id: "face-19", src: "/avatars/face-19.jpg", name: "Silver Tip", tag: "Human · Quiet assassin" },
  { id: "face-20", src: "/avatars/face-20.jpg", name: "Chrome Shot", tag: "Cyborg · Built for angles" },
  { id: "face-21", src: "/avatars/face-21.jpg", name: "Reptile Rack", tag: "Alien · Cold-blooded potter" },
  { id: "face-22", src: "/avatars/face-22.jpg", name: "Ice Break", tag: "Human · Arctic circle" },
  { id: "face-23", src: "/avatars/face-23.jpg", name: "Emerald Eight", tag: "Human · Felt royalty" },
  { id: "face-24", src: "/avatars/face-24.jpg", name: "Uncle Safe", tag: "Human · Knows the angles" },
  { id: "face-25", src: "/avatars/face-25.jpg", name: "Bandana Banks", tag: "Human · Street rules" },
];

/** Suggested player names: pool puns first, the cast's nicknames after. */
export const SUGGESTED_NAMES: string[] = [
  "Rack Sparrow",
  "Billiard Baggins",
  "Cuepid Stunt",
  "Snooker Loopy",
  "Break Fiction",
  "The Racketeer",
  "Pocket Rocket",
  "Chalky Balboa",
  "Tip O'Neil",
  "Masse Effect",
  "Rackie Chan",
  "Ball Dont Lie",
  "Bank Shot Betty",
  "Cushion Club",
  "Eightball O'Clock",
  "Felt Emoji",
  "Breakneck Boris",
  "Pot Luck",
  "Stick Rick",
  "Lucky Break",
  "Chalk Talk",
  "Rail Rider",
  "Spin Cycle",
  "The Cue Whisperer",
  "Mister Masse",
  "Two-Ball Terry",
];

export const DEFAULT_AVATAR = AVATARS[0].id;

/** A stable face for a name — used for the club's CPU opponents. */
export function avatarForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 9973;
  return AVATARS[hash % AVATARS.length].id;
}

export function getAvatar(id: string | undefined): AvatarPreset {
  return AVATARS.find((item) => item.id === id) ?? AVATARS[0];
}

/** Resolve an old enamel id, so a v1 card keeps its mark. */
export function getLegacyAvatar(id: string | undefined) {
  return LEGACY_AVATARS.find((item) => item.id === id) ?? null;
}

/** A suggested name that is not the current one. */
export function randomName(exclude?: string): string {
  const pool = SUGGESTED_NAMES.filter((name) => name !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function randomAvatarId(exclude?: string): string {
  const pool = AVATARS.filter((item) => item.id !== exclude);
  return pool[Math.floor(Math.random() * pool.length)].id;
}

/** A circular badge — 20px in lists, 46px in the match room, 96px in the studio. */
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

  const legacy = getLegacyAvatar(avatarId);
  if (legacy) {
    const Glyph = legacy.glyph;
    return (
      <span
        className={`avatar-badge ${className}`}
        style={
          {
            width: size,
            height: size,
            "--av-from": legacy.palette.from,
            "--av-to": legacy.palette.to,
            "--av-ring": legacy.palette.ring,
            "--av-glow": legacy.palette.glow,
            "--av-ink": legacy.palette.ink,
          } as React.CSSProperties
        }
        title={legacy.name}
      >
        <Glyph size={Math.round(size * 0.46)} strokeWidth={1.7} />
      </span>
    );
  }

  const face = getAvatar(avatarId);
  return (
    <span
      className={`avatar-badge avatar-face ${className}`}
      style={{ width: size, height: size }}
      title={face.name}
    >
      <img src={face.src} alt="" draggable={false} />
    </span>
  );
}
