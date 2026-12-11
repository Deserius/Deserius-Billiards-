// Trophy cabinet.
//
// Trophies are derived, never bought: every figure here is read from the
// profile's own record. The trophy room shows the whole cabinet, locked cases
// included, with the exact progress needed to open them.

import type { Profile } from "./arena";

export type TrophyTier = "bronze" | "silver" | "gold" | "platinum";

export interface Trophy {
  id: string;
  name: string;
  /** One line for the case. */
  blurb: string;
  tier: TrophyTier;
  /** Icon key resolved by the trophy room. */
  icon:
    | "cue"
    | "ball"
    | "flame"
    | "crown"
    | "trophy"
    | "star"
    | "gem"
    | "shirt"
    | "coins";
  /** Current progress out of `goal`. */
  progress: (profile: Profile) => number;
  goal: number;
  /** Optional suffix shown after the progress numbers. */
  unit?: string;
}

const eventWins = (profile: Profile, id: string) =>
  profile.stats.eventWins[id] ?? 0;

export const TROPHIES: Trophy[] = [
  {
    id: "first-win",
    name: "First Blood",
    blurb: "Win a match on any table.",
    tier: "bronze",
    icon: "cue",
    progress: (p) => p.wins,
    goal: 1,
    unit: "wins",
  },
  {
    id: "five-wins",
    name: "Regular",
    blurb: "Five wins at the club.",
    tier: "bronze",
    icon: "ball",
    progress: (p) => p.wins,
    goal: 5,
    unit: "wins",
  },
  {
    id: "twenty-five-wins",
    name: "House Shark",
    blurb: "Twenty-five wins.",
    tier: "silver",
    icon: "shirt",
    progress: (p) => p.wins,
    goal: 25,
    unit: "wins",
  },
  {
    id: "hundred-wins",
    name: "The Long Game",
    blurb: "One hundred wins.",
    tier: "platinum",
    icon: "crown",
    progress: (p) => p.wins,
    goal: 100,
    unit: "wins",
  },
  {
    id: "fifty-pots",
    name: "Fifty Balls",
    blurb: "Pocket fifty object balls.",
    tier: "bronze",
    icon: "ball",
    progress: (p) => p.stats.ballsPotted,
    goal: 50,
    unit: "balls",
  },
  {
    id: "two-fifty-pots",
    name: "Clean Sweep",
    blurb: "Pocket two hundred and fifty balls.",
    tier: "silver",
    icon: "star",
    progress: (p) => p.stats.ballsPotted,
    goal: 250,
    unit: "balls",
  },
  {
    id: "thousand-pots",
    name: "Run Maker",
    blurb: "Pocket one thousand balls.",
    tier: "gold",
    icon: "flame",
    progress: (p) => p.stats.ballsPotted,
    goal: 1000,
    unit: "balls",
  },
  {
    id: "streak-3",
    name: "On A Roll",
    blurb: "Win three matches in a row.",
    tier: "bronze",
    icon: "flame",
    progress: (p) => p.stats.bestStreak,
    goal: 3,
    unit: "streak",
  },
  {
    id: "streak-6",
    name: "Untouchable",
    blurb: "Win six in a row.",
    tier: "silver",
    icon: "flame",
    progress: (p) => p.stats.bestStreak,
    goal: 6,
    unit: "streak",
  },
  {
    id: "streak-10",
    name: "Table Owner",
    blurb: "Win ten in a row.",
    tier: "platinum",
    icon: "crown",
    progress: (p) => p.stats.bestStreak,
    goal: 10,
    unit: "streak",
  },
  {
    id: "first-entry",
    name: "Into The Bracket",
    blurb: "Enter a tournament.",
    tier: "bronze",
    icon: "trophy",
    progress: (p) => p.stats.tournamentsEntered,
    goal: 1,
    unit: "entries",
  },
  {
    id: "finalist",
    name: "One Table Away",
    blurb: "Reach a tournament final.",
    tier: "silver",
    icon: "trophy",
    progress: (p) => p.stats.finals,
    goal: 1,
    unit: "finals",
  },
  {
    id: "violet-champion",
    name: "Violet Champion",
    blurb: "Win The Violet Open.",
    tier: "gold",
    icon: "trophy",
    progress: (p) => eventWins(p, "violet"),
    goal: 1,
  },
  {
    id: "midnight-champion",
    name: "Midnight Champion",
    blurb: "Win Midnight Masters.",
    tier: "gold",
    icon: "trophy",
    progress: (p) => eventWins(p, "midnight"),
    goal: 1,
  },
  {
    id: "diamond-champion",
    name: "Diamond Champion",
    blurb: "Win the Diamond Circuit.",
    tier: "platinum",
    icon: "gem",
    progress: (p) => eventWins(p, "diamond"),
    goal: 1,
  },
  {
    id: "grand-slam",
    name: "The Grand Slam",
    blurb: "Hold all three club titles.",
    tier: "platinum",
    icon: "crown",
    progress: (p) =>
      ["violet", "midnight", "diamond"].filter((id) => eventWins(p, id) > 0)
        .length,
    goal: 3,
    unit: "titles",
  },
  {
    id: "silver-league",
    name: "Silver Standard",
    blurb: "Reach 350 league points.",
    tier: "silver",
    icon: "star",
    progress: (p) => p.rating,
    goal: 350,
    unit: "pts",
  },
  {
    id: "gold-league",
    name: "Gold Standard",
    blurb: "Reach 750 league points.",
    tier: "gold",
    icon: "gem",
    progress: (p) => p.rating,
    goal: 750,
    unit: "pts",
  },
  {
    id: "diamond-league",
    name: "Diamond Member",
    blurb: "Reach 1,400 league points.",
    tier: "platinum",
    icon: "gem",
    progress: (p) => p.rating,
    goal: 1400,
    unit: "pts",
  },
  {
    id: "chips-10k",
    name: "Chip Reserve",
    blurb: "Earn ten thousand play chips.",
    tier: "bronze",
    icon: "coins",
    progress: (p) => p.stats.chipsEarned,
    goal: 10000,
    unit: "chips",
  },
  {
    id: "chips-100k",
    name: "Vault Keeper",
    blurb: "Earn one hundred thousand play chips.",
    tier: "gold",
    icon: "coins",
    progress: (p) => p.stats.chipsEarned,
    goal: 100000,
    unit: "chips",
  },
  {
    id: "cue-collector",
    name: "Cue Collector",
    blurb: "Own three cues.",
    tier: "silver",
    icon: "cue",
    progress: (p) => p.inventory.cues.length,
    goal: 3,
    unit: "cues",
  },
  {
    id: "table-collector",
    name: "Room Builder",
    blurb: "Own three tables.",
    tier: "gold",
    icon: "shirt",
    progress: (p) => p.inventory.tables.length,
    goal: 3,
    unit: "tables",
  },
  {
    id: "sovereign",
    name: "Sovereign",
    blurb: "Own the Sovereign Gold cue.",
    tier: "platinum",
    icon: "crown",
    progress: (p) => (p.inventory.cues.includes("cue-sovereign") ? 1 : 0),
    goal: 1,
  },
];

export const TROPHY_ORDER: Record<TrophyTier, number> = {
  bronze: 0,
  silver: 1,
  gold: 2,
  platinum: 3,
};

export function isEarned(profile: Profile, trophy: Trophy) {
  return (
    profile.trophies.some((award) => award.id === trophy.id) ||
    trophy.progress(profile) >= trophy.goal
  );
}

export function trophyProgress(profile: Profile, trophy: Trophy) {
  return Math.min(1, trophy.progress(profile) / trophy.goal);
}

/** Awards newly satisfied trophies; returns the profile untouched when none are new. */
export function grantTrophies(profile: Profile): {
  profile: Profile;
  awarded: Trophy[];
} {
  const now = Date.now();
  const fresh = TROPHIES.filter(
    (trophy) =>
      trophy.progress(profile) >= trophy.goal &&
      !profile.trophies.some((award) => award.id === trophy.id),
  );
  if (!fresh.length) return { profile, awarded: [] };
  return {
    profile: {
      ...profile,
      trophies: [
        ...profile.trophies,
        ...fresh.map((trophy) => ({ id: trophy.id, at: now })),
      ],
    },
    awarded: fresh,
  };
}

export function trophiesEarned(profile: Profile) {
  return profile.trophies.length;
}
