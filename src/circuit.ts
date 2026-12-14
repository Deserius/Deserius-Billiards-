// The World Circuit.
//
// Six rooms, six countries, one summer. Each stop is a twenty-player knockout:
// four wins takes the city, three takes the ring, and a top-three finish is what
// the passport asks for before the next city opens. The final is a best of
// three, so a title can be a long night.
//
// Everything here is data plus pure helpers. The profile only stores which
// stops are cleared, which rings are on the shelf, and the run that is in
// progress, so a reload can put the player back at the table.

import type { Difficulty } from "./arena";
import type { TableSpec } from "./shop";

export type CircuitRound = "quarter" | "semi" | "final";

export const ROUND_SIZE = 8;

export interface CircuitHost {
  name: string;
  avatarId: string;
  /** Said once, at the door. */
  line: string;
  /** Said when the stop is won. */
  toast: string;
}

export interface CircuitStop {
  id: string;
  city: string;
  country: string;
  name: string;
  blurb: string;
  host: CircuitHost;
  entry: number;
  purse: { first: number; second: number; third: number };
  ring: {
    name: string;
    metal: string;
    stone: string;
    line: string;
    /** Studio shot of the physical ring. */
    image: string;
  };
  difficulty: Difficulty;
  /** The table this city racks on. */
  table: TableSpec;
  /** Eight names, the player is the eighth. */
  field: [string, string, string, string, string, string, string];
  accent: string;
  /** Two colours for the city card. */
  sky: [string, string];
  /** Room photograph behind the city card. */
  art: string;
}

const circuitTable = (
  id: string,
  name: string,
  maker: string,
  tagline: string,
  cloth: [number, number, number],
  rail: [string, string, string],
  cushion: [string, string, string],
  neon: string,
  swatch: string,
  accent: string,
  speed: number,
  pocket: number,
): TableSpec => ({
  id,
  name,
  maker,
  price: 0,
  tier: "Master",
  tagline,
  speed,
  pocket,
  palette: { cloth, rail, cushion, neon },
  swatch,
  accent,
});

