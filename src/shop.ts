// The pro shop catalogue.
//
// Cues and tables are equipment, not cosmetics: each one carries numbers that
// the match room reads (cue power / touch / TrueSight, table cloth speed and
// pocket grip) and a palette that the renderer uses, so what you buy is what
// you see and feel on the table.

export type CueStat = "power" | "touch" | "sight";

/** The four counters of the pro shop. */
export type ShopTab = "cues" | "tables" | "boosts" | "perks";

export interface CueSpec {
  id: string;
  name: string;
  maker: string;
  price: number;
  tier: "House" | "Club" | "Pro" | "Master" | "Legend";
  tagline: string;
  /** Multiplier on the top speed a full-power stroke can deliver. */
  power: number;
  /** Cue-ball squirt control and spin authority. 1 = house cue. */
  touch: number;
  /** Length and clarity of the aiming guide. 1 = house cue. */
  sight: number;
  /** Butt and shaft colours, in drawCue order: ferrule, shaft, joint, forearm, wrap, ring, sleeve, bumper. */
  parts: [string, string, string, string, string, string, string, string];
  accent: string;
  /** Painted hero shot used by the pro shop. */
  art: string;
}

export interface TableSpec {
  id: string;
  name: string;
  maker: string;
  price: number;
  tier: "House" | "Club" | "Pro" | "Master" | "Legend";
  tagline: string;
  /** Rolling resistance multiplier — above 1 is a faster, slicker cloth. */
  speed: number;
  /** Pocket radius bonus in table units; 0 is a tournament cut. */
  pocket: number;
  palette: {
    cloth: [number, number, number];
    rail: [string, string, string];
    cushion: [string, string, string];
    neon: string;
  };
  swatch: string;
  accent: string;
}

