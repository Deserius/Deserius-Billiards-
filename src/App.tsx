import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  ChevronRight,
  CircleHelp,
  Coins,
  Crown,
  Gem,
  Home,
  LockKeyhole,
  Menu,
  Plane,
  Play,
  Sparkles,
  Store,
  Swords,
  Target,
  Ticket,
  Timer,
  Trophy,
  Users,
  UsersRound,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import GameRoom from "./GameRoom";
import HelpCenter from "./HelpCenter";
import type { HelpSection } from "./HelpCenter";
import SplashScreen from "./SplashScreen";
import AccountStudio from "./AccountStudio";
import ShopPage from "./ShopPage";
import LeaderboardPage from "./LeaderboardPage";
import TrophyRoomPage from "./TrophyRoomPage";
import ProfilePage from "./ProfilePage";
import CircuitPage from "./CircuitPage";
import { AvatarBadge } from "./avatars";
import { sfx } from "./audio";
import { voice } from "./voice";
import {
  formatChips,
  getLeague,
  hasAccount,
  INITIAL_PROFILE,
  LEAGUES,
  newTournament,
  settleProfile,
  TOURNAMENTS,
} from "./arena";
import type {
  Account,
  ActiveTournament,
  Difficulty,
  GameVariant,
  MatchConfig,
  MatchResult,
  Profile,
  Tournament,
} from "./arena";
import {
  CUES,
  PERKS,
  POWER_UPS,
  TABLES,
  boostMultipliers,
  getCue,
  getTable,
} from "./shop";
import type { ShopTab } from "./shop";
import { grantTrophies, TROPHIES } from "./trophies";
import { newRun, roundLabel, stopById } from "./circuit";
import type { CircuitRun, CircuitStop } from "./circuit";
import { profileRepository } from "./services";

type Page =
  | "lounge"
  | "circuit"
  | "tournaments"
  | "leagues"
  | "shop"
  | "leaderboard"
  | "trophies"
  | "profile";
type SetupMode = "cpu" | "local";
const HALL = "/images/deserius-neon-pool-hall.jpg";
const TROPHY_TOTAL = TROPHIES.length;

const PAGE_LABELS: Record<Page, string> = {
  lounge: "THE LOUNGE",
  circuit: "THE WORLD CIRCUIT",
  tournaments: "TOURNAMENTS",
  leagues: "MY LEAGUE",
  shop: "THE PRO SHOP",
  leaderboard: "CLUB RANKINGS",
  trophies: "TROPHY ROOM",
  profile: "MY CLUB CARD",
};

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <div className="brand-mark">
        <img src="/icons/icon-128.png" alt="" width={28} height={28} />
        <i />
      </div>
      <div className="brand-wordmark">
        <strong>DESERIUS</strong>
        <small>BILLIARDS</small>
      </div>
    </div>
  );
}

function ChipIcon({ size = 17 }: { size?: number }) {
  return <Coins size={size} className="chip-icon" strokeWidth={1.8} />;
}

function Sidebar({
  page,
  onPage,
  onPlay,
  profile,
  onBonus,
  onHelp,
  open,
  onClose,
}: {
  page: Page;
  onPage: (page: Page) => void;
  onPlay: () => void;
  profile: Profile;
  onBonus: () => void;
  onHelp: () => void;
  open: boolean;
  onClose: () => void;
}) {
  const bonusAvailable = Date.now() - profile.lastBonus >= 24 * 60 * 60 * 1000;
  const league = getLeague(profile.rating).league;
  const go = (next: Page) => {
    onPage(next);
    onClose();
  };
  return (
    <aside className={`sidebar ${open ? "is-open" : ""}`} aria-label="Club navigation">
      <div className="sidebar-head">
        <Brand />
        <button className="drawer-close" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>
      <div className="nav-caption">YOUR CLUB</div>
      <nav className="side-nav" aria-label="Main navigation">
        <button
          className={page === "lounge" ? "active" : ""}
          onClick={() => go("lounge")}
        >
          <Home size={18} />
          <span>The Lounge</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <button
          onClick={() => {
            onPlay();
            onClose();
          }}
        >
          <Target size={18} />
          <span>Play a Match</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <button
          className={page === "tournaments" ? "active" : ""}
          onClick={() => go("tournaments")}
        >
          <Trophy size={18} />
          <span>Tournaments</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <button
          className={page === "circuit" ? "active" : ""}
          onClick={() => go("circuit")}
        >
          <Plane size={18} />
          <span>The World Circuit</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <button
          className={page === "leagues" ? "active" : ""}
          onClick={() => go("leagues")}
        >
          <Gem size={18} />
          <span>My League</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <div className="nav-caption nav-caption-inner">THE CLUB</div>
        <button
          className={page === "shop" ? "active" : ""}
          onClick={() => go("shop")}
        >
          <Store size={18} />
          <span>The Pro Shop</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <button
          className={page === "leaderboard" ? "active" : ""}
          onClick={() => go("leaderboard")}
        >
          <Users size={18} />
          <span>Club Rankings</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <button
          className={page === "trophies" ? "active" : ""}
          onClick={() => go("trophies")}
        >
          <Trophy size={18} />
          <span>Trophy Room</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
        <div className="nav-caption nav-caption-inner">HOUSE</div>
        <button
          onClick={() => {
            onHelp();
            onClose();
          }}
        >
          <CircleHelp size={18} />
          <span>Help &amp; About</span>
          <ChevronRight size={14} className="nav-arrow" />
        </button>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-separator" />
        <button className="drawer-help" onClick={onHelp}>
          <span className="drawer-help-icon">
            <BookOpen size={16} />
          </span>
          <span>
            <strong>House manual</strong>
            <small>Every rule, control and mode</small>
          </span>
          <ArrowUpRight size={15} />
        </button>
        <button
          className="sidebar-profile"
          onClick={() => {
            onPage("profile");
            onClose();
          }}
        >
          <AvatarBadge
            avatarId={profile.account.avatarId}
            photo={profile.account.photo}
            size={40}
          />
          <div>
            <strong>{profile.account.name || "Create your card"}</strong>
            <span>{league.name} League</span>
          </div>
          <span className="profile-online" title="Local profile" />
        </button>
        <button
          className="daily-button"
          onClick={onBonus}
          disabled={!bonusAvailable}
        >
          <span className="daily-icon">
            <Sparkles size={16} />
          </span>
          <span>
            <strong>Daily bonus</strong>
            <small>
              {bonusAvailable
                ? "Claim 1,000 play chips"
                : "Come back in 24 hours"}
            </small>
          </span>
          <ArrowUpRight size={15} />
        </button>
        <div className="offline-label">
          <span /> LOCAL PLAY ONLY
        </div>
      </div>
    </aside>
  );
}