export const STOPS: CircuitStop[] = [
  {
    id: "vegas",
    city: "Las Vegas",
    country: "United States",
    name: "The Neon Open",
    blurb:
      "A back room off the Strip with pink light, cheap ice and players who never miss. First stop on the passport.",
    host: {
      name: "Della Varga",
      avatarId: "face-04",
      line: "\"One thousand in, ten on the table. Four matches and the city is yours.\"",
      toast: "Della takes her pen out. The passport gets its first stamp.",
    },
    entry: 1000,
    purse: { first: 10000, second: 5000, third: 1000 },
    ring: {
      name: "The Neon Signet",
      metal: "#f3d38a",
      stone: "#c48bff",
      line: "A gold signet with a violet stone that glows under the strip lights.",
      image: "/rings/vegas.jpg",
    },
    difficulty: "rookie",
    table: circuitTable(
      "circuit-vegas",
      "The Strip Table",
      "Circuit",
      "Pink neon bounce and a fast, forgiving cloth.",
      [58, 22, 76],
      ["#43224f", "#2a1533", "#170c1d"],
      ["#8b3fae", "#5c2a78", "#2c1440"],
      "rgba(255,96,200,0.5)",
      "#7a2f95",
      "#ff9ad9",
      1,
      0.3,
    ),
    field: ["Roxy Blue", "Duke Calloway", "Marisol Rey", "Ace Fontaine", "Trina Vega", "Bishop", "Lucky Lane"],
    accent: "#ff7ac8",
    sky: ["#3a0f33", "#12060f"],
    art: "/circuit/vegas.jpg",
  },
  {
    id: "london",
    city: "London",
    country: "United Kingdom",
    name: "The Fog & Baize Invitational",
    blurb:
      "Velvet, brass and a two-hundred-year-old snooker hall under the Strand. They ask you to play quietly. You will not want to.",
    host: {
      name: "Mr. Pruitt",
      avatarId: "face-09",
      line: "\"Baize is a living thing, sir. It remembers every shot. Try to leave it something pleasant.\"",
      toast: "Pruitt inclines his head by exactly one degree. High praise.",
    },
    entry: 2000,
    purse: { first: 18000, second: 9000, third: 2000 },
    ring: {
      name: "The Strand Silver",
      metal: "#dfe6f2",
      stone: "#2f6b5e",
      line: "Brushed silver with an emerald chip, engraved with the hall's founding year.",
      image: "/rings/london.jpg",
    },
    difficulty: "rookie",
    table: circuitTable(
      "circuit-london",
      "The Strand Baize",
      "Circuit",
      "Slow, deep green cloth under a low brass lamp.",
      [18, 104, 74],
      ["#4a3a2a", "#2c2118", "#17110c"],
      ["#2f9a72", "#1b6b53", "#0c382c"],
      "rgba(214,178,110,0.32)",
      "#1f6b52",
      "#e7cf9a",
      0.9,
      0,
    ),
    field: ["Alfie Marsh", "Pippa Crane", "Nigel Ashdown", "Wren Hollow", "Osgood Bell", "Kit Merrow", "Bram Whitlock"],
    accent: "#8fd0b5",
    sky: ["#0f2a25", "#070d0c"],
    art: "/circuit/london.jpg",
  },
  {
    id: "tokyo",
    city: "Tokyo",
    country: "Japan",
    name: "The Shibuya Nine",
    blurb:
      "Six floors up, rain on the glass, a table lit like a stage. The fastest cloth on the circuit and nobody plays safe.",
    host: {
      name: "Reina Sato",
      avatarId: "face-19",
      line: "\"Downstairs is for tourists. Up here we play nine-ball speed with eight-ball rules. Keep up.\"",
      toast: "Reina bows, then immediately starts racking the next one.",
    },
    entry: 4000,
    purse: { first: 36000, second: 18000, third: 4000 },
    ring: {
      name: "The Shibuya Band",
      metal: "#f6e6c9",
      stone: "#ff5470",
      line: "A wide band in warm gold, set with a sliver of neon pink.",
      image: "/rings/tokyo.jpg",
    },
    difficulty: "pro",
    table: circuitTable(
      "circuit-tokyo",
      "The Rain Table",
      "Circuit",
      "Tournament-fast cloth with a tight pocket cut.",
      [32, 42, 96],
      ["#2b2f52", "#1a1d36", "#0c0e1c"],
      ["#4a63c8", "#2d3c8a", "#141a45"],
      "rgba(120,160,255,0.42)",
      "#2f3f96",
      "#9fc2ff",
      1.08,
      -0.2,
    ),
    field: ["Yuki Mori", "Kenji Aoi", "Sora Hatano", "Mika Endo", "Tatsu", "Ren Okabe", "Hana Sudo"],
    accent: "#8fb4ff",
    sky: ["#101a3d", "#070913"],
    art: "/circuit/tokyo.jpg",
  },
  {
    id: "marrakech",
    city: "Marrakech",
    country: "Morocco",
    name: "The Souk Series",
    blurb:
      "A courtyard table under lanterns and orange trees. The locals play for pride, the visitors play for the purse.",
    host: {
      name: "Hakim Zahra",
      avatarId: "face-15",
      line: "\"In the souk we bargain for everything except the break. The break is always honest.\"",
      toast: "Hakim laughs, pours the tea, and stamps the page himself.",
    },
    entry: 8000,
    purse: { first: 80000, second: 40000, third: 8000 },
    ring: {
      name: "The Atlas Coil",
      metal: "#d9a86a",
      stone: "#3fa9c9",
      line: "Hammered bronze wrapped twice, with a turquoise cabochon.",
      image: "/rings/marrakech.jpg",
    },
    difficulty: "pro",
    table: circuitTable(
      "circuit-marrakech",
      "The Courtyard Table",
      "Circuit",
      "Sun-warmed terracotta rails and a generous cut.",
      [34, 108, 92],
      ["#7a3c22", "#4d2415", "#24100a"],
      ["#c9773f", "#8d4a26", "#3f1d0f"],
      "rgba(255,166,88,0.4)",
      "#8a4a28",
      "#ffb37a",
      0.96,
      0.5,
    ),
    field: ["Yusuf Amrani", "Leila Baraka", "Omar Tazi", "Nadia Rami", "Bilal Fenn", "Sami Ouazzani", "Zahra Idrissi"],
    accent: "#ffb37a",
    sky: ["#3a1c10", "#120806"],
    art: "/circuit/marrakech.jpg",
  },
  {
    id: "reykjavik",
    city: "Reykjavík",
    country: "Iceland",
    name: "The Northern Lights Masters",
    blurb:
      "A glass hall on the harbour, aurora overhead and a table that runs like ice. Nobody here misses a thin cut.",
    host: {
      name: "Sigrún Eld",
      avatarId: "face-10",
      line: "\"The cloth is cold, the balls are cold, the nerves had better be cold too.\"",
      toast: "Sigrún nods once. Outside, the sky goes green.",
    },
    entry: 15000,
    purse: { first: 150000, second: 75000, third: 15000 },
    ring: {
      name: "The Aurora Ring",
      metal: "#cfe4ef",
      stone: "#63e0c0",
      line: "Pale steel with a stone that shifts green to violet as you turn it.",
      image: "/rings/reykjavik.jpg",
    },
    difficulty: "expert",
    table: circuitTable(
      "circuit-reykjavik",
      "The Harbour Table",
      "Circuit",
      "Cold, slick cloth — the fastest bed on the circuit.",
      [26, 88, 118],
      ["#2b4657", "#1a2c38", "#0a141b"],
      ["#4aa8c9", "#2b6f88", "#103444"],
      "rgba(120,226,255,0.4)",
      "#2f7d99",
      "#9fe9ff",
      1.12,
      -0.1,
    ),
    field: ["Sigurð Ás", "Katla Rún", "Björn Eld", "Hulda Vik", "Eirik Sæm", "Freyja Nótt", "Ari Kald"],
    accent: "#9fe9ff",
    sky: ["#0d2b38", "#050d12"],
    art: "/circuit/reykjavik.jpg",
  },
  {
    id: "monaco",
    city: "Monte Carlo",
    country: "Monaco",
    name: "The Crown Invitational",
    blurb:
      "The last table of the summer. Marble, gold leaf and a winner's cheque with too many zeroes. The passport ends here.",
    host: {
      name: "Comtesse Ysolde",
      avatarId: "face-06",
      line: "\"Everyone in this room has won something. Only one of you leaves with the crown.\"",
      toast: "The Comtesse closes the passport and hands it back with both hands.",
    },
    entry: 30000,
    purse: { first: 300000, second: 150000, third: 30000 },
    ring: {
      name: "The Crown Ring",
      metal: "#f7df9b",
      stone: "#f6f1e2",
      line: "Heavy gold, a diamond the size of a cue tip, and the circuit's crest.",
      image: "/rings/monaco.jpg",
    },
    difficulty: "expert",
    table: circuitTable(
      "circuit-monaco",
      "The Crown Table",
      "Circuit",
      "Gold-leafed rails, tournament cut, oiled to a mirror.",
      [22, 96, 78],
      ["#6b5222", "#3d2d12", "#1a1206"],
      ["#3fa87f", "#22664f", "#0d2b21"],
      "rgba(255,214,120,0.45)",
      "#2d7a5e",
      "#ffd67a",
      1.04,
      -0.3,
    ),
    field: ["Vivienne Roche", "Émile Dax", "Sofia Marchetti", "Aurel Kost", "Bianca Vale", "Théo Lune", "César Bel"],
    accent: "#ffd67a",
    sky: ["#231a08", "#0b0803"],
    art: "/circuit/monaco.jpg",
  },
];

