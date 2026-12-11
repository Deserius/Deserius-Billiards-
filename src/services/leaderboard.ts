// Club rankings.
//
// With no server there is still a club: a fixed cast of members whose records
// are derived deterministically from their names, so the board never shuffles
// between visits. A provider interface sits in front of it — the same call will
// return real, ranked players once online accounts exist.

import type { Profile } from "../arena";
import { getLeague } from "../arena";

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarId: string;
  photo?: string | null;
  rating: number;
  wins: number;
  titles: number;
  league: string;
  you?: boolean;
}

export interface LeaderboardProvider {
  readonly kind: "local" | "online";
  fetch(profile: Profile): Promise<LeaderboardEntry[]>;
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const MEMBERS: { name: string; avatar: string }[] = [
  { name: "Nova", avatar: "av-05-1" },
  { name: "Raven", avatar: "av-10-4" },
  { name: "Mako", avatar: "av-07-2" },
  { name: "Jett", avatar: "av-08-1" },
  { name: "Onyx", avatar: "av-06-1" },
  { name: "Sage", avatar: "av-06-2" },
  { name: "Vex", avatar: "av-09-4" },
  { name: "Phantom", avatar: "av-11-1" },
  { name: "Ace", avatar: "av-01-3" },
  { name: "Delphine", avatar: "av-03-4" },
  { name: "Kestrel", avatar: "av-22-2" },
  { name: "Marlowe", avatar: "av-12-3" },
  { name: "Ivo", avatar: "av-16-1" },
  { name: "Sable", avatar: "av-10-1" },
  { name: "Wren", avatar: "av-23-2" },
  { name: "Cassius", avatar: "av-02-3" },
];

export const clubMembers = (): LeaderboardEntry[] =>
  MEMBERS.map((member) => {
    const seed = hash(member.name);
    const rating = 90 + (seed % 1450);
    const wins = 4 + (seed % 96);
    const titles = seed % 5 === 0 ? 2 : seed % 3 === 0 ? 1 : 0;
    return {
      id: `club-${member.name.toLowerCase()}`,
      name: member.name,
      avatarId: member.avatar,
      rating,
      wins,
      titles,
      league: getLeague(rating).league.name,
    };
  });

export const localLeaderboard: LeaderboardProvider = {
  kind: "local",
  async fetch(profile) {
    const board = clubMembers();
    if (profile.account.name.trim())
      board.push({
        id: profile.account.id || "you",
        name: profile.account.name,
        avatarId: profile.account.avatarId,
        photo: profile.account.photo,
        rating: profile.rating,
        wins: profile.wins,
        titles: profile.titles,
        league: getLeague(profile.rating).league.name,
        you: true,
      });
    return board.sort((a, b) => b.rating - a.rating || b.wins - a.wins);
  },
};

export const leaderboardProvider: LeaderboardProvider = localLeaderboard;

export function rankOf(entries: LeaderboardEntry[]) {
  const index = entries.findIndex((entry) => entry.you);
  return index < 0 ? null : index + 1;
}
