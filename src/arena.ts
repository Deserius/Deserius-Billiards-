import {
  CUES,
  DEFAULT_CUE_ID,
  DEFAULT_TABLE_ID,
  TABLES,
  getPerk,
  getPowerUp,
} from "./shop";
import {
  EMPTY_CIRCUIT,
  ROUND_LABELS,
  STOPS,
  YOU,
  applyFinish,
  farewell,
  recordResult,
  roundLabel,
  stopById,
} from "./circuit";
import type { BracketRound, CircuitProgress, CircuitRun } from "./circuit";

export type Difficulty = "rookie" | "pro" | "expert";
export type MatchMode = "cpu" | "local" | "tournament" | "circuit" | "speed";
export type GameVariant = "eight" | "nine" | "speed";
export type TournamentId = "violet" | "midnight" | "diamond";

export interface MatchConfig {
  id: string;
  mode: MatchMode;
  opponent: string;
  difficulty: Difficulty;
  stake: number;
  tournamentRound?: "semifinal" | "final";
  tournamentName?: string;
  /** Eight-ball, nine-ball or the solo speed ladder. */
  variant?: GameVariant;
  /** Set for circuit ties: the city and the round being played. */
  circuit?: { stopId: string; round: "r16" | "quarter" | "semi" | "final" };
}

export interface MatchResult {
  won: boolean;
  title: string;
  description: string;
  payout: number;
  ratingChange: number;
  nextRound: boolean;
  /** Overrides for the result dialog's buttons, so a semi-final is not "the final". */
  nextLabel?: string;
  nextHint?: string;
  /** Speed pool swaps the money tiles for clock tiles. */
  stats?: [string, string][];
}

export interface Tournament {
  id: TournamentId;
  name: string;
  subtitle: string;
  entry: number;
  champion: number;
  runnerUp: number;
  requiredRating: number;
  difficulty: Difficulty;
  opponents: [string, string, string];
  accent: string;
}

export const TOURNAMENTS: Tournament[] = [
  {
    id: "violet",
    name: "The Violet Open",
    subtitle: "The perfect place to make your mark.",
    entry: 250,
    champion: 1200,
    runnerUp: 350,
    requiredRating: 0,
    difficulty: "rookie",
    opponents: ["Nova", "Jett", "Vex"],
    accent: "violet",
  },
  {
    id: "midnight",
    name: "Midnight Masters",
    subtitle: "Higher stakes. Sharper shooters.",
    entry: 750,
    champion: 3500,
    runnerUp: 1000,
    requiredRating: 350,
    difficulty: "pro",
    opponents: ["Raven", "Ace", "Mako"],
    accent: "pink",
  },
  {
    id: "diamond",
    name: "Diamond Circuit",
    subtitle: "For the best in the room.",
    entry: 1500,
    champion: 7500,
    runnerUp: 2200,
    requiredRating: 750,
    difficulty: "expert",
    opponents: ["Onyx", "Sage", "Phantom"],
    accent: "cyan",
  },
];

export interface ActiveTournament {
  id: TournamentId;
  round: "semifinal" | "final";
  firstOpponent: string;
  otherOpponent: string;
  otherWinner: string;
}

/**
 * A player's identity. Today it is created and stored on this device; when
 * accounts arrive the same shape is minted server-side and hydrated by the
 * profile repository, so nothing above the repository layer changes.
 */
export interface Account {
  id: string;
  name: string;
  avatarId: string;
  /** A square, downscaled data URL when the player uploaded a photograph. */
  photo: string | null;
  createdAt: number;
  motto: string;
}

export interface ProfileStats {
  matches: number;
  tournamentsEntered: number;
  finals: number;
  ballsPotted: number;
  bestStreak: number;
  streak: number;
  chipsEarned: number;
  /** Titles won, per event id. */
  eventWins: Record<string, number>;
}

export interface TrophyAward {
  id: string;
  at: number;
}

export interface RecentMatch {
  at: number;
  won: boolean;
  opponent: string;
  mode: MatchMode;
  stake: number;
}

export interface Inventory {
  cues: string[];
  tables: string[];
}