export const STOP_IDS = STOPS.map((stop) => stop.id);

export function stopById(id: string | undefined): CircuitStop | null {
  return STOPS.find((stop) => stop.id === id) ?? null;
}

export function stopIndex(id: string): number {
  return STOPS.findIndex((stop) => stop.id === id);
}

/* ── Progress ─────────────────────────────────────────────────────────────── */

export interface CircuitProgress {
  /** Stops finished in the top three, in whatever order. */
  cleared: string[];
  /** Stops won outright — these carry a ring. */
  rings: string[];
  /** Best finish per stop: 1, 2, 3, 5 (quarter-final) or 9 (round of 16). */
  best: Record<string, number>;
}

export const EMPTY_CIRCUIT: CircuitProgress = { cleared: [], rings: [], best: {} };

/* ── The draw ─────────────────────────────────────────────────────────────
   Twenty players, five rounds. The bottom eight seeds play their way in
   before you arrive; you come in at the round of sixteen. The final is a
   best of three, so a city can take four matches to win.
--------------------------------------------------------------------------- */

export const FIELD_SIZE = 20;
/** What the bracket calls the player. */
export const YOU = "You";

export type BracketRoundKey = "playin" | "r16" | "quarter" | "semi" | "final";

export interface BracketMatch {
  a: string;
  b: string;
  winner?: string;
  /** "2–1" for a best-of-three leg score. */
  score?: string;
  /** True when the player is in this match. */
  you?: boolean;
}