export const CUES: CueSpec[] = [
  {
    id: "cue-house",
    name: "The House Cue",
    maker: "Deserius",
    price: 0,
    tier: "House",
    tagline: "Straight, honest maple. Every member starts here.",
    power: 1,
    touch: 1,
    sight: 1,
    parts: [
      "#f3ecd8",
      "#e6c787",
      "#c9a24a",
      "#3b1d10",
      "#17171b",
      "#c9a24a",
      "#2a130a",
      "#0c0c0c",
    ],
    accent: "#c9a24a",
    art: "/cues/cue-house.jpg",
  },
  {
    id: "cue-ash",
    name: "Ash & Ivory",
    maker: "Halloway",
    price: 900,
    tier: "Club",
    tagline: "A pale shaft with a soft tip — the first real step up.",
    power: 1.03,
    touch: 1.07,
    sight: 1.05,
    parts: [
      "#faf4e6",
      "#f0dfbc",
      "#d8b978",
      "#8a6a44",
      "#2b2b2f",
      "#d8b978",
      "#3b2a1c",
      "#101010",
    ],
    accent: "#e6cf9c",
    art: "/cues/cue-ash.jpg",
  },
  {
    id: "cue-copper",
    name: "Copperline",
    maker: "Vantage",
    price: 1600,
    tier: "Club",
    tagline: "Copper rings and a stiffer taper — the ball answers faster.",
    power: 1.08,
    touch: 1.04,
    sight: 1.07,
    parts: [
      "#f7efe0",
      "#e8cf9f",
      "#c07a3c",
      "#7a3f1f",
      "#201a18",
      "#e0954e",
      "#4a2413",
      "#0d0b0a",
    ],
    accent: "#e08a44",
    art: "/cues/cue-copper.jpg",
  },
  {
    id: "cue-midnight",
    name: "Midnight Maple",
    maker: "Halloway",
    price: 2400,
    tier: "Pro",
    tagline: "Ebonised maple. The sight line barely wavers.",
    power: 1.05,
    touch: 1.14,
    sight: 1.16,
    parts: [
      "#f2ece0",
      "#cbd3e6",
      "#8f9dc4",
      "#1b2233",
      "#0d1018",
      "#a9b7dd",
      "#141a28",
      "#090b10",
    ],
    accent: "#9fb4e6",
    art: "/cues/cue-midnight.jpg",
  },
  {
    id: "cue-venom",
    name: "Violet Venom",
    maker: "Deserius Atelier",
    price: 4200,
    tier: "Pro",
    tagline: "Enamelled violet over carbon. Spin sits where you put it.",
    power: 1.12,
    touch: 1.2,
    sight: 1.12,
    parts: [
      "#f6efff",
      "#dcc8f6",
      "#a86cf0",
      "#3b1466",
      "#141018",
      "#c996ff",
      "#2a0f47",
      "#0a0710",
    ],
    accent: "#c48bff",
    art: "/cues/cue-venom.jpg",
  },
  {
    id: "cue-reaper",
    name: "Carbon Reaper",
    maker: "Nyx Works",
    price: 7000,
    tier: "Master",
    tagline: "A dead-stiff carbon core with almost no deflection.",
    power: 1.18,
    touch: 1.16,
    sight: 1.22,
    parts: [
      "#eef2f4",
      "#b9c6cf",
      "#7f8f9c",
      "#1a1d22",
      "#0b0c0f",
      "#8fa3b3",
      "#12151a",
      "#07080a",
    ],
    accent: "#9fb6c6",
    art: "/cues/cue-reaper.jpg",
  },
  {
    id: "cue-sovereign",
    name: "Sovereign Gold",
    maker: "Deserius Atelier",
    price: 12000,
    tier: "Legend",
    tagline: "The house's own cue. Everything the club knows, in one stick.",
    power: 1.22,
    touch: 1.26,
    sight: 1.3,
    parts: [
      "#fff7e3",
      "#f4dfa8",
      "#e8bd63",
      "#3a2410",
      "#1a1208",
      "#ffd884",
      "#54401d",
      "#120c05",
    ],
    accent: "#ffd27a",
    art: "/cues/cue-sovereign.jpg",
  },
  {
    id: "cue-eclipse",
    name: "The Eclipse",
    maker: "Marchetti",
    price: 16000,
    tier: "Master",
    tagline: "Ebony, gold and a dead-straight hit.",
    power: 1.21,
    touch: 1.24,
    sight: 1.26,
    parts: [
      "#f6efdc",
      "#e7d6a8",
      "#b8912f",
      "#141215",
      "#1a171c",
      "#c8a24b",
      "#0d0b0f",
      "#08070a",
    ],
    accent: "#c8a24b",
    art: "/cues/cue-eclipse.jpg",
  },
  {
    id: "cue-solar",
    name: "Solar Flare",
    maker: "Aureus",
    price: 22000,
    tier: "Legend",
    tagline: "The last cue in the shop, and it knows it.",
    power: 1.24,
    touch: 1.28,
    sight: 1.28,
    parts: [
      "#fbf4e2",
      "#f0d9a7",
      "#d9a13c",
      "#7a2c10",
      "#3d1408",
      "#f0b44c",
      "#2a0d05",
      "#0d0704",
    ],
    accent: "#f0b44c",
    art: "/cues/cue-solar.jpg",
  },
];

