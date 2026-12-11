// Your club card, in full.
//
// Identity, record, current gear and the last few matches, with the one
// destructive action (starting over) kept behind a confirmation.

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Coins,
  Crosshair,
  Gem,
  Pencil,
  Sparkles,
  Table2,
  Trophy,
  Trash2,
  UserRound,
} from "lucide-react";
import { formatChips, getLeague } from "./arena";
import type { Profile } from "./arena";
import { AvatarBadge } from "./avatars";
import { getCue, getTable } from "./shop";
import { TROPHIES } from "./trophies";

function whenLabel(at: number) {
  const days = Math.floor((Date.now() - at) / 86_400_000);
  if (days <= 0) return "TODAY";
  if (days === 1) return "YESTERDAY";
  if (days < 7) return `${days}D AGO`;
  if (days < 30) return `${Math.floor(days / 7)}W AGO`;
  return `${Math.floor(days / 30)}MO AGO`;
}

export default function ProfilePage({
  profile,
  onEdit,
  onShop,
  onTrophies,
  onReset,
}: {
  profile: Profile;
  onEdit: () => void;
  onShop: () => void;
  onTrophies: () => void;
  onReset: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const leagueInfo = getLeague(profile.rating);
  const cue = getCue(profile.equipped.cue);
  const table = getTable(profile.equipped.table);
  const earned = profile.trophies.length;
  const winRate = profile.stats.matches
    ? Math.round((profile.wins / profile.stats.matches) * 100)
    : 0;
  const memberSince = profile.account.createdAt
    ? new Date(profile.account.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Tonight";

  return (
    <div className="interior-page profile-page">
      <div className="profile-hero">
        <div className="profile-card-large">
          <div className="club-card-top">
            <span className="club-card-brand">DESERIUS BILLIARDS</span>
            <span className="club-card-league">
              {leagueInfo.league.name.toUpperCase()}
            </span>
          </div>
          <div className="club-card-main">
            <AvatarBadge
              avatarId={profile.account.avatarId}
              photo={profile.account.photo}
              size={112}
              className="club-card-avatar"
            />
            <div className="club-card-identity">
              <strong>{profile.account.name || "Unnamed player"}</strong>
              <span>{profile.account.motto || "Member of the house"}</span>
              <small>
                <CalendarDays size={12} /> MEMBER SINCE {memberSince.toUpperCase()}
              </small>
            </div>
          </div>
          <div className="club-card-stats">
            <div>
              <span>RATING</span>
              <strong>{formatChips(profile.rating)}</strong>
            </div>
            <div>
              <span>WINS</span>
              <strong>{profile.wins}</strong>
            </div>
            <div>
              <span>TITLES</span>
              <strong>{profile.titles}</strong>
            </div>
            <div>
              <span>CHIPS</span>
              <strong>{formatChips(profile.balance)}</strong>
            </div>
          </div>
          <span className="club-card-shine" aria-hidden="true" />
        </div>

        <div className="profile-actions">
          <button className="primary-button" onClick={onEdit}>
            <Pencil size={15} /> <span className="action-label">EDIT CLUB CARD</span>
          </button>
          <button className="secondary-button" onClick={onShop}>
            <Sparkles size={15} /> <span className="action-label">THE PRO SHOP</span>{" "}
            <ArrowUpRight size={14} className="action-arrow" />
          </button>
          <button className="secondary-button" onClick={onTrophies}>
            <Trophy size={15} /> <span className="action-label">TROPHY ROOM</span>{" "}
            <ArrowUpRight size={14} className="action-arrow" />
          </button>
        </div>
      </div>

      <div className="profile-stats">
        {[
          { label: "MATCHES", value: profile.stats.matches },
          { label: "WIN RATE", value: `${winRate}%` },
          { label: "BEST STREAK", value: profile.stats.bestStreak },
          { label: "BALLS POTTED", value: profile.stats.ballsPotted },
          { label: "TROPHIES", value: `${earned}/${TROPHIES.length}` },
          { label: "TITLES", value: profile.titles },
        ].map((item) => (
          <div className="profile-stat" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      <div className="profile-columns">
        <section className="profile-panel">
          <div className="profile-panel-head">
            <span>
              <Crosshair size={14} /> IN THE CASE
            </span>
            <button className="inline-link" onClick={onShop}>
              SHOP <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="profile-gear">
            <div>
              <strong>{cue.name}</strong>
              <span>
                POWER {Math.round(cue.power * 100)} · TOUCH{" "}
                {Math.round(cue.touch * 100)} · SIGHT {Math.round(cue.sight * 100)}
              </span>
            </div>
            <div>
              <Table2 size={16} />
              <strong>{table.name}</strong>
              <span>
                CLOTH {Math.round(table.speed * 100)} · POCKETS +
                {table.pocket.toFixed(1)}
              </span>
            </div>
          </div>
          <div className="profile-league">
            <Gem size={16} />
            <div>
              <strong>{leagueInfo.league.name} League</strong>
              <span>
                {leagueInfo.next
                  ? `${formatChips(leagueInfo.next.min - profile.rating)} pts to ${leagueInfo.next.name}`
                  : "Highest league reached"}
              </span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${leagueInfo.progress}%` }} />
            </div>
          </div>
        </section>

        <section className="profile-panel">
          <div className="profile-panel-head">
            <span>
              <Coins size={14} /> RECENT NIGHTS
            </span>
            <span className="profile-panel-count">
              {profile.recent.length} OF 12
            </span>
          </div>
          {profile.recent.length === 0 ? (
            <div className="profile-empty">
              <UserRound size={20} />
              <p>No matches yet. The first one is the story.</p>
            </div>
          ) : (
            <div className="recent-list">
              {profile.recent.slice(0, 6).map((match, index) => (
                <div className="recent-row" key={`${match.at}-${index}`}>
                  <span className={`recent-mark ${match.won ? "won" : "lost"}`}>
                    {match.won ? <Check size={12} /> : "×"}
                  </span>
                  <strong>{match.opponent}</strong>
                  <span className="recent-mode">
                    {match.mode === "tournament"
                      ? "TOURNAMENT"
                      : match.mode === "local"
                        ? "FRIENDLY"
                        : match.mode === "cpu"
                          ? "CPU"
                          : "MATCH"}
                  </span>
                  {match.stake > 0 && (
                    <span className="recent-stake">
                      <Coins size={11} /> {formatChips(match.stake)}
                    </span>
                  )}
                  <span className="recent-when">{whenLabel(match.at)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="profile-danger">
        <div>
          <strong>Start over</strong>
          <span>
            Clears this player, their gear, trophies and record from the device.
            This cannot be undone.
          </span>
        </div>
        {confirmReset ? (
          <div className="profile-danger-actions">
            <button className="ghost-button" onClick={() => setConfirmReset(false)}>
              KEEP MY CLUB CARD
            </button>
            <button className="danger-button" onClick={onReset}>
              <Trash2 size={15} /> ERASE EVERYTHING
            </button>
          </div>
        ) : (
          <button className="ghost-button" onClick={() => setConfirmReset(true)}>
            <Trash2 size={15} /> RESET PROFILE
          </button>
        )}
      </div>

      <div className="profile-foot">
        <button className="inline-link" onClick={onShop}>
          FIND A BETTER CUE <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