function Topbar({
  page,
  profile,
  sound,
  onToggleSound,
  onMenu,
  onProfile,
}: {
  page: Page;
  profile: Profile;
  sound: boolean;
  onToggleSound: () => void;
  onMenu: () => void;
  onProfile: () => void;
}) {
  return (
    <header className="topbar">
      <button className="icon-button menu-toggle" onClick={onMenu} aria-label="Open menu">
        <Menu size={19} />
      </button>
      <div className="breadcrumbs">
        <span>DESERIUS</span>
        <ChevronRight size={13} />
        <strong>{PAGE_LABELS[page]}</strong>
      </div>
      <div className="topbar-right">
        <button
          className="icon-button sound-toggle"
          onClick={onToggleSound}
          aria-label={sound ? "Mute sound" : "Turn sound on"}
          title={sound ? "Sound on" : "Sound off"}
        >
          {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
        <div className="wallet">
          <ChipIcon />
          <strong>{formatChips(profile.balance)}</strong>
          <span>PLAY CHIPS</span>
        </div>
        <button
          className="top-avatar"
          onClick={onProfile}
          title="Your club card"
          aria-label="Open your club card"
        >
          <AvatarBadge
            avatarId={profile.account.avatarId}
            photo={profile.account.photo}
            size={40}
          />
        </button>
      </div>
    </header>
  );
}

function Lounge({
  onPlay,
  onTournaments,
  onLocal,
  onLeague,
  onShop,
  onTrophies,
  onSpeed,
  profile,
}: {
  onPlay: () => void;
  onTournaments: () => void;
  onLocal: () => void;
  onLeague: () => void;
  onShop: () => void;
  onTrophies: () => void;
  onSpeed: () => void;
  profile: Profile;
}) {
  const { league, next, progress } = getLeague(profile.rating);
  return (
    <div className="lounge-page page-enter">
      <section
        className="lounge-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(11,6,22,.97) 0%, rgba(13,7,28,.83) 30%, rgba(15,7,29,.18) 72%), linear-gradient(0deg, rgba(12,8,24,.76), transparent 50%), url(${HALL})`,
        }}
      >
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line" /> THE ULTIMATE POOL LOUNGE
          </div>
          <h1 className="metal-title hero-title">
            <span>DESERIUS</span>
            <span>BILLIARDS</span>
          </h1>
          <p>
            Good nights. Great shots.
            <br />
            <span>Find your place at the table.</span>
          </p>
          <div className="hero-actions">
            <button className="primary-button hero-primary" onClick={onPlay}>
              <Play size={15} fill="currentColor" /> PLAY A MATCH{" "}
              <ArrowRight size={17} />
            </button>
            <button className="hero-link" onClick={onTournaments}>
              EXPLORE TOURNAMENTS <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
        <div className="hero-edge">
          EIGHT BALL <span /> AFTER DARK
        </div>
      </section>
      <section className="lounge-bottom">
        <div className="section-heading">
          <div>
            <div className="section-kicker">MAKE YOUR NEXT MOVE</div>
            <h2>
              Your table awaits<span>.</span>
            </h2>
          </div>
          <p>However you play, there's a place for you here.</p>
        </div>
        <div className="lounge-grid">
          <button className="mode-tile" onClick={onPlay}>
            <span className="mode-icon mode-purple">
              <Bot size={21} />
            </span>
            <span className="mode-copy">
              <strong>Play the CPU</strong>
              <small>Find your rhythm, your way.</small>
              <em>
                SOLO MATCH <ArrowRight size={13} />
              </em>
            </span>
            <ArrowUpRight className="mode-corner" size={16} />
          </button>
          <button className="mode-tile" onClick={onLocal}>
            <span className="mode-icon mode-pink">
              <UsersRound size={21} />
            </span>
            <span className="mode-copy">
              <strong>Play a friend</strong>
              <small>Bring a little friendly rivalry.</small>
              <em>
                SAME DEVICE <ArrowRight size={13} />
              </em>
            </span>
            <ArrowUpRight className="mode-corner" size={16} />
          </button>
          <button className="mode-tile" onClick={onTournaments}>
            <span className="mode-icon mode-gold">
              <Trophy size={21} />
            </span>
            <span className="mode-copy">
              <strong>Enter a tournament</strong>
              <small>Go for the title and play chips.</small>
              <em>
                VIEW EVENTS <ArrowRight size={13} />
              </em>
            </span>
            <ArrowUpRight className="mode-corner" size={16} />
          </button>
          <button className="mode-tile" onClick={onSpeed}>
            <span className="mode-icon mode-teal">
              <Timer size={21} />
            </span>
            <span className="mode-copy">
              <strong>Speed pool</strong>
              <small>Fifteen balls, one clock, no mercy.</small>
              <em>
                {profile.speed?.times?.[0]
                  ? `BEST ${(profile.speed.times[0].ms / 1000).toFixed(2)}s`
                  : "TOP 10 TIMES"}{" "}
                <ArrowRight size={13} />
              </em>
            </span>
            <ArrowUpRight className="mode-corner" size={16} />
          </button>
          <button className="league-tile" onClick={onLeague}>
            <div className="league-tile-top">
              <span>YOUR LEAGUE</span>
              <ArrowUpRight size={16} />
            </div>
            <div className="league-tile-body">
              <div className="league-medal">
                <Gem size={21} />
              </div>
              <div>
                <strong>{league.name} League</strong>
                <small>{formatChips(profile.rating)} league points</small>
              </div>
            </div>
            <div className="progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="league-progress-copy">
              <span>
                {next ? `NEXT: ${next.name.toUpperCase()}` : "HIGHEST LEAGUE"}
              </span>
              <span>
                {next
                  ? `${formatChips(next.min - profile.rating)} PTS TO GO`
                  : "MAX RANK"}
              </span>
            </div>
          </button>
        </div>

        <div className="club-strip">
          <button className="club-strip-card" onClick={onShop}>
            <span className="club-strip-icon">
              <Store size={19} />
            </span>
            <span className="club-strip-copy">
              <strong>The Pro Shop</strong>
              <small>
                {getCue(profile.equipped.cue).name} ·{" "}
                {getTable(profile.equipped.table).name}
              </small>
            </span>
            <span className="club-strip-action">
              SPEND CHIPS <ArrowUpRight size={14} />
            </span>
          </button>
          <button className="club-strip-card" onClick={onTrophies}>
            <span className="club-strip-icon gold">
              <Trophy size={19} />
            </span>
            <span className="club-strip-copy">
              <strong>Trophy Room</strong>
              <small>
                {profile.trophies.length} of {TROPHY_TOTAL} cases filled
              </small>
            </span>
            <span className="club-strip-action">
              OPEN THE CABINET <ArrowUpRight size={14} />
            </span>
          </button>
        </div>
      </section>
      <div className="lounge-footer">
        <span>
          <span className="footer-dot" /> YOUR PRIVATE POOL CLUB
        </span>
        <span>
          VIRTUAL PLAY CHIPS ONLY <i /> NO CASH VALUE
        </span>
      </div>
    </div>
  );
}