export const TABLES: TableSpec[] = [
  {
    id: "table-house",
    name: "The House Table",
    maker: "Deserius",
    price: 0,
    tier: "House",
    tagline: "Tournament cloth, tournament pockets. Nothing hidden.",
    speed: 1,
    pocket: 0,
    palette: {
      cloth: [25, 130, 98],
      rail: ["#513351", "#322033", "#1e1423"],
      cushion: ["#45ac83", "#248367", "#104d40"],
      neon: "rgba(172,101,255,0.36)",
    },
    swatch: "#1b8262",
    accent: "#57c39a",
  },
  {
    id: "table-velvet",
    name: "Violet Velvet",
    maker: "Atelier 8",
    price: 1800,
    tier: "Club",
    tagline: "Deep violet nap that holds a slow roll beautifully.",
    speed: 0.94,
    pocket: 0.4,
    palette: {
      cloth: [62, 40, 112],
      rail: ["#4c3466", "#2e2040", "#191128"],
      cushion: ["#6b4bb0", "#443070", "#251843"],
      neon: "rgba(196,139,255,0.45)",
    },
    swatch: "#5a3c94",
    accent: "#cbb0f5",
  },
  {
    id: "table-midnight",
    name: "Midnight Blue",
    maker: "Nyx Works",
    price: 3000,
    tier: "Pro",
    tagline: "A slick navy bed with slightly kinder pocket cuts.",
    speed: 1.06,
    pocket: 0.8,
    palette: {
      cloth: [22, 48, 96],
      rail: ["#2b3a5c", "#182239", "#0e1422"],
      cushion: ["#3d6fae", "#213f66", "#122235"],
      neon: "rgba(120,180,255,0.45)",
    },
    swatch: "#1e3e76",
    accent: "#8fb8f0",
  },
  {
    id: "table-jade",
    name: "Jade Parlour",
    maker: "Halloway",
    price: 4200,
    tier: "Pro",
    tagline: "Old-world jade baize: slower, heavier, made for control.",
    speed: 0.9,
    pocket: 1.1,
    palette: {
      cloth: [18, 94, 76],
      rail: ["#4a3a2a", "#2e241b", "#181310"],
      cushion: ["#43ab8f", "#22735f", "#0f3c33"],
      neon: "rgba(120,255,214,0.35)",
    },
    swatch: "#135c4a",
    accent: "#79e6c4",
  },
  {
    id: "table-crimson",
    name: "Crimson Rail",
    maker: "Vantage",
    price: 6500,
    tier: "Master",
    tagline: "Fast burgundy cloth and wide cuts. A run-out table.",
    speed: 1.1,
    pocket: 1.5,
    palette: {
      cloth: [116, 34, 56],
      rail: ["#5d2a2f", "#3a191d", "#1e0d10"],
      cushion: ["#d07185", "#8f3d52", "#57212f"],
      neon: "rgba(255,120,150,0.4)",
    },
    swatch: "#742238",
    accent: "#f293a4",
  },
  {
    id: "table-diamond",
    name: "Diamond Stage",
    maker: "Deserius Atelier",
    price: 9000,
    tier: "Legend",
    tagline: "The exhibition table: icy cloth, generous pockets, neon trim.",
    speed: 1.04,
    pocket: 2,
    palette: {
      cloth: [44, 78, 104],
      rail: ["#5a5d72", "#383b4f", "#1d1f2c"],
      cushion: ["#5f9ab4", "#3a677c", "#1f3b49"],
      neon: "rgba(190,240,255,0.55)",
    },
    swatch: "#3a607a",
    accent: "#bdeaff",
  },
  {
    id: "table-obsidian",
    name: "Obsidian",
    maker: "Nocturne",
    price: 14000,
    tier: "Legend",
    tagline: "Charcoal rails, obsidian cloth, a cut with no manners.",
    speed: 1.1,
    pocket: 1.1,
    palette: {
      cloth: [0.06, 0.09, 0.16],
      rail: ["#1b1d22", "#2b2f36", "#0c0d10"],
      cushion: ["#2e3440", "#1a1f28", "#0b0d12"],
      neon: "rgba(150,190,255,0.5)",
    },
    swatch: "#101726",
    accent: "#9ec5ff",
  },
];

export const DEFAULT_CUE_ID = CUES[0].id;
export const DEFAULT_TABLE_ID = TABLES[0].id;

export function getCue(id: string | undefined): CueSpec {
  return CUES.find((item) => item.id === id) ?? CUES[0];
}

export function getTable(id: string | undefined): TableSpec {
  return TABLES.find((item) => item.id === id) ?? TABLES[0];
}

export function cueTierLabel(cue: CueSpec) {
  return cue.tier.toUpperCase();
}

/** Compact stat bars for the shop cards: 0–100 across the whole catalogue. */
export function cueBars(cue: CueSpec) {
  const norm = (value: number, low: number, high: number) =>
    Math.round(((value - low) / (high - low)) * 100);
  return [
    { key: "power" as CueStat, label: "POWER", value: norm(cue.power, 1, 1.24) },
    { key: "touch" as CueStat, label: "TOUCH", value: norm(cue.touch, 1, 1.28) },
    { key: "sight" as CueStat, label: "SIGHT", value: norm(cue.sight, 1, 1.32) },
  ];
}

