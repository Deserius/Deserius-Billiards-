// The trophy room.
//
// Every trophy is derived from the player's record, so the cabinet can show the
// locked cases with real progress instead of empty teases.

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  CircleDot,
  Coins,
  Ticket,
  Crown,
  Flame,
  Gem,
  Lock,
  Shirt,
  Sparkles,
  Star,
  Target,
  Trophy as TrophyIcon,
} from "lucide-react";
import { formatChips } from "./arena";
import type { Profile } from "./arena";
import {
  TROPHIES,
  TROPHY_ORDER,
  rewardLabel,
  trophyProgress,
} from "./trophies";
import type { Trophy, TrophyTier } from "./trophies";
import { getCue } from "./shop";

const ICONS = {
  cue: Target,
  ball: CircleDot,
  flame: Flame,
  crown: Crown,
  trophy: TrophyIcon,
  star: Star,
  gem: Gem,
  shirt: Shirt,
  coins: Coins,
} as const;

type Filter = "all" | TrophyTier | "earned";

export default function TrophyRoomPage({
  profile,
  onPlay,
}: {
  profile: Profile;
  onPlay: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const earnedIds = new Set(profile.trophies.map((award) => award.id));
  const earned = TROPHIES.filter(
    (trophy) => earnedIds.has(trophy.id) || trophyProgress(profile, trophy) >= 1,
  );
  const nextUp = TROPHIES.filter(
    (trophy) => !earned.includes(trophy),
  ).sort((a, b) => trophyProgress(profile, b) - trophyProgress(profile, a))[0];

  const shown = TROPHIES.filter((trophy) => {
    if (filter === "all") return true;
    if (filter === "earned") return earned.includes(trophy);
    return trophy.tier === filter;
  }).sort(
    (a, b) =>
      TROPHY_ORDER[a.tier] - TROPHY_ORDER[b.tier] ||
      Number(earned.includes(b)) - Number(earned.includes(a)),
  );

  const byTier = (tier: TrophyTier) =>
    TROPHIES.filter((trophy) => trophy.tier === tier && earned.includes(trophy))
      .length;

  return (
    <div className="interior-page trophy-page">
      <div className="interior-heading">
        <div>
          <span className="section-kicker">THE TROPHY ROOM</span>
          <h1>
            Silver for the <em>story.</em>
          </h1>
          <p>
            Trophies are never bought — they are earned at the table and kept
            here. Every case pays out the moment it opens: chips, free event
            entries, or a cue from the rack.
          </p>
        </div>
        <div className="trophy-summary">
          <div className="trophy-summary-main">
            <strong>
              {earned.length}
              <span>/{TROPHIES.length}</span>
            </strong>
            <span>CASES FILLED</span>
          </div>
          <div className="trophy-summary-tiers">
            {(["bronze", "silver", "gold", "platinum"] as TrophyTier[]).map((tier) => (
              <span key={tier} className={`tier-dot tier-${tier}`}>
                {byTier(tier)}
                <em>{tier.slice(0, 1).toUpperCase()}</em>
              </span>
            ))}
          </div>
        </div>
      </div>

      {nextUp && (
        <div className="trophy-next">
          <div className="trophy-next-icon">
            {(() => {
              const Icon = ICONS[nextUp.icon];
              return <Icon size={20} />;
            })()}
          </div>
          <div className="trophy-next-body">
            <span>CLOSEST TO THE CABINET</span>
            <strong>{nextUp.name}</strong>
            <div className="progress-track">
              <span style={{ width: `${trophyProgress(profile, nextUp) * 100}%` }} />
            </div>
          </div>
          <div className="trophy-next-count">
            {Math.min(nextUp.progress(profile), nextUp.goal)}
            <span>/{formatChips(nextUp.goal)}</span>
          </div>
          <button className="inline-link" onClick={onPlay}>
            PLAY <ArrowUpRight size={14} />
          </button>
        </div>
      )}

      <div className="trophy-filters" role="tablist">
        {(
          [
            ["all", "ALL CASES"],
            ["earned", "EARNED"],
            ["bronze", "BRONZE"],
            ["silver", "SILVER"],
            ["gold", "GOLD"],
            ["platinum", "PLATINUM"],
          ] as [Filter, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            role="tab"
            aria-selected={filter === value}
            className={filter === value ? "active" : ""}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="trophy-grid">
        {shown.map((trophy) => (
          <TrophyCard
            key={trophy.id}
            trophy={trophy}
            profile={profile}
            earned={earned.includes(trophy)}
          />
        ))}
      </div>

      {shown.length === 0 && (
        <div className="trophy-empty">
          <Lock size={22} />
          <p>Nothing in this case yet. The table is open.</p>
          <button className="secondary-button" onClick={onPlay}>
            <Sparkles size={15} /> PLAY A MATCH
          </button>
        </div>
      )}
    </div>
  );
}

function TrophyCard({
  trophy,
  profile,
  earned,
}: {
  trophy: Trophy;
  profile: Profile;
  earned: boolean;
}) {
  const Icon = ICONS[trophy.icon];
  const progress = trophyProgress(profile, trophy);
  const current = Math.min(trophy.progress(profile), trophy.goal);
  const award = profile.trophies.find((item) => item.id === trophy.id);
  return (
    <article
      className={`trophy-card tier-${trophy.tier} ${earned ? "is-earned" : "is-locked"}`}
    >
      <div className="trophy-medal">
        <Icon size={22} strokeWidth={1.6} />
        {earned ? (
          <span className="trophy-check">
            <Check size={11} strokeWidth={3} />
          </span>
        ) : (
          <span className="trophy-lock">
            <Lock size={10} />
          </span>
        )}
      </div>
      <div className="trophy-body">
        <span className="trophy-tier">{trophy.tier.toUpperCase()}</span>
        <h3>{trophy.name}</h3>
        <p>{trophy.blurb}</p>
        <div className="progress-track trophy-progress">
          <span style={{ width: `${progress * 100}%` }} />
        </div>
        <div className={`trophy-reward ${earned ? "is-paid" : ""}`}>
          {trophy.reward.kind === "entry" ? (
            <Ticket size={11} />
          ) : trophy.reward.kind === "cue" ? (
            <img
              className="trophy-cue-art"
              src={getCue(trophy.reward.cueId).art}
              alt=""
              loading="lazy"
            />
          ) : (
            <Coins size={11} />
          )}
          <span>{rewardLabel(trophy.reward)}</span>
          {earned && <em>PAID</em>}
        </div>
        <div className="trophy-meta">
          <span>
            {earned ? (
              <>
                <Check size={12} /> EARNED
                {award
                  ? ` ${new Date(award.at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}`
                  : ""}
              </>
            ) : (
              <>
                {formatChips(current)} / {formatChips(trophy.goal)}{" "}
                {trophy.unit ?? ""}
              </>
            )}
          </span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
      </div>
    </article>
  );
}
