// ── Service layer ────────────────────────────────────────────────────────────
//
// The club is built so that adding online play later is a wiring change, not a
// rewrite. Every capability the UI needs sits behind one interface:
//
//   storage.ts           KeyValueStore        local / session / memory / remote
//   profileRepository.ts ProfileRepository    localStorage today, account API later
//   matchService.ts      MatchGateway         local table today, server-authoritative
//                                             results later
//   leaderboard.ts       LeaderboardProvider  seeded club board today, real ranks
//                                             later
//   account.ts           Account              local identity today, hosted identity
//                                             later (same fields)
//
// Components import from this module, never from localStorage, fetch or the
// repository implementations directly.

export { appStore, browserStore, memoryStore } from "./storage";
export type { KeyValueStore } from "./storage";
export {
  profileRepository,
  LocalProfileRepository,
  RemoteProfileRepository,
} from "./profileRepository";
export type { ProfileRepository } from "./profileRepository";
export {
  localMatchGateway,
  onlineMatchGateway,
  matchGateway,
} from "./matchService";
export type {
  MatchGateway,
  MatchOutcome,
  SettledMatch,
} from "./matchService";
export {
  leaderboardProvider,
  localLeaderboard,
  clubMembers,
  rankOf,
} from "./leaderboard";
export type { LeaderboardEntry, LeaderboardProvider } from "./leaderboard";
export {
  createAccount,
  withAccount,
  readProfilePhoto,
  cleanName,
  nameError,
  newAccountId,
  NAME_MAX,
  MOTTO_MAX,
} from "./account";
