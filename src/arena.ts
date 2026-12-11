export type Difficulty = "rookie" | "pro" | "expert";
export type MatchMode = "cpu" | "local" | "tournament";
export type TournamentId = "violet" | "midnight" | "diamond";

export interface MatchConfig {
  id: string;
  mode: MatchMode;
  opponent: string;
  difficulty: Difficulty;
  stake: number;
  tournamentRound?: "semifinal" | "final";
  tournamentName?: string;
}

export interface MatchResult {
  won: boolean;
  title: string;
  description: string;
  payout: number;
  ratingChange: number;
  nextRound: boolean;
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

export interface Profile {
  balance: number;
  rating: number;
  wins: number;
  losses: number;
  titles: number;
  lastBonus: number;
  pendingStake: number;
  tournament: ActiveTournament | null;
}

export const INITIAL_PROFILE: Profile = {
  balance: 5000,
  rating: 120,
  wins: 0,
  losses: 0,
  titles: 0,
  lastBonus: 0,
  pendingStake: 0,
  tournament: null,
};

export const LEAGUES = [
  { name: "Bronze", min: 0, color: "#db9d79" },
  { name: "Silver", min: 350, color: "#cdd9f2" },
  { name: "Gold", min: 750, color: "#f1cb7a" },
  { name: "Diamond", min: 1400, color: "#94e3f8" },
];

const STORAGE_KEY = "deserius-billiards-profile-v1";

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    /* Play remains available without storage. */
  }
}

export function loadProfile(): Profile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...INITIAL_PROFILE };
    const data = JSON.parse(saved) as Partial<Profile>;
    const number = (value: unknown, fallback: number) =>
      typeof value === "number" && Number.isFinite(value) && value >= 0
        ? Math.floor(value)
        : fallback;
    const tournament =
      data.tournament &&
      TOURNAMENTS.some((item) => item.id === data.tournament?.id) &&
      (data.tournament.round === "semifinal" ||
        data.tournament.round === "final") &&
      typeof data.tournament.firstOpponent === "string" &&
      typeof data.tournament.otherOpponent === "string" &&
      typeof data.tournament.otherWinner === "string"
        ? data.tournament
        : null;
    const pendingStake = number(data.pendingStake, 0);
    const result: Profile = {
      balance: number(data.balance, INITIAL_PROFILE.balance) + pendingStake,
      rating: number(data.rating, INITIAL_PROFILE.rating),
      wins: number(data.wins, 0),
      losses: number(data.losses, 0),
      titles: number(data.titles, 0),
      lastBonus: number(data.lastBonus, 0),
      pendingStake: 0,
      tournament,
    };
    // A reloaded one-off match is cancelled and its unsettled stake is returned.
    if (pendingStake) saveProfile(result);
    return result;
  } catch {
    return { ...INITIAL_PROFILE };
  }
}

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

export function settleProfile(
  current: Profile,
  match: MatchConfig,
  won: boolean,
  forfeited = false,
): { profile: Profile; result: MatchResult } {
  const next: Profile = {
    ...current,
    wins: current.wins + (won ? 1 : 0),
    losses: current.losses + (won ? 0 : 1),
    pendingStake: 0,
  };
  next.rating = Math.max(0, current.rating + (won ? 35 : -10));
  let payout = 0;
  let nextRound = false;
  let title = won ? "A beautiful win." : "A game well played.";
  let description = forfeited
    ? "The match was forfeited."
    : won
      ? "You owned the table tonight."
      : "Every shot is another chance to get better.";
  const active = current.tournament;
  const event = active && TOURNAMENTS.find((item) => item.id === active.id);
  if (match.mode === "tournament" && active && event) {
    if (match.tournamentRound === "semifinal" && won) {
      next.tournament = { ...active, round: "final" };
      nextRound = true;
      title = "You made the final.";
      description = `${active.otherWinner} is waiting at the next table.`;
    } else {
      if (match.tournamentRound === "final")
        payout = won ? event.champion : event.runnerUp;
      if (won && match.tournamentRound === "final") {
        next.titles++;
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
  } else if (match.mode !== "tournament" && won) payout = match.stake * 2;
  next.balance += payout;
  return {
    profile: next,
    result: {
      won,
      title,
      description,
      payout,
      ratingChange: next.rating - current.rating,
      nextRound,
    },
  };
}