function TournamentBracket({ active }: { active: ActiveTournament }) {
  const event = TOURNAMENTS.find((item) => item.id === active.id);
  if (!event) return null;
  const final = active.round === "final";
  return (
    <section className="tournament-bracket" aria-label="Tournament bracket">
      <div className="bracket-heading">
        <span>THE BRACKET</span>
        <small>{final ? "FINAL ROUND" : "SEMIFINALS"}</small>
      </div>
      <div className="bracket-grid">
        <div className="bracket-round">
          <span>SEMIFINAL 01</span>
          <strong>
            You <i>VS</i> {active.firstOpponent}
          </strong>
          <small>{final ? "YOU ADVANCED" : "YOUR NEXT MATCH"}</small>
        </div>
        <div className="bracket-round">
          <span>SEMIFINAL 02</span>
          <strong>
            {event.opponents[1]} <i>VS</i> {event.opponents[2]}
          </strong>
          <small>
            {final
              ? `${active.otherWinner.toUpperCase()} ADVANCED`
              : "SIMULATED CPU MATCH"}
          </small>
        </div>
        <div className="bracket-round bracket-final">
          <span>THE FINAL</span>
          <strong>
            {final ? "You" : "TBD"} <i>VS</i>{" "}
            {final ? active.otherWinner : "TBD"}
          </strong>
          <small>{final ? "YOUR NEXT MATCH" : "AWAITING RESULTS"}</small>
        </div>
      </div>
    </section>
  );
}