export interface Profile {
  balance: number;
  rating: number;
  wins: number;
  losses: number;
  titles: number;
  lastBonus: number;
  pendingStake: number;
  /** Tournament entries won from the trophy cabinet, spent before chips. */
  freeEntries: number;
  tournament: ActiveTournament | null;
  /** World Circuit: cleared stops, rings and best finishes. */
  circuit: CircuitProgress;
  /** The circuit tie in progress, if any. */
  circuitRun: CircuitRun | null;
  /** Speed pool: the ten fastest clearances. */
  speed: SpeedLadder;
  /** One-match consumables, by id. */
  boosts: Record<string, number>;
  /** Permanent club perks, by id. */
  perks: string[];
  account: Account;
  inventory: Inventory;
  equipped: { cue: string; table: string };
  trophies: TrophyAward[];
  stats: ProfileStats;
  recent: RecentMatch[];
}

export interface SpeedEntry {
  ms: number;
  at: number;
}

export interface SpeedLadder {
  /** Fastest first, ten at most. */
  times: SpeedEntry[];
}

export const EMPTY_SPEED: SpeedLadder = { times: [] };

export const SPEED_SLOTS = 10;

export const EMPTY_ACCOUNT: Account = {
  id: "",
  name: "",
  avatarId: "",
  photo: null,
  createdAt: 0,
  motto: "",
};

export const EMPTY_STATS: ProfileStats = {
  matches: 0,
  tournamentsEntered: 0,
  finals: 0,
  ballsPotted: 0,
  bestStreak: 0,
  streak: 0,
  chipsEarned: 0,
  eventWins: {},
};

export const INITIAL_PROFILE: Profile = {
  balance: 5000,
  rating: 120,
  wins: 0,
  losses: 0,
  titles: 0,
  lastBonus: 0,
  pendingStake: 0,
  freeEntries: 0,
  tournament: null,
  circuit: { ...EMPTY_CIRCUIT },
  circuitRun: null,
  speed: { times: [] },
  boosts: {},
  perks: [],
  account: { ...EMPTY_ACCOUNT },
  inventory: { cues: [DEFAULT_CUE_ID], tables: [DEFAULT_TABLE_ID] },
  equipped: { cue: DEFAULT_CUE_ID, table: DEFAULT_TABLE_ID },
  trophies: [],
  stats: { ...EMPTY_STATS },
  recent: [],
};

/** A profile without a name has not been created yet. */
export function hasAccount(profile: Profile) {
  return profile.account.name.trim().length > 0;
}

export const LEAGUES = [
  { name: "Bronze", min: 0, color: "#db9d79" },
  { name: "Silver", min: 350, color: "#cdd9f2" },
  { name: "Gold", min: 750, color: "#f1cb7a" },
  { name: "Diamond", min: 1400, color: "#94e3f8" },
];

const LEGACY_STORAGE_KEY = "deserius-billiards-profile-v1";
export const PROFILE_STORAGE_KEY = "deserius-billiards-profile-v2";