export interface BracketRound {
  key: BracketRoundKey;
  label: string;
  /** Matches needed to take the round. */
  bestOf: number;
  matches: BracketMatch[];
}

export const ROUND_LABELS: Record<BracketRoundKey, string> = {
  playin: "Play-in",
  r16: "Round of 16",
  quarter: "Quarter-final",
  semi: "Semi-final",
  final: "The final",
};

const ROUND_ORDER: BracketRoundKey[] = ["playin", "r16", "quarter", "semi", "final"];

/** Names that fill out the twenty when a city only lists seven locals. */
const EXTRA_FIELD = [
  "Marco Ruiz", "Pia Lindqvist", "Dev Sharma", "Ana Beltrán", "Kwame Osei",
  "Sofia Duarte", "Ilya Volkov", "Mei Chen", "Tariq Haddad", "Nina Kovač",
  "Owen Pryce", "Rosa Delgado", "Jonas Berg", "Amina Diallo", "Hugo Marchand",
  "Yara Nasser", "Tomas Riva", "Freya Holm", "Che Diaz", "Lena Voss",
  "Ravi Menon", "Zoe Karras", "Bruno Salas", "Elif Demir", "Kai Nakamura",
  "Petra Novák", "Sam Okafor", "Lucia Moretti", "Anders Vik", "Noor Haddad",
];

/** Nineteen names for a city: its locals first, then the travelling field. */
export function fieldFor(stop: CircuitStop): string[] {
  const index = Math.max(0, stopIndex(stop.id));
  const names = [...stop.field];
  for (let i = 0; names.length < FIELD_SIZE - 1 && i < EXTRA_FIELD.length; i++) {
    const name = EXTRA_FIELD[(i + index * 5) % EXTRA_FIELD.length];
    if (!names.includes(name)) names.push(name);
  }
  return names.slice(0, FIELD_SIZE - 1);
}

const pick = (a: string, b: string) => (Math.random() < 0.5 ? a : b);

/** Seeds play to form: the better-ranked name wins about two ties in three. */
const playTie = (a: string, b: string, spread = 0.62): BracketMatch => ({
  a,
  b,
  winner: Math.random() < spread ? a : b,
});

function buildRound(
  key: BracketRoundKey,
  entrants: string[],
  youOpponent?: string,
): BracketRound {
  const bestOf = key === "final" ? 3 : 1;
  const matches: BracketMatch[] = [];
  if (key === "r16" && youOpponent) {
    matches.push({ a: YOU, b: youOpponent, you: true });
    const rest = entrants.filter((name) => name !== YOU && name !== youOpponent);
    for (let i = 0; i + 1 < rest.length; i += 2)
      matches.push({ a: rest[i], b: rest[i + 1] });
  } else {
    for (let i = 0; i + 1 < entrants.length; i += 2)
      matches.push({ a: entrants[i], b: entrants[i + 1] });
  }
  // The player's tie is always flagged so the page and the draw can find it.
  for (const match of matches)
    if (match.a === YOU || match.b === YOU) match.you = true;
  matches.sort((a, b) => Number(b.you ?? false) - Number(a.you ?? false));
  return { key, label: ROUND_LABELS[key], bestOf, matches };
}

