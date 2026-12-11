// Club rankings.
//
// The board is fetched through the leaderboard provider, never computed here:
// today it returns the seeded club plus this player, later it will return the
// real table. Podium, ladder and the player's own row share one render path.

import { useEffect, useState } from "react";
import { ArrowUpRight, Crown, Medal, Sparkles, Trophy } from "lucide-react";
import { formatChips, getLeague } from "./arena";
import type { Profile } from "./arena";
import { AvatarBadge } from "./avatars";
import { leaderboardProvider, rankOf } from "./services";
import type { LeaderboardEntry } from "./services";

export default function LeaderboardPage({
  profile,
  onPlay,
}: {
  profile: Profile;
  onPlay: () => void;
}) {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [scope, setScope] = useState<"club" | "league">("club");

  useEffect(() => {
    let alive = true;
    void leaderboardProvider.fetch(profile).then((board) => {
      if (alive) setEntries(board);
    });
    return () => {
      alive = false;
    };
  }, [profile.rating, profile.wins, profile.titles, profile.account.name]);

  const league = getLeague(profile.rating).league;
  const rows = (entries ?? []).filter(
    (entry) => scope === "club" || entry.league === league.name,
  );
  const rank = entries ? rankOf(entries) : null;
  const podium = (entries ?? []).slice(0, 3);

  return (
    <div className="interior-page leaderboard-page">
      <div className="interior-heading">
        <div>
          <span className="section-kicker">CLUB RANKINGS</span>
          <h1>
            The ladder. <em>Your name on it.</em>
          </h1>
          <p>
            Ranked by league points, then by wins. The club board spans every
            member of the house; the league board is your own division.
          </p>
        </div>
        <div className="board-rank-card">
          <span>YOUR POSITION</span>
          <strong>{rank ? `#${rank}` : "—"}</strong>
          <small>
            {formatChips(profile.rating)} pts · {league.name}
          </small>
        </div>
      </div>

      <div className="board-scope" role="tablist">
        <button
          role="tab"
          aria-selected={scope === "club"}
          className={scope === "club" ? "active" : ""}
          onClick={() => setScope("club")}
        >
          WHOLE CLUB
        </button>
        <button
          role="tab"
          aria-selected={scope === "league"}
          className={scope === "league" ? "active" : ""}
          onClick={() => setScope("league")}
        >
          {league.name.toUpperCase()} LEAGUE
        </button>
      </div>

      {!entries ? (
        <div className="board-skeleton" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className="podium">
            {podium.map((entry, index) => (
              <div
                className={`podium-card place-${index + 1} ${entry.you ? "is-you" : ""}`}
                key={entry.id}
              >
                <span className="podium-place">
                  {index === 0 ? <Crown size={18} /> : <Medal size={16} />}
                  {index + 1}
                </span>
                <AvatarBadge
                  avatarId={entry.avatarId}
                  photo={entry.photo}
                  size={index === 0 ? 74 : 60}
                />
                <strong>{entry.name}</strong>
                <span className="podium-points">{formatChips(entry.rating)} PTS</span>
                <small>
                  {entry.league} · {entry.wins} wins
                </small>
              </div>
            ))}
          </div>

          <div className="board-table" role="table" aria-label="Club rankings">
            <div className="board-row board-head" role="row">
              <span>#</span>
              <span>MEMBER</span>
              <span>LEAGUE</span>
              <span>WINS</span>
              <span>TITLES</span>
              <span>POINTS</span>
            </div>
            {rows.map((entry) => {
              const position = (entries ?? []).indexOf(entry) + 1;
              return (
                <div
                  className={`board-row ${entry.you ? "is-you" : ""}`}
                  role="row"
                  key={entry.id}
                >
                  <span className="board-rank">{position}</span>
                  <span className="board-member">
                    <AvatarBadge
                      avatarId={entry.avatarId}
                      photo={entry.photo}
                      size={34}
                    />
                    <strong>{entry.name}</strong>
                    {entry.you && <em>YOU</em>}
                  </span>
                  <span className="board-league">{entry.league}</span>
                  <span>{entry.wins}</span>
                  <span>{entry.titles}</span>
                  <span className="board-points">
                    {formatChips(entry.rating)}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="board-footer">
        <span className="board-note">
          <Trophy size={14} /> Club members are house records for now — real
          players join this board with online accounts.
        </span>
        <button className="inline-link" onClick={onPlay}>
          CLIMB THE LADDER <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="board-legend">
        <span>
          <Sparkles size={13} /> A win is +35 points, a loss is −10.
        </span>
      </div>
    </div>
  );
}