const num = (value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.min(Math.floor(value), max)
    : fallback;

const str = (value: unknown, fallback = "", max = 64) =>
  typeof value === "string" ? value.slice(0, max) : fallback;

const cueIds = new Set(CUES.map((item) => item.id));
const tableIds = new Set(TABLES.map((item) => item.id));

/**
 * Turns anything that came out of storage (including profiles written by older
 * builds) into a complete, valid profile. Unknown equipment falls back to the
 * house cue and house table rather than breaking a match.
 */
export function sanitizeProfile(raw: unknown): Profile {
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const accountRaw = (data.account ?? {}) as Record<string, unknown>;
  const account: Account = {
    id: str(accountRaw.id, "", 40),
    name: str(accountRaw.name, "", 24).trim(),
    avatarId: str(accountRaw.avatarId, "", 24),
    photo:
      typeof accountRaw.photo === "string" && accountRaw.photo.startsWith("data:image")
        ? accountRaw.photo
        : null,
    createdAt: num(accountRaw.createdAt, 0),
    motto: str(accountRaw.motto, "", 48),
  };

  const inventoryRaw = (data.inventory ?? {}) as Record<string, unknown>;
  const ownedCues = Array.isArray(inventoryRaw.cues)
    ? [...new Set(inventoryRaw.cues.filter((id): id is string => typeof id === "string" && cueIds.has(id)))]
    : [];
  const ownedTables = Array.isArray(inventoryRaw.tables)
    ? [...new Set(inventoryRaw.tables.filter((id): id is string => typeof id === "string" && tableIds.has(id)))]
    : [];
  if (!ownedCues.includes(DEFAULT_CUE_ID)) ownedCues.unshift(DEFAULT_CUE_ID);
  if (!ownedTables.includes(DEFAULT_TABLE_ID)) ownedTables.unshift(DEFAULT_TABLE_ID);

  const equippedRaw = (data.equipped ?? {}) as Record<string, unknown>;
  const equippedCue = str(equippedRaw.cue, DEFAULT_CUE_ID, 40);
  const equippedTable = str(equippedRaw.table, DEFAULT_TABLE_ID, 40);

  const trophyRaw = Array.isArray(data.trophies) ? data.trophies : [];
  const trophies: TrophyAward[] = trophyRaw
    .filter(
      (item): item is { id: string; at: number } =>
        !!item &&
        typeof item === "object" &&
        typeof (item as TrophyAward).id === "string",
    )
    .map((item) => ({ id: item.id, at: num(item.at, Date.now()) }));

  const statsRaw = (data.stats ?? {}) as Record<string, unknown>;
  const eventWinsRaw = (statsRaw.eventWins ?? {}) as Record<string, unknown>;
  const eventWins: Record<string, number> = {};
  for (const [key, value] of Object.entries(eventWinsRaw))
    eventWins[key] = num(value, 0, 9999);

  const recentRaw = Array.isArray(data.recent) ? data.recent : [];
  const recent: RecentMatch[] = recentRaw
    .filter((item): item is RecentMatch => !!item && typeof item === "object")
    .slice(0, 12)
    .map((item) => ({
      at: num(item.at, 0),
      won: Boolean(item.won),
      opponent: str(item.opponent, "Opponent", 24),
      mode: (["cpu", "local", "tournament", "circuit", "speed"].includes(item.mode)
        ? item.mode
        : "cpu") as MatchMode,
      stake: num(item.stake, 0),
    }));

  const tournament = parseTournament(data.tournament);
  const circuit = parseCircuit(data.circuit);
  const circuitRun = parseCircuitRun(data.circuitRun);
  const speed = parseSpeed(data.speed);
  const boosts = parseBoosts(data.boosts);
  const perks = parsePerks(data.perks);
  const pendingStake = num(data.pendingStake, 0);

  return {
    balance: num(data.balance, INITIAL_PROFILE.balance) + pendingStake,
    rating: num(data.rating, INITIAL_PROFILE.rating),
    wins: num(data.wins, 0),
    losses: num(data.losses, 0),
    titles: num(data.titles, 0),
    lastBonus: num(data.lastBonus, 0),
    freeEntries: num(data.freeEntries, 0, 99),
    // A reloaded one-off match is cancelled and its unsettled stake is returned.
    pendingStake: 0,
    tournament,
    circuit,
    circuitRun,
    speed,
    boosts,
    perks,
    account,
    inventory: { cues: ownedCues, tables: ownedTables },
    equipped: {
      cue: ownedCues.includes(equippedCue) ? equippedCue : DEFAULT_CUE_ID,
      table: ownedTables.includes(equippedTable) ? equippedTable : DEFAULT_TABLE_ID,
    },
    trophies,
    stats: {
      matches: num(statsRaw.matches, 0),
      tournamentsEntered: num(statsRaw.tournamentsEntered, 0),
      finals: num(statsRaw.finals, 0),
      ballsPotted: num(statsRaw.ballsPotted, 0),
      bestStreak: num(statsRaw.bestStreak, 0),
      streak: num(statsRaw.streak, 0),
      chipsEarned: num(statsRaw.chipsEarned, 0),
      eventWins,
    },
    recent,
  };
}

function parseBoosts(raw: unknown): Record<string, number> {
  const data = (raw ?? {}) as Record<string, unknown>;
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(data)) {
    const boost = getPowerUp(key);
    if (!boost) continue;
    const count = num(value, 0, boost.stack);
    if (count > 0) out[key] = count;
  }
  return out;
}