export interface CircuitRun {
  stopId: string;
  /** Index into `bracket.rounds` for the round the player must play next. */
  stage: number;
  /** Who is across the table right now. */
  opponent: string;
  bracket: BracketRound[];
  /** Names already beaten this run. */
  beaten: string[];
  /** Legs won in the final: [you, them]. */
  legs: [number, number];
  startedAt: number;
}

export function newRun(stop: CircuitStop): CircuitRun {
  const names = fieldFor(stop);
  // The eight lowest seeds play in before the main draw.
  const playinEntrants = names.slice(names.length - 8);
  const playin = buildRound("playin", playinEntrants);
  playin.matches = playin.matches.map((match) => playTie(match.a, match.b));

  const qualified = playin.matches
    .map((match) => match.winner!)
    .filter(Boolean);
  const byes = names.slice(0, names.length - 8);
  // Draw the qualifiers against the byes; the player takes the last bye.
  const draw = [...byes, ...qualified];
  const playerFirst = qualified[qualified.length - 1] ?? draw[draw.length - 2];
    const r16 = buildRound("r16", [...draw, YOU], playerFirst);
  return {
    stopId: stop.id,
    stage: 1,
    opponent: playerFirst,
    bracket: [playin, r16],
    beaten: [],
    legs: [0, 0],
    startedAt: Date.now(),
  };
}

/** The round being played right now. */
export function currentRound(run: CircuitRun): BracketRound | null {
  return run.bracket[run.stage] ?? null;
}

/** The player's match in the current round. */
export function playerMatch(run: CircuitRun): BracketMatch | null {
  const round = currentRound(run);
  return round?.matches.find((match) => match.you) ?? null;
}

export function roundLabel(stage: number): string {
  const round = ROUND_ORDER[Math.min(Math.max(stage, 0), ROUND_ORDER.length - 1)];
  return ROUND_LABELS[round] ?? "Round of 16";
}

export function roundShort(stage: number): CircuitRound {
  const round = ROUND_ORDER[Math.min(Math.max(stage, 0), ROUND_ORDER.length - 1)];
  return round === "final" ? "final" : round === "semi" ? "semi" : "quarter";
}

/** Where the player finished, and what that pays. */
export interface Finish {
  placement: 1 | 2 | 3 | 5 | 9;
  payout: number;
  label: string;
  advances: boolean;
  ring: boolean;
}

/** Round-by-round placement when the player loses: 9th, 5th, 3rd, 2nd. */
function losingPlacement(key: BracketRoundKey): 9 | 5 | 3 | 2 {
  return key === "r16" ? 9 : key === "quarter" ? 5 : key === "semi" ? 3 : 2;
}

/**
 * Applies one finished match to the run. Simulates the rest of the round,
 * fills in the next one, and reports the finish when the run is over.
 */