function TournamentPage({
  profile,
  onEnter,
  onPlay,
}: {
  profile: Profile;
  onEnter: (tournament: Tournament) => void;
  onPlay: () => void;
}) {
  const active = profile.tournament;
  return (
    <div className="interior-page page-enter">
      <div className="interior-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> THE ROAD TO THE TITLE
          </div>
          <h1>
            Play for <em>something more.</em>
          </h1>
          <p>Three events. Four players. One shot at the title.</p>
        </div>
        <div className="heading-mark">
          <Trophy size={30} strokeWidth={1.2} />
        </div>
      </div>
      {!active && profile.freeEntries > 0 && (
        <div className="free-entry-note">
          <span className="free-entry-icon">
            <Ticket size={16} />
          </span>
          <div>
            <strong>
              {profile.freeEntries === 1
                ? "One free entry in your pocket"
                : `${profile.freeEntries} free entries in your pocket`}
            </strong>
            <span>
              Won from the trophy cabinet. They are spent before your chips.
            </span>
          </div>
        </div>
      )}
      {active && (
        <>
          <div className="active-event">
            <div className="active-event-icon">
              <Zap size={18} />
            </div>
            <div>
              <span>YOUR TOURNAMENT IS IN PROGRESS</span>
              <strong>
                {TOURNAMENTS.find((item) => item.id === active.id)?.name}{" "}
                <i>/</i> {active.round === "final" ? "Final" : "Semifinal"}
              </strong>
            </div>
            <button
              className="primary-button"
              onClick={() =>
                onEnter(TOURNAMENTS.find((item) => item.id === active.id)!)
              }
            >
              RESUME EVENT <ArrowRight size={16} />
            </button>
          </div>
          <TournamentBracket active={active} />
        </>
      )}
      <div className="event-heading">
        <div>
          <span className="section-kicker">PICK YOUR EVENT</span>
          <h2>
            On the calendar<span>.</span>
          </h2>
        </div>
        <span className="event-count">LOCAL CPU TOURNAMENTS</span>
      </div>
      <div className="tournament-list">
        {TOURNAMENTS.map((item, index) => {
          const locked = profile.rating < item.requiredRating;
          const hasFree = profile.freeEntries > 0;
          const insufficient = profile.balance < item.entry && !hasFree;
          const isActive = active?.id === item.id;
          const anotherActive = Boolean(active && !isActive);
          return (
            <article
              className={`tournament-row event-${item.accent}`}
              key={item.id}
            >
              <div className="event-art">
                <span className="event-number">0{index + 1}</span>
                <Trophy size={37} strokeWidth={1.05} />
                <span className="event-art-caption">
                  DESERIUS <i /> SERIES
                </span>
              </div>
              <div className="event-copy">
                <div className="event-overline">
                  {locked
                    ? `UNLOCKS AT ${formatChips(item.requiredRating)} POINTS`
                    : "4 PLAYER  /  SINGLE ELIMINATION"}
                </div>
                <h3>{item.name}</h3>
                <p>{item.subtitle}</p>
                <div className="event-meta">
                  <span>
                    ENTRY{" "}
                    <strong>
                      {hasFree ? (
                        <>
                          <Ticket size={13} /> FREE
                        </>
                      ) : (
                        <>
                          <ChipIcon size={13} /> {formatChips(item.entry)}
                        </>
                      )}
                    </strong>
                  </span>
                  <span>
                    CHAMPION{" "}
                    <strong>
                      <ChipIcon size={13} /> {formatChips(item.champion)}
                    </strong>
                  </span>
                </div>
              </div>
              <div className="event-action">
                <button
                  className="event-button"
                  disabled={
                    !isActive && (locked || insufficient || anotherActive)
                  }
                  onClick={() => onEnter(item)}
                >
                  {isActive ? (
                    "RESUME"
                  ) : locked ? (
                    <>
                      <LockKeyhole size={14} /> LOCKED
                    </>
                  ) : anotherActive ? (
                    "EVENT IN PROGRESS"
                  ) : insufficient ? (
                    "NOT ENOUGH CHIPS"
                  ) : hasFree ? (
                    <>
                      <Ticket size={14} /> ENTER FREE
                    </>
                  ) : (
                    "ENTER EVENT"
                  )}{" "}
                  {!locked && !insufficient && !anotherActive && (
                    <ArrowRight size={15} />
                  )}
                </button>
                <small>
                  {isActive
                    ? `NEXT: ${active.round.toUpperCase()}`
                    : `${item.difficulty.toUpperCase()} CPU`}
                </small>
              </div>
            </article>
          );
        })}
      </div>
      <div className="page-footnote">
        <CircleHelp size={15} /> Events are played locally against CPU
        opponents. Prizes are virtual play chips with no cash value.{" "}
        <button onClick={onPlay}>
          PLAY A MATCH <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}

function LeaguePage({
  profile,
  onPlay,
  onTournaments,
}: {
  profile: Profile;
  onPlay: () => void;
  onTournaments: () => void;
}) {
  const { league, next, progress } = getLeague(profile.rating);
  const matches = profile.wins + profile.losses;
  return (
    <div className="interior-page page-enter league-page">
      <div className="interior-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> EVERY SHOT COUNTS
          </div>
          <h1>
            Make your <em>mark.</em>
          </h1>
          <p>Win matches, earn points, and rise through the leagues.</p>
        </div>
        <div className="heading-mark">
          <Gem size={30} strokeWidth={1.2} />
        </div>
      </div>
      <div className="league-overview">
        <div className="league-emblem">
          <div>
            <Gem size={48} strokeWidth={1.2} />
          </div>
          <span>DESERIUS LEAGUE</span>
        </div>
        <div className="league-overview-copy">
          <span className="section-kicker">YOUR CURRENT LEAGUE</span>
          <h2>
            {league.name} <em>League</em>
          </h2>
          <p>
            {formatChips(profile.rating)} league points{" "}
            {next
              ? `/ ${formatChips(next.min)} to ${next.name}`
              : "/ highest league reached"}
          </p>
          <div className="progress-track large-progress">
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="league-progress-copy">
            <span>{league.name.toUpperCase()}</span>
            <span>{next?.name.toUpperCase() ?? "MAX RANK"}</span>
          </div>
        </div>
        <div className="league-stats">
          <div>
            <strong>{profile.wins}</strong>
            <span>WINS</span>
          </div>
          <div>
            <strong>
              {matches ? Math.round((profile.wins / matches) * 100) : 0}%
            </strong>
            <span>WIN RATE</span>
          </div>
          <div>
            <strong>{profile.titles}</strong>
            <span>TITLES</span>
          </div>
        </div>
      </div>
      <div className="event-heading league-heading">
        <div>
          <span className="section-kicker">THE CLIMB</span>
          <h2>
            Four leagues. One journey<span>.</span>
          </h2>
        </div>
        <button className="inline-link" onClick={onTournaments}>
          VIEW EVENTS <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="league-list">
        {LEAGUES.map((item, i) => (
          <div
            className={`league-row ${item.name === league.name ? "current" : ""}`}
            key={item.name}
          >
            <span className="league-index">0{i + 1}</span>
            <div className="league-row-icon" style={{ color: item.color }}>
              <Gem size={20} />
            </div>
            <div>
              <strong>{item.name} League</strong>
              <small>{formatChips(item.min)}+ POINTS</small>
            </div>
            <span className="league-row-status">
              {item.name === league.name ? (
                <>
                  <Check size={14} /> CURRENT LEAGUE
                </>
              ) : profile.rating >= item.min ? (
                "UNLOCKED"
              ) : (
                "LOCKED"
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="league-cta">
        <span>Ready to keep climbing?</span>
        <button className="primary-button" onClick={onPlay}>
          PLAY A MATCH <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

function SetupDialog({
  mode,
  setMode,
  variant,
  setVariant,
  difficulty,
  setDifficulty,
  stake,
  setStake,
  profile,
  onClose,
  onStart,
}: {
  mode: SetupMode;
  setMode: (mode: SetupMode) => void;
  variant: GameVariant;
  setVariant: (variant: GameVariant) => void;
  difficulty: Difficulty;
  setDifficulty: (difficulty: Difficulty) => void;
  stake: number;
  setStake: (stake: number) => void;
  profile: Profile;
  onClose: () => void;
  onStart: () => void;
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <div
        className="dialog setup-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="setup-title"
      >
        <button className="dialog-close" onClick={onClose} aria-label="Close">
          <X size={19} />
        </button>
        <div className="dialog-kicker">YOUR TABLE IS READY</div>
        <h2 id="setup-title">
          Let's play<span>.</span>
        </h2>
        <p>Set the scene for your next great game.</p>
        <div className="form-label">THE GAME</div>
        <div className="option-group game-group">
          {(
            [
              ["eight", "8-BALL", "Solids, stripes, the 8"],
              ["nine", "9-BALL", "Lowest ball first"],
            ] as [GameVariant, string, string][]
          ).map(([id, label, hint]) => (
            <button
              key={id}
              className={variant === id ? "selected" : ""}
              onClick={() => setVariant(id)}
              title={hint}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="form-label">CHOOSE YOUR OPPONENT</div>
        <div className="opponent-options">
          <button
            className={mode === "cpu" ? "selected" : ""}
            onClick={() => setMode("cpu")}
          >
            <Bot size={19} />
            <span>
              <strong>Play the CPU</strong>
              <small>Solo match</small>
            </span>
            {mode === "cpu" && <Check size={16} />}
          </button>
          <button
            className={mode === "local" ? "selected" : ""}
            onClick={() => setMode("local")}
          >
            <UsersRound size={19} />
            <span>
              <strong>Play a friend</strong>
              <small>Same device</small>
            </span>
            {mode === "local" && <Check size={16} />}
          </button>
        </div>
        {mode === "cpu" && (
          <>
            <div className="form-label">CPU DIFFICULTY</div>
            <div className="option-group">
              {(["rookie", "pro", "expert"] as Difficulty[]).map((item) => (
                <button
                  key={item}
                  className={difficulty === item ? "selected" : ""}
                  onClick={() => setDifficulty(item)}
                >
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="form-label wager-label">
          WAGER <span>PLAY CHIPS ONLY</span>
        </div>
        <div className="option-group wager-group">
          {[0, 100, 500, 1000].map((amount) => (
            <button
              key={amount}
              className={stake === amount ? "selected" : ""}
              disabled={amount > profile.balance}
              onClick={() => setStake(amount)}
            >
              {amount ? formatChips(amount) : "FRIENDLY"}
            </button>
          ))}
        </div>
        <div className="wager-summary">
          <span>{stake ? "WINNER TAKES" : "NO STAKE"}</span>
          <strong>
            {stake ? (
              <>
                <ChipIcon size={15} /> {formatChips(stake * 2)}{" "}
                <small>PLAY CHIPS</small>
              </>
            ) : (
              "JUST GOOD POOL"
            )}
          </strong>
        </div>
        <button
          className="primary-button dialog-full-button"
          onClick={onStart}
          disabled={stake > profile.balance}
        >
          BREAK THE RACK <ArrowRight size={16} />
        </button>
        <div className="setup-note">
          Play chips are virtual, have no cash value, and are stored on this
          device.{" "}
          {mode === "local"
            ? "Your profile is Player 1."
            : "Online matchmaking is not connected."}
        </div>
      </div>
    </div>
  );
}

function SpeedLadderDialog({
  profile,
  onClose,
  onStart,
}: {
  profile: Profile;
  onClose: () => void;
  onStart: () => void;
}) {
  const times = profile.speed?.times ?? [];
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="dialog speed-dialog" role="dialog" aria-modal="true">
        <button className="dialog-close" onClick={onClose} aria-label="Close">
          <X size={19} />
        </button>
        <div className="dialog-kicker">FIFTEEN BALLS · ONE CLOCK</div>
        <h2>
          Speed pool<span>.</span>
        </h2>
        <p>
          Break, then clear all fifteen balls as fast as you can. Any ball, any
          order. Scratching costs you time, nothing else. Your ten fastest
          clearances live on this device.
        </p>
        <div className="speed-ladder">
          {times.length === 0 ? (
            <div className="speed-empty">No times yet — the clock is waiting.</div>
          ) : (
            times.map((entry, index) => (
              <div className="speed-row" key={`${entry.ms}-${entry.at}`}>
                <span className={`speed-rank${index === 0 ? " is-best" : ""}`}>
                  {index + 1}
                </span>
                <strong>{(entry.ms / 1000).toFixed(2)}s</strong>
                <span className="speed-date">
                  {new Date(entry.at).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
        <button className="primary-button dialog-full-button" onClick={onStart}>
          START THE CLOCK <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [page, setPage] = useState<Page>("lounge");
  const [profile, setProfile] = useState<Profile>(() => profileRepository.load());
  const profileRef = useRef(profile);
  const [setup, setSetup] = useState<SetupMode | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("rookie");
  const [stake, setStake] = useState(100);
  const [variant, setVariant] = useState<GameVariant>("eight");
  const [speedOpen, setSpeedOpen] = useState(false);
  const [matchBoosts, setMatchBoosts] = useState<string[]>([]);
  const [match, setMatch] = useState<MatchConfig | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [toast, setToast] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpSection, setHelpSection] = useState<HelpSection>("start");
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem("deserius-sound") !== "off";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    // Warm the lounge art and the splash photographs while the door card runs,
    // so the bar only reaches full when the room can actually be shown.
    const sources = [
      HALL,
      "/images/splash-desktop.jpg",
      "/images/splash-mobile.jpg",
    ];
    let alive = true;
    let done = 0;
    const settle = () => {
      done += 1;
      if (alive && done >= sources.length) setReady(true);
    };
    sources.forEach((src) => {
      const image = new Image();
      image.onload = settle;
      image.onerror = settle;
      image.src = src;
    });
    const fallback = setTimeout(() => alive && setReady(true), 9000);
    return () => {
      alive = false;
      clearTimeout(fallback);
    };
  }, []);

  // Older saves (and imported ones) may satisfy trophies that were never
  // awarded. Reconcile the cabinet once on load.
  useEffect(() => {
    const awarded = grantTrophies(profileRef.current);
    if (awarded.awarded.length) {
      profileRef.current = awarded.profile;
      setProfile(awarded.profile);
      profileRepository.save(awarded.profile);
    }
  }, []);

  useEffect(() => {
    sfx.setEnabled(sound);
    voice.setEnabled(sound);
  }, [sound]);

  // The first gesture arms audio and preloads the ball samples; every button
  // afterwards gets a quiet tick so the interface feels physical.
  useEffect(() => {
    const onFirstGesture = () => sfx.unlock();
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("button") && !target.closest(".sound-toggle")) sfx.ui();
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true });
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!setup) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSetup(null);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [setup]);

  const updateProfile = (next: Profile) => {
    profileRef.current = next;
    setProfile(next);
    profileRepository.save(next);
  };
  /** Persists a change and lets the trophy cabinet react to it. */
  const commit = (next: Profile, message?: string) => {
    const awarded = grantTrophies(next);
    updateProfile(awarded.profile);
    if (awarded.awarded.length) {
      const names = awarded.awarded.map((trophy) => trophy.name);
      const payout = awarded.rewards.length
        ? ` ${awarded.rewards.join(" · ")}.`
        : "";
      setToast(
        awarded.awarded.length === 1
          ? `Trophy unlocked — ${names[0]}.${payout}`
          : `${awarded.awarded.length} trophies unlocked — ${names.join(", ")}.${payout}`,
      );
    } else if (message) {
      setToast(message);
    }
    return awarded.profile;
  };
  const bonusAvailable =
    Date.now() - profile.lastBonus >= 24 * 60 * 60 * 1000;
  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    sfx.setEnabled(next);
    voice.setEnabled(next);
    if (next) sfx.unlock();
    try {
      localStorage.setItem("deserius-sound", next ? "on" : "off");
    } catch {
      /* Sound still works without storage. */
    }
  };
  const openHelp = (section: HelpSection = "start") => {
    setHelpSection(section);
    setHelpOpen(true);
    setNavOpen(false);
  };
  const openSetup = (mode: SetupMode) => {
    setStake(profileRef.current.balance >= 100 ? 100 : 0);
    setSetup(mode);
  };
  const buy = (kind: ShopTab, id: string) => {
    const current = profileRef.current;
    if (kind === "boosts") {
      const boost = POWER_UPS.find((item) => item.id === id);
      if (!boost) return;
      const held = current.boosts[id] ?? 0;
      if (boost.entry) {
        // A guest pass is spent the moment it is bought.
        if (current.balance < boost.price) {
          setToast("Not enough play chips for that one yet.");
          return;
        }
        commit(
          {
            ...current,
            balance: current.balance - boost.price,
            freeEntries: current.freeEntries + boost.entry,
          },
          "Guest pass bought — your next tournament entry is on the house.",
        );
        return;
      }
      if (held >= boost.stack) {
        setToast(`Your bag already holds ${boost.stack} of those.`);
        return;
      }
      if (current.balance < boost.price) {
        setToast("Not enough play chips for that one yet.");
        return;
      }
      commit(
        {
          ...current,
          balance: current.balance - boost.price,
          boosts: { ...current.boosts, [id]: held + 1 },
        },
        `${boost.name} packed — it goes on the table with your next match.`,
      );
      return;
    }
    if (kind === "perks") {
      const perk = PERKS.find((item) => item.id === id);
      if (!perk || current.perks.includes(id)) return;
      if (current.balance < perk.price) {
        setToast("Not enough play chips for that one yet.");
        return;
      }
      commit(
        {
          ...current,
          balance: current.balance - perk.price,
          perks: [...current.perks, id],
        },
        `${perk.name} is on your account for good.`,
      );
      return;
    }
    const item =
      kind === "cues"
        ? CUES.find((cue) => cue.id === id)
        : TABLES.find((table) => table.id === id);
    if (!item) return;
    const owned =
      kind === "cues" ? current.inventory.cues : current.inventory.tables;
    if (owned.includes(id)) return;
    if (current.balance < item.price) {
      setToast("Not enough play chips for that one yet.");
      return;
    }
    commit({
      ...current,
      balance: current.balance - item.price,
      inventory: { ...current.inventory, [kind]: [...owned, id] },
      equipped: {
        ...current.equipped,
        [kind === "cues" ? "cue" : "table"]: id,
      },
    }, `${item.name} is yours — equipped and ready.`);
  };
  const equip = (kind: ShopTab, id: string) => {
    const current = profileRef.current;
    commit({
      ...current,
      equipped: {
        ...current.equipped,
        [kind === "cues" ? "cue" : "table"]: id,
      },
    });
  };
  const saveAccount = (account: Account) => {
    commit({ ...profileRef.current, account });
    setEditing(false);
  };
  const resetProfile = () => {
    profileRepository.reset();
    const fresh: Profile = {
      ...INITIAL_PROFILE,
      account: { ...INITIAL_PROFILE.account },
      inventory: { ...INITIAL_PROFILE.inventory },
      equipped: { ...INITIAL_PROFILE.equipped },
      stats: { ...INITIAL_PROFILE.stats },
      trophies: [],
      recent: [],
    };
    profileRef.current = fresh;
    setProfile(fresh);
    setPage("lounge");
    setToast("Profile cleared. A new club card is waiting.");
  };
  /** Spends one of every boost in the bag and reports what went to the table. */
  const consumeBoosts = () => {
    const current = profileRef.current;
    const held = Object.entries(current.boosts ?? {}).filter(([, n]) => n > 0);
    if (!held.length) {
      setMatchBoosts([]);
      return [];
    }
    const next = { ...current.boosts };
    for (const [id] of held) {
      const left = (next[id] ?? 0) - 1;
      if (left > 0) next[id] = left;
      else delete next[id];
    }
    commit({ ...current, boosts: next });
    const ids = held.map(([id]) => id);
    setMatchBoosts(ids);
    return ids;
  };
  const matchId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const startMatch = () => {
    if (!setup || stake > profileRef.current.balance) return;
    updateProfile({
      ...profileRef.current,
      balance: profileRef.current.balance - stake,
      pendingStake: stake,
    });
    consumeBoosts();
    setResult(null);
    setMatch({
      id: matchId(),
      mode: setup,
      opponent: setup === "cpu" ? "Nova" : "Player 2",
      difficulty,
      stake,
      variant,
    });
    setSetup(null);
  };
  const launchTournamentRound = (
    active: ActiveTournament,
    tournament: Tournament,
  ) => {
    consumeBoosts();
    setResult(null);
    setMatch({
      id: matchId(),
      mode: "tournament",
      opponent:
        active.round === "semifinal"
          ? active.firstOpponent
          : active.otherWinner,
      difficulty: tournament.difficulty,
      stake: 0,
      tournamentRound: active.round,
      tournamentName: tournament.name,
    });
  };
  const enterTournament = (tournament: Tournament) => {
    const current = profileRef.current;
    if (current.tournament) {
      if (current.tournament.id === tournament.id)
        launchTournamentRound(current.tournament, tournament);
      return;
    }
    const free = current.freeEntries > 0;
    if (
      current.rating < tournament.requiredRating ||
      (current.balance < tournament.entry && !free)
    )
      return;
    const active = newTournament(tournament);
    commit({
      ...current,
      balance: free ? current.balance : current.balance - tournament.entry,
      freeEntries: free ? current.freeEntries - 1 : current.freeEntries,
      tournament: active,
      stats: {
        ...current.stats,
        tournamentsEntered: current.stats.tournamentsEntered + 1,
      },
    });
    launchTournamentRound(active, tournament);
  };
  const launchCircuitRound = (run: CircuitRun) => {
    const stop = stopById(run.stopId);
    if (!stop) return;
    consumeBoosts();
    setResult(null);
    setMatch({
      id: matchId(),
      mode: "circuit",
      opponent: run.opponent,
      difficulty: stop.difficulty,
      stake: 0,
      tournamentName: `${stop.city} · ${stop.name}`,
      circuit: {
        stopId: stop.id,
        round: (run.bracket[run.stage]?.key ?? "r16") as
          | "r16"
          | "quarter"
          | "semi"
          | "final",
      },
    });
  };
  const enterCircuit = (stop: CircuitStop) => {
    const current = profileRef.current;
    if (current.circuitRun) return;
    if (current.balance < stop.entry) {
      setToast(`The ${stop.city} buy-in is ${stop.entry.toLocaleString("en-US")} chips.`);
      return;
    }
    const run = newRun(stop);
    commit(
      {
        ...current,
        balance: current.balance - stop.entry,
        circuitRun: run,
        stats: {
          ...current.stats,
          tournamentsEntered: current.stats.tournamentsEntered + 1,
        },
      },
      `${stop.city} buy-in paid. ${roundLabel(run.stage)} against ${run.opponent}.`,
    );
    launchCircuitRound(run);
  };
  const resumeCircuit = () => {
    const run = profileRef.current.circuitRun;
    if (run) launchCircuitRound(run);
  };
  const settleMatch = (
    won: boolean,
    ballsPotted = 0,
    forfeited = false,
    timeMs = 0,
  ) => {
    if (!match) return;
    const settled = settleProfile(profileRef.current, match, won, forfeited, {
      ballsPotted,
      opponent: match.opponent,
      timeMs,
    });
    commit(settled.profile);
    try {
      const best = settled.profile.speed?.times?.[0]?.ms;
      if (best) localStorage.setItem("deserius-speed-best", String(best));
    } catch {
      /* A missing best is cosmetic. */
    }
    setResult(settled.result);
  };
  const startSpeed = () => {
    consumeBoosts();
    setResult(null);
    setMatch({
      id: matchId(),
      mode: "speed",
      opponent: "The clock",
      difficulty: "pro",
      stake: 0,
      variant: "speed",
    });
    setSpeedOpen(false);
  };
  const pageAfterMatch = () => {
    if (match?.mode === "tournament") return "tournaments" as const;
    if (match?.mode === "circuit") return "circuit" as const;
    return "lounge" as const;
  };
  const closeResult = () => {
    const back = pageAfterMatch();
    setMatch(null);
    setResult(null);
    setPage(back);
  };
  const pauseCircuit = () => {
    setMatch(null);
    setResult(null);
    setPage("circuit");
    setToast("Draw saved. This round is waiting for you.");
  };
  const forfeit = () => {
    const back = pageAfterMatch();
    settleMatch(false, 0, true);
    setMatch(null);
    setResult(null);
    setPage(back);
    setToast("Match forfeited. Your profile has been updated.");
  };
  const claimBonus = () => {
    const current = profileRef.current;
    if (Date.now() - current.lastBonus < 24 * 60 * 60 * 1000) return;
    commit(
      {
        ...current,
        balance:
          current.balance +
          (current.perks.includes("perk-daily") ? 2000 : 1000),
        lastBonus: Date.now(),
      },
      current.perks.includes("perk-daily")
        ? "2,000 play chips added to your balance."
        : "1,000 play chips added to your balance.",
    );
  };

  if (!entered)
    return (
      <SplashScreen
        ready={ready}
        onEnter={() => {
          sfx.unlock();
          setEntered(true);
        }}
      />
    );

  if (!hasAccount(profile) || editing)
    return (
      <AccountStudio
        mode={hasAccount(profile) ? "edit" : "create"}
        profile={profile}
        onSave={saveAccount}
        onCancel={() => setEditing(false)}
      />
    );

  if (match) {
    const baseCue = getCue(profile.equipped.cue);
    const mult = boostMultipliers(matchBoosts);
    const perkSight = profile.perks.includes("perk-vision") ? 1.1 : 1;
    const matchCue = {
      ...baseCue,
      power: baseCue.power * mult.power,
      touch: baseCue.touch * mult.touch,
      sight: baseCue.sight * mult.sight * perkSight,
    };
    return (
      <GameRoom
        key={match.id}
        match={match}
        result={result}
        speedBest={profile.speed?.times?.[0]?.ms ?? 0}
        playerName={profile.account.name}
        playerAvatar={
          <AvatarBadge
            avatarId={profile.account.avatarId}
            photo={profile.account.photo}
            size={46}
          />
        }
        cue={matchCue}
        table={
          match.circuit
            ? (stopById(match.circuit.stopId)?.table ?? getTable(profile.equipped.table))
            : getTable(profile.equipped.table)
        }
        onComplete={(won, ballsPotted, timeMs) =>
          settleMatch(won, ballsPotted, false, timeMs)
        }
        onLeave={match.mode === "circuit" ? pauseCircuit : forfeit}
        onCloseResult={closeResult}
        onContinue={() => {
          const run = profileRef.current.circuitRun;
          if (run) {
            launchCircuitRound(run);
            return;
          }
          const active = profileRef.current.tournament;
          const event = TOURNAMENTS.find((item) => item.id === active?.id);
          if (active && event) launchTournamentRound(active, event);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        onPage={setPage}
        onPlay={() => openSetup("cpu")}
        profile={profile}
        onBonus={claimBonus}
        onHelp={() => openHelp("start")}
        open={navOpen}
        onClose={() => setNavOpen(false)}
      />
      {navOpen && (
        <div className="nav-scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />
      )}
      <div className="main-shell">
        <Topbar
          page={page}
          profile={profile}
          sound={sound}
          onToggleSound={toggleSound}
          onMenu={() => setNavOpen(true)}
          onProfile={() => setPage("profile")}
        />
        <main className="page-scroll">
          {page === "lounge" ? (
            <Lounge
              onPlay={() => openSetup("cpu")}
              onLocal={() => openSetup("local")}
              onTournaments={() => setPage("tournaments")}
              onLeague={() => setPage("leagues")}
              onShop={() => setPage("shop")}
              onTrophies={() => setPage("trophies")}
              onSpeed={() => setSpeedOpen(true)}
              profile={profile}
            />
          ) : page === "circuit" ? (
            <CircuitPage
              profile={profile}
              onStart={enterCircuit}
              onResume={resumeCircuit}
            />
          ) : page === "tournaments" ? (
            <TournamentPage
              profile={profile}
              onEnter={enterTournament}
              onPlay={() => openSetup("cpu")}
            />
          ) : page === "leagues" ? (
            <LeaguePage
              profile={profile}
              onPlay={() => openSetup("cpu")}
              onTournaments={() => setPage("tournaments")}
            />
          ) : page === "shop" ? (
            <ShopPage
              profile={profile}
              onBuy={buy}
              onEquip={equip}
              onPlay={() => openSetup("cpu")}
            />
          ) : page === "leaderboard" ? (
            <LeaderboardPage
              profile={profile}
              onPlay={() => openSetup("cpu")}
            />
          ) : page === "trophies" ? (
            <TrophyRoomPage profile={profile} onPlay={() => openSetup("cpu")} />
          ) : (
            <ProfilePage
              profile={profile}
              onEdit={() => setEditing(true)}
              onShop={() => setPage("shop")}
              onTrophies={() => setPage("trophies")}
              onReset={resetProfile}
            />
          )}
        </main>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <button
            className={page === "lounge" ? "active" : ""}
            onClick={() => setPage("lounge")}
          >
            <Home size={19} />
            <span>LOUNGE</span>
          </button>
          <button onClick={() => openSetup("cpu")}>
            <Swords size={19} />
            <span>PLAY</span>
          </button>
          <button
            className={page === "tournaments" ? "active" : ""}
            onClick={() => setPage("tournaments")}
          >
            <Trophy size={19} />
            <span>EVENTS</span>
          </button>
          <button
            className={page === "leagues" ? "active" : ""}
            onClick={() => setPage("leagues")}
          >
            <Crown size={19} />
            <span>LEAGUE</span>
          </button>
          <button onClick={() => setNavOpen(true)} className="mobile-more">
            <Menu size={19} />
            <span>MORE</span>
            {bonusAvailable && <i className="tab-dot" />}
          </button>
        </nav>
      </div>
      {setup && (
        <SetupDialog
          mode={setup}
          variant={variant}
          setVariant={setVariant}
          setMode={setSetup}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          stake={stake}
          setStake={setStake}
          profile={profile}
          onClose={() => setSetup(null)}
          onStart={startMatch}
        />
      )}
      {speedOpen && (
        <SpeedLadderDialog
          profile={profile}
          onClose={() => setSpeedOpen(false)}
          onStart={startSpeed}
        />
      )}
      <HelpCenter
        open={helpOpen}
        section={helpSection}
        onSection={setHelpSection}
        onClose={() => setHelpOpen(false)}
      />
      {toast && (
        <div className="toast">
          <Check size={16} /> {toast}
        </div>
      )}
    </div>
  );
}