function parsePerks(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === "string" && !!getPerk(id)))];
}

function parseSpeed(raw: unknown): SpeedLadder {
  const data = (raw ?? {}) as Record<string, unknown>;
  const list = Array.isArray(data.times) ? data.times : [];
  const times = list
    .filter((item): item is SpeedEntry => !!item && typeof item === "object")
    .map((item) => ({
      ms: num(item.ms, 0, 60 * 60 * 1000),
      at: num(item.at, 0),
    }))
    .filter((entry) => entry.ms > 0)
    .sort((a, b) => a.ms - b.ms)
    .slice(0, SPEED_SLOTS);
  return { times };
}

function parseCircuit(raw: unknown): CircuitProgress {
  const data = (raw ?? {}) as Record<string, unknown>;
  const ids = new Set(STOPS.map((stop) => stop.id));
  const clean = (value: unknown): string[] =>
    Array.isArray(value)
      ? [...new Set(value.filter((id): id is string => typeof id === "string" && ids.has(id)))]
      : [];
  const bestRaw = (data.best ?? {}) as Record<string, unknown>;
  const best: Record<string, number> = {};
  for (const [key, value] of Object.entries(bestRaw))
    if (ids.has(key)) best[key] = num(value, 99, 99);
  return { cleared: clean(data.cleared), rings: clean(data.rings), best };
}

function parseCircuitRun(raw: unknown): CircuitRun | null {
  const data = raw as Partial<CircuitRun> | null | undefined;
  if (!data || typeof data !== "object") return null;
  const stop = stopById(String(data.stopId ?? ""));
  if (!stop) return null;
  const bracketRaw = Array.isArray(data.bracket) ? data.bracket : [];
  const bracket: BracketRound[] = [];
  for (const round of bracketRaw) {
    if (!round || typeof round !== "object") continue;
    const key = round.key;
    if (!(key in ROUND_LABELS)) continue;
    const matches = Array.isArray(round.matches)
      ? round.matches
          .filter(
            (m): m is { a: string; b: string; winner?: string; score?: string; you?: boolean } =>
              !!m && typeof m === "object",
          )
          .slice(0, 12)
          .map((m) => ({
            a: str(m.a, "Player", 28),
            b: str(m.b, "Player", 28),
            winner: typeof m.winner === "string" ? str(m.winner, "", 28) : undefined,
            score: typeof m.score === "string" ? str(m.score, "", 8) : undefined,
            you: Boolean(m.you) || m.a === YOU || m.b === YOU,
          }))
      : [];
    if (!matches.length) continue;
    bracket.push({
      key,
      label: ROUND_LABELS[key],
      bestOf: key === "final" ? 3 : 1,
      matches,
    });
  }
  if (!bracket.length) return null;
  const stage = Math.min(
    Math.max(num(data.stage, 1, bracket.length - 1), 0),
    bracket.length - 1,
  );
  const legsRaw = Array.isArray(data.legs) ? data.legs : [];
  const legs: [number, number] = [
    Math.min(2, num(legsRaw[0], 0, 2)),
    Math.min(2, num(legsRaw[1], 0, 2)),
  ];
  return {
    stopId: stop.id,
    stage,
    opponent: str(data.opponent, stop.field[0], 28),
    bracket,
    beaten: Array.isArray(data.beaten)
      ? data.beaten
          .filter((name): name is string => typeof name === "string")
          .slice(0, 6)
      : [],
    legs,
    startedAt: num(data.startedAt, Date.now()),
  };
}

function parseTournament(raw: unknown): ActiveTournament | null {
  const data = raw as ActiveTournament | null | undefined;
  if (
    data &&
    TOURNAMENTS.some((item) => item.id === data.id) &&
    (data.round === "semifinal" || data.round === "final") &&
    typeof data.firstOpponent === "string" &&
    typeof data.otherOpponent === "string" &&
    typeof data.otherWinner === "string"
  )
    return data;
  return null;
}

