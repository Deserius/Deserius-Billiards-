// Match lifecycle seam.
//
// Today every match is local: the table runs in this tab and the result is
// settled from the profile we already hold. The gateway below is the contract a
// networked mode will implement — create a match, submit an outcome, receive
// the authoritative profile back — so the UI never learns how a match is
// actually played or judged.

import { settleProfile } from "../arena";
import type {
  MatchConfig,
  MatchExtras,
  MatchResult,
  Profile,
} from "../arena";

export interface MatchOutcome extends MatchExtras {
  won: boolean;
  forfeited?: boolean;
}

export interface SettledMatch {
  profile: Profile;
  result: MatchResult;
}

export interface MatchGateway {
  readonly kind: "local" | "online";
  /** Reserve the table and any stake before play begins. */
  createMatch(profile: Profile, config: MatchConfig): Promise<Profile>;
  /** Report the outcome and receive the authoritative profile and result card. */
  submitResult(
    profile: Profile,
    config: MatchConfig,
    outcome: MatchOutcome,
  ): Promise<SettledMatch>;
}

export const localMatchGateway: MatchGateway = {
  kind: "local",
  async createMatch(_profile, _config) {
    // The local table is reserved synchronously; nothing to await yet.
    return _profile;
  },
  async submitResult(profile, config, outcome) {
    return settleProfile(
      profile,
      config,
      outcome.won,
      outcome.forfeited ?? false,
      outcome,
    );
  },
};

/** Reserved for networked play: same contract, server-authoritative results. */
export const onlineMatchGateway: MatchGateway = {
  kind: "online",
  async createMatch(_profile, config) {
    const response = await fetch("/api/matches", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: config.mode, stake: config.stake }),
    });
    if (!response.ok) throw new Error("Could not open a table.");
    return (await response.json()) as Profile;
  },
  async submitResult(_profile, config, outcome) {
    const response = await fetch(`/api/matches/${config.id}/result`, {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(outcome),
    });
    if (!response.ok) throw new Error("Could not settle the match.");
    return (await response.json()) as SettledMatch;
  },
};

export const matchGateway: MatchGateway = localMatchGateway;
