// Trophy cabinet.
//
// Trophies are derived, never bought: every figure here is read from the
// profile's own record. The trophy room shows the whole cabinet, locked cases
// included, with the exact progress needed to open them.

import { formatChips } from "./arena";
import type { Profile } from "./arena";
import { getCue } from "./shop";

export type TrophyTier = "bronze" | "silver" | "gold" | "platinum";

/** Every case pays out when it opens: chips, a free event entry, or a cue. */
export type TrophyReward =
  | { kind: "chips"; amount: number }
  | { kind: "entry"; amount: number }
  | { kind: "cue"; cueId: string };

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
  /** Paid out once, the moment the case opens. */
  reward: TrophyReward;
}

const eventWins = (profile: Profile, id: string) =>
  profile.stats.eventWins[id] ?? 0;

type TrophyBlueprint = Omit<Trophy, "reward">;

const REWARDS: Record<string, TrophyReward> = {
  "first-win": { kind: "chips", amount: 250 },
  "five-wins": { kind: "chips", amount: 500 },
  "twenty-five-wins": { kind: "chips", amount: 1500 },
  "hundred-wins": { kind: "chips", amount: 5000 },
  "fifty-pots": { kind: "chips", amount: 300 },
  "two-fifty-pots": { kind: "chips", amount: 900 },
  "thousand-pots": { kind: "chips", amount: 3000 },
  "streak-3": { kind: "chips", amount: 400 },
  "streak-6": { kind: "chips", amount: 1200 },
  "streak-10": { kind: "chips", amount: 4000 },
  "first-entry": { kind: "entry", amount: 1 },
  finalist: { kind: "entry", amount: 1 },
  "violet-champion": { kind: "cue", cueId: "cue-ash" },
  "midnight-champion": { kind: "cue", cueId: "cue-midnight" },
  "diamond-champion": { kind: "cue", cueId: "cue-reaper" },
  "grand-slam": { kind: "chips", amount: 10000 },
  "silver-league": { kind: "entry", amount: 2 },
  "gold-league": { kind: "cue", cueId: "cue-copper" },
  "diamond-league": { kind: "cue", cueId: "cue-sovereign" },
  "chips-10k": { kind: "chips", amount: 1000 },
  "chips-100k": { kind: "chips", amount: 8000 },
  "cue-collector": { kind: "chips", amount: 1000 },
  "table-collector": { kind: "chips", amount: 2000 },
  sovereign: { kind: "chips", amount: 12000 },
  "circuit-passport": { kind: "entry", amount: 3 },
  "circuit-rings": { kind: "cue", cueId: "cue-sovereign" },
  "circuit-grand": { kind: "chips", amount: 50000 },
};

const BLUEPRINTS: TrophyBlueprint[] = [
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
  {
    id: "circuit-passport",
    name: "Stamped",
    blurb: "Finish in the top three in three Circuit cities.",
    tier: "gold",
    icon: "star",
    progress: (p) => p.circuit.cleared.length,
    goal: 3,
    unit: "cities",
  },
  {
    id: "circuit-rings",
    name: "Ring Bearer",
    blurb: "Win three Circuit rings.",
    tier: "platinum",
    icon: "gem",
    progress: (p) => p.circuit.rings.length,
    goal: 3,
    unit: "rings",
  },
  {
    id: "circuit-grand",
    name: "The Grand Tour",
    blurb: "Clear all six cities of the World Circuit.",
    tier: "platinum",
    icon: "crown",
    progress: (p) => p.circuit.cleared.length,
    goal: 6,
    unit: "cities",
  },
];

export const TROPHIES: Trophy[] = BLUEPRINTS.map((trophy) => ({
  ...trophy,
  reward: REWARDS[trophy.id] ?? { kind: "chips", amount: 200 },
}));

/** One line the cabinet, the toast and the shop can all use. */
export function rewardLabel(reward: TrophyReward): string {
  if (reward.kind === "chips") return `+${formatChips(reward.amount)} chips`;
  if (reward.kind === "entry")
    return reward.amount === 1 ? "Free event entry" : `${reward.amount} free entries`;
  return `Free cue · ${getCue(reward.cueId).name}`;
}

export function rewardIcon(reward: TrophyReward): "coins" | "ticket" | "cue" {
  return reward.kind === "chips" ? "coins" : reward.kind === "entry" ? "ticket" : "cue";
}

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
  /** Human-readable payout lines, one per award. */
  rewards: string[];
} {
  const now = Date.now();
  const fresh = TROPHIES.filter(
    (trophy) =>
      trophy.progress(profile) >= trophy.goal &&
      !profile.trophies.some((award) => award.id === trophy.id),
  );
  if (!fresh.length) return { profile, awarded: [], rewards: [] };

  let balance = profile.balance;
  let chipsPaid = 0;
  let freeEntries = profile.freeEntries;
  const cues = [...profile.inventory.cues];
  const rewards: string[] = [];

  for (const trophy of fresh) {
    const reward = trophy.reward;
    if (reward.kind === "chips") {
      balance += reward.amount;
      chipsPaid += reward.amount;
      rewards.push(rewardLabel(reward));
    } else if (reward.kind === "entry") {
      freeEntries += reward.amount;
      rewards.push(rewardLabel(reward));
    } else if (cues.includes(reward.cueId)) {
      // Already in the case: the club pays its value in chips instead.
      const { name, price } = getCue(reward.cueId);
      balance += price;
      chipsPaid += price;
      rewards.push(`${name} already in your case — ${formatChips(price)} chips instead`);
    } else {
      cues.push(reward.cueId);
      rewards.push(rewardLabel(reward));
    }
  }

  return {
    profile: {
      ...profile,
      balance,
      freeEntries,
      inventory: { ...profile.inventory, cues },
      stats: { ...profile.stats, chipsEarned: profile.stats.chipsEarned + chipsPaid },
      trophies: [
        ...profile.trophies,
        ...fresh.map((trophy) => ({ id: trophy.id, at: now })),
      ],
    },
    awarded: fresh,
    rewards,
  };
}

export function trophiesEarned(profile: Profile) {
  return profile.trophies.length;
}