export { LEGACY_STORAGE_KEY };

export function getLeague(rating: number) {
  let index = 0;
  for (let i = 1; i < LEAGUES.length; i++)
    if (rating >= LEAGUES[i].min) index = i;
  const league = LEAGUES[index];
  const next = LEAGUES[index + 1] ?? null;
  return {
    league,
    next,
    progress: next
      ? Math.min(
          100,
          Math.max(0, ((rating - league.min) / (next.min - league.min)) * 100),
        )
      : 100,
  };
}

export function newTournament(tournament: Tournament): ActiveTournament {
  const [firstOpponent, otherOpponent, otherPlayer] = tournament.opponents;
  const otherWinner = Math.random() < 0.5 ? otherOpponent : otherPlayer;
  return {
    id: tournament.id,
    round: "semifinal",
    firstOpponent,
    otherOpponent,
    otherWinner,
  };
}

export function formatChips(amount: number) {
  return amount.toLocaleString("en-US");
}

export interface MatchExtras {
  ballsPotted?: number;
  opponent?: string;
  /** Speed-pool clearance time in milliseconds. */
  timeMs?: number;
}

export function settleProfile(
  current: Profile,
  match: MatchConfig,
  won: boolean,
  forfeited = false,
  extras: MatchExtras = {},
): { profile: Profile; result: MatchResult } {
  const streak = won ? current.stats.streak + 1 : 0;
  const next: Profile = {
    ...current,
    wins: current.wins + (won ? 1 : 0),
    losses: current.losses + (won ? 0 : 1),
    pendingStake: 0,
    stats: {
      ...current.stats,
      matches: current.stats.matches + 1,
      ballsPotted: current.stats.ballsPotted + Math.max(0, extras.ballsPotted ?? 0),
      streak,
      bestStreak: Math.max(current.stats.bestStreak, streak),
    },
    recent: [
      {
        at: Date.now(),
        won,
        opponent: extras.opponent ?? match.opponent,
        mode: match.mode,
        stake: match.stake,
      },
      ...current.recent,
    ].slice(0, 12),
  };
  next.rating = Math.max(0, current.rating + (won ? 35 : -10));
  let payout = 0;
  let nextRound = false;
  let resultLabel: string | undefined;
  let resultHint: string | undefined;
  let title = won ? "A beautiful win." : "A game well played.";
  let description = forfeited
    ? "The match was forfeited."
    : won
      ? "You owned the table tonight."
      : "Every shot is another chance to get better.";
  const active = current.tournament;
  const event = active && TOURNAMENTS.find((item) => item.id === active.id);
  if (match.mode === "speed") {
    const ms = Math.max(0, Math.round(extras.timeMs ?? 0));
    const cleared = extras.ballsPotted ?? 0;
    const ladder = [...(current.speed?.times ?? [])];
    let rank = 0;
    if (!forfeited && ms > 0 && cleared >= 15) {
      ladder.push({ ms, at: Date.now() });
      ladder.sort((a, b) => a.ms - b.ms);
      rank = ladder.findIndex((entry) => entry.ms === ms) + 1;
      next.speed = { times: ladder.slice(0, SPEED_SLOTS) };
    }
    // The clock is the score: no rating, no cash, no streak.
    next.rating = current.rating;
    next.wins = current.wins;
    next.losses = current.losses;
    next.stats = {
      ...next.stats,
      streak: current.stats.streak,
      bestStreak: current.stats.bestStreak,
      matches: current.stats.matches,
      ballsPotted: current.stats.ballsPotted + cleared,
    };
    next.recent = current.recent;
    const best = next.speed.times[0]?.ms ?? 0;
    title = rank === 1 ? "A new house record." : "The clock stopped.";
    description =
      rank === 1
        ? "Fastest clearance on the board — the ladder is yours until someone takes it."
        : rank > 0
          ? `Good enough for #${rank} on the speed ladder.`
          : "Clear all fifteen balls to post a time.";
    return {
      profile: next,
      result: {
        won,
        title,
        description,
        payout: 0,
        ratingChange: 0,
        nextRound: false,
        stats: [
          ["TIME", ms ? `${(ms / 1000).toFixed(2)}s` : "—"],
          ["BEST", best ? `${(best / 1000).toFixed(2)}s` : "—"],
        ],
      },
    };
  }
  if (match.mode === "tournament" && active && event) {
    if (match.tournamentRound === "semifinal" && won) {
      next.tournament = { ...active, round: "final" };
      next.stats = { ...next.stats, finals: next.stats.finals + 1 };
      nextRound = true;
      title = "You made the final.";
      description = `${active.otherWinner} is waiting at the next table.`;
    } else {
      if (match.tournamentRound === "final")
        payout = won ? event.champion : event.runnerUp;
      if (won && match.tournamentRound === "final") {
        next.titles++;
        next.stats = {
          ...next.stats,
          eventWins: {
            ...next.stats.eventWins,
            [active.id]: (next.stats.eventWins[active.id] ?? 0) + 1,
          },
        };
        title = "You are the champion.";
        description = `${event.name} title is yours.`;
      } else if (match.tournamentRound === "final") {
        title = "A worthy finalist.";
        description = `A runner-up finish at ${event.name}.`;
      } else {
        title = "A good run.";
        description = "The tournament ends here. The next one is waiting.";
      }
      next.tournament = null;
    }
  } else if (match.mode === "circuit") {
    const stop = stopById(current.circuitRun?.stopId ?? match.circuit?.stopId);
    const run = current.circuitRun;
    if (stop && run) {
      const isFinal = run.bracket[run.stage]?.key === "final";
      // A best-of-three final banks a leg before anything else happens.
      const legs: [number, number] = [
        run.legs[0] + (won ? 1 : 0),
        run.legs[1] + (won ? 0 : 1),
      ];
      const { run: after, finish } = recordResult(stop, run, won, isFinal ? legs : undefined);
      next.circuitRun = after;
      if (finish) {
        payout = finish.payout;
        next.circuit = applyFinish(next.circuit, stop, finish);
        if (finish.ring) {
          next.titles += 1;
          next.stats = {
            ...next.stats,
            finals: next.stats.finals + 1,
            eventWins: {
              ...next.stats.eventWins,
              [stop.id]: (next.stats.eventWins[stop.id] ?? 0) + 1,
            },
          };
        }
        title = finish.ring
          ? `Champion of ${stop.city}.`
          : finish.placement === 2
            ? `Runner-up in ${stop.city}.`
            : finish.placement === 3
              ? `Third in ${stop.city}.`
              : finish.placement === 5
                ? `Out in the ${stop.city} quarter-final.`
                : `Out in the ${stop.city} round of 16.`;
        description = `${farewell(stop, finish, won)}${
          finish.advances
            ? " Top three is a stamped page — the next city is open."
            : " Only a top-three finish opens the next city."
        }`;
      } else if (after) {
        nextRound = true;
        const legNote = isFinal
          ? ` Leg ${legs[0] + legs[1] + 1} · ${legs[0]}–${legs[1]}.`
          : "";
        title = isFinal
          ? `Leg won in ${stop.city}.`
          : `Through to the ${roundLabel(after.stage).toLowerCase()}.`;
        description = `${isFinal ? "Best of three — the final is still live." : `${after.opponent} is waiting.`}${legNote}`;
        resultLabel =
          after.bracket[after.stage]?.key === "final"
            ? "PLAY THE FINAL"
            : `PLAY THE ${roundLabel(after.stage).toUpperCase()}`;
        resultHint = "VIEW THE DRAW";
      }
    }
  } else if (match.mode !== "tournament" && won) payout = match.stake * 2;
  if (payout > 0 && next.perks.includes("perk-share"))
    payout = Math.round(payout * 1.1);
  next.balance += payout;
  if (payout > 0)
    next.stats = { ...next.stats, chipsEarned: next.stats.chipsEarned + payout };
  return {
    profile: next,
    result: {
      won,
      title,
      description,
      payout,
      ratingChange: next.rating - current.rating,
      nextRound,
      nextLabel: resultLabel,
      nextHint: resultHint,
    },
  };
}