export function recordResult(
  stop: CircuitStop,
  run: CircuitRun,
  won: boolean,
  legsWon?: [number, number],
): { run: CircuitRun | null; finish: Finish | null } {
  const bracket = run.bracket.map((round) => ({
    ...round,
    matches: round.matches.map((match) => ({ ...match })),
  }));
  const round = bracket[run.stage];
  if (!round) return { run: null, finish: null };
  const match = round.matches.find((item) => item.you);
  if (!match) return { run: null, finish: null };

  const isFinal = round.key === "final";
  const legs: [number, number] = isFinal
    ? (legsWon ?? [run.legs[0] + (won ? 1 : 0), run.legs[1] + (won ? 0 : 1)])
    : run.legs;

  if (isFinal) {
    match.winner = won ? YOU : match.b ? match.b : YOU;
    match.score = `${legs[0]}–${legs[1]}`;
    const decided = legs[0] >= 2 || legs[1] >= 2 || legs[0] + legs[1] >= 3;
    if (!decided) {
      // A leg is in the books, the final is not. Same round, next leg.
      return {
        run: {
          ...run,
          bracket,
          legs,
          opponent: match.b,
          beaten: run.beaten,
        },
        finish: null,
      };
    }
    if (legs[0] > legs[1]) {
      match.winner = YOU;
      return {
        run: null,
        finish: {
          placement: 1,
          payout: stop.purse.first,
          label: "Champion",
          advances: true,
          ring: true,
        },
      };
    }
    return {
      run: null,
      finish: {
        placement: 2,
        payout: stop.purse.second,
        label: "Runner-up",
        advances: true,
        ring: false,
      },
    };
  }

  if (!won) {
    match.winner = match.b;
    const placement = losingPlacement(round.key);
    const payout =
      placement === 3
        ? stop.purse.third
        : placement === 2
          ? stop.purse.second
          : 0;
    return {
      run: null,
      finish: {
        placement,
        payout,
        label:
          placement === 3
            ? "Third place"
            : placement === 5
              ? "Out in the quarter-final"
              : "Out in the round of 16",
        advances: placement <= 3,
        ring: false,
      },
    };
  }

  match.winner = YOU;
  for (const other of round.matches) {
    if (!other.you && !other.winner) other.winner = pick(other.a, other.b);
  }

  const winners = round.matches.map((item) => item.winner ?? item.a);
  const nextKey = ROUND_ORDER[ROUND_ORDER.indexOf(round.key) + 1];
  if (!nextKey) {
    return {
      run: null,
      finish: {
        placement: 1,
        payout: stop.purse.first,
        label: "Champion",
        advances: true,
        ring: true,
      },
    };
  }
  // Keep the player on the top line of the draw.
  const others = winners.filter((name) => name !== YOU);
  const nextEntrants = [YOU, ...others];
  const nextRound = buildRound(nextKey, nextEntrants, others[0]);
  const opponent = others[0] ?? "the field";

  return {
    run: {
      ...run,
      bracket: [...bracket, nextRound],
      stage: bracket.length,
      opponent,
      beaten: [...run.beaten, match.b],
      legs: nextKey === "final" ? [0, 0] : run.legs,
    },
    finish: null,
  };
}

export function isUnlocked(progress: CircuitProgress, index: number): boolean {
  if (index <= 0) return true;
  return progress.cleared.includes(STOPS[index - 1].id);
}

/** The first stop that is still open for business. */
export function currentStopIndex(progress: CircuitProgress): number {
  for (let i = 0; i < STOPS.length; i++) if (!progress.cleared.includes(STOPS[i].id)) return i;
  return STOPS.length - 1;
}

export function hasCleared(progress: CircuitProgress, id: string) {
  return progress.cleared.includes(id);
}

export function hasRing(progress: CircuitProgress, id: string) {
  return progress.rings.includes(id);
}

export function stageFromRound(round: CircuitRound | undefined): number {
  return round === "semi" ? 3 : round === "final" ? 4 : 2;
}

export function applyFinish(
  progress: CircuitProgress,
  stop: CircuitStop,
  finish: Finish,
): CircuitProgress {
  const best = { ...progress.best };
  const previous = best[stop.id] ?? 99;
  best[stop.id] = Math.min(previous, finish.placement);
  return {
    cleared:
      finish.advances && !progress.cleared.includes(stop.id)
        ? [...progress.cleared, stop.id]
        : progress.cleared,
    rings:
      finish.ring && !progress.rings.includes(stop.id)
        ? [...progress.rings, stop.id]
        : progress.rings,
    best,
  };
}

/** Short line the host says when a run ends, win or lose. */
export function farewell(stop: CircuitStop, finish: Finish, won: boolean): string {
  if (finish.placement === 1 && finish.ring) return stop.host.toast;
  if (finish.placement === 1) return `"Straight through. ${stop.city} is not finished with you yet."`;
  if (finish.placement === 2) return `"Second is a fine address. First is better."`;
  if (finish.placement === 3) return `"Third gets your money back — and a place on the next boat."`;
  return won ? `"Keep going."` : `"The door is still open. Come back sharper."`;
}