export function tableBars(table: TableSpec) {
  return [
    { label: "CLOTH", value: Math.round(((table.speed - 0.88) / 0.24) * 100) },
    { label: "POCKETS", value: Math.round((table.pocket / 2) * 100) },
  ];
}

/* ── The counter: one-match boosts and club perks ─────────────────────────
   Boosts are consumables. One of each kind is spent when a match starts and
   lasts exactly that match. Perks are bought once and stay on the account.
------------------------------------------------------------------------- */

export type BoostId =
  | "boost-chalk"
  | "boost-sight"
  | "boost-tip"
  | "boost-pass";

export interface PowerUp {
  id: BoostId;
  name: string;
  price: number;
  icon: "chalk" | "sight" | "tip" | "pass";
  tagline: string;
  detail: string;
  accent: string;
  /** How many fit in the bag. */
  stack: number;
  /** Multipliers for the one match it is spent on. */
  effect: { power?: number; touch?: number; sight?: number };
  /** Free tournament entries granted when used. */
  entry?: number;
}

export const POWER_UPS: PowerUp[] = [
  {
    id: "boost-chalk",
    name: "Blue Diamond Chalk",
    price: 150,
    icon: "chalk",
    tagline: "A fresh cap on every stroke.",
    detail: "+8% stroke power for one match. The cue ball arrives with interest.",
    accent: "#8fd0ff",
    stack: 9,
    effect: { power: 1.08 },
  },
  {
    id: "boost-sight",
    name: "Sighting Cane",
    price: 220,
    icon: "sight",
    tagline: "The line, all the way down.",
    detail: "+30% aiming guide length for one match — ghost ball, object path and all.",
    accent: "#f1cb7a",
    stack: 9,
    effect: { sight: 1.3 },
  },
  {
    id: "boost-tip",
    name: "True Roll Tip",
    price: 300,
    icon: "tip",
    tagline: "Less squirt, more say.",
    detail: "+22% touch for one match: the cue ball holds its line and takes spin cleanly.",
    accent: "#9be7da",
    stack: 9,
    effect: { touch: 1.22 },
  },
  {
    id: "boost-pass",
    name: "Guest Pass",
    price: 400,
    icon: "pass",
    tagline: "Somebody else's money.",
    detail: "Walks you into any tournament you are ranked for, entry on the house.",
    accent: "#ffb3d1",
    stack: 5,
    effect: {},
    entry: 1,
  },
];

export type PerkId = "perk-share" | "perk-vision" | "perk-daily";

export interface Perk {
  id: PerkId;
  name: string;
  price: number;
  tagline: string;
  detail: string;
  accent: string;
  icon: "share" | "vision" | "daily";
}

export const PERKS: Perk[] = [
  {
    id: "perk-share",
    name: "House Share",
    price: 5000,
    tagline: "A cut of every pot you take.",
    detail: "+10% on every cash payout, tournament purse and circuit prize. Permanent.",
    accent: "#f1cb7a",
    icon: "share",
  },
  {
    id: "perk-vision",
    name: "Club Vision",
    price: 6000,
    tagline: "Sight of a member, not a guest.",
    detail: "+10% aiming guide on every table, for good.",
    accent: "#9be7da",
    icon: "vision",
  },
  {
    id: "perk-daily",
    name: "Double Stipend",
    price: 8000,
    tagline: "The club pays you twice.",
    detail: "The daily bonus becomes 2,000 play chips instead of 1,000.",
    accent: "#c9a7ff",
    icon: "daily",
  },
];

export function getPowerUp(id: string): PowerUp | null {
  return POWER_UPS.find((item) => item.id === id) ?? null;
}

export function getPerk(id: string): Perk | null {
  return PERKS.find((item) => item.id === id) ?? null;
}

/** The combined multiplier for a match, given the boosts being spent. */
export function boostMultipliers(boosts: string[]) {
  const out = { power: 1, touch: 1, sight: 1 };
  for (const id of boosts) {
    const boost = getPowerUp(id);
    if (!boost) continue;
    out.power *= boost.effect.power ?? 1;
    out.touch *= boost.effect.touch ?? 1;
    out.sight *= boost.effect.sight ?? 1;
  }
  return out;
}
